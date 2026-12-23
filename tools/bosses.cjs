// ボスへの効き方を測る。同じ隊に、同じ刻印をV(またはI)で全員に付けて戦わせる
// 使い方: node tools/bosses.cjs 毒の効き(省略すると今の設定) 回数
require('./load.cjs'); const R = G.Run, B = G.Battle, N = +process.argv[3] || 60; if (process.env.KNOCK) [DATA.markBig.knock, DATA.markStagger] = process.env.KNOCK.split(',').map(Number); const ONE = process.env.ONE; if (process.argv[2] && process.argv[2] !== '-') DATA.markBig.venom = +process.argv[2];
const TEAM = ['kishi', 'shogun', 'konoe', 'longbow', 'archhexer', 'bishop'], IDS = [null].concat(process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(DATA.marks).filter(i => DATA.marks[i].parts));
function fight(stage, mode, wave, lv, marks, seed) {
  const r = R.create(seed, { stage, mode }); r.wave = wave; r.units = [];
  TEAM.forEach((id, i) => { const u = R.forge(r, DATA.units[id].line); Object.assign(u, { id, lv, grade: undefined, trait: 'none', more: [], roll: { hp: 1, atk: 1, rate: 1 }, marks: marks(i), pos: [1, 2, 5, 9, 10, 8][i] }); r.units.push(u); });
  const b = B.create(r.units, wave, seed, r), boss = {}; let v = 0, all = 0, at = null;
  while (!b.result) { const big = new Map(b.list.filter(o => o.side === 'e' && o.size > 14).map(o => [o, o.hp])); B.step(b); for (const e of b.events) if (e.k === 'hit' && e.side === 'e' && e.kind === 'venom') { for (const o of big.keys()) if (o.id === e.to) v += e.n; } for (const [o, hp] of big) all += Math.max(0, hp - Math.max(0, o.hp)); b.events.length = 0; }
  return { win: b.result === 'win', v, all, t: b.t };
}
DATA.traits.none = { name: '-', text: '', fx: {} };
for (const [s, m, w] of [[0, 'normal', 20], [2, 'normal', 20], [3, 'hard', 30], [0, 'endless', 60]]) {
  // 刻印なしで3割くらい勝てるレベルを探す
  const rate = (lv, mk) => { let n = 0, v = 0, a = 0, t = 0; for (let i = 0; i < N; i++) { const q = fight(s, m, w, lv, mk, 100 + i * 7); n += q.win; v += q.v; a += q.all; t += q.t; } return [n / N, v / a, t / N]; };
  let lv = 5; while (lv < 400 && rate(lv, () => [])[0] < 0.3) lv = Math.ceil(lv * 1.05);
  console.log(DATA.stages[s].name, DATA.modes[m].name, 'W' + w, 'Lv' + lv, IDS.map(id => { const [n, v, t] = rate(lv, i => id && (!ONE || i == 3) ? [{ id, lv: 5 }] : []); return (id ? DATA.marks[id].name : 'なし') + ' ' + Math.round(n * 100) + '%' + (v ? '(毒' + Math.round(v * 100) + '%)' : '') + t.toFixed(0) + '秒'; }).join(' / '));
}
