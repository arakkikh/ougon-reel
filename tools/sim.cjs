// 自動プレイ。使い方: node tools/sim.cjs 回数 [永続強化の割合0〜1] 。時間を縮めるため、いくつかに分けて同時に動かす
const { fork } = require('child_process'), os = require('os');
const N = +process.argv[2] || 1000, rate = +process.argv[3] || 0, part = process.argv[4];
if (part === undefined) {
  const P = Math.max(1, Math.min(6, os.cpus().length - 2)), all = []; let left = P;
  for (let i = 0; i < P; i++) fork(__filename, [N, rate, i + '/' + P], { env: { ...process.env } }).on('message', m => { all.push(m); }).on('exit', c => { if (c) { console.log('失敗', c); process.exitCode = 1; } if (--left === 0) report(all); });
} else {
  const { playRun } = require('./load.cjs'), [i, P] = part.split('/').map(Number), C = DATA.config, T = JSON.parse(process.env.TUNE || '{}');
  for (const k in T) if (k === 'foe') for (const e in T.foe) Object.assign(DATA.enemies[e], T.foe[e]); else C[k] = T[k];
  const perks = {}; if (rate) for (const id in DATA.perks) perks[id] = Math.round(DATA.perks[id].cost.length * rate);
  if (process.env.DROP) delete perks[process.env.DROP];
  const L = C.lastWave, m = { n: 0, clear: 0, sum: 0, max: 0, pts: 0, end: Array(L + 1).fill(0), t: Array(L + 1).fill(0), c: Array(L + 1).fill(0), p: Array(L + 1).fill(0), lv: 0, top: 0, k: 0, use: {}, win: {} };
  for (let s = i + 1; s <= N; s += P) {
    const r = playRun(s * 101, (run, b, res) => { m.t[res.wave] += b.t; m.c[res.wave]++; m.p[res.wave] += b.passed; m.max = Math.max(m.max, b.t); }, perks), ok = r.over === 'clear';
    m.n++; m.sum += r.wave; m.pts += G.Run.points(r); if (ok) m.clear++; else m.end[r.wave]++;
    const f = G.Run.field(r); m.top += Math.max(...f.map(u => u.lv)); for (const u of f) { m.lv += u.lv; m.k++; m.use[u.id] = (m.use[u.id] || 0) + 1; if (ok) m.win[u.id] = (m.win[u.id] || 0) + 1; }
  }
  process.send(m);
}
function report(all) {
  if (!all.length) return;
  const add = (a, b) => { for (const k in b) if (typeof b[k] === 'object') a[k] = add(a[k] || (Array.isArray(b[k]) ? [] : {}), b[k]); else a[k] = k === 'max' ? Math.max(a[k] || 0, b[k]) : (a[k] || 0) + b[k]; return a; };
  const m = all.reduce(add, {}), n = m.n, names = process.env.BRIEF;
  console.log(`${n}回 永続強化${rate * 100}% クリア率 ${(m.clear / n * 100).toFixed(1)}% 平均到達 ${(m.sum / n).toFixed(2)} 平均勲章 ${(m.pts / n).toFixed(0)} 最長戦闘 ${m.max.toFixed(0)}秒 最後のLv 平均${(m.lv / m.k).toFixed(0)} 最高${(m.top / n).toFixed(0)}`);
  console.log('終了 ' + m.end.map((e, w) => e ? `W${w}:${(e / n * 100).toFixed(1)}%` : '').filter(Boolean).join(' '));
  if (names) return;
  console.log('平均秒 ' + m.t.map((t, w) => m.c[w] ? `W${w}:${(t / m.c[w]).toFixed(0)}` : '').filter(Boolean).join(' '));
}
