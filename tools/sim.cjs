// 自動プレイ。使い方: node tools/sim.cjs 1000
const { playRun } = require('./load.cjs'); const N = +process.argv[2] || 1000, L = DATA.config.lastWave;
let clear = 0, sum = 0, max = 0; const end = Array(L + 1).fill(0), t = end.slice(), n = end.slice(), loss = end.slice(), tier = [0, 0, 0, 0], use = {}, win = {};
for (let s = 1; s <= N; s++) {
  let last; const r = playRun(s * 101, (run, b, res) => { t[res.wave] += b.t; n[res.wave]++; loss[res.wave] += b.passed; max = Math.max(max, b.t); last = run; });
  const ok = r.over === 'clear'; if (ok) clear++; else end[r.wave]++; sum += r.wave;
  for (const u of G.Run.field(r)) { tier[DATA.units[u.id].tier]++; use[u.id] = (use[u.id] || 0) + 1; if (ok) win[u.id] = (win[u.id] || 0) + 1; }
}
console.log(`${N}回 クリア率 ${(clear / N * 100).toFixed(1)}% 平均到達 ${(sum / N).toFixed(2)} 最長戦闘 ${max.toFixed(0)}秒`);
for (let w = 1; w <= L; w++) console.log(`W${w} 終了 ${(end[w] / N * 100).toFixed(1)}%  平均${(t[w] / n[w]).toFixed(1)}秒  平均通過 ${(loss[w] / n[w]).toFixed(2)}`);
console.log('最後の編成 1星/2星/3星:', tier.slice(1).map(x => (x / N).toFixed(1)).join(' / '), '体');
if (process.argv[3]) console.log(Object.keys(use).sort((a, b) => use[b] - use[a]).map(k => `${DATA.units[k].name} ${use[k]}体 勝${(100 * (win[k] || 0) / use[k]).toFixed(0)}%`).join(' / '));
