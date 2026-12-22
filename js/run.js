// 1ランのルール(スロット・召喚・お金・ライフ)。画面とは切り離してあります。
var G = globalThis.G || (globalThis.G = {});

// 種から決まる乱数。同じ種なら同じ結果になるので、再開しても出目が変わらない。
G.rng = function (state) {
  const r = {
    s: state >>> 0,
    next() {
      r.s = (r.s + 0x6D2B79F5) >>> 0;
      let t = r.s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(n) { return Math.floor(r.next() * n); },
    pick(a) { return a[r.int(a.length)]; }
  };
  return r;
};

// 揃うライン8本。[リール, 段] の並び
G.LINES = [
  [[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [1, 2], [2, 2]],
  [[0, 0], [0, 1], [0, 2]], [[1, 0], [1, 1], [1, 2]], [[2, 0], [2, 1], [2, 2]],
  [[0, 0], [1, 1], [2, 2]], [[0, 2], [1, 1], [2, 0]]
];

G.Run = {
  create(seed) {
    seed = seed >>> 0;
    const run = {
      v: 2, seed, wave: 1, gold: DATA.config.startGold, lives: DATA.config.startLives,
      spins: 0, totalSpins: 0, everHit: false, miss: 0, nudgeLeft: DATA.config.nudgePerWave,
      units: [], nextUid: 1, wildChoices: 0, grid: null, hits: [],
      spinState: (seed ^ 0x51ED270B) >>> 0, unitState: (seed ^ 0x2C1B3C6D) >>> 0,
      over: null
    };
    // 最初に見せる飾りの盤面(何も揃っていないもの)
    const r = G.rng(seed ^ 0x77777777);
    do { run.grid = G.Run.randomGrid(r); } while (G.Run.evaluate(run.grid).length);
    run.fresh = true;
    return run;
  },

  randomSymbol(r) {
    const w = DATA.config.symbolWeight;
    let total = 0;
    for (const k in w) total += w[k];
    let x = r.next() * total;
    for (const k in w) { x -= w[k]; if (x < 0) return k; }
    return 'wild';
  },

  // 1リール5個ぶん。[上に隠れた1個, 見える3個, 下に隠れた1個]
  randomGrid(r) {
    return [0, 1, 2].map(() => [0, 1, 2, 3, 4].map(() => G.Run.randomSymbol(r)));
  },

  evaluate(grid) {
    const out = [];
    G.LINES.forEach((line, i) => {
      let sym = 'wild';
      for (const [c, row] of line) {
        const s = grid[c][row + 1];
        if (s === 'wild') continue;
        if (sym === 'wild') sym = s; else if (sym !== s) return;
      }
      out.push({ line: i, sym });
    });
    return out;
  },

  spinCost(run) { return DATA.config.spinCost + DATA.config.spinCostStep * run.spins; },
  field(run) { return run.units.filter(u => u.pos !== null); },
  bench(run) { return run.units.filter(u => u.pos === null); },

  spinBlock(run) {
    if (run.wildChoices) return '先に仲間を選んでください';
    if (G.Run.bench(run).length > DATA.config.maxBench) return '控えがいっぱいです。売却してください';
    if (run.gold < G.Run.spinCost(run)) return 'お金が足りません';
    return null;
  },

  // 次のスピンが必ず揃う状態か
  guaranteed(run) {
    const c = DATA.config;
    return run.miss >= c.pityMiss || (!run.everHit && run.totalSpins >= c.openingGuarantee - 1);
  },

  spin(run) {
    if (G.Run.spinBlock(run)) return null;
    run.gold -= G.Run.spinCost(run);
    const forced = G.Run.guaranteed(run);
    const r = G.rng(run.spinState);
    const grid = G.Run.randomGrid(r);
    if (forced && !G.Run.evaluate(grid).length) {
      // 必ず揃う回は、選んだラインを同じ絵柄に入れ替える
      const sym = r.pick(Object.keys(DATA.units));
      for (const [c, row] of r.pick(G.LINES)) grid[c][row + 1] = sym;
    }
    run.spinState = r.s;
    run.spins++; run.totalSpins++; run.fresh = false;
    run.grid = grid;
    const hits = G.Run.evaluate(grid);
    run.hits = hits;
    if (hits.length) { run.miss = 0; run.everHit = true; } else run.miss++;
    return { grid, hits, forced, summoned: G.Run.award(run, hits) };
  },

  shifted(grid, reel, dir) {
    const g = grid.map(c => c.slice()), c = g[reel];
    // dir=1 で下へ、-1 で上へ1マス
    g[reel] = dir > 0 ? [null, c[0], c[1], c[2], c[3]] : [c[1], c[2], c[3], c[4], null];
    return g;
  },

  // ナッジで新しく揃う動かし方の一覧
  nudgeOptions(run) {
    if (!run.nudgeLeft || run.fresh || run.wildChoices) return [];
    const out = [];
    for (let reel = 0; reel < 3; reel++) for (const dir of [-1, 1]) {
      const grid = G.Run.shifted(run.grid, reel, dir);
      if (grid[reel].slice(1, 4).includes(null)) continue;
      const hits = G.Run.evaluate(grid)
        .filter(h => !run.hits.some(o => o.line === h.line && o.sym === h.sym));
      if (hits.length) out.push({ reel, dir, grid, hits });
    }
    return out;
  },

  nudge(run, reel, dir) {
    const o = G.Run.nudgeOptions(run).find(x => x.reel === reel && x.dir === dir);
    if (!o || G.Run.bench(run).length > DATA.config.maxBench) return null;
    run.nudgeLeft--;
    run.grid = o.grid; run.hits = G.Run.evaluate(o.grid);
    run.miss = 0; run.everHit = true;
    return { grid: o.grid, hits: o.hits, summoned: G.Run.award(run, o.hits) };
  },

  award(run, hits) {
    const got = [];
    for (const h of hits) {
      if (h.sym === 'wild') run.wildChoices++;
      else got.push(G.Run.summon(run, h.sym));
    }
    return got;
  },

  chooseWild(run, id) {
    if (!run.wildChoices || !DATA.units[id]) return null;
    run.wildChoices--;
    return G.Run.summon(run, id);
  },

  summon(run, id) {
    const c = DATA.config, r = G.rng(run.unitState);
    const roll = () => Math.round((c.rollMin + r.next() * (c.rollMax - c.rollMin)) * 100) / 100;
    const u = { uid: run.nextUid++, id, lv: 1, roll: { hp: roll(), atk: roll(), rate: roll() },
      trait: r.pick(Object.keys(DATA.traits)), pos: null };
    run.unitState = r.s;
    run.units.push(u);
    if (G.Run.field(run).length < c.maxField) u.pos = G.Run.freeCell(run, DATA.units[id].row);
    return u;
  },

  // マスは 0〜3 が前衛、4〜7 が中衛、8〜11 が後衛。中央寄りから埋める
  freeCell(run, row) {
    const front = [1, 2, 0, 3], mid = [5, 6, 4, 7], back = [9, 10, 8, 11];
    const order = row === 'front' ? [...front, ...mid, ...back] : row === 'mid' ? [...mid, ...front, ...back] : [...back, ...mid, ...front];
    const p = order.find(i => !run.units.some(u => u.pos === i));
    return p === undefined ? null : p;
  },

  // pos=null は控えへ。相手がいれば入れ替える
  move(run, uid, pos) {
    const u = run.units.find(x => x.uid === uid);
    if (!u || u.pos === pos) return null;
    if (pos === null) { u.pos = null; return null; }
    const other = run.units.find(x => x.pos === pos);
    if (!other && u.pos === null && G.Run.field(run).length >= DATA.config.maxField) {
      return '出撃は' + DATA.config.maxField + '体までです。仲間の上に重ねると入れ替わります';
    }
    if (other) other.pos = u.pos;
    u.pos = pos;
    return null;
  },

  sell(run, uid) {
    if (run.units.length <= 1) return '最後の1体は売れません';
    run.units = run.units.filter(u => u.uid !== uid);
    run.gold += DATA.config.sellPrice;
    return null;
  },

  stats(u) {
    const d = DATA.units[u.id], fx = DATA.traits[u.trait].fx, c = DATA.config;
    const g = (1 + c.levelGrowth * (u.lv - 1)) * DATA.grades[d.grade].mul;
    return {
      hp: Math.round(d.hp * u.roll.hp * g * (1 + (fx.hpPct || 0))),
      atk: Math.round(d.atk * u.roll.atk * g * (1 + (fx.atkPct || 0)) * 10) / 10,
      rate: Math.round(d.rate * u.roll.rate * (1 + (fx.ratePct || 0)) * 100) / 100,
      def: d.def + (fx.defAdd || 0)
    };
  },

  // 能力のばらつきを「素質」S〜D で表す(星は昇格の段階に使う)
  rank(u) {
    const c = DATA.config, avg = (u.roll.hp + u.roll.atk + u.roll.rate) / 3;
    const p = (avg - c.rollMin) / (c.rollMax - c.rollMin);
    return p < 0.3 ? 'D' : p < 0.45 ? 'C' : p < 0.6 ? 'B' : p < 0.75 ? 'A' : 'S';
  },

  battleBlock(run) {
    if (run.wildChoices) return '先に仲間を選んでください';
    if (!run.units.length) return 'まずスロットを回して仲間を呼びましょう';
    if (!G.Run.field(run).length) return '仲間を戦場に出してください';
    if (G.Run.bench(run).length > DATA.config.maxBench) return '控えがいっぱいです。売却してください';
    return null;
  },

  startBattle(run) {
    return G.Battle.create(G.Run.field(run), run.wave, (run.seed + run.wave * 7919) >>> 0);
  },

  // 戦闘結果を反映して次のウェーブへ。b は終わった戦闘
  finish(run, b) {
    const w = DATA.waves[run.wave - 1], c = DATA.config;
    const res = { win: b.result === 'win', passed: b.passed, wave: run.wave, gold: 0, bonus: 0, over: null };
    if (!res.win && w.type !== 'normal') { run.over = res.over = 'lose'; run.lives = 0; return res; }
    run.lives = Math.max(0, run.lives - b.passed);
    if (run.lives <= 0) { run.over = res.over = 'lose'; return res; }
    if (run.wave >= c.lastWave) { run.over = res.over = 'clear'; return res; }
    res.gold = Math.round(w.gold * (res.win ? 1 : c.wipeRewardRate));
    if (res.win) for (const u of G.Run.field(run)) res.bonus += DATA.traits[u.trait].fx.gold || 0;
    run.gold += res.gold + res.bonus;
    run.wave++; run.spins = 0; run.nudgeLeft = c.nudgePerWave;
    run.fresh = true; run.hits = [];
    return res;
  }
};
