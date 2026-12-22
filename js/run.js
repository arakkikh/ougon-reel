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
  mode(run) { return DATA.modes[run.mode]; },
  stage(run) { return DATA.stages[run.stage]; },
  last(run) { return G.Run.mode(run).last; },
  // n番目のウェーブの内容。種を使わないので、いつ見ても同じ
  wave(run, n) {
    n = n || run.wave; const c = DATA.config, st = G.Run.stage(run), type = n % 10 === 0 ? 'boss' : n % 5 === 0 ? 'strong' : 'normal', k = (n - 1) % 30 + 1;
    const gold = c.baseGold + c.stepGold * Math.min(n, 30) + (type === 'boss' ? c.bossGold : type === 'strong' ? c.strongGold : 0), groups = [];
    const crowd = Math.min(c.crowd.max, c.crowd.base + c.crowd.step * (k - 1));
    // 強敵とボス。後半のものほど体力が増え、30ではお供に強敵もつく
    if (type !== 'normal') { groups.push([type === 'boss' ? st.boss : st.strong, 1, 0, 1, [0.85, 1.05, 1.3][Math.floor((k - 1) / 10)]]); if (k === 30) groups.push([st.strong, 1, 9, 1, 0.5]); }
    const list = type === 'normal' ? st.mix[(k - 1 - Math.floor(k / 5)) % st.mix.length] : [st.mix[1][0], st.mix[4][st.mix[4].length - 1]].filter((x, q, a) => a.indexOf(x) === q), thieves = list.includes('thief') ? 1 + (k > 10) + (k > 20) : 0;
    const body = list.filter(x => x !== 'thief'), share = (type === 'normal' ? crowd - thieves * 0.6 : crowd * 0.42) / body.length;
    body.forEach((id, q) => { const cnt = Math.max(1, Math.round(share / DATA.enemies[id].cost)); groups.push([id, cnt, (type === 'normal' ? 0 : 3) + q * 1.5, Math.max(0.4, Math.min(1.5, 7 / cnt))]); });
    if (thieves) groups.push(['thief', thieves, 4, 1]);
    return { type, gold, groups };
  },
  // skills=解放したスキルツリーの項目。ランの始めに効果を合計して写し取る
  sum(skills) { const px = {}; for (const id in skills) { const f = DATA.tree[id].fx; for (const k in f) px[k] = Math.round(((px[k] || 0) + f[k]) * 1000) / 1000; } return px; },
  perk(run, key) { return (run && run.px && run.px[key]) || 0; },
  // コアとスキルツリーの合計
  bonus(run, key) { return G.Run.core(run, key) + G.Run.perk(run, key); },
  maxLives(run) { return DATA.config.startLives + G.Run.perk(run, 'life'); },
  maxField(run) { return DATA.config.maxField + G.Run.perk(run, 'field'); },
  maxBench(run) { return DATA.config.maxBench + G.Run.perk(run, 'bench'); },
  nudges(run) { return DATA.config.nudgePerWave + G.Run.bonus(run, 'nudge') + (run.wave <= 5 ? G.Run.perk(run, 'nudgeEarly') : 0) + (run.wave % 5 === 0 ? G.Run.perk(run, 'nudgeBig') : 0); },

  // opt: stage=ステージ番号 / mode=難易度 / skills=スキルツリー / trial=お試しモード(所持金たっぷり)
  create(seed, opt) {
    opt = opt || {}; seed = seed >>> 0;
    const px = G.Run.sum(opt.skills || {}), run = {
      v: 4, seed, stage: opt.stage || 0, mode: opt.mode || 'easy', wave: 1, trial: !!opt.trial, px, streak: 0, crystals: 0, gold: opt.trial ? DATA.config.trialGold : DATA.config.startGold + (px.gold || 0), lives: 0,
      spins: 0, totalSpins: 0, everHit: false, miss: 0, nudgeLeft: 0,
      units: [], nextUid: 1, cores: [], corePick: null, shop: null, next: {}, grid: null, hits: [],
      spinState: (seed ^ 0x51ED270B) >>> 0, unitState: (seed ^ 0x2C1B3C6D) >>> 0, shopState: (seed ^ 0x1F123BB5) >>> 0,
      over: null
    };
    // 最初に見せる飾りの盤面(何も揃っていないもの)
    const r = G.rng(seed ^ 0x77777777);
    do { run.grid = G.Run.randomGrid(r, run); } while (G.Run.evaluate(run.grid).length);
    run.fresh = true; run.lives = G.Run.maxLives(run); run.nudgeLeft = G.Run.nudges(run);
    if (px.lucky) run.next.sure = true;
    G.Run.stockShop(run);
    if (px.startCore) G.Run.offerCores(run);
    return run;
  },

  // 持っているコアの効果を合計する
  core(run, key) { return ((run && run.cores) || []).reduce((n, id) => n + (DATA.cores[id].fx[key] || 0), 0); },
  weights(run) {
    const w = Object.assign({}, DATA.config.symbolWeight);
    w.wild += G.Run.perk(run, 'wild');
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

  spinCost(run) { return DATA.config.spinCost + (DATA.config.spinCostStep - G.Run.perk(run, 'stepOff')) * run.spins - G.Run.bonus(run, 'spinOff'); },
  field(run) { return run.units.filter(u => u.pos !== null); },
  bench(run) { return run.units.filter(u => u.pos === null); },

  spinBlock(run) {
    if (G.Run.bench(run).length > G.Run.maxBench(run)) return '控えがいっぱいです。売却してください';
    if (run.gold < G.Run.spinCost(run)) return 'お金が足りません';
    return null;
  },

  // 次のスピンが必ず揃う状態か
  guaranteed(run) {
    const c = DATA.config;
    return !!run.next.sure || run.miss >= c.pityMiss - G.Run.perk(run, 'pity') || (!run.everHit && run.totalSpins >= c.openingGuarantee - 1);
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
    if (!o || G.Run.bench(run).length > G.Run.maxBench(run)) return null;
    run.nudgeLeft--; run.gold += G.Run.perk(run, 'nudgeGold');
    run.grid = o.grid; run.hits = G.Run.evaluate(o.grid);
    run.miss = 0; run.everHit = true;
    return { grid: o.grid, hits: o.hits, summoned: G.Run.award(run, o.hits) };
  },

  // スロットで来る1星の6種
  firsts() { return Object.keys(DATA.config.symbolWeight).filter(k => k !== 'wild'); },
  // 揃ったラインの分だけ召喚。ジョーカー3つは道化師
  award(run, hits) { run.gold += Math.max(0, hits.length - 1) * G.Run.perk(run, 'multi'); return hits.map(h => G.Run.summon(run, h.sym === 'wild' ? 'doukeshi' : h.sym)); },

  summon(run, id) {
    const c = DATA.config, r = G.rng(run.unitState);
    const low = c.rollMin + G.Run.perk(run, 'roll'), roll = () => Math.round((low + r.next() * (c.rollMax - low)) * 100) / 100;
    const u = { uid: run.nextUid++, id, lv: 1, roll: { hp: roll(), atk: roll(), rate: roll() },
      trait: r.pick(Object.keys(DATA.traits)), add: {}, pos: null };
    // 等級。珍しいものから順に判定する
    const luck = r.next(); let up = 0; for (const g of ['legend', 'rare', 'adv']) { up += G.Run.perk(run, 'g_' + g); if (luck < up) { u.grade = g; break; } }
    if (id === 'doukeshi') u.lv += G.Run.perk(run, 'jesterLv'); else if (run.wave > 10) u.lv += G.Run.perk(run, 'recruit');
    if (G.Run.perk(run, 'awake')) u.early = G.Run.perk(run, 'awake');
    run.unitState = r.s;
    run.units.push(u);
    if (G.Run.field(run).length < G.Run.maxField(run)) u.pos = G.Run.freeCell(run, DATA.units[id].row);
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
    if (!other && u.pos === null && G.Run.field(run).length >= G.Run.maxField(run)) {
      return '出撃は' + G.Run.maxField(run) + '体までです。仲間の上に重ねると入れ替わります';
    }
    if (other) other.pos = u.pos;
    u.pos = pos;
    return null;
  },

  sellPrice(run) { return DATA.config.sellPrice + G.Run.perk(run, 'sell'); },
  sell(run, uid) {
    if (run.units.length <= 1) return '最後の1体は売れません';
    run.units = run.units.filter(u => u.uid !== uid);
    run.gold += G.Run.sellPrice(run);
    return null;
  },

  // run を渡すとコアの効果も含める
  stats(u, run) {
    const d = DATA.units[u.id], fx = DATA.traits[u.trait].fx, c = DATA.config, a = u.add || {}, core = k => G.Run.bonus(run, k) + G.Run.perk(run, k + '_' + d.line) + (k === 'atk' && run ? run.cores.length * G.Run.perk(run, 'coreAtk') : 0), w = k => G.Run.awakened(u).reduce((n, x) => n + ((x.stat || {})[k] || 0), 0);
    const g = (1 + c.levelGrowth * (u.lv - 1)) * DATA.grades[u.grade || d.grade].mul;
    return {
      hp: Math.round(d.hp * u.roll.hp * g * (1 + (fx.hpPct || 0) + (a.hp || 0) + w('hp') + core('hp'))),
      atk: Math.round(d.atk * u.roll.atk * g * (1 + (fx.atkPct || 0) + (a.atk || 0) + w('atk') + core('atk')) * 10) / 10,
      rate: Math.round(d.rate * u.roll.rate * (1 + (fx.ratePct || 0) + (a.rate || 0) + w('rate') + core('rate')) * 100) / 100,
      def: d.def + (fx.defAdd || 0) + (a.def || 0) + w('def') + core('def')
    };
  },

  // 目覚めた覚醒の一覧
  awakened(u) { return DATA.awaken[DATA.units[u.id].line].filter((a, i) => u.lv >= DATA.awakenLevels[i] - (u.early || 0)); },

  // ---- 吸収と昇格 ----
  // food を吸収したときに上がるレベル。同じ系統なら2倍
  absorbGain(run, u, food) {
    const same = DATA.units[u.id].line === DATA.units[food.id].line;
    return Math.min(DATA.config.maxLevel - u.lv, food.lv * (same ? DATA.config.sameLineBonus + G.Run.core(run, 'sameLine') : 1) + G.Run.core(run, 'absorb'));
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
  // 解放済みの道具と、まだ持っていない解放済みのコア
  itemPool(run) { return Object.keys(DATA.items).filter(id => DATA.baseItems.includes(id) || G.Run.perk(run, 'item_' + id)); },
  corePool(run) { return Object.keys(DATA.cores).filter(id => !run.cores.includes(id) && (DATA.baseCores.includes(id) || G.Run.perk(run, 'core_' + id))); },
  corePrice(run) { return G.Run.price(run, DATA.config.corePrice - G.Run.perk(run, 'corePrice')); },
  stockShop(run) {
    const c = DATA.config, r = G.rng(run.shopState), pool = G.Run.itemPool(run), items = [];
    while (items.length < c.shopSlots + G.Run.perk(run, 'slots')) items.push({ id: pool.splice(r.int(pool.length), 1)[0], sold: false });
    const cores = G.Run.corePool(run);
    run.shop = { items, core: cores.length ? { id: r.pick(cores), sold: false } : null, rerolls: 0 };
    run.shopState = r.s;
  },
  rerollCost(run) { const p = k => G.Run.perk(run, k), n = run.shop.rerolls - p('freeReroll'); return n < 0 ? 0 : Math.max(10, DATA.config.rerollPrice - p('reroll')) * (n + 1); },
  rerollShop(run) {
    const cost = G.Run.rerollCost(run), n = run.shop.rerolls; if (run.gold < cost) return 'お金が足りません';
    run.gold -= cost; G.Run.stockShop(run); run.shop.rerolls = n + 1; return null;
  },
  // 値段(永続強化の値引き込み)
  price(run, base) { return Math.round(base * (1 - G.Run.bonus(run, 'shop')) / 5) * 5; },
  // まだ持っていないコアを3つ並べて、1つ選べるようにする
  offerCores(run) {
    const r = G.rng(run.shopState), pool = G.Run.corePool(run), pick = [];
    while (pool.length && pick.length < 3 + G.Run.perk(run, 'corePicks')) pick.push(pool.splice(r.int(pool.length), 1)[0]);
    run.shopState = r.s; run.corePick = pick.length ? pick : null;
  },
  addCore(run, id) { run.cores.push(id); run.nudgeLeft += DATA.cores[id].fx.nudge || 0; },
  buyCore(run) {
    const s = run.shop.core; if (!s || s.sold) return '売り切れです'; if (run.gold < G.Run.corePrice(run)) return 'お金が足りません';
    run.gold -= G.Run.corePrice(run); s.sold = true; G.Run.addCore(run, s.id); return null;
  },
  // 買えない理由。買えるなら null
  itemBlock(run, i) {
    const s = run.shop.items[i], d = DATA.items[s.id]; if (s.sold) return '売り切れです'; if (run.gold < G.Run.price(run, d.price)) return 'お金が足りません';
    if (d.on === 'unit' && !run.units.length) return '使う仲間がいません';
    if (s.id === 'hammer' && run.lives >= G.Run.maxLives(run)) return 'ライフは満タンです';
    if (s.id === 'whistle' && G.Run.bench(run).length >= G.Run.maxBench(run)) return '控えがいっぱいです';
    return null;
  },
  buyItem(run, i, uid) {
    const m = G.Run.itemBlock(run, i); if (m) return m;
    const s = run.shop.items[i], d = DATA.items[s.id], r = G.rng(run.shopState), u = d.on === 'unit' ? run.units.find(x => x.uid === uid) : null, c = DATA.config;
    if (d.on === 'unit' && !u) return '使う仲間を選んでください';
    if (d.grade && u.grade === 'legend') return 'これ以上等級は上がりません';
    if (d.copy && G.Run.bench(run).length >= G.Run.maxBench(run)) return '控えがいっぱいです';
    if (d.level && u.lv >= c.maxLevel) return 'これ以上Lvは上がりません';
    run.gold -= G.Run.price(run, d.price); s.sold = true;
    for (const k in d.add) u.add[k] = Math.round(((u.add[k] || 0) + d.add[k]) * 100) / 100;
    if (d.level) u.lv = Math.min(c.maxLevel, u.lv + d.level);
    if (d.trait) u.trait = r.pick(Object.keys(DATA.traits).filter(k => k !== u.trait));
    if (d.reroll) for (const k in u.roll) u.roll[k] = Math.max(u.roll[k], Math.round((c.rollMin + r.next() * (c.rollMax - c.rollMin)) * 100) / 100);
    if (d.grade) { const g = Object.keys(DATA.grades); u.grade = g[g.indexOf(u.grade || 'normal') + 1]; }
    if (d.copy) { const l = DATA.units[u.id].line; G.Run.summon(run, l === 'jester' ? 'doukeshi' : l); }
    if (s.id === 'ward') run.next.ward = true;
    if (s.id === 'trap') run.next.trap = true;
    if (s.id === 'feast') for (const x of G.Run.field(run)) x.lv = Math.min(c.maxLevel, x.lv + 1);
    if (s.id === 'grease') run.spins = 0;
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
    if (G.Run.bench(run).length > G.Run.maxBench(run)) return '控えがいっぱいです。売却してください';
    return null;
  },

  startBattle(run) {
    return G.Battle.create(G.Run.field(run), run.wave, (run.seed + run.wave * 7919) >>> 0, run);
  },

  // 戦闘結果を反映して次のウェーブへ。b は終わった戦闘
  finish(run, b) {
    const w = G.Run.wave(run), c = DATA.config;
    const res = { win: b.result === 'win', passed: b.passed, wave: run.wave, gold: 0, bonus: 0, over: null };
    if (!res.win && w.type !== 'normal') { run.over = res.over = 'lose'; run.lives = 0; return res; }
    run.lives = Math.max(0, run.lives - b.passed);
    if (run.lives <= 0) { run.over = res.over = 'lose'; return res; }
    if (run.wave >= G.Run.last(run)) { run.over = res.over = 'clear'; return res; }
    res.gold = Math.round(w.gold * (1 + G.Run.bonus(run, 'reward')) * (res.win ? 1 : c.wipeRewardRate + G.Run.perk(run, 'wipe')));
    if (res.win) for (const u of G.Run.field(run)) res.bonus += DATA.traits[u.trait].fx.gold || 0;
    if (res.win) for (const u of G.Run.field(run)) res.bonus += (DATA.units[u.id].skill.fx || {}).gold || 0;
    if (res.win) res.bonus += Math.min(60, Math.floor(run.gold * G.Run.bonus(run, 'interest')));
    run.gold += res.gold + res.bonus;
    for (const k of ['barrel', 'banner', 'ward', 'trap']) delete run.next[k];
    if (res.win && w.type === 'boss') run.lives = Math.min(G.Run.maxLives(run), run.lives + G.Run.perk(run, 'bossLife'));
    if (res.win && w.type !== 'normal') {
      // 強敵とボスに勝つと、コアを3つから1つ選べる
      G.Run.offerCores(run);
    }
    G.Run.nextWave(run);
    return res;
  },
  nextWave(run) {
    G.Run.stockShop(run);
    run.wave++; run.spins = 0; run.nudgeLeft = G.Run.nudges(run);
    run.fresh = true; run.hits = [];
  },
  // ---- クリスタルとスキルツリー(ランが終わっても残る) ----
  // 5の倍数のウェーブに勝つともらえる。そのステージと難易度で初めてなら2倍
  crystalsFor(run, wave, firstTime) {
    if (wave % 5) return 0; const st = G.Run.stage(run), m = G.Run.mode(run);
    return Math.round((wave > 30 ? 6 : wave / 5) * st.crystal * m.crystal * (firstTime ? 2 : 1) * (1 + G.Run.perk(run, 'crystal')));
  },
  key(run) { return run.stage + run.mode; },
  // そのステージと難易度を選べるか。meta.best は「ステージ番号+難易度」ごとに勝った最高ウェーブ
  cleared(meta, stage, mode) { return (meta.best[stage + mode] || 0) >= Math.min(30, DATA.modes[mode].last); },
  open(meta, stage, mode) {
    const R = G.Run; if (mode === 'endless') return R.cleared(meta, 5, 'easy');
    if (mode === 'easy') return stage === 0 || R.cleared(meta, stage - 1, 'normal');
    return mode === 'normal' ? R.cleared(meta, stage, 'easy') : R.cleared(meta, stage, 'normal');
  },
  // 項目の状態: null=買える / 文字=買えない理由
  skillBlock(meta, id) {
    const t = DATA.tree[id]; if (meta.skills[id]) return '解放済みです';
    if (t.from && !meta.skills[t.from]) return '前の項目を先に解放してください';
    if (t.need && !G.Run.cleared(meta, +t.need[0], t.need[1])) return DATA.stages[t.need[0]].name + 'の' + DATA.modes[t.need[1]].name + 'をクリアすると解放できます';
    return meta.crystal < t.cost ? 'クリスタルが足りません' : null;
  },
  buySkill(meta, id) { const m = G.Run.skillBlock(meta, id); if (m) return m; meta.crystal -= DATA.tree[id].cost; meta.skills[id] = 1; return null; }
};
