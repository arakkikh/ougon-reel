// 自動プレイ。時間を縮めるため、いくつかに分けて同時に動かす
// 使い方: node tools/sim.cjs 回数 ステージ番号 難易度 解放する項目の数 / node tools/sim.cjs 人数 campaign
const { fork } = require('child_process'), os = require('os');
const [N, stage, mode, open, part] = [+process.argv[2] || 100, process.argv[3] || '0', process.argv[4] || 'easy', +process.argv[5] || 0, process.argv[6]];
if (part === undefined) {
  const P = Math.max(1, Math.min(+process.env.PROC || 8, os.cpus().length - 2, N)), all = []; let left = P;
  for (let i = 0; i < P; i++) fork(__filename, [N, stage, mode, open, i + '/' + P]).on('message', m => { all.push(...m); }).on('exit', c => { if (c) process.exitCode = 1; if (--left === 0) report(all); });
} else {
  const { playRun, campaign } = require('./load.cjs'), [i, P] = part.split('/').map(Number), T = JSON.parse(process.env.TUNE || '{}'), out = [];
  for (const k in T) if (k === 'foe') for (const e in T.foe) Object.assign(DATA.enemies[e], T.foe[e]); else if (k === 'power') T.power.forEach((p, q) => { DATA.stages[q].power = p; }); else if (k === 'tune') for (const e in T.tune) DATA.stages[e].tune = T.tune[e]; else if (k === 'modes') for (const e in T.modes) Object.assign(DATA.modes[e], T.modes[e]); else DATA.config[k] = T[k];
  // 安い順に open 個を解放した状態
  const skills = {}; for (let k = 0; k < open; k++) { const id = Object.keys(DATA.tree).filter(x => !skills[x] && (!DATA.tree[x].from || skills[DATA.tree[x].from])).sort((a, b) => DATA.tree[a].cost - DATA.tree[b].cost)[0]; if (id) skills[id] = 1; }
  for (let s = i + 1; s <= N; s += P) {
    if (stage === 'campaign') { const log = []; const r = campaign(s, 150, (n, k, run, meta) => { if (run.over === 'clear') log.push([n, k, Object.keys(meta.skills).length]); }); out.push({ runs: r.runs, log, n: Object.keys(r.meta.skills).length }); continue; }
    let max = 0; const t = {}; let get = 0; const r = playRun(s * 101, { stage: +stage, mode, skills, stop: 80, machine: process.env.MACHINE }, (run, b, res) => { max = Math.max(max, b.t); t[res.wave] = b.t; if (res.win) get += G.Run.crystalsFor(run, res.wave, false); });
    out.push({ ok: r.over === 'clear', w: r.wave, max, t, get, lv: G.Run.field(r).reduce((a, u) => Math.max(a, u.lv), 0) });
  }
  process.send(out);
}
function report(all) {
  const n = all.length, avg = f => all.reduce((a, x) => a + f(x), 0) / n;
  if (stage === 'campaign') {
    console.log(`${n}人 全18種クリアまで 平均${avg(x => x.runs).toFixed(0)}回 (解放 平均${avg(x => x.n).toFixed(0)}項目)`); const by = {};
    for (const x of all) for (const [r, k, s] of x.log) (by[k] = by[k] || []).push([r, s]);
    console.log(Object.keys(by).sort((a, b) => by[a].reduce((q, x) => q + x[0], 0) / by[a].length - by[b].reduce((q, x) => q + x[0], 0) / by[b].length).map(k => `${k}:${(by[k].reduce((q, x) => q + x[0], 0) / by[k].length).toFixed(0)}回目/項目${(by[k].reduce((q, x) => q + x[1], 0) / by[k].length).toFixed(0)}${by[k].length < n ? '(' + by[k].length + '人)' : ''}`).join(' ')); return;
  }
  const end = {}; for (const x of all) if (!x.ok) end[x.w] = (end[x.w] || 0) + 1; const waves = [...new Set(all.flatMap(x => Object.keys(x.t)))].map(Number).sort((a, b) => a - b);
  console.log(`ステージ${+stage + 1} ${mode} 項目${open} ${n}回 クリア率 ${(avg(x => +x.ok) * 100).toFixed(1)}% 平均到達 ${avg(x => x.w).toFixed(1)} クリスタル ${avg(x => x.get).toFixed(0)} 最長 ${Math.max(...all.map(x => x.max)).toFixed(0)}秒 最高Lv ${avg(x => x.lv).toFixed(0)} | 終了 ${Object.keys(end).map(w => 'W' + w + ':' + (end[w] / n * 100).toFixed(0)).join(' ')}`);
  if (!process.env.BRIEF) console.log('平均秒 ' + waves.map(w => { const a = all.filter(x => x.t[w]); return 'W' + w + ':' + (a.reduce((q, x) => q + x.t[w], 0) / a.length).toFixed(0); }).join(' '));
}
