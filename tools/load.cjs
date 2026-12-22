// ゲーム本体のルールを、画面なしで読み込む
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
for (const f of ['data/config.js', 'data/units.js', 'data/traits.js', 'data/enemies.js', 'data/waves.js', 'data/items.js', 'data/cores.js', 'data/growth.js', 'js/run.js', 'js/battle.js'])
  vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });

// 普通の人くらいの判断をする自動プレイ
const R = G.Run, C = DATA.config, lineOf = u => DATA.units[u.id].line;
const score = u => (u.roll.hp + u.roll.atk + u.roll.rate) / 3 * (1 + C.levelGrowth * (u.lv - 1)) * [1, 1.4, 2][DATA.units[u.id].tier - 1] * (lineOf(u) === 'senshi' ? 1.1 : 1);

function arrange(run) {
  const left = run.units.slice().sort((a, b) => score(b) - score(a)), team = [];
  const take = f => { const i = left.findIndex(f); if (i >= 0 && team.length < C.maxField) team.push(left.splice(i, 1)[0]); };
  take(u => lineOf(u) === 'senshi'); take(u => DATA.units[u.id].row === 'back');
  while (left.length && team.length < C.maxField) {
    // 同じ系統ばかりにならないように選ぶ
    const v = u => score(u) * 0.85 ** team.filter(t => lineOf(t) === lineOf(u)).length;
    left.sort((a, b) => v(b) - v(a)); team.push(left.shift());
  }
  run.units.forEach(u => { u.pos = null; });
  team.forEach(u => { u.pos = R.freeCell(run, DATA.units[u.id].row); });
}
// 昇格先は、回復役がいなければ回復、あとは好みで(ランごとに決まる)
function promoteAll(run) {
  for (const u of run.units) while (R.canPromote(u)) {
    const n = DATA.units[u.id].next, has = run.units.some(x => ['healer', 'bishop'].includes(x.id));
    R.promote(run, u.uid, n.includes('healer') && !has ? 'healer' : n[(run.seed + u.uid) % n.length]);
  }
}
// 控えを、同じ系統か、昇格が近い仲間に吸収させる
function feed(run, keep) {
  arrange(run);
  let b;
  while (R.field(run).length >= C.maxField && (b = R.bench(run)).length > keep) {
    const food = b.sort((x, y) => score(x) - score(y))[0], f = R.field(run);
    const t = f.filter(u => lineOf(u) === lineOf(food)).sort((x, y) => y.lv - x.lv)[0] ||
      f.sort((x, y) => { const g = u => { const n = R.promoteLevel(u); return n === null ? 99 : Math.max(0, n - u.lv); }; return g(x) - g(y); })[0];
    if (!R.absorb(run, t.uid, food.uid)) R.sell(run, food.uid);
    promoteAll(run); arrange(run);
  }
}
function shop(run) {
  if (run.shop.core && run.gold >= R.price(run, C.corePrice) + 100) R.buyCore(run);
  const good = ['tome', 'book', 'power', 'life', 'speed', 'stone', 'plate', 'whistle', 'hammer', 'barrel', 'banner'];
  run.shop.items.forEach((s, i) => {
    if (!good.includes(s.id) || run.gold < R.price(run, DATA.items[s.id].price) + 60 || R.itemBlock(run, i)) return;
    const f = R.field(run).sort((a, b) => score(b) - score(a)), u = s.id === 'life' || s.id === 'plate' ? f.find(x => DATA.units[x.id].skill.taunt) || f[0] : f[0];
    R.buyItem(run, i, u && u.uid); promoteAll(run);
  });
}
function prepare(run) {
  if (run.corePick) { const w = ['forge', 'wall', 'mentor', 'twin', 'oil', 'laugh', 'vault']; R.takeCore(run, w.find(id => run.corePick.includes(id)) || run.corePick[0]); }
  while (!R.spinBlock(run) && R.spinCost(run) <= 200) {
    R.spin(run);
    let o; while ((o = R.nudgeOptions(run).sort((a, b) => b.hits.length - a.hits.length)[0])) if (!R.nudge(run, o.reel, o.dir)) break;
    feed(run, 2);
  }
  shop(run); feed(run, 0); arrange(run);
}

function playRun(seed, log, perks) {
  const run = R.create(seed, false, perks);
  while (!run.over) {
    prepare(run);
    const b = G.Battle.runToEnd(R.startBattle(run)), res = R.finish(run, b);
    if (log) log(run, b, res);
  }
  return run;
}
module.exports = { arrange, prepare, playRun, score };
