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
  // trial=お試しモード(所持金たっぷり)
  // n番目のウェーブ。30より先(無限モード)は最初から繰り返し、敵だけが強くなる
  wave(n) {
    const L = DATA.waves.length, w = DATA.waves[(n - 1) % L];
    return n > L && (n - 1) % L === 4 ? { type: 'strong', gold: w.gold, groups: [['treant', 1, 0, 1], ['slinger', 4, 3, 1.5]] } : w;
  },
  stage(n) { const k = (n - 1) % DATA.waves.length + 1; return DATA.stages.filter(s => s.from <= k).pop(); },
  // perks=永続強化の段階。ランの始めに写し取るので、途中で強化しても今のランは変わらない
  perk(run, key) { let n = 0; const p = (run && run.perks) || {}; for (const id in p) n += (DATA.perks[id].fx[key] || 0) * p[id]; return n; },
  maxLives(run) { return DATA.config.startLives + G.Run.perk(run, 'life'); },
  create(seed, trial, perks) {
    seed = seed >>> 0;
    const run = {
      v: 3, seed, wave: 1, trial: !!trial, perks: Object.assign({}, perks), paid: 0, streak: 0, gold: trial ? DATA.config.trialGold : DATA.config.startGold, lives: DATA.config.startLives,
      spins: 0, totalSpins: 0, everHit: false, miss: 0, nudgeLeft: DATA.config.nudgePerWave,
      units: [], nextUid: 1, cores: [], corePick: null, shop: null, next: {}, grid: null, hits: [],
      spinState: (seed ^ 0x51ED270B) >>> 0, unitState: (seed ^ 0x2C1B3C6D) >>> 0, shopState: (seed ^ 0x1F123BB5) >>> 0,
      over: null
    };
    // 最初に見せる飾りの盤面(何も揃っていないもの)
    const r = G.rng(seed ^ 0x77777777);
    do { run.grid = G.Run.randomGrid(r, run); } while (G.Run.evaluate(run.grid).length);
    run.fresh = true;
    if (!trial) run.gold += G.Run.perk(run, 'gold');
    run.lives = G.Run.maxLives(run); run.nudgeLeft += G.Run.perk(run, 'nudge');
    G.Run.stockShop(run);
    const ally = G.Run.perk(run, 'ally'); if (ally) G.Run.summon(run, G.rng(seed ^ 0x3C6EF372).pick(G.Run.firsts())).lv = ally + 1;
    return run;
  },

  // 持っているコアの効果を合計する
  core(run, key) { return ((run && run.cores) || []).reduce((n, id) => n + (DATA.cores[id].fx[key] || 0), 0); },
  weights(run) {
    const w = Object.assign({}, DATA.config.symbolWeight);
    for (const id of run.cores) { const a = DATA.cores[id].fx.weight; for (const k in a) w[k] += a[k]; }
    return w;
  },

  randomSymbol(r, w) {
    let total = 0;
    for (const k in w) total += w[k];
    let x = r.next() * total;
    for (const k in w) { x -= w[k]; if (x < 0) return k; }
    return 'wild';
  },

  // 1リール5個ぶん。[上に隠れた1個, 見える3個, 下に隠れた1個]
  randomGrid(r, run) {
    const w = G.Run.weights(run);
    return [0, 1, 2].map(() => [0, 1, 2, 3, 4].map(() => G.Run.randomSymbol(r, w)));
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

  spinCost(run) { return DATA.config.spinCost + DATA.config.spinCostStep * run.spins - G.Run.core(run, 'spinOff'); },
  field(run) { return run.units.filter(u => u.pos !== null); },
  bench(run) { return run.units.filter(u => u.pos === null); },

  spinBlock(run) {
    if (G.Run.bench(run).length > DATA.config.maxBench) return '控えがいっぱいです。売却してください';
    if (run.gold < G.Run.spinCost(run)) return 'お金が足りません';
    return null;
  },

  // 次のスピンが必ず揃う状態か
  guaranteed(run) {
    const c = DATA.config;
    return !!run.next.sure || run.miss >= c.pityMiss || (!run.everHit && run.totalSpins >= c.openingGuarantee - 1);
  },

  spin(run) {
    if (G.Run.spinBlock(run)) return null;
    run.gold -= G.Run.spinCost(run);
    const forced = G.Run.guaranteed(run);
    const r = G.rng(run.spinState);
    const grid = G.Run.randomGrid(r, run);
    if (run.next.joker) grid[1][2] = 'wild';
    delete run.next.joker; delete run.next.sure;
    if (forced && !G.Run.evaluate(grid).length) {
      // 必ず揃う回は、選んだラインを同じ絵柄に入れ替える
      const sym = r.pick(G.Run.firsts());
      for (const [c, row] of r.pick(G.LINES)) grid[c][row + 1] = sym;
    }
    run.spinState = r.s;
    run.spins++; run.totalSpins++; run.fresh = false;
    run.grid = grid;
    const hits = G.Run.evaluate(grid);
    run.hits = hits;
    if (hits.length) { run.miss = 0; run.everHit = true; run.streak = (run.streak || 0) + 1; } else { run.miss++; run.streak = 0; }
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
    if (!run.nudgeLeft || run.fresh) return [];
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

  // スロットで来る1星の6種
  firsts() { return Object.keys(DATA.config.symbolWeight).filter(k => k !== 'wild'); },
  // 揃ったラインの分だけ召喚。ジョーカー3つは道化師
  award(run, hits) { return hits.map(h => G.Run.summon(run, h.sym === 'wild' ? 'doukeshi' : h.sym)); },

  summon(run, id) {
    const c = DATA.config, r = G.rng(run.unitState);
    const low = c.rollMin + G.Run.perk(run, 'roll'), roll = () => Math.round((low + r.next() * (c.rollMax - low)) * 100) / 100;
    const u = { uid: run.nextUid++, id, lv: 1, roll: { hp: roll(), atk: roll(), rate: roll() },
      trait: r.pick(Object.keys(DATA.traits)), add: {}, pos: null };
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

  // run を渡すとコアの効果も含める
  stats(u, run) {
    const d = DATA.units[u.id], fx = DATA.traits[u.trait].fx, c = DATA.config, a = u.add || {}, core = k => G.Run.core(run, k) + G.Run.perk(run, k), w = k => G.Run.awakened(u).reduce((n, x) => n + ((x.stat || {})[k] || 0), 0);
    const g = (1 + c.levelGrowth * (u.lv - 1)) * DATA.grades[d.grade].mul;
    return {
      hp: Math.round(d.hp * u.roll.hp * g * (1 + (fx.hpPct || 0) + (a.hp || 0) + w('hp') + core('hp'))),
      atk: Math.round(d.atk * u.roll.atk * g * (1 + (fx.atkPct || 0) + (a.atk || 0) + w('atk') + core('atk')) * 10) / 10,
      rate: Math.round(d.rate * u.roll.rate * (1 + (fx.ratePct || 0) + (a.rate || 0) + w('rate')) * 100) / 100,
      def: d.def + (fx.defAdd || 0) + (a.def || 0) + w('def')
    };
  },

  // 目覚めた覚醒の一覧
  awakened(u) { return DATA.awaken[DATA.units[u.id].line].filter((a, i) => u.lv >= DATA.awakenLevels[i]); },

  // ---- 吸収と昇格 ----
  // food を吸収したときに上がるレベル。同じ系統なら2倍
  absorbGain(run, u, food) {
    const same = DATA.units[u.id].line === DATA.units[food.id].line;
    return Math.min(DATA.config.maxLevel - u.lv, food.lv * (same ? DATA.config.sameLineBonus : 1) + G.Run.core(run, 'absorb'));
  },
  absorb(run, uid, foodUid) {
    const u = run.units.find(x => x.uid === uid), food = run.units.find(x => x.uid === foodUid);
    if (!u || !food || u === food) return null;
    const gain = G.Run.absorbGain(run, u, food); if (gain <= 0) return null;
    u.lv += gain; run.units = run.units.filter(x => x !== food);
    return gain;
  },
  promoteLevel(u) { const d = DATA.units[u.id]; return d.next.length ? DATA.promote[DATA.lines[d.line].levels || 'normal'][d.tier - 1] : null; },
  canPromote(u) { const n = G.Run.promoteLevel(u); return n !== null && u.lv >= n; },
  promote(run, uid, id) {
    const u = run.units.find(x => x.uid === uid);
    if (!u || !G.Run.canPromote(u) || !DATA.units[u.id].next.includes(id)) return false;
    u.id = id; return true;
  },

  // ---- ショップとコア ----
  stockShop(run) {
    const c = DATA.config, r = G.rng(run.shopState), pool = Object.keys(DATA.items), items = [];
    while (items.length < c.shopSlots + G.Run.perk(run, 'slots')) items.push({ id: pool.splice(r.int(pool.length), 1)[0], sold: false });
    const cores = Object.keys(DATA.cores).filter(id => !run.cores.includes(id));
    run.shop = { items, core: cores.length ? { id: r.pick(cores), sold: false } : null, rerolls: 0 };
    run.shopState = r.s;
  },
  rerollCost(run) { return DATA.config.rerollPrice * (run.shop.rerolls + 1); },
  rerollShop(run) {
    const cost = G.Run.rerollCost(run), n = run.shop.rerolls; if (run.gold < cost) return 'お金が足りません';
    run.gold -= cost; G.Run.stockShop(run); run.shop.rerolls = n + 1; return null;
  },
  // 値段(永続強化の値引き込み)
  price(run, base) { return Math.round(base * (1 - G.Run.perk(run, 'shop')) / 5) * 5; },
  // まだ持っていないコアを3つ並べて、1つ選べるようにする
  offerCores(run) {
    const r = G.rng(run.shopState), pool = Object.keys(DATA.cores).filter(id => !run.cores.includes(id)), pick = [];
    while (pool.length && pick.length < 3) pick.push(pool.splice(r.int(pool.length), 1)[0]);
    run.shopState = r.s; run.corePick = pick.length ? pick : null;
  },
  addCore(run, id) { run.cores.push(id); run.nudgeLeft += DATA.cores[id].fx.nudge || 0; },
  buyCore(run) {
    const s = run.shop.core; if (!s || s.sold) return '売り切れです'; if (run.gold < G.Run.price(run, DATA.config.corePrice)) return 'お金が足りません';
    run.gold -= G.Run.price(run, DATA.config.corePrice); s.sold = true; G.Run.addCore(run, s.id); return null;
  },
  // 買えない理由。買えるなら null
  itemBlock(run, i) {
    const s = run.shop.items[i], d = DATA.items[s.id]; if (s.sold) return '売り切れです'; if (run.gold < G.Run.price(run, d.price)) return 'お金が足りません';
    if (d.on === 'unit' && !run.units.length) return '使う仲間がいません';
    if (s.id === 'hammer' && run.lives >= G.Run.maxLives(run)) return 'ライフは満タンです';
    if (s.id === 'whistle' && G.Run.bench(run).length >= DATA.config.maxBench) return '控えがいっぱいです';
    return null;
  },
  buyItem(run, i, uid) {
    const m = G.Run.itemBlock(run, i); if (m) return m;
    const s = run.shop.items[i], d = DATA.items[s.id], r = G.rng(run.shopState), u = d.on === 'unit' ? run.units.find(x => x.uid === uid) : null, c = DATA.config;
    if (d.on === 'unit' && !u) return '使う仲間を選んでください';
    if (d.level && u.lv >= c.maxLevel) return 'これ以上Lvは上がりません';
    run.gold -= G.Run.price(run, d.price); s.sold = true;
    for (const k in d.add) u.add[k] = Math.round(((u.add[k] || 0) + d.add[k]) * 100) / 100;
    if (d.level) u.lv = Math.min(c.maxLevel, u.lv + d.level);
    if (d.trait) u.trait = r.pick(Object.keys(DATA.traits).filter(k => k !== u.trait));
    if (d.reroll) for (const k in u.roll) u.roll[k] = Math.max(u.roll[k], Math.round((c.rollMin + r.next() * (c.rollMax - c.rollMin)) * 100) / 100);
    if (s.id === 'gear') run.nudgeLeft++;
    if (s.id === 'coin') run.next.sure = true;
    if (s.id === 'card') run.next.joker = true;
    if (s.id === 'whistle') G.Run.summon(run, r.pick(G.Run.firsts()));
    if (s.id === 'hammer') run.lives = Math.min(G.Run.maxLives(run), run.lives + 1);
    if (s.id === 'barrel') run.next.barrel = true;
    if (s.id === 'banner') run.next.banner = true;
    run.shopState = r.s;
    return null;
  },
  takeCore(run, id) { if (!run.corePick || !run.corePick.includes(id)) return false; run.corePick = null; G.Run.addCore(run, id); return true; },

  // 能力のばらつきを「素質」S〜D で表す(星は昇格の段階に使う)
  rank(u) {
    const c = DATA.config, avg = (u.roll.hp + u.roll.atk + u.roll.rate) / 3;
    const p = (avg - c.rollMin) / (c.rollMax - c.rollMin);
    return p < 0.3 ? 'D' : p < 0.45 ? 'C' : p < 0.6 ? 'B' : p < 0.75 ? 'A' : 'S';
  },

  battleBlock(run) {
    if (!run.units.length) return 'まずスロットを回して仲間を呼びましょう';
    if (!G.Run.field(run).length) return '仲間を戦場に出してください';
    if (G.Run.bench(run).length > DATA.config.maxBench) return '控えがいっぱいです。売却してください';
    return null;
  },

  startBattle(run) {
    return G.Battle.create(G.Run.field(run), run.wave, (run.seed + run.wave * 7919) >>> 0, run);
  },

  // 戦闘結果を反映して次のウェーブへ。b は終わった戦闘
  finish(run, b) {
    const w = G.Run.wave(run.wave), c = DATA.config;
    const res = { win: b.result === 'win', passed: b.passed, wave: run.wave, gold: 0, bonus: 0, over: null };
    if (!res.win && w.type !== 'normal') { run.over = res.over = 'lose'; run.lives = 0; return res; }
    run.lives = Math.max(0, run.lives - b.passed);
    if (run.lives <= 0) { run.over = res.over = 'lose'; return res; }
    if (run.wave === c.lastWave) { run.over = res.over = 'clear'; return res; }
    res.gold = Math.round(w.gold * (1 + G.Run.perk(run, 'reward')) * (res.win ? 1 : c.wipeRewardRate));
    if (res.win) for (const u of G.Run.field(run)) res.bonus += DATA.traits[u.trait].fx.gold || 0;
    if (res.win) for (const u of G.Run.field(run)) res.bonus += (DATA.units[u.id].skill.fx || {}).gold || 0;
    if (res.win) res.bonus += Math.min(60, Math.floor(run.gold * G.Run.core(run, 'interest')));
    run.gold += res.gold + res.bonus;
    delete run.next.barrel; delete run.next.banner;
    if (res.win && w.type !== 'normal') {
      // 強敵とボスに勝つと、コアを3つから1つ選べる
      G.Run.offerCores(run);
    }
    G.Run.nextWave(run);
    return res;
  },
  nextWave(run) {
    G.Run.stockShop(run);
    run.wave++; run.spins = 0; run.nudgeLeft = DATA.config.nudgePerWave + G.Run.core(run, 'nudge') + (run.wave <= 5 ? G.Run.perk(run, 'nudge') : 0);
    run.fresh = true; run.hits = [];
  },
  // クリアの後、同じ仲間のまま無限モードへ進む
  goEndless(run) {
    if (run.over !== 'clear') return false;
    run.over = null; run.gold += Math.round(G.Run.wave(run.wave).gold * (1 + G.Run.perk(run, 'reward')));
    delete run.next.barrel; delete run.next.banner; G.Run.offerCores(run); G.Run.nextWave(run); return true;
  },

  // ---- 勲章と永続強化(ランが終わっても残る) ----
  // 今のランで、まだ受け取っていない勲章の数。守ったウェーブ1つで1、5の倍数はさらに+2
  points(run) {
    const done = run.over === 'clear' ? run.wave : run.wave - 1;
    return done + Math.floor(done / 5) * 2 + (done >= DATA.config.lastWave ? DATA.config.pointClear : 0) - (run.paid || 0);
  },
  perkCost(meta, id) { const n = meta.up[id] || 0, c = DATA.perks[id].cost; return n < c.length ? c[n] : null; },
  buyPerk(meta, id) {
    const c = G.Run.perkCost(meta, id); if (c === null) return 'もう最大です'; if (meta.points < c) return '勲章が足りません';
    meta.points -= c; meta.up[id] = (meta.up[id] || 0) + 1; return null;
  }
};
