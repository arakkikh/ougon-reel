// ゲーム本体のルールを、画面なしで読み込む
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
for (const f of ['data/config.js', 'data/units.js', 'data/traits.js', 'data/enemies.js', 'data/waves.js', 'data/items.js', 'data/cores.js', 'data/growth.js', 'data/mystic.js', 'data/tree.js', 'js/run.js', 'js/battle.js'])
  vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });

// 普通の人くらいの判断をする自動プレイ
const R = G.Run, C = DATA.config, lineOf = u => DATA.units[u.id].line;
const score = u => (u.roll.hp + u.roll.atk + u.roll.rate) / 3 * (1 + C.levelGrowth * (u.lv - 1)) * [1, 1.4, 2][DATA.units[u.id].tier - 1] * DATA.grades[u.grade || 'normal'].mul * (lineOf(u) === 'senshi' ? 1.1 : 1);

function arrange(run) {
  const left = run.units.slice().sort((a, b) => score(b) - score(a)), team = [];
  const take = f => { const i = left.findIndex(f); if (i >= 0 && team.length < R.maxField(run)) team.push(left.splice(i, 1)[0]); };
  take(u => lineOf(u) === 'senshi'); take(u => DATA.units[u.id].row === 'back');
  while (left.length && team.length < R.maxField(run)) {
    // 同じ系統ばかりにならないように選ぶ
    const v = u => score(u) * 0.85 ** team.filter(t => lineOf(t) === lineOf(u)).length;
    left.sort((a, b) => v(b) - v(a)); team.push(left.shift());
  }
  run.units.forEach(u => { u.pos = null; });
  team.forEach(u => { u.pos = R.freeCell(run, DATA.units[u.id].row); });
  if (process.env.PLACE === 'recommend') R.recommend(run); // 「おすすめ配置」で並べる
}
// 昇格先は、回復役がいなければ回復、あとは好みで(ランごとに決まる)
function promoteAll(run) {
  for (const u of run.units) while (R.canPromote(u)) {
    const o = R.promoteOptions(run, u), n = o.map(x => x.id), has = run.units.some(x => ['healer', 'bishop'].includes(x.id));
    R.promote(run, u.uid, n.includes('healer') && !has ? 'healer' : n[(run.seed + u.uid) % n.length]);
  }
}
// 控えを、同じ系統か、昇格が近い仲間に吸収させる
function feed(run, keep) {
  arrange(run);
  let b;
  while (R.field(run).length >= R.maxField(run) && (b = R.bench(run)).length > keep) {
    const food = b.sort((x, y) => score(x) - score(y))[0], f = R.field(run);
    const t = f.filter(u => lineOf(u) === lineOf(food)).sort((x, y) => y.lv - x.lv)[0] ||
      f.sort((x, y) => { const g = u => { const n = R.promoteLevel(u); return n === null ? 99 : Math.max(0, n - u.lv); }; return g(x) - g(y); })[0];
    if (!R.absorb(run, t.uid, food.uid)) R.sell(run, food.uid);
    promoteAll(run); arrange(run);
  }
}
const WANT = ['crown', 'heart', 'plume', 'star', 'aegis', 'storm', 'string', 'fang', 'sigil', 'chisel', 'venom', 'horn', 'hammer', 'fist', 'coat', 'ring', 'herb', 'wedge', 'buckler', 'amulet', 'spike', 'tower'];
function mystic(run) {
  for (let guard = 0; guard < 12; guard++) {
    const c = run.gearShop.map((s, i) => [WANT.indexOf(s.id), i]).filter(x => x[0] >= 0 && !run.gearShop[x[1]].sold).sort((a, b) => a[0] - b[0])[0]; if (!c) break;
    if (run.drops < DATA.gear[run.gearShop[c[1]].id].cost) break; if (R.gearBlock(run, c[1])) { const w = run.gear.slice().sort((a, b) => WANT.indexOf(b.id) - WANT.indexOf(a.id))[0]; if (WANT.indexOf(w.id) <= c[0]) break; R.sellGear(run, w.id); } if (R.buyGear(run, c[1])) break;
  }
  run.wish.forEach((w, i) => { if (w.state === 'done' && !R.claimWish(run, i) && run.wishPick) R.takeWish(run, run.wishPick.map((u, k) => [score(u), k]).sort((a, b) => b[0] - a[0])[0][1]); });
  if (run.merc && run.gold >= 500 && R.bench(run).length < R.maxBench(run)) { const h = R.mercs(run); R.hire(run, h.map((u, k) => [score(u), k]).sort((a, b) => b[0] - a[0])[0][1]); }
}
function shop(run) {
  if (run.shop.core && run.gold >= R.corePrice(run) + 100) R.buyCore(run);
  const good = ['seal', 'feast', 'tome', 'mirror', 'ward', 'trap', 'book', 'power', 'life', 'speed', 'stone', 'plate', 'whistle', 'hammer', 'barrel', 'banner'];
  run.shop.items.forEach((s, i) => {
    if (!good.includes(s.id) || run.gold < R.price(run, DATA.items[s.id].price) + 60 || (s.id === 'seal' && score(R.field(run).sort((a, b) => score(b) - score(a))[0]) && R.field(run).sort((a, b) => score(b) - score(a))[0].grade === 'legend') || R.itemBlock(run, i)) return;
    const f = R.field(run).sort((a, b) => score(b) - score(a)), u = s.id === 'life' || s.id === 'plate' ? f.find(x => DATA.units[x.id].skill.taunt) || f[0] : f[0];
    R.buyItem(run, i, u && u.uid); promoteAll(run);
  });
}
function prepare(run) {
  if (run.door) R.takeDoor(run, 0);
  if (run.corePick) { const w = ['sage', 'forge', 'wall', 'mentor', 'drum', 'dice', 'leaf', 'twin', 'bell', 'chalice', 'hunt', 'oil', 'laugh', 'vault']; R.takeCore(run, w.find(id => run.corePick.includes(id)) || run.corePick[0]); }
  while (!R.spinBlock(run) && R.spinCost(run) <= 200 + run.wave * 3) {
    R.spin(run);
    let o; while ((o = R.nudgeOptions(run).sort((a, b) => b.hits.length - a.hits.length)[0])) if (!R.nudge(run, o.reel, o.dir)) break;
    let bo; const cnt = s => run.grid.flatMap(c => c.slice(1, 4)).filter(x => x === s).length; while ((bo = R.blastOptions(run).filter(s => s !== 'wild').sort((a, b) => cnt(a) - cnt(b))[0])) if (!R.blast(run, bo)) break;
    feed(run, 2);
  }
  mystic(run);
  shop(run); feed(run, 0); arrange(run);
}

