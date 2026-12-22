// ゲーム本体のルールを、画面なしで読み込む
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
for (const f of ['data/config.js', 'data/units.js', 'data/traits.js', 'data/enemies.js', 'data/waves.js', 'js/run.js', 'js/battle.js'])
  vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });

// 普通の人くらいの判断をする自動プレイ
const ROLE = { ikari: 1.25, hokiri: 1.1, shibuki: 1.1, hidane: 1.1, shinju: 1.05, kane: 0.95 };
function score(u) { return ROLE[u.id] * (u.roll.hp + u.roll.atk + u.roll.rate) / 3 * (1 + 0.3 * (u.lv - 1)); }

function arrange(run) {
  const left = run.units.slice().sort((a, b) => score(b) - score(a)), team = [];
  const take = f => { const i = left.findIndex(f); if (i >= 0 && team.length < DATA.config.maxField) team.push(left.splice(i, 1)[0]); };
  take(u => u.id === 'ikari'); take(u => u.id === 'hokiri'); take(u => u.id === 'shinju');
  while (left.length && team.length < DATA.config.maxField) {
    // 同じ仲間ばかりにならないように選ぶ
    left.sort((a, b) => score(b) * 0.85 ** team.filter(t => t.id === b.id).length - score(a) * 0.85 ** team.filter(t => t.id === a.id).length);
    team.push(left.shift());
  }
  run.units.forEach(u => { u.pos = null; });
  team.forEach(u => { u.pos = G.Run.freeCell(run, DATA.units[u.id].row); });
}

function prepare(run) {
  const wilds = () => { while (run.wildChoices) {
    const want = ['ikari', 'shinju', 'hokiri', 'shibuki', 'hidane', 'kane'].find(id => !run.units.some(u => u.id === id)) || 'shibuki';
    G.Run.chooseWild(run, want); } };
  const trim = () => { while (run.units.length > 10) {
    arrange(run); const w = G.Run.bench(run).sort((a, b) => score(a) - score(b))[0]; G.Run.sell(run, w.uid); } };
  while (!G.Run.spinBlock(run) && G.Run.spinCost(run) <= 250) {
    G.Run.spin(run); wilds();
    const o = G.Run.nudgeOptions(run).sort((a, b) => b.hits.length - a.hits.length)[0];
    if (o) { G.Run.nudge(run, o.reel, o.dir); wilds(); }
    trim();
  }
  arrange(run);
}

function playRun(seed, log) {
  const run = G.Run.create(seed);
  while (!run.over) {
    prepare(run);
    const b = G.Battle.runToEnd(G.Run.startBattle(run));
    const res = G.Run.finish(run, b);
    if (log) log(run, b, res);
  }
  return run;
}
module.exports = { arrange, prepare, playRun, score };
