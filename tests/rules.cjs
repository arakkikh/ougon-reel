// ルールの確認。約束した決まりが守られているかを調べる
const T = require('../tools/load.cjs'), assert = require('assert');
const N = 3000; let hit = 0, spins = 0, nudgeable = 0;
for (let s = 1; s <= N; s++) {
  const run = G.Run.create(s); let firstHit = 0, missRow = 0;
  assert.equal(G.Run.evaluate(run.grid).length, 0);
  for (let i = 1; i <= 3; i++) {
    assert.equal(G.Run.spinCost(run), 50 + 50 * i);
    const r = G.Run.spin(run); assert(r); while (run.wildChoices) G.Run.chooseWild(run, 'senshi');
    if (r.hits.length && !firstHit) firstHit = i;
  }
  assert(firstHit, '最初の3回で揃わなかった'); assert.equal(run.gold, 50); assert.equal(G.Run.spinBlock(run), 'お金が足りません');
  // 救済: 4回以上連続で外れない
  run.gold = 1e9;
  for (let i = 0; i < 30; i++) {
    const want = run.miss >= 3; const r = G.Run.spin(run);
    while (run.wildChoices) G.Run.chooseWild(run, 'kihei'); run.units.length = 1;
    if (want) assert(r.hits.length); else { spins++; if (r.hits.length) hit++; if (G.Run.nudgeOptions(run).length) nudgeable++; }
    missRow = r.hits.length ? 0 : missRow + 1; assert(missRow <= 3);
  }
}
console.log('OK 出目の保証 | 1回で揃う率', (hit / spins * 100).toFixed(1) + '%', '| ナッジで揃う率', (nudgeable / spins * 100).toFixed(1) + '%');
{ // ナッジ: 予告どおり揃い、1ウェーブ1回だけ
  let c = 0; for (let s = 1; s < 400; s++) { const run = G.Run.create(s); G.Run.spin(run); while (run.wildChoices) G.Run.chooseWild(run, 'kihei');
    const o = G.Run.nudgeOptions(run)[0]; if (!o) continue; const before = run.units.length;
    const r = G.Run.nudge(run, o.reel, o.dir); assert.deepEqual(r.hits, o.hits); assert.equal(run.miss, 0);
    assert.equal(run.units.length + run.wildChoices, before + o.hits.length); assert.equal(G.Run.nudgeOptions(run).length, 0); c++; }
  console.log('OK ナッジ', c, '例'); }
{ // 再開: 保存した状態から同じ結果になる
  const a = G.Run.create(42), save = JSON.stringify(a); const b = JSON.parse(save);
  const f = r => { T.prepare(r); const x = G.Battle.runToEnd(G.Run.startBattle(r)); G.Run.finish(r, x); return JSON.stringify(r); };
  assert.equal(f(a), f(b)); console.log('OK 再開しても同じ結果'); }
{ // ライフ: 通り抜けた数だけ減る。強敵・ボスは負けると即終了
  const mk = (w, l) => { const r = G.Run.create(1); r.wave = w; r.lives = l; G.Run.summon(r, 'kihei'); return r; };
  let r = mk(3, 3); G.Run.finish(r, { result: 'win', passed: 1 }); assert.equal(r.lives, 2); assert.equal(r.wave, 4); assert.equal(r.spins, 0);
  r = mk(3, 3); G.Run.finish(r, { result: 'lose', passed: 2 }); assert.equal(r.lives, 1); assert.equal(r.gold, 660);
  r = mk(3, 3); G.Run.finish(r, { result: 'lose', passed: 3 }); assert.equal(r.over, 'lose');
  r = mk(5, 3); G.Run.finish(r, { result: 'lose', passed: 1 }); assert.equal(r.over, 'lose');
  r = mk(10, 3); G.Run.finish(r, { result: 'win', passed: 0 }); assert.equal(r.over, 'clear');
  console.log('OK ライフと終了条件'); }
{ // 配置: 7体目は控え、入れ替え、最後の1体は売れない
  const r = G.Run.create(5); for (let i = 0; i < 8; i++) G.Run.summon(r, 'kettou');
  assert.equal(G.Run.field(r).length, 6); const [f] = G.Run.field(r), [q] = G.Run.bench(r), p = f.pos;
  G.Run.move(r, q.uid, p); assert.equal(q.pos, p); assert.equal(f.pos, null);
  const free = [...Array(12).keys()].find(i => !r.units.some(u => u.pos === i)); assert(G.Run.move(r, f.uid, free));
  while (r.units.length > 1) assert.equal(G.Run.sell(r, r.units[0].uid), null); assert(G.Run.sell(r, r.units[0].uid));
  console.log('OK 配置と売却'); }
{ // 6系統: 1体だけでも第1ウェーブに勝て、技が働く
  for (const id in DATA.units) { let win = 0, t = 0; for (let s = 1; s <= 200; s++) { const r = G.Run.create(s * 7); const u = G.Run.summon(r, id);
      assert.equal(Math.floor(u.pos / 4), { front: 0, mid: 1, back: 2 }[DATA.units[id].row]);
      const b = G.Battle.runToEnd(G.Run.startBattle(r)); win += b.result === 'win' && !b.passed; t += b.t; }
    console.log((win >= 190 ? 'OK ' : '要調整 ') + DATA.units[id].name, '単独勝率', win / 2 + '%', (t / 200).toFixed(1) + '秒'); }
  const ev = (id, k) => { const r = G.Run.create(1); r.wave = 4; for (let i = 0; i < 3; i++) G.Run.summon(r, id); const b = G.Run.startBattle(r); let n = 0; while (!b.result) { G.Battle.step(b); n += b.events.filter(e => k(e)).length; b.events.length = 0; } return n; };
  assert(ev('yari', e => e.k === 'thrust')); assert(ev('kihei', e => e.kind === 'smash') >= 3); assert(ev('mahou', e => e.kind === 'magic')); assert(ev('senshi', e => e.k === 'shield')); console.log('OK 系統ごとの技'); }