function playRun(seed, opt, log) {
  const run = R.create(seed, opt), top = opt.stop || 1e9;
  while (!run.over && run.wave <= top) {
    prepare(run);
    const b = G.Battle.runToEnd(R.startBattle(run)), res = R.finish(run, b);
    if (log) log(run, b, res);
  }
  return run;
}
// 遊び始めから順に進める人のまね。勝てる中で一番先のステージに挑み、クリスタルで項目を安い順に解放する
function campaign(seed, maxRuns, log) {
  const meta = { crystal: 0, skills: {}, best: {} }, order = [];
  for (let st = 0; st < 6; st++) for (const m of ['easy', 'normal', 'hard']) order.push([st, m]);
  order.sort((a, b) => (a[0] * 2 + ['easy', 'normal', 'hard'].indexOf(a[1]) * 1.6) - (b[0] * 2 + ['easy', 'normal', 'hard'].indexOf(b[1]) * 1.6));
  let runs = 0; const fails = {};
  while (runs < maxRuns && order.some(o => !R.cleared(meta, ...o))) {
    const can = order.filter(o => R.open(meta, ...o) && !R.cleared(meta, ...o)).sort((a, b) => (fails[a.join('')] || 0) - (fails[b.join('')] || 0)), [stage, mode] = can[0], k = stage + mode;
    runs++; const run = playRun(seed * 1000 + runs, { stage, mode, skills: meta.skills }, (r, b, res) => { if (!res.win) return; const f = res.wave > (meta.best[k] || 0); meta.crystal += R.crystalsFor(r, res.wave, f); if (f) meta.best[k] = res.wave; }); R.settle(meta, run);
    if (run.over !== 'clear') fails[k] = (fails[k] || 0) + 1; if (log) log(runs, k, run, meta);
    for (;;) { const id = Object.keys(DATA.tree).filter(x => !R.skillBlock(meta, x)).sort((a, b) => DATA.tree[a].cost - DATA.tree[b].cost)[0]; if (!id) break; R.buySkill(meta, id); }
  }
  return { runs, meta };
}
module.exports = { arrange, prepare, playRun, campaign, score };
