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
  // コアとスキルツリーと宝具の合計
  bonus(run, key) { return G.Run.core(run, key) + G.Run.perk(run, key) + G.Run.gear(run, key); },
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
      machine: px.blast && opt.machine === 'blast' ? 'blast' : 'nudge', aim: px.aim ? opt.aim || null : null, over: null
    };
    G.Run.fix(run); run.log.run = 1;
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
    run.hits = hits; G.Run.track(run, 'spin', 1);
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
    if (!run.nudgeLeft || run.fresh || run.machine === 'blast') return [];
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
    run.nudgeLeft--; run.gold += G.Run.perk(run, 'nudgeGold'); run.used = run.flag.nudge = true;
    run.grid = o.grid; run.hits = G.Run.evaluate(o.grid);
    run.miss = 0; run.everHit = true;
    return { grid: o.grid, hits: o.hits, summoned: G.Run.award(run, o.hits) };
  },

  // ---- 爆裂リール ---- 2つ以上見えている絵柄を選ぶと全部消え、上から新しい絵柄が落ちてくる
  blastOptions(run) {
    if (run.machine !== 'blast' || !run.nudgeLeft || run.fresh) return [];
    const n = {}; for (const c of run.grid) for (const s of c.slice(1, 4)) n[s] = (n[s] || 0) + 1; return Object.keys(n).filter(s => n[s] >= 2);
  },
  blast(run, sym) {
    if (!G.Run.blastOptions(run).includes(sym) || G.Run.bench(run).length > G.Run.maxBench(run)) return null;
    const r = G.rng(run.spinState), w = G.Run.weights(run), one = () => G.Run.randomSymbol(r, w), cells = [];
    const grid = run.grid.map((c, x) => { const keep = c.slice(1, 4).filter((s, y) => { if (s === sym) cells.push([x, y]); return s !== sym; }), fall = []; while (fall.length + keep.length < 3) fall.push(one()); return [one(), ...fall, ...keep, c[4] || one()]; });
    run.spinState = r.s; run.nudgeLeft--; run.used = run.flag.nudge = true;
    const hits = G.Run.evaluate(grid).filter(h => !run.hits.some(o => o.line === h.line && o.sym === h.sym)); run.grid = grid; run.hits = G.Run.evaluate(grid);
    if (hits.length) { run.miss = 0; run.everHit = true; G.Run.track(run, 'blast', 1); } else run.gold += G.Run.perk(run, 'blastGold');
    return { grid, hits, cells, summoned: G.Run.award(run, hits) };
  },

  // スロットで来る1星の6種
  firsts() { return Object.keys(DATA.config.symbolWeight).filter(k => k !== 'wild'); },
  // 揃ったラインの分だけ召喚。ジョーカー3つは道化師
  // 9マスすべて同じ絵柄なら大当たり。最後の1体が神話になる
  jackpot(run) { const a = run.grid.flatMap(c => c.slice(1, 4)); return a.every(s => s === a[0]); },
  award(run, hits) {
    if (!hits.length) return []; const T = (k, n, top) => G.Run.track(run, k, n, top), big = run.grid && G.Run.jackpot(run);
    run.gold += (hits.length - 1) * G.Run.perk(run, 'multi'); if (hits.length >= 5) run.drops += 2; if (big) { run.drops += 5; T('jackpot', 1); }
    T('line', hits.length); T('lines', hits.length, true); if (hits.length > 1) T('multi', 1); if (hits.some(h => h.sym === 'wild')) T('jester', 1);
    return hits.map((h, i) => G.Run.summon(run, h.sym === 'wild' ? 'doukeshi' : h.sym, big && i === hits.length - 1 ? { myth: 1 } : null));
  },

  // 仲間を1体作る(まだ加えない)。odds=等級の確率の上書き
  forge(run, id, odds) {
    const c = DATA.config, r = G.rng(run.unitState);
    const low = c.rollMin + G.Run.perk(run, 'roll'), roll = () => Math.round((low + r.next() * (c.rollMax - low)) * 100) / 100;
    const u = { uid: run.nextUid++, id, lv: 1, roll: { hp: roll(), atk: roll(), rate: roll() },
      trait: G.Run.pickTrait(r, []), add: {}, pos: null };
    // 等級。珍しいものから順に判定する
    const luck = r.next(); let up = 0; for (const g of ['myth', 'legend', 'rare', 'adv']) { up += odds ? odds[g] || 0 : G.Run.perk(run, 'g_' + g) + (g === 'adv' ? c.advOdds : 0); if (luck < up - 1e-9) { u.grade = g; break; } }
    if (id === 'doukeshi') u.lv += G.Run.perk(run, 'jesterLv'); else if (run.wave > 10) u.lv += G.Run.perk(run, 'recruit');
    if (G.Run.perk(run, 'awake')) u.early = G.Run.perk(run, 'awake');
    run.unitState = r.s; return u;
  },
  // 仲間に加える
  enlist(run, u) {
    run.units.push(u);
    if (G.Run.field(run).length < G.Run.maxField(run)) u.pos = G.Run.freeCell(run, DATA.units[u.id].row);
    G.Run.track(run, 'level', u.lv, true); if (u.grade) G.Run.track(run, 'g_' + u.grade, 1);
    return u;
  },
  summon(run, id, odds) { return G.Run.enlist(run, G.Run.forge(run, id, odds)); },

  // ---- 特殊効果 ----
  // rare の付いたものは出にくい。have=もう持っているもの / up=昇格で付くとき(吸収用のものは出さない)
  pickTrait(r, have, up) {
    const ids = Object.keys(DATA.traits).filter(k => !have.includes(k) && !(up && /^feed/.test(Object.keys(DATA.traits[k].fx)[0]))), w = k => DATA.traits[k].rare ? 1 : 2;
    let x = r.next() * ids.reduce((a, k) => a + w(k), 0); return ids.find(k => (x -= w(k)) < 0) || ids[0];
  },
  traitsOf(u) { return [u.trait].concat(u.more || []); },
  traitFx(u) { const fx = {}; for (const t of G.Run.traitsOf(u)) for (const k in DATA.traits[t].fx) fx[k] = (fx[k] || 0) + DATA.traits[t].fx[k]; return fx; },
  early(u) { return (u.early || 0) + (G.Run.traitFx(u).early || 0); },

  // ---- 刻印 ----
  markOf(u) { const l = DATA.units[u.id].line; return l === 'jester' ? 'jester_normal' : l + '_' + (u.grade || 'normal'); },
  markSlots(u) { return DATA.units[u.id].line === 'jester' ? 3 : DATA.markSlots[u.grade || 'normal']; },
  // 吸収すると刻印がどうなるか。up=段階が上がる / new=新しく付く / full=空きが無くLvに換わる / max=もう最大
  markPlan(u, food) {
    const id = G.Run.markOf(food), m = u.marks || [], old = m.find(x => x.id === id);
    if (old) return { id, kind: old.lv < 5 ? 'up' : 'max', lv: Math.min(5, old.lv + 1) };
    return { id, kind: m.length < G.Run.markSlots(u) ? 'new' : 'full', lv: 1 };
  },
  markText(m) { const d = DATA.marks[m.id]; return d.text(Object.keys(d.fx).map(k => d.fx[k][m.lv - 1])); },
  markName(m) { return DATA.marks[m.id].name + ' ' + DATA.roman[m.lv]; },
  // 段階が上がると変わるところだけを書き出す。from=今の段階
  markDiff(id, from, to) {
    const d = DATA.marks[id], ks = Object.keys(d.fx); if (!d.parts) return G.Run.markText({ id, lv: from }) + ' → ' + G.Run.markText({ id, lv: to });
    return d.parts.map(([n, f], i) => [n, f(d.fx[ks[i]][from - 1]), f(d.fx[ks[i]][to - 1])]).filter(x => x[1] !== x[2]).map(x => x[0] + ' ' + x[1] + '→' + x[2]).join('、');
  },
  markFx(u) { const fx = {}; for (const m of u.marks || []) for (const k in DATA.marks[m.id].fx) fx[k] = (fx[k] || 0) + DATA.marks[m.id].fx[k][m.lv - 1]; return fx; },

  // 新しく来た仲間の場所。役割に合う列の、中央寄りから埋める
  freeCell(run, row) {
    const B = G.Battle, front = [1, 2, 0, 3], mid = [5, 6, 4, 7], back = [9, 10, 8, 11];
    const order = (row === 'front' ? [...front, ...mid, ...back] : row === 'mid' ? [...mid, ...front, ...back] : [...back, ...mid, ...front]).map(B.cell);
    return order.find(p => G.Run.roomAt(run, null, p, B.GAP)) || G.Run.openSpot(run, null, order[0]);
  },
  // p の近く(gap)に、u 以外の仲間がいないか
  roomAt(run, u, p, gap) { return !run.units.some(o => { if (o === u || o.pos === null) return false; const q = G.Battle.spot(o.pos); return Math.hypot(q.x - p.x, q.y - p.y) < gap - 0.01; }); },
  // p にいちばん近い、陣地の中の空いた場所。混んでいて見つからないときは、間隔をつめて探す
  openSpot(run, u, p) {
    const Z = G.Battle.ZONE, r = v => Math.round(v * 10) / 10, at = { x: r(Math.max(Z.x0, Math.min(Z.x1, p.x))), y: r(Math.max(Z.y0, Math.min(Z.y1, p.y))) };
    for (const gap of [G.Battle.GAP, 9.5, 8, 6.5]) {
      if (G.Run.roomAt(run, u, at, gap)) return at;
      let best = null, bd = 1e9;
      for (let x = Z.x0; x <= Z.x1; x += 0.5) for (let y = Z.y0; y <= Z.y1; y += 0.5) { const d = Math.hypot(x - at.x, y - at.y); if (d < bd && G.Run.roomAt(run, u, { x, y }, gap)) { bd = d; best = { x, y }; } }
      if (best) return best;
    }
    return at;
  },
  // 位置 p に重なっている出撃中の仲間
  unitNear(run, u, p, dist) { let best = null, bd = dist; for (const o of run.units) if (o !== u && o.pos !== null) { const q = G.Battle.spot(o.pos), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = o; } } return best; },

  // pos=null は控えへ。控えの仲間を出撃中の仲間に重ねたら入れ替え、それ以外は近くの空いた場所へずらす
  move(run, uid, pos) {
    const u = run.units.find(x => x.uid === uid); if (!u) return null;
    if (pos === null) { u.pos = null; return null; }
    const p = G.Battle.spot(pos), other = u.pos === null ? G.Run.unitNear(run, u, p, G.Run.SWAP) : null;
    if (other) return G.Run.swap(run, u, other);
    if (u.pos === null && G.Run.field(run).length >= G.Run.maxField(run)) return '出撃は' + G.Run.maxField(run) + '体までです。仲間の上に重ねると入れ替わります';
    u.pos = G.Run.openSpot(run, u, p); return null;
  },
  SWAP: 7, // 控えの仲間を重ねたとみなす近さ
  swap(run, a, b) { const p = a.pos; a.pos = b.pos; b.pos = p; return null; },

  // おすすめ配置: 盾役を右(前)の中央、剣士や騎兵をその隣、遠距離を左(後ろ)に並べる。出撃する仲間は変えない
  recommend(run) {
    const col = { front: [], mid: [], back: [] }, tank = u => !!DATA.units[u.id].skill.taunt;
    for (const u of G.Run.field(run)) col[DATA.units[u.id].row].push(u);
    const C = [col.front.sort((a, b) => tank(b) - tank(a)), col.mid, col.back];
    // 1列は4体まで。あふれたら、となりの列へ
    for (const [a, b] of [[0, 1], [2, 1], [1, 2], [1, 0]]) while (C[a].length > 4 && C[b].length < 4) C[b].push(C[a].pop());
    C[0] = C[0].reduce((l, u, i) => (i % 2 ? [u, ...l] : [...l, u]), []); // 盾役から順に、中央から外へ
    C.forEach((l, c) => l.forEach((u, i) => { u.pos = { x: 28 + 13 * (i - (l.length - 1) / 2), y: 82 + 16 * c }; }));
  },

  // 編成: 誰をどこに置くかを、この出撃の間だけ3つまで覚える
  saveForm(run, i) { run.forms[i] = G.Run.field(run).map(u => { const p = G.Battle.spot(u.pos); return { uid: u.uid, x: p.x, y: p.y }; }); },
  // 呼び出す。いなくなった仲間は飛ばし、空いた枠には今出ている仲間が残る。戻り値は飛ばした数(だれもいなければ -1)
  loadForm(run, i) {
    const all = run.forms[i] || [], list = all.map(q => [run.units.find(u => u.uid === q.uid), q]).filter(q => q[0]).slice(0, G.Run.maxField(run)); if (!list.length) return -1;
    const rest = G.Run.field(run).filter(u => !list.some(q => q[0] === u)), old = rest.map(u => u.pos);
    for (const u of run.units) u.pos = null; for (const [u, q] of list) u.pos = { x: q.x, y: q.y };
    rest.forEach((u, k) => { if (G.Run.field(run).length < G.Run.maxField(run)) u.pos = G.Run.openSpot(run, u, G.Battle.spot(old[k])); });
    return all.length - list.length;
  },

  sellPrice(run) { return DATA.config.sellPrice + G.Run.perk(run, 'sell'); },
  sell(run, uid) {
    if (run.units.length <= 1) return '最後の1体は売れません';
    if (run.units.find(u => u.uid === uid).lock) return '鍵がかかっています';
    run.units = run.units.filter(u => u.uid !== uid);
    run.gold += G.Run.sellPrice(run);
    return null;
  },

  // run を渡すとコアの効果も含める
  stats(u, run) {
    const d = DATA.units[u.id], fx = G.Run.traitFx(u), c = DATA.config, a = u.add || {}, core = k => G.Run.bonus(run, k) + G.Run.perk(run, k + '_' + d.line) + (k === 'atk' && run ? run.cores.length * G.Run.perk(run, 'coreAtk') : 0), w = k => G.Run.awakened(u).reduce((n, x) => n + ((x.stat || {})[k] || 0), 0);
    const g = (1 + c.levelGrowth * (u.lv - 1)) * DATA.grades[u.grade || d.grade].mul;
    return {
      hp: Math.round(d.hp * u.roll.hp * g * (1 + (fx.hpPct || 0) + (a.hp || 0) + w('hp') + core('hp'))),
      atk: Math.round(d.atk * u.roll.atk * g * (1 + (fx.atkPct || 0) + (a.atk || 0) + w('atk') + core('atk')) * 10) / 10,
      rate: Math.round(d.rate * u.roll.rate * (1 + (fx.ratePct || 0) + (a.rate || 0) + w('rate') + core('rate')) * 100) / 100,
      def: d.def + (fx.defAdd || 0) + (a.def || 0) + w('def') + core('def')
    };
  },

  // 目覚めた覚醒の一覧
  awakened(u) { return DATA.awaken[DATA.units[u.id].line].filter((a, i) => u.lv >= DATA.awakenLevels[i] - G.Run.early(u)); },

  // ---- 吸収と昇格 ----
  // food を吸収したときに上がるレベル。同じ系統なら2倍
  // 刻印の空きがなければ、そのぶんLvに換わる(swap=入れ替えるなら換わらない)
  absorbGain(run, u, food, swap) {
    const plan = G.Run.markPlan(u, food), extra = (swap === undefined && ['full', 'max'].includes(plan.kind) ? DATA.markBonus[food.grade || 'normal'] : 0) + (G.Run.traitFx(food).feedLv || 0);
    const same = DATA.units[u.id].line === DATA.units[food.id].line;
    return Math.min(DATA.config.maxLevel - u.lv, food.lv * (same ? DATA.config.sameLineBonus + G.Run.core(run, 'sameLine') : 1) + G.Run.core(run, 'absorb') + extra);
  },
  // swap=刻印がいっぱいのとき、入れ替える刻印の番号
  absorb(run, uid, foodUid, swap) {
    const u = run.units.find(x => x.uid === uid), food = run.units.find(x => x.uid === foodUid);
    if (!u || !food || u === food || food.lock) return null;
    const plan = G.Run.markPlan(u, food), put = swap !== undefined && plan.kind === 'full', gain = G.Run.absorbGain(run, u, food, put ? swap : undefined), got = put || plan.kind === 'up' || plan.kind === 'new'; if (gain <= 0 && !got) return null;
    u.marks = u.marks || []; if (plan.kind === 'up') u.marks.find(m => m.id === plan.id).lv = plan.lv; else if (plan.kind === 'new') u.marks.push({ id: plan.id, lv: 1 }); else if (put) u.marks[swap] = { id: plan.id, lv: 1 };
    const fx = G.Run.traitFx(food), T = (k, n, top) => G.Run.track(run, k, n, top); run.drops += fx.feedDrop || 0; run.gold += fx.feedGold || 0;
    u.lv += Math.max(0, gain); run.units = run.units.filter(x => x !== food);
    T('absorb', 1); T('level', u.lv, true); if (got) T('mark', 1); if (plan.kind === 'up' && plan.lv === 5) T('mark5', 1);
    return Math.max(1, gain);
  },
  // 鍵のない控えを、Lvの低い順にまとめて吸収する
  absorbAll(run, uid) { let n = 0; for (const f of G.Run.bench(run).filter(x => x.uid !== uid && !x.lock).sort((a, b) => a.lv - b.lv)) if (G.Run.absorb(run, uid, f.uid)) n++; return n;
  },
  promoteLevel(u) { const d = DATA.units[u.id]; return d.next.length ? DATA.promote[DATA.lines[d.line].levels || (u.grade && u.grade !== 'normal' ? 'upper' : 'normal')][d.tier - 1] : null; },
  canPromote(u) { const n = G.Run.promoteLevel(u); return n !== null && u.lv >= n; },
  // 選べる昇格先。陣営が未解放のものは出さない
  nexts(run, u) { return DATA.units[u.id].next.filter(id => { const f = DATA.units[id].faction; return !f || !DATA.factions[f].lock || G.Run.perk(run, 'fac_' + f); }); },
  // 昇格で付く特殊効果。同じランなら何度見ても同じ
  traitFor(run, u, id, k) { let h = (run.seed ^ Math.imul(u.uid, 2654435761)) >>> 0; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; const r = G.rng(h), have = G.Run.traitsOf(u); let t; for (let i = 0; i <= k; i++) { t = G.Run.pickTrait(r, have, true); have.push(t); } return t; },
  promoteOptions(run, u) {
    const n = G.Run.nexts(run, u); if (n.length === 1 && G.Run.perk(run, 'paths')) return [0, 1, 2].map(k => ({ id: n[0], trait: G.Run.traitFor(run, u, n[0], k) }));
    return n.map(id => ({ id, trait: G.Run.traitFor(run, u, id, 0) }));
  },
  promote(run, uid, id, trait) {
    const u = run.units.find(x => x.uid === uid);
    if (!u || !G.Run.canPromote(u) || !G.Run.nexts(run, u).includes(id)) return false;
    const all = G.Run.promoteOptions(run, u).filter(o => o.id === id).map(o => o.trait); u.more = (u.more || []).concat(all.includes(trait) ? trait : all[0]); u.id = id;
    G.Run.track(run, 'promote', 1); if (DATA.units[id].tier === 3) G.Run.track(run, 'star3', 1); return true;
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
    if (run.aim && pool.includes(run.aim) && r.next() < 0.5) pick.push(pool.splice(pool.indexOf(run.aim), 1)[0]);
    while (pool.length && pick.length < 3 + G.Run.perk(run, 'corePicks')) pick.push(pool.splice(r.int(pool.length), 1)[0]);
    run.shopState = r.s; run.corePick = pick.length ? pick : null;
  },
  addCore(run, id) { run.cores.push(id); run.nudgeLeft += DATA.cores[id].fx.nudge || 0; },
  buyCore(run) {
    const s = run.shop.core; if (!s || s.sold) return '売り切れです'; if (run.gold < G.Run.corePrice(run)) return 'お金が足りません';
    run.gold -= G.Run.corePrice(run); s.sold = true; run.flag.shop = true; G.Run.addCore(run, s.id); return null;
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
    if (d.grade && ['legend', 'myth'].includes(u.grade)) return 'これ以上等級は上がりません';
    if (d.copy && G.Run.bench(run).length >= G.Run.maxBench(run)) return '控えがいっぱいです';
    if (d.level && u.lv >= c.maxLevel) return 'これ以上Lvは上がりません';
    run.gold -= G.Run.price(run, d.price); s.sold = true; run.flag.shop = true; G.Run.track(run, 'buy', 1);
    for (const k in d.add) u.add[k] = Math.round(((u.add[k] || 0) + d.add[k]) * 100) / 100;
    if (d.level) u.lv = Math.min(c.maxLevel, u.lv + d.level);
    if (d.trait) u.trait = G.Run.pickTrait(r, G.Run.traitsOf(u));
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
  // ---- 宝具(星の雫で買う) ----
  gearSlots(run) { return DATA.gearSlots + G.Run.perk(run, 'gear'); },
  gear(run, key) {
    if (!run || !run.gear || !run.gear.length) return 0; let n = 0; for (const g of run.gear) n += (DATA.gear[g.id].fx[key] || 0) * g.lv; if (!n) return 0;
    const e = G.Battle.factions(G.Run.field(run)).find(f => f.id === 'engineer' && f.step); return Math.round(n * (e ? 1 + e.step.fx.gear : 1) * 10000) / 10000;
  },
  stockGear(run) {
    const r = G.rng(run.gearState), W = { c: 10, u: 6, r: 3, l: 1 }, own = id => (run.gear.find(g => g.id === id) || { lv: 0 }).lv, pool = Object.keys(DATA.gear).filter(id => own(id) < DATA.rarity[DATA.gear[id].rar].max), out = [];
    while (pool.length && out.length < 3) { let x = r.next() * pool.reduce((a, id) => a + W[DATA.gear[id].rar], 0); const id = pool.find(k => (x -= W[DATA.gear[k].rar]) < 0) || pool[0]; pool.splice(pool.indexOf(id), 1); out.push({ id, sold: false }); }
    run.gearState = r.s; run.gearShop = out;
  },
  gearRerollCost(run) { return Math.max(0, 2 + (run.gearRerolls || 0) - G.Run.perk(run, 'gearRe')); },
  rerollGear(run) { const c = G.Run.gearRerollCost(run); if (run.drops < c) return '星の雫が足りません'; run.drops -= c; run.gearRerolls = (run.gearRerolls || 0) + 1; G.Run.stockGear(run); return null; },
  gearBlock(run, i) {
    const s = run.gearShop[i], d = DATA.gear[s.id]; if (s.sold) return '売り切れです'; if (run.drops < d.cost) return '星の雫が足りません';
    return !run.gear.some(g => g.id === s.id) && run.gear.length >= G.Run.gearSlots(run) ? '宝具がいっぱいです。どれかを手放してください' : null;
  },
  buyGear(run, i) {
    const m = G.Run.gearBlock(run, i); if (m) return m; const s = run.gearShop[i], g = run.gear.find(x => x.id === s.id);
    run.drops -= DATA.gear[s.id].cost; s.sold = true; if (g) g.lv++; else run.gear.push({ id: s.id, lv: 1 });
    run.flag.shop = true; G.Run.track(run, 'gear', 1); G.Run.track(run, 'gearfull', run.gear.length, true); return null;
  },
  gearValue(g) { return Math.floor(DATA.gear[g.id].cost * g.lv / 2); },
  sellGear(run, id) { const g = run.gear.find(x => x.id === id); if (!g) return; run.drops += G.Run.gearValue(g); run.gear = run.gear.filter(x => x !== g); },

  // ---- 傭兵 ---- 3体の候補は、雇うまで変わらない
  mercs(run) { if (!run.hire) run.hire = G.Run.shuffle(run, G.Run.firsts()).slice(0, 3).map(id => G.Run.forge(run, id)); return run.hire; },
  hire(run, i) {
    if (!run.merc) return 'もう雇えません'; if (run.gold < DATA.config.mercPrice) return 'お金が足りません'; if (G.Run.bench(run).length >= G.Run.maxBench(run)) return '控えがいっぱいです';
    run.gold -= DATA.config.mercPrice; run.merc--; run.flag.shop = true; const u = run.hire[i]; run.hire = null; G.Run.enlist(run, u); return null;
  },
  shuffle(run, a) { const r = G.rng(run.wishState), b = a.slice(), out = []; while (b.length) out.push(b.splice(r.int(b.length), 1)[0]); run.wishState = r.s; return out; },

  // ---- 願い石 ----
  wishRanks(run) { const n = G.Run.perk(run, 'wish'); return ['C', 'B', 'A'].slice(0, n).concat(n >= 3 && run.mode === 'endless' ? ['S'] : []); },
  newWish(run, rank) {
    const used = run.wish.map(w => w.q).concat(run.questLog.slice(-8)), qs = Object.keys(DATA.quests), free = qs.filter(q => !used.includes(q));
    const q = G.Run.shuffle(run, free.length ? free : qs)[0], stone = G.Run.shuffle(run, Object.keys(DATA.wishes).filter(k => DATA.wishes[k].rank === rank))[0];
    run.questLog.push(q); return { rank, stone, q, n: DATA.quests[q].n[rank], prog: 0, state: 'go' };
  },
  fillWishes(run) { G.Run.wishRanks(run).forEach(k => { const i = run.wish.findIndex(w => w.rank === k); if (i < 0) run.wish.push(G.Run.newWish(run, k)); else if (run.wish[i].state === 'used') run.wish[i] = G.Run.newWish(run, k); }); },
  questText(w) { return DATA.quests[w.q].text.replace('N', w.n); },
  rerollWish(run, i) { const w = run.wish[i]; if (w.state !== 'go') return 'もう達成しています'; if (!run.wishRe) return '引き直しはボスに勝つと1回増えます'; run.wishRe--; run.wish[i] = G.Run.newWish(run, w.rank); return null; },
  // 願いを叶える。選ぶ石なら候補を run.wishPick に置く
  claimWish(run, i) {
    const w = run.wish[i]; if (w.state !== 'done') return 'まだ達成していません'; if (G.Run.bench(run).length > G.Run.maxBench(run)) return '控えがいっぱいです';
    const m = DATA.wishes[w.stone].make, top = G.Run.field(run).slice().sort((a, b) => b.lv - a.lv)[0], line = m.same && top && DATA.units[top.id].line, out = [], plain = {};
    for (const g of ['myth', 'legend', 'rare', 'adv']) plain[g] = G.Run.perk(run, 'g_' + g);
    for (let k = 0; k < (m.pick || m.n); k++) {
      const u = G.Run.forge(run, line ? (line === 'jester' ? 'doukeshi' : line) : G.Run.shuffle(run, G.Run.firsts())[0], m.odds || plain); u.lv += m.lv || 0;
      for (let s = 1; s < (m.star || 1); s++) { const o = G.Run.shuffle(run, G.Run.nexts(run, u))[0]; u.more = (u.more || []).concat(G.Run.traitFor(run, u, o, 0)); u.id = o; }
      out.push(u);
    }
    w.state = 'used'; G.Run.track(run, 'wish', 1); if (m.pick) { run.wishPick = out; return null; }
    out.forEach(u => G.Run.enlist(run, u)); run.arrived = out.map(u => u.uid); return null;
  },
  takeWish(run, i) { const u = run.wishPick && run.wishPick[i]; if (!u) return null; run.wishPick = null; return G.Run.enlist(run, u); },

  // ---- エンドレスの扉 ----
  depth(run) { return Math.max(1, Math.floor((run.wave - 31) / 10)); },
  offerDoors(run) {
    const h = G.Run.shuffle(run, Object.keys(DATA.hosts)), w = G.Run.shuffle(run, ['core', 'drops', 'gold'].concat(run.wish.some(x => x.state === 'go') ? ['wish'] : []));
    run.door = [0, 1, 2].map(i => ({ host: h[i], reward: w[i] }));
  },
  doorText(run, d) { const n = G.Run.depth(run); return d.reward === 'drops' ? '星の雫+' + (8 + 2 * n) : d.reward === 'gold' ? (1200 + 300 * n) + 'G' : DATA.doorRewards[d.reward]; },
  takeDoor(run, i) {
    const d = run.door && run.door[i], n = G.Run.depth(run); if (!d) return false; run.door = null; run.host = d.host;
    if (d.reward === 'core') G.Run.offerCores(run); else if (d.reward === 'drops') run.drops += 8 + 2 * n; else if (d.reward === 'gold') run.gold += 1200 + 300 * n; else { const w = run.wish.find(x => x.state === 'go'); if (w) { w.prog = w.n; w.state = 'done'; } }
    return true;
  },

  // ---- 出来事を数える ---- 願い石の課題と、実績の記録に使う。top=合計ではなく最高を残す
  track(run, ev, n, top) {
    run.log[ev] = top ? Math.max(run.log[ev] || 0, n) : (run.log[ev] || 0) + n;
    for (const w of run.wish) if (w.q === ev && w.state === 'go') { w.prog = Math.min(w.n, top ? Math.max(w.prog, n) : w.prog + n); if (w.prog >= w.n) w.state = 'done'; }
  },
  TOPS: ['level', 'hold', 'lines', 'facs', 'gearfull', 'endless', 'units', 'foes', 'cores', 'gears'],
  // ラン中の記録を、ずっと残る記録へ足す。新しく達成した実績の一覧を返し、クリスタルを渡す
  settle(meta, run) {
    const st = meta.stat = meta.stat || {}; meta.feats = meta.feats || {}; for (const k in run.log) st[k] = G.Run.TOPS.includes(k) ? Math.max(st[k] || 0, run.log[k]) : (st[k] || 0) + run.log[k]; run.log = {};
    return G.Run.newFeats(meta);
  },
  newFeats(meta) { const got = Object.keys(DATA.feats).filter(id => !meta.feats[id] && ((meta.stat || {})[DATA.feats[id].key] || 0) >= DATA.feats[id].n); for (const id of got) { meta.feats[id] = 1; meta.crystal += DATA.feats[id].crystal; } return got; },
  // 前の版の途中の記録にも、新しい項目を用意する
  fix(run) {
    const p = k => G.Run.perk(run, k), def = { log: {}, forms: [null, null, null], flag: {}, gear: [], drops: p('drops') + (run.trial ? 60 : 0), wish: [], questLog: [], wishRe: 1 + p('wishRe'), machine: 'nudge', aim: null, merc: p('merc'), coreRe: p('coreRe'), wishState: (run.seed ^ 0x5D1F3A77) >>> 0, gearState: (run.seed ^ 0x3AA7C19D) >>> 0 };
    for (const k in def) if (run[k] === undefined) run[k] = def[k];
    G.Run.fixSpots(run); if (!run.gearShop) G.Run.stockGear(run); G.Run.fillWishes(run); return run;
  },
  // 前の版の記録は位置がマスの番号なので、同じ場所の座標に置き換える。おかしな位置は控えに戻す
  fixSpots(run) {
    const Z = G.Battle.ZONE;
    for (const u of run.units) { const p = Number.isInteger(u.pos) && u.pos >= 0 && u.pos < 12 ? G.Battle.cell(u.pos) : u.pos; u.pos = p && p.x >= Z.x0 && p.x <= Z.x1 && p.y >= Z.y0 && p.y <= Z.y1 ? p : null; }
  },
  // コアの引き直し。無料の回数がなければ星の雫を使う
  coreRerollCost(run) { return run.coreRe > 0 ? 0 : 1 + (run.corePaid || 0); },
  rerollCores(run) { const c = G.Run.coreRerollCost(run); if (run.drops < c) return '星の雫が足りません'; if (c) { run.drops -= c; run.corePaid = (run.corePaid || 0) + 1; } else run.coreRe--; G.Run.offerCores(run); return null; },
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
    const f = G.Run.field(run), lines = new Set(f.map(u => DATA.units[u.id].line)); run.flag.size = Math.max(run.flag.size || 0, f.length); if (lines.size > 2) run.flag.mixed = true;
    G.Run.track(run, 'facs', G.Battle.factions(f).filter(x => x.step).length, true);
    return G.Battle.create(G.Run.field(run), run.wave, (run.seed + run.wave * 7919) >>> 0, run);
  },

  // 戦闘結果を反映して次のウェーブへ。b は終わった戦闘
  finish(run, b) {
    const w = G.Run.wave(run), c = DATA.config;
    const res = { win: b.result === 'win', passed: b.passed, wave: run.wave, gold: 0, bonus: 0, over: null };
    // 起きたことを数える
    const T = (k, n, top) => G.Run.track(run, k, n, top); T('kill', b.kills || 0);
    if (res.win) { if (!b.passed) T('clean', 1); if (b.deaths === 0) T('alive', 1); if (b.t <= 15) T('fast', 1); if (!run.used) T('nonudge', 1); if (w.type !== 'normal') T('strong', 1); if (w.type === 'boss') T('boss', 1); if (run.mode === 'endless') T('endless', run.wave, true); }
    if (!res.win && w.type !== 'normal') { run.over = res.over = 'lose'; run.lives = 0; return res; }
    let lost = b.passed; if (lost && run.wave <= 4 && G.Run.perk(run, 'novice') && !run.flag.novice) { run.flag.novice = true; lost--; res.saved = true; }
    if (lost) { run.flag.lost = true; if (G.Run.perk(run, 'comeback') && !run.flag.comeback) { run.flag.comeback = true; run.next.sure = true; } }
    run.lives = Math.max(0, run.lives - lost);
    if (run.lives <= 0) { run.over = res.over = 'lose'; return res; }
    if (run.wave >= G.Run.last(run)) {
      run.over = res.over = 'clear'; const f = run.flag; T('clear', 1); if (run.mode === 'hard') T('hard' + run.stage, 1); if (run.lives === 1) T('c_heart', 1);
      if (run.mode !== 'easy') { if (!f.lost) T('c_clean', 1); if (!f.shop) T('c_noshop', 1); if ((f.size || 0) <= 4) T('c_few', 1); if (!f.nudge) T('c_nonudge', 1); if (!f.mixed) T('c_one', 1); }
      return res;
    }
    res.gold = Math.round(w.gold * (1 + G.Run.bonus(run, 'reward')) * (res.win ? 1 : c.wipeRewardRate + G.Run.perk(run, 'wipe')));
    if (res.win) for (const u of G.Run.field(run)) res.bonus += (G.Run.traitFx(u).gold || 0) + (G.Run.markFx(u).gold || 0);
    if (res.win) run.drops += res.drops = DATA.config.drops[w.type] + G.Run.perk(run, 'dropWin');
    if (res.win) for (const u of G.Run.field(run)) res.bonus += (DATA.units[u.id].skill.fx || {}).gold || 0;
    if (res.win) res.bonus += Math.min(60, Math.floor(run.gold * G.Run.bonus(run, 'interest')));
    run.gold += res.gold + res.bonus; T('hold', run.gold, true);
    for (const k of ['barrel', 'banner', 'ward', 'trap']) delete run.next[k];
    if (res.win && w.type === 'boss') run.lives = Math.min(G.Run.maxLives(run), run.lives + G.Run.perk(run, 'bossLife'));
    if (res.win && w.type !== 'normal') {
      // 強敵とボスに勝つと、コアを3つから1つ選べる
      G.Run.offerCores(run);
    }
    if (res.win && w.type === 'boss') { run.wishRe++; G.Run.fillWishes(run); }
    const doors = res.win && w.type === 'boss' && run.mode === 'endless' && run.wave >= 40;
    G.Run.nextWave(run); if (doors) G.Run.offerDoors(run);
    return res;
  },
  nextWave(run) {
    G.Run.stockShop(run);
    run.wave++; run.spins = 0; run.nudgeLeft = G.Run.nudges(run);
    run.fresh = true; run.hits = []; run.used = false; if (run.wave % 2) { run.gearRerolls = 0; G.Run.stockGear(run); }
  },
  // ---- クリスタルとスキルツリー(ランが終わっても残る) ----
  // 5の倍数のウェーブに勝つともらえる。そのステージと難易度で初めてなら2倍
  crystalsFor(run, wave, firstTime) {
    if (wave % 5) return 0; const st = G.Run.stage(run), m = G.Run.mode(run);
    return Math.round((wave > 30 ? 6 : wave / 5) * st.crystal * m.crystal * (firstTime ? 2 : 1) * (1 + G.Run.perk(run, 'crystal')) * ((run.host && DATA.hosts[run.host].crystal) || 1));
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
