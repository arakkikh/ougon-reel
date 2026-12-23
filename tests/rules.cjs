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
  r = mk(3, 3); G.Run.finish(r, { result: 'lose', passed: 2 }); assert.equal(r.lives, 1); assert.equal(r.gold, 500 + Math.round(330 * 0.5));
  r = mk(3, 3); G.Run.finish(r, { result: 'lose', passed: 3 }); assert.equal(r.over, 'lose');
  r = mk(5, 3); G.Run.finish(r, { result: 'lose', passed: 1 }); assert.equal(r.over, 'lose');
  for (const [m, l] of [['easy', 10], ['normal', 20], ['hard', 30]]) { r = mk(l, 3); r.mode = m; G.Run.finish(r, { result: 'win', passed: 0 }); assert.equal(r.over, 'clear'); }
  r = mk(30, 3); r.mode = 'endless'; G.Run.finish(r, { result: 'win', passed: 0 }); assert.equal(r.over, null); assert.equal(r.wave, 31);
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
  const r = G.Run.create(3), a = G.Run.summon(r, 'yari'), b = G.Run.summon(r, 'yari'), c = G.Run.summon(r, 'yumi'); for (const u of [a, b, c]) u.trait = 'hiroi';
  assert.equal(G.Run.absorbGain(r, a, b), 2); assert.equal(G.Run.absorbGain(r, a, c), 1);
  const pre = G.Run.stats({ ...a, lv: a.lv + 2 }, r); G.Run.absorb(r, a.uid, b.uid); assert.deepEqual(G.Run.stats(a, r), pre); assert.equal(r.units.length, 2);
  assert.equal(G.Run.canPromote(a), false); a.lv = 5; assert(G.Run.canPromote(a)); assert(!G.Run.promote(r, a.uid, 'konoe')); assert(G.Run.promote(r, a.uid, 'raider')); assert.equal(G.Run.canPromote(a), false);
  a.lv = 12; assert(G.Run.promote(r, a.uid, 'muhou')); assert.equal(G.Run.promoteLevel(a), null); console.log('OK 吸収と昇格'); }
{ // 職業の一覧: 1星は2択、2星は1本道、陣営は指定どおり
  const F = { empire: '兵士 騎士 槍衛兵 近衛兵 突撃兵 重騎兵 皇帝 剣聖帝 ベテラン 将軍', outlaw: '海賊 海賊王 略奪者 無法者 斧騎兵 無法騎兵', holy: '癒術師 大司祭', forest: 'クロスボウ兵 長弓兵 巡察者 名射手', tribe: '呪術師 大呪術師' };
  Object.assign(F, { undead: '墓守 死霊騎士 亡霊騎兵 冥府の騎士', engineer: '銃士 砲術師', arcane: '秘術師 大賢者', abyss: '深淵の槍使い 深淵の使徒', celestial: '翼の剣士 天翼の剣聖' });
  for (const f in F) assert.deepEqual(Object.values(DATA.units).filter(u => u.faction === f).map(u => u.name).sort(), F[f].split(' ').sort());
  for (const u of Object.values(DATA.units)) { assert.equal(u.next.length, [u.line === 'jester' ? 2 : 3, 1, 0][u.tier - 1], u.name); for (const n of u.next) assert(DATA.units[n].line === u.line && DATA.units[n].tier === u.tier + 1); }
  assert.equal(Object.keys(DATA.units).length, 47); assert.equal(Object.keys(DATA.items).length, 21); assert.equal(Object.keys(DATA.cores).length, 24); console.log('OK 職業・陣営・道具・コアの一覧'); }
{ // 道化師: ジョーカー3つで来て、Lv8とLv18で昇格
  const r = G.Run.create(1); const [u] = G.Run.award(r, [{ line: 0, sym: 'wild' }]); assert.equal(u.id, 'doukeshi'); u.lv = 7; assert(!G.Run.canPromote(u)); u.lv = 8; assert(G.Run.promote(r, u.uid, 'ferret')); u.lv = 17; assert(!G.Run.canPromote(u)); u.lv = 18; assert(G.Run.canPromote(u)); console.log('OK 道化師'); }
{ // 陣営: 出撃中だけ数える。2体と4体で変わる
  const r = G.Run.create(1), ids = ['kishi', 'konoe', 'koutei', 'heavycav', 'bishop', 'healer']; ids.forEach(i => G.Run.summon(r, i));
  let f = G.Battle.factions(G.Run.field(r)); assert.equal(f.find(x => x.id === 'empire').step.n, 4); assert.equal(f.find(x => x.id === 'holy').step.n, 2);
  r.units[0].pos = null; f = G.Battle.factions(G.Run.field(r)); assert.equal(f.find(x => x.id === 'empire').step.n, 2); console.log('OK 陣営ボーナス'); }
{ // 全47職が戦え、上の星ほど強い
  const pow = id => { let k = 0; for (let s = 1; s <= 25; s++) { const r = G.Run.create(s); r.wave = 8; for (let i = 0; i < 2; i++) { const u = G.Run.summon(r, id); u.lv = 6; } const b = G.Battle.runToEnd(G.Run.startBattle(r)); k += b.kills / b.total + (b.result === 'win' ? 1 : 0); } return k / 25; };
  const weak = []; for (const id in DATA.units) for (const n of DATA.units[id].next) { const a = pow(id), b = pow(n); if (b < a - 0.05) weak.push(DATA.units[id].name + a.toFixed(2) + '→' + DATA.units[n].name + b.toFixed(2)); }
  console.log('OK 全職の戦闘', weak.length ? '| 単独では伸びない昇格: ' + weak.join(', ') : ''); }
{ // 道具21種とコア24種がすべて使える
  for (const id in DATA.items) { const r = G.Run.create(9); r.gold = 5000; const u = G.Run.summon(r, 'yumi'); G.Run.summon(r, 'yari'); r.lives = 1; r.spins = 3; r.shop.items[0] = { id, sold: false }; const before = JSON.stringify([r.units, r.next, r.nudgeLeft, r.lives, r.spins]);
    assert.equal(G.Run.buyItem(r, 0, u.uid), null, id); assert.equal(r.gold, 5000 - DATA.items[id].price); assert.equal(G.Run.buyItem(r, 0, u.uid), '売り切れです'); if (id !== 'stone') assert.notEqual(JSON.stringify([r.units, r.next, r.nudgeLeft, r.lives, r.spins]), before, id); }
  let r = G.Run.create(9); r.gold = 5000; r.next.joker = true; r.next.sure = true; const s = G.Run.spin(r); assert.equal(s.grid[1][2], 'wild'); assert(s.hits.length); assert(!r.next.joker && !r.next.sure);
  // コアはどれも、出目・能力・値段・戦闘のどこかを必ず変える
  const look = q => { const b = G.Run.startBattle(q), o = b.list[0]; return JSON.stringify([G.Run.spinCost(q), G.Run.weights(q), q.nudgeLeft, G.Run.stats(q.units[0], q), G.Run.core(q, 'interest'), G.Run.core(q, 'absorb'), G.Run.core(q, 'reward'), G.Run.price(q, 1000), G.Run.absorbGain(q, q.units[0], q.units[1]), o.fx, o.range, o.speed, o.shield, b.bossK]); };
  for (const id in DATA.cores) { const q = G.Run.create(4); G.Run.summon(q, 'yumi'); G.Run.summon(q, 'yumi'); const a = look(q); G.Run.addCore(q, id); assert.notEqual(look(q), a, id); }
  r = G.Run.create(2); r.wave = 5; G.Run.summon(r, 'yumi'); G.Run.finish(r, { result: 'win', passed: 0 }); assert.equal(r.corePick.length, 3); assert(G.Run.takeCore(r, r.corePick[1])); assert.equal(r.cores.length, 1); console.log('OK 道具とコア'); }
{ // 敵は必ず画面の右端の外から出る(ボスが呼ぶ手下を除く)。現れた瞬間の位置を調べる
  const org = G.Battle.spawn; let n = 0, calling = false; const timed = G.Battle.timed;
  G.Battle.timed = (...a) => { calling = true; timed(...a); calling = false; };
  G.Battle.spawn = (b, id, x, y) => { if (!calling) { n++; assert(y <= G.Battle.EDGE - 10, '途中から出た ' + id + y); } org(b, id, x, y); };
  for (let w = 1; w <= 36; w++) { const r = G.Run.create(w); r.wave = w; G.Run.summon(r, 'kihei'); G.Battle.runToEnd(G.Run.startBattle(r)); }
  G.Battle.spawn = org; G.Battle.timed = timed; console.log('OK 敵は奥から出る', n + '体'); }
{ // 全ステージ×難易度: 5の倍数は強敵、10の倍数はボス。後のウェーブほど強い
  const met = new Set(); for (let st = 0; st < 6; st++) for (const mode in DATA.modes) for (let n = 1; n <= 75; n++) { const run = { stage: st, mode }, w = G.Run.wave(run, n); assert.equal(w.type, n % 10 === 0 ? 'boss' : n % 5 === 0 ? 'strong' : 'normal'); for (const g of w.groups) { assert(DATA.enemies[g[0]] && g[1] >= 1, g[0]); met.add(g[0]); const c = (DATA.enemies[g[0]].skill || {}).call; if (c) met.add(c.id); } }
  assert.deepEqual(Object.keys(DATA.enemies).filter(k => !met.has(k)), [], '出てこない敵');
  for (let n = 2; n < 80; n++) for (const k of ['enemyHp', 'enemyAtk']) assert(G.Battle.growth(DATA.config[k], n) > G.Battle.growth(DATA.config[k], n - 1)); console.log('OK ウェーブとステージ | 敵', met.size, '種'); }
{ // 解放の順番: イージー→ノーマル→ハード / 次のステージ。エンドレスは最後のステージのイージーから
  const m = { crystal: 0, skills: {}, best: {} }, o = () => DATA.stages.flatMap((_, i) => Object.keys(DATA.modes).filter(k => G.Run.open(m, i, k)).map(k => i + k)).join();
  assert.equal(o(), '0easy'); m.best['0easy'] = 9; assert.equal(o(), '0easy'); m.best['0easy'] = 10; assert.equal(o(), '0easy,0normal'); m.best['0normal'] = 20; assert.equal(o(), '0easy,0normal,0hard,1easy'); m.best['5easy'] = 10; for (let i = 0; i < 6; i++) assert(G.Run.open(m, i, 'endless')); console.log('OK 解放の順番'); }
{ // 攻撃範囲: 敵が見えたら ADVANCE まで前へ出て迎え撃つ。範囲の外は攻撃しない
  for (const id in DATA.units) for (const mode of ['near', 'far']) { const r = G.Run.create(3), u = G.Run.summon(r, id); u.trait = 'hiroi'; const b = G.Run.startBattle(r); b.queue = []; const me = b.list.find(o => o.uid === u.uid); b.list = b.list.filter(o => o === me); G.Battle.spawn(b, 'goblin', 28, mode === 'far' ? 5 : me.hy - 18); const e = b.list[1]; e.speed = 0; e.atk = 0; e.hp = e.max = 1e7; const y0 = me.y; let first = null;
    for (let i = 0; i < 600; i++) { G.Battle.step(b); for (const v of b.events) if (v.k === 'hit' && v.from === me.id && first === null) first = G.Battle.gap(me, Object.assign({}, e, { x: v.x, y: v.y })); b.events.length = 0; }
    if (DATA.units[id].atk > 0) { if (mode === 'near') assert(first !== null, id + ' が攻撃しない'); if (first !== null) assert(first <= me.range + 1, id + ' が範囲の外から攻撃 ' + first); } if (mode === 'far') assert(me.y < y0 - 5, id + ' が前へ出ない'); assert(me.y >= me.hy - G.Battle.ADVANCE - 3, id + ' が前に出すぎ'); }
  { const r = G.Run.create(3), u = G.Run.summon(r, 'yumi'); u.pos = 9; const b = G.Run.startBattle(r), me = b.list[0]; b.queue = [{ id: 'goblin', at: 99, k: 1 }]; for (let i = 0; i < 100; i++) G.Battle.step(b); assert(Math.abs(me.y - me.hy) < 1, '敵がいないのに動いた'); }
  for (const id in DATA.units) assert(DATA.units[id].speed > 0, id); console.log('OK 攻撃範囲と前進(全47職)'); }
{ // 覚醒: Lv30/60/100で1つずつ増え、すべて戦闘で効く
  for (const id in DATA.units) { const r = G.Run.create(5), u = G.Run.summon(r, id); u.trait = 'hiroi'; let before = null;
    for (const [lv, n] of [[29, 0], [30, 1], [59, 1], [60, 2], [99, 2], [100, 3]]) { u.lv = lv; assert.equal(G.Run.awakened(u).length, n); if (n && DATA.awakenLevels.includes(lv)) { const s = G.Run.stats(u), S = JSON.stringify([G.Battle.skill(u), G.Run.awakened(u).map(a => a.stat || 0)]); assert.notEqual(S, before, id + lv); before = S; } else before = JSON.stringify([G.Battle.skill(u), G.Run.awakened(u).map(a => a.stat || 0)]); }
    const base = JSON.stringify(DATA.units[id].skill); r.wave = 25; G.Battle.runToEnd(G.Run.startBattle(r)); assert.equal(JSON.stringify(DATA.units[id].skill), base); }
  console.log('OK 覚醒(全47職)'); }
{ // スキルツリー: 138項目、どれも効果が使われ、前提と条件を守り、買いすぎできない
  const T = Object.values(DATA.tree), src = require('fs').readdirSync(__dirname + '/../js').map(f => require('fs').readFileSync(__dirname + '/../js/' + f, 'utf8')).join(''); assert.equal(T.length, 138);
  for (const t of T) { assert(!t.from || (DATA.tree[t.from] && DATA.tree[t.from].branch === t.branch && DATA.tree[t.from].x < t.x), t.id); for (const k in t.fx) { const base = k.replace(/_(senshi|kettou|yari|kihei|yumi|mahou)$/, ''); if (/^item_/.test(k)) assert(DATA.items[k.slice(5)] && !DATA.baseItems.includes(k.slice(5)), k); else if (/^core_/.test(k)) assert(DATA.cores[k.slice(5)] && !DATA.baseCores.includes(k.slice(5)), k); else if (/^fac_/.test(k)) assert(DATA.factions[k.slice(4)].lock, k); else if (/^g_/.test(k)) assert(DATA.grades[k.slice(2)], k); else if (/^fx_/.test(k)) assert(src.includes("'" + k.slice(3) + "'"), k); else assert(src.includes("'" + base + "'") || (k === 'gold' || k === 'lucky' || k === 'startCore') && src.includes('px.' + k), k + ' が使われていない'); } }
  for (const id in DATA.items) assert(DATA.baseItems.includes(id) || T.some(t => t.fx['item_' + id]), id); for (const id in DATA.cores) assert(DATA.baseCores.includes(id) || T.some(t => t.fx['core_' + id]), id);
  const m = { crystal: 1e5, skills: {}, best: {} }; assert(G.Run.buySkill(m, 'a1')); assert.equal(G.Run.buySkill(m, 'a0'), null); assert.equal(m.crystal, 1e5 - 2); assert.equal(G.Run.buySkill(m, 'a0'), '解放済みです'); assert.equal(G.Run.buySkill(m, 'a1'), null); assert(/森のノーマル/.test(G.Run.buySkill(m, 'a2')));
  for (let i = 0; i < 6; i++) for (const k of ['easy', 'normal']) m.best[i + k] = 20; for (let q = 0; q < 9; q++) for (const t of T) G.Run.buySkill(m, t.id); assert.equal(Object.keys(m.skills).length, 138); assert.equal(m.crystal, 1e5 - T.reduce((a, t) => a + t.cost, 0)); assert.equal(G.Run.buySkill({ crystal: 1, skills: {}, best: {} }, 'a0'), 'クリスタルが足りません');
  const r = G.Run.create(8, { stage: 5, mode: 'hard', skills: m.skills }); assert.equal(G.Run.maxField(r), 8); assert.equal(G.Run.maxBench(r), 8); assert.equal(r.lives, 6); assert.equal(r.gold, 680); assert.equal(r.corePick.length, 4); assert.equal(r.shop.items.length, 5); assert(G.Run.spin(r).hits.length);
  const cnt = { adv: 0, rare: 0, legend: 0 }; for (let i = 0; i < 4000; i++) { const u = G.Run.summon(r, 'yumi'); if (u.grade) cnt[u.grade]++; } assert(Math.abs(cnt.adv / 4000 - 0.25) < 0.03 && Math.abs(cnt.rare / 4000 - 0.05) < 0.015 && Math.abs(cnt.legend / 4000 - 0.015) < 0.008, JSON.stringify(cnt));
  const plain = G.Run.create(8); for (let i = 0; i < 300; i++) assert([undefined, 'adv'].includes(G.Run.summon(plain, 'yumi').grade)); console.log('OK スキルツリー | 全部でクリスタル', T.reduce((a, t) => a + t.cost, 0)); }
{ // クリスタル: 5の倍数だけ。初めてなら2倍、難しいほど多い
  const r = { stage: 0, mode: 'normal', px: {} }; assert.equal(G.Run.crystalsFor(r, 4, true), 0); assert.equal(G.Run.crystalsFor(r, 10, false), 8); assert.equal(G.Run.crystalsFor(r, 10, true), 16); assert.equal(G.Run.crystalsFor({ stage: 5, mode: 'hard', px: {} }, 30, false), 198); assert.equal(G.Run.crystalsFor({ stage: 0, mode: 'endless', px: {} }, 60, false), 36); console.log('OK クリスタル'); }
{ // エンドレス: 41から精鋭が混ざる
  const r = G.Run.create(4, { mode: 'endless' }); G.Run.summon(r, 'yumi'); r.wave = 39; assert(!G.Run.startBattle(r).queue.some(q => q.elite)); for (const w of [41, 63, 87]) { r.wave = w; const n = G.Run.startBattle(r).queue.filter(q => q.elite).length; assert(n >= 1 && n <= 4, w + ':' + n); } console.log('OK エンドレスの精鋭'); }
{ // 前の版からの引き継ぎ: 勲章・使った勲章・途中のランがクリスタルになり、2回目は増えない
  const mem = {}; globalThis.localStorage = { getItem: k => k in mem ? mem[k] : null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => { delete mem[k]; } }; require('vm').runInThisContext(require('fs').readFileSync(__dirname + '/../js/save.js', 'utf8'));
  mem['ougon.meta'] = JSON.stringify({ points: 20, up: { purse: 2, gate: 1 }, best: 12 }); mem['ougon.run'] = JSON.stringify({ v: 3, wave: 11, paid: 0 }); assert.equal(G.Save.meta().crystal, 20 + 16 + 60 + 14); assert.equal(G.Save.meta().crystal, 110); assert.equal(G.Save.run(), null); assert(mem['ougon.meta']); console.log('OK 引き継ぎ'); }
{ // 後ろを狙う敵は、前衛がいても後衛へ向かう
  const r = G.Run.create(1), a = G.Run.summon(r, 'senshi'), z = G.Run.summon(r, 'yumi'); a.pos = 1; z.pos = 9; const b = G.Run.startBattle(r); b.queue = []; G.Battle.spawn(b, 'bat', 20, 60); const bat = b.list[2]; bat.hp = bat.max = 1e6; bat.atk = 0.1; for (let i = 0; i < 120; i++) G.Battle.step(b); const back = b.list.find(o => o.uid === z.uid); assert(G.Battle.gap(bat, back) <= bat.range + 1, '後衛に届いていない'); console.log('OK 後衛を狙う敵'); }
