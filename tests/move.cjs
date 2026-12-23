// 仲間の動き方: 前に出すぎない、抜けた敵は後ろの仲間に任せる、いなければ1体だけ戻る
const assert = require('assert'); require('../tools/load.cjs'); const R = G.Run, B = G.Battle;
function field(units, foes) {
  const r = R.create(3); r.units = []; for (const [id, pos] of units) Object.assign(R.summon(r, DATA.units[id].line), { id, lv: 1, pos, grade: undefined, more: [], marks: [], trait: Object.keys(DATA.traits)[0], roll: { hp: 1, atk: 1, rate: 1 } });
  const b = B.create(r.units, 1, 5, r); b.queue = [{ at: 1e9, id: 'goblin', k: 1 }]; b.hpK = b.atkK = 1; const us = b.list.filter(o => o.side === 'u');
  for (const u of us) Object.assign(u, { S: {}, tm: {}, fx: {}, hp: 1e6, max: 1e6 });
  const es = foes.map(([id, x, y, o]) => { B.spawn(b, id, x, y); return Object.assign(b.list[b.list.length - 1], { S: {}, tm: {}, fx: {} }, o); });
  return { b, us, es, run(sec, f) { for (let i = 0; i < sec * 20; i++) { B.step(b); if (f) f(); } } };
}
const T = {
  '前に出すぎない'() { const q = field([['senshi', 1], ['senshi', 2]], [['goblin', 20, 6, { speed: 0, hp: 1e9, max: 1e9 }]]); let far = 0; q.run(8, () => { for (const u of q.us) far = Math.max(far, u.hy - u.y); }); assert(far >= 10 && far <= B.ADVANCE + 2, '出た距離 ' + far); },
  '離れて撃つ敵には近づく'() { const q = field([['senshi', 1]], [['slinger', 21, 45, { speed: 0, range: 40, hp: 1e9, max: 1e9 }]]); q.run(8); assert(B.gap(q.us[0], q.es[0]) <= q.us[0].range + 1); },
  '敵が途切れても持ち場まで下がらない'() { const q = field([['senshi', 1], ['yumi', 9]], [['goblin', 20, 40, { speed: 0, hp: 1, max: 1 }]]); q.us[0].y = q.us[0].hy - 15; q.es[0].hp = 0; let back = 0, y = q.us[0].y; q.run(5, () => { back = Math.max(back, q.us[0].y - y); }); assert(back <= 1, '下がった ' + back); assert(q.us[1].hy - q.us[1].y >= 13, '後衛もついてくる'); },
  '後衛がいれば前衛は戻らない'() { const q = field([['senshi', 1], ['yumi', 9]], [['goblin', 21, 104, { hp: 20, max: 20, speed: 5 }]]); q.us[1].y = q.us[1].hy; const s = q.us[0]; s.y = 70; s.range = 5; const y = s.y; q.run(2); assert(s.y <= y + 1.5, '戻った ' + (s.y - y)); },
  '後衛がいなければ、1体だけ戻る'() { const q = field([['senshi', 0], ['senshi', 1], ['senshi', 3]], [['thief', 21, 108, { speed: 1, hp: 1e6, max: 1e6 }]]); const y = q.us.map(u => u.y); q.run(1); assert.equal(q.us.filter((u, i) => u.y > y[i] + 3).length, 1); },
  '後衛が途中で倒れたら、1体が戻る'() { const q = field([['senshi', 1], ['senshi', 2], ['yumi', 9]], [['goblin', 21, 100, { speed: 0, hp: 100, max: 100, atk: 0, def: 0 }]]); const m = q.us[2]; q.us.forEach(u => { u.range = Math.min(u.range, 40); }); m.atk = 40; m.cd = 1e9; const y = q.us.slice(0, 2).map(u => (u.y = 67, u.range = 5, u.y)); q.run(0.5); assert(q.us.slice(0, 2).every((u, i) => u.y <= y[i] + 1), '倒れる前は戻らない'); m.hp = 0; q.run(1.5); assert.equal(q.us.slice(0, 2).filter((u, i) => u.y > y[i] + 3).length, 1); },
  '後衛を狙う敵は、後衛が倒す'() { const q = field([['senshi', 1], ['yumi', 9]], [['bat', 21, 40]]); let y = 0, m = 1e9; q.run(12, () => { m = Math.min(m, q.us[0].y); y = Math.max(y, q.us[0].y - m); }); assert.equal(q.es[0].hp <= 0, true); assert(y <= 16, '前衛が大きく下がった ' + y); },
  '届く敵は、後ろにいても攻撃する'() { const q = field([['senshi', 1]], [['goblin', 21, 90, { speed: 0, hp: 1e6, max: 1e6 }]]); q.run(3); assert(q.es[0].hp < 1e6); },
  'ボスには全員で向かう'() { const q = field([['senshi', 1], ['senshi', 2], ['yumi', 9]], [['treant', 28, 10, { hp: 1e6, max: 1e6 }]]); const hit = new Set(); q.run(25, () => { for (const e of q.b.events) if (e.k === 'hit' && q.us.some(u => u.id === e.from)) hit.add(e.from); q.b.events.length = 0; }); assert.equal(hit.size, 3); },
};
let ng = 0; for (const k in T) try { T[k](); console.log('OK ' + k); } catch (e) { ng++; console.log('NG ' + k + ' ' + e.message.split('\n')[0]); } process.exit(ng ? 1 : 0);
