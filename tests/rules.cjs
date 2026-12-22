// ルールの確認。約束した決まりが守られているかを調べる
const T = require('../tools/load.cjs'), assert = require('assert');
const N = 3000; let hit = 0, spins = 0, nudgeable = 0;
for (let s = 1; s <= N; s++) {
  const run = G.Run.create(s); let firstHit = 0, missRow = 0;
  assert.equal(G.Run.evaluate(run.grid).length, 0);
  for (let i = 1; i <= 3; i++) {
    assert.equal(G.Run.spinCost(run), 50 + 50 * i);
    const r = G.Run.spin(run); assert(r);
    if (r.hits.length && !firstHit) firstHit = i;
  }
  assert(firstHit, '最初の3回で揃わなかった'); assert.equal(run.gold, 50); assert.equal(G.Run.spinBlock(run), 'お金が足りません');
  // 救済: 4回以上連続で外れない
  run.gold = 1e9;
  for (let i = 0; i < 30; i++) {
    const want = run.miss >= 3; const r = G.Run.spin(run); run.units.length = 1;
    if (want) assert(r.hits.length); else { spins++; if (r.hits.length) hit++; if (G.Run.nudgeOptions(run).length) nudgeable++; }
    missRow = r.hits.length ? 0 : missRow + 1; assert(missRow <= 3);
  }
}
console.log('OK 出目の保証 | 1回で揃う率', (hit / spins * 100).toFixed(1) + '%', '| ナッジで揃う率', (nudgeable / spins * 100).toFixed(1) + '%');
{ // ナッジ: 予告どおり揃い、1ウェーブ1回だけ
  let c = 0; for (let s = 1; s < 400; s++) { const run = G.Run.create(s); G.Run.spin(run);
    const o = G.Run.nudgeOptions(run)[0]; if (!o) continue; const before = run.units.length;
    const r = G.Run.nudge(run, o.reel, o.dir); assert.deepEqual(r.hits, o.hits); assert.equal(run.miss, 0);
    assert.equal(run.units.length, before + o.hits.length); assert.equal(G.Run.nudgeOptions(run).length, 0); c++; }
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
  r = mk(30, 3); G.Run.finish(r, { result: 'win', passed: 0 }); assert.equal(r.over, 'clear');
  console.log('OK ライフと終了条件'); }
{ // 配置: 7体目は控え、入れ替え、最後の1体は売れない
  const r = G.Run.create(5); for (let i = 0; i < 8; i++) G.Run.summon(r, 'kettou');
  assert.equal(G.Run.field(r).length, 6); const [f] = G.Run.field(r), [q] = G.Run.bench(r), p = f.pos;
  G.Run.move(r, q.uid, p); assert.equal(q.pos, p); assert.equal(f.pos, null);
  const free = [...Array(12).keys()].find(i => !r.units.some(u => u.pos === i)); assert(G.Run.move(r, f.uid, free));
  while (r.units.length > 1) assert.equal(G.Run.sell(r, r.units[0].uid), null); assert(G.Run.sell(r, r.units[0].uid));
  console.log('OK 配置と売却'); }
{ // 6系統: 1体だけでも第1ウェーブに勝て、技が働く
  for (const id of G.Run.firsts()) { let win = 0, t = 0; for (let s = 1; s <= 200; s++) { const r = G.Run.create(s * 7); const u = G.Run.summon(r, id);
      assert.equal(Math.floor(u.pos / 4), { front: 0, mid: 1, back: 2 }[DATA.units[id].row]);
      const b = G.Battle.runToEnd(G.Run.startBattle(r)); win += b.result === 'win' && !b.passed; t += b.t; }
    console.log((win >= 190 ? 'OK ' : '要調整 ') + DATA.units[id].name, '単独勝率', win / 2 + '%', (t / 200).toFixed(1) + '秒'); }
  const ev = (id, k) => { const r = G.Run.create(1); r.wave = 4; for (let i = 0; i < 3; i++) G.Run.summon(r, id); const b = G.Run.startBattle(r); let n = 0; while (!b.result) { G.Battle.step(b); n += b.events.filter(e => k(e)).length; b.events.length = 0; } return n; };
  assert(ev('yari', e => e.k === 'thrust')); assert(ev('kihei', e => e.kind === 'smash') >= 3); assert(ev('mahou', e => e.kind === 'magic')); assert(ev('senshi', e => e.k === 'shield')); console.log('OK 系統ごとの技'); }
{ // 吸収: 同じ系統は2倍。表示した数値と実際が一致し、食べられた仲間は消える
  const r = G.Run.create(3), a = G.Run.summon(r, 'yari'), b = G.Run.summon(r, 'yari'), c = G.Run.summon(r, 'yumi');
  assert.equal(G.Run.absorbGain(r, a, b), 2); assert.equal(G.Run.absorbGain(r, a, c), 1);
  const pre = G.Run.stats({ ...a, lv: a.lv + 2 }, r); G.Run.absorb(r, a.uid, b.uid); assert.deepEqual(G.Run.stats(a, r), pre); assert.equal(r.units.length, 2);
  assert.equal(G.Run.canPromote(a), false); a.lv = 5; assert(G.Run.canPromote(a)); assert(!G.Run.promote(r, a.uid, 'konoe')); assert(G.Run.promote(r, a.uid, 'raider')); assert.equal(G.Run.canPromote(a), false);
  a.lv = 12; assert(G.Run.promote(r, a.uid, 'muhou')); assert.equal(G.Run.promoteLevel(a), null); console.log('OK 吸収と昇格'); }
{ // 職業の一覧: 1星は2択、2星は1本道、陣営は指定どおり
  const F = { empire: '兵士 騎士 槍衛兵 近衛兵 突撃兵 重騎兵 皇帝 剣聖帝 ベテラン 将軍', outlaw: '海賊 海賊王 略奪者 無法者 斧騎兵 無法騎兵', holy: '癒術師 大司祭', forest: 'クロスボウ兵 長弓兵 巡察者 名射手', tribe: '呪術師 大呪術師' };
  for (const f in F) assert.deepEqual(Object.values(DATA.units).filter(u => u.faction === f).map(u => u.name).sort(), F[f].split(' ').sort());
  for (const u of Object.values(DATA.units)) { assert.equal(u.next.length, [2, 1, 0][u.tier - 1]); for (const n of u.next) assert(DATA.units[n].line === u.line && DATA.units[n].tier === u.tier + 1); }
  assert.equal(Object.keys(DATA.units).length, 35); assert.equal(Object.keys(DATA.items).length, 15); assert.equal(Object.keys(DATA.cores).length, 10); console.log('OK 職業・陣営・道具・コアの一覧'); }
{ // 道化師: ジョーカー3つで来て、Lv8とLv18で昇格
  const r = G.Run.create(1); const [u] = G.Run.award(r, [{ line: 0, sym: 'wild' }]); assert.equal(u.id, 'doukeshi'); u.lv = 7; assert(!G.Run.canPromote(u)); u.lv = 8; assert(G.Run.promote(r, u.uid, 'ferret')); u.lv = 17; assert(!G.Run.canPromote(u)); u.lv = 18; assert(G.Run.canPromote(u)); console.log('OK 道化師'); }
{ // 陣営: 出撃中だけ数える。2体と4体で変わる
  const r = G.Run.create(1), ids = ['kishi', 'konoe', 'koutei', 'heavycav', 'bishop', 'healer']; ids.forEach(i => G.Run.summon(r, i));
  let f = G.Battle.factions(G.Run.field(r)); assert.equal(f.find(x => x.id === 'empire').step.n, 4); assert.equal(f.find(x => x.id === 'holy').step.n, 2);
  r.units[0].pos = null; f = G.Battle.factions(G.Run.field(r)); assert.equal(f.find(x => x.id === 'empire').step.n, 2); console.log('OK 陣営ボーナス'); }
{ // 全35職が戦え、上の星ほど強い
  const pow = id => { let k = 0; for (let s = 1; s <= 25; s++) { const r = G.Run.create(s); r.wave = 8; for (let i = 0; i < 2; i++) { const u = G.Run.summon(r, id); u.lv = 6; } const b = G.Battle.runToEnd(G.Run.startBattle(r)); k += b.kills / b.total + (b.result === 'win' ? 1 : 0); } return k / 25; };
  const weak = []; for (const id in DATA.units) for (const n of DATA.units[id].next) { const a = pow(id), b = pow(n); if (b < a - 0.05) weak.push(DATA.units[id].name + a.toFixed(2) + '→' + DATA.units[n].name + b.toFixed(2)); }
  console.log('OK 全職の戦闘', weak.length ? '| 単独では伸びない昇格: ' + weak.join(', ') : ''); }
{ // 道具15種とコア10種がすべて使える
  for (const id in DATA.items) { const r = G.Run.create(9); r.gold = 5000; const u = G.Run.summon(r, 'yumi'); G.Run.summon(r, 'yari'); r.lives = 1; r.shop.items[0] = { id, sold: false }; const before = JSON.stringify([r.units, r.next, r.nudgeLeft, r.lives]);
    assert.equal(G.Run.buyItem(r, 0, u.uid), null, id); assert.equal(r.gold, 5000 - DATA.items[id].price); assert.equal(G.Run.buyItem(r, 0, u.uid), '売り切れです'); if (id !== 'stone') assert.notEqual(JSON.stringify([r.units, r.next, r.nudgeLeft, r.lives]), before, id); }
  let r = G.Run.create(9); r.gold = 5000; r.next.joker = true; r.next.sure = true; const s = G.Run.spin(r); assert.equal(s.grid[1][2], 'wild'); assert(s.hits.length); assert(!r.next.joker && !r.next.sure);
  for (const id in DATA.cores) { const q = G.Run.create(4); G.Run.summon(q, 'yumi'); const c0 = G.Run.spinCost(q), a = JSON.stringify([c0, G.Run.weights(q), q.nudgeLeft, G.Run.stats(q.units[0], q), G.Run.core(q, 'interest'), G.Run.core(q, 'absorb')]); G.Run.addCore(q, id); assert.notEqual(JSON.stringify([G.Run.spinCost(q), G.Run.weights(q), q.nudgeLeft, G.Run.stats(q.units[0], q), G.Run.core(q, 'interest'), G.Run.core(q, 'absorb')]), a, id); }
  r = G.Run.create(2); r.wave = 5; G.Run.summon(r, 'yumi'); G.Run.finish(r, { result: 'win', passed: 0 }); assert.equal(r.corePick.length, 3); assert(G.Run.takeCore(r, r.corePick[1])); assert.equal(r.cores.length, 1); console.log('OK 道具とコア'); }
{ // 敵は必ず画面の右端の外から出る(ボスが呼ぶ手下を除く)。現れた瞬間の位置を調べる
  const org = G.Battle.spawn; let n = 0, calling = false; const timed = G.Battle.timed;
  G.Battle.timed = (...a) => { calling = true; timed(...a); calling = false; };
  G.Battle.spawn = (b, id, x, y) => { if (!calling) { n++; assert(y <= G.Battle.EDGE - 10, '途中から出た ' + id + y); } org(b, id, x, y); };
  for (let w = 1; w <= 36; w++) { const r = G.Run.create(w); r.wave = w; G.Run.summon(r, 'kihei'); G.Battle.runToEnd(G.Run.startBattle(r)); }
  G.Battle.spawn = org; G.Battle.timed = timed; console.log('OK 敵は奥から出る', n + '体'); }
{ // ウェーブとステージ: 5の倍数は強敵、10の倍数はボス。無限モードでも続く
  for (let n = 1; n <= 75; n++) { const w = G.Run.wave(n); assert.equal(w.type, n % 10 === 0 ? 'boss' : n % 5 === 0 ? 'strong' : 'normal', 'W' + n); for (const g of w.groups) assert(DATA.enemies[g[0]], g[0]); }
  assert.equal([1, 5, 6, 11, 16, 21, 26, 30, 31].map(n => G.Run.stage(n).name).join(), '森,森,洞窟,荒野,遺跡,灼熱の地獄,異空間,異空間,森');
  for (let n = 2; n < 80; n++) for (const k of ['enemyHp', 'enemyAtk']) assert(G.Battle.growth(DATA.config[k], n) > G.Battle.growth(DATA.config[k], n - 1)); console.log('OK ウェーブとステージ'); }
{ // 覚醒: Lv30/60/100で1つずつ増え、すべて戦闘で効く
  for (const id in DATA.units) { const r = G.Run.create(5), u = G.Run.summon(r, id); u.trait = 'hiroi'; let before = null;
    for (const [lv, n] of [[29, 0], [30, 1], [59, 1], [60, 2], [99, 2], [100, 3]]) { u.lv = lv; assert.equal(G.Run.awakened(u).length, n); if (n && DATA.awakenLevels.includes(lv)) { const s = G.Run.stats(u), S = JSON.stringify([G.Battle.skill(u), G.Run.awakened(u).map(a => a.stat || 0)]); assert.notEqual(S, before, id + lv); before = S; } else before = JSON.stringify([G.Battle.skill(u), G.Run.awakened(u).map(a => a.stat || 0)]); }
    const base = JSON.stringify(DATA.units[id].skill); r.wave = 25; G.Battle.runToEnd(G.Run.startBattle(r)); assert.equal(JSON.stringify(DATA.units[id].skill), base); }
  console.log('OK 覚醒(全35職)'); }
{ // 永続強化10種がすべて効き、買いすぎできない
  assert.equal(Object.keys(DATA.perks).length, 10); const see = r => JSON.stringify([r.gold, r.lives, r.nudgeLeft, r.units.length, r.shop.items.length, G.Run.price(r, 200), G.Run.stats({ id: 'yari', lv: 9, roll: { hp: 1, atk: 1, rate: 1 }, trait: 'hiroi' }, r), G.Run.perk(r, 'reward'), G.Run.perk(r, 'roll')]);
  const base = see(G.Run.create(8)); for (const id in DATA.perks) assert.notEqual(see(G.Run.create(8, false, { [id]: 1 })), base, id);
  const m = { points: 9999, up: {} }; for (const id in DATA.perks) { const c = DATA.perks[id].cost; c.forEach(() => assert.equal(G.Run.buyPerk(m, id), null)); assert.equal(G.Run.buyPerk(m, id), 'もう最大です'); }
  const all = Object.values(DATA.perks).flatMap(p => p.cost).reduce((a, b) => a + b); assert.equal(m.points, 9999 - all); assert.equal(G.Run.buyPerk({ points: 1, up: {} }, 'purse'), '勲章が足りません');
  const r = G.Run.create(8, false, { talent: 3 }); for (let i = 0; i < 300; i++) { const u = G.Run.summon(r, 'yumi'); assert(Math.min(u.roll.hp, u.roll.atk, u.roll.rate) >= 0.91 - 1e-9); } console.log('OK 永続強化 | 全部で勲章' + all + '個'); }
{ // クリア → 無限モード。勲章は二重にもらえない
  const r = G.Run.create(4); G.Run.summon(r, 'yumi'); r.wave = 30; const res = G.Run.finish(r, { result: 'win', passed: 0 }); assert.equal(res.over, 'clear'); const n = G.Run.points(r); assert.equal(n, 30 + 12 + DATA.config.pointClear); r.paid += n; assert.equal(G.Run.points(r), 0);
  assert(G.Run.goEndless(r)); assert.equal(r.wave, 31); assert.equal(r.over, null); assert.equal(r.corePick.length, 3); assert(!G.Run.goEndless(r)); G.Run.finish(r, { result: 'win', passed: 0 }); assert.equal(r.wave, 32); r.wave = 40; G.Run.finish(r, { result: 'lose', passed: 0 }); assert.equal(r.over, 'lose'); assert.equal(G.Run.points(r), 9 + 2); console.log('OK クリアと無限モード'); }
{ // 後ろを狙う敵は、前衛がいても後衛へ向かう
  const r = G.Run.create(1), a = G.Run.summon(r, 'senshi'), z = G.Run.summon(r, 'yumi'); a.pos = 1; z.pos = 9; const b = G.Run.startBattle(r); b.queue = []; G.Battle.spawn(b, 'bat', 20, 60); const bat = b.list[2]; bat.hp = bat.max = 1e6; bat.atk = 0.1; for (let i = 0; i < 120; i++) G.Battle.step(b); const back = b.list.find(o => o.uid === z.uid); assert(G.Battle.gap(bat, back) <= bat.range + 1, '後衛に届いていない'); console.log('OK 後衛を狙う敵'); }
