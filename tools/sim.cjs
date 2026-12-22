// 自動プレイ。使い方: node tools/sim.cjs 1000
const { playRun } = require('./load.cjs'); const N = +process.argv[2] || 1000, L = DATA.config.lastWave;
let clear = 0, sum = 0; const end = Array(L + 1).fill(0), t = Array(L + 1).fill(0), n = Array(L + 1).fill(0), loss = Array(L + 1).fill(0); let max = 0;
for (let s = 1; s <= N; s++) { const r = playRun(s * 101, (run, b, res) => { t[res.wave] += b.t; n[res.wave]++; loss[res.wave] += b.passed; max = Math.max(max, b.t); });
  if (r.over === 'clear') clear++; else end[r.wave]++; sum += r.wave; }
console.log(`${N}回 クリア率 ${(clear / N * 100).toFixed(1)}% 平均到達 ${(sum / N).toFixed(2)} 最長戦闘 ${max.toFixed(0)}秒`);
for (let w = 1; w <= L; w++) console.log(`W${w} 終了 ${(end[w] / N * 100).toFixed(1)}%  平均${(t[w] / n[w]).toFixed(1)}秒  平均通過 ${(loss[w] / n[w]).toFixed(2)}`);
