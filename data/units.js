// 仲間の数値。range は届く距離、rate は1秒あたりの行動回数。
// tier=星の数 / line=系統 / next=昇格先 / faction=陣営(1星と道化師は無し) / grade=等級
// skill の中身を組み合わせて技を作ります(意味は js/battle.js の先頭を参照)
var DATA = globalThis.DATA || (globalThis.DATA = {});
// 等級。召喚されたときに決まり、体力と攻撃に mul がかかる。上級は最初から出る。希少から上はスキルツリーで解放する
DATA.grades = {
  normal: { name: '通常', mul: 1,    color: '#fff6dc' },
  adv:    { name: '上級', mul: 1.15, color: '#ffd84a' },
  rare:   { name: '希少', mul: 1.35, color: '#e29bff' },
  legend: { name: '伝説', mul: 1.7,  color: '#ff8a4a' },
  myth:   { name: '神話', mul: 2.2,  color: '#ff8ad8' }
};
// 昇格に必要なレベル。[2星, 3星] upper=上級から上
DATA.promote = { normal: [5, 12], upper: [6, 14], jester: [8, 18] };
DATA.lines = {
  senshi: { name: '戦士',     color: '#4d7fc4' },
  yumi:   { name: '弓兵',     color: '#4c9a4a' },
  yari:   { name: '槍兵',     color: '#d08a35' },
  mahou:  { name: '魔法使い', color: '#8a5cc7' },
  kihei:  { name: '騎兵',     color: '#a4653a' },
  kettou: { name: '決闘者',   color: '#c23b4a' },
  jester: { name: '道化師',   color: '#e0b03a', levels: 'jester' }
};
DATA.rows = { front: '前衛', mid: '中衛', back: '後衛' };
// 陣営ボーナス。出撃中の数で決まり、味方全員に効く
DATA.factions = {
  empire: { name: '帝国',   color: '#7fb0ff', steps: [{ n: 2, text: '全員の守り+15', fx: { def: 15 } }, { n: 4, text: '全員の守り+40', fx: { def: 40 } }] },
  outlaw: { name: '無法者', color: '#ff8a70', steps: [{ n: 2, text: '全員の攻撃+10%', fx: { atk: 0.10 } }, { n: 4, text: '全員の攻撃+25%', fx: { atk: 0.25 } }] },
  holy:   { name: '聖職',   color: '#ffe48a', steps: [{ n: 2, text: '回復量+30%、全員が毎秒1%回復', fx: { heal: 0.30, regen: 0.01 } }] },
  forest: { name: '森',     color: '#8fe07a', steps: [{ n: 2, text: '全員の行動の速さ+10%', fx: { rate: 0.10 } }, { n: 4, text: '全員の行動の速さ+25%', fx: { rate: 0.25 } }] },
  tribe:  { name: '部族',   color: '#d79bff', steps: [{ n: 2, text: '範囲攻撃の広さ+25%、威力+20%', fx: { area: 0.25, areaDmg: 0.20 } }] },
  // ここから下はスキルツリーで解放する(lock)
  undead:   { name: '不死', color: '#a8d8b0', lock: 1, steps: [{ n: 2, text: '誰かが倒れるたび全員の攻撃+3%(10回まで)', fx: { death: 0.03 } }, { n: 4, text: '誰かが倒れるたび全員の攻撃+5%(10回まで)', fx: { death: 0.05 } }] },
  engineer: { name: '機工', color: '#ffb45a', lock: 1, steps: [{ n: 2, text: '宝具の効果が1.4倍', fx: { gear: 0.4 } }] },
  arcane:   { name: '秘術', color: '#8f9cff', lock: 1, steps: [{ n: 2, text: '刻印の追加ダメージ+35%、魔法の威力+10%', fx: { proc: 0.35, magic: 0.10 } }] },
  abyss:    { name: '深淵', color: '#5ac8b8', lock: 1, steps: [{ n: 2, text: '味方を攻撃した敵は、受けるダメージ+15%', fx: { grudge: 0.15 } }] },
  celestial:{ name: '天界', color: '#fff0a0', lock: 1, steps: [{ n: 2, text: '残り1体になると一度だけ、倒れた全員が体力30%で復活', fx: { miracle: 0.3 } }] }
};
(function () {
  const U = DATA.units = {};
  // id, 名前, 系統, 星, 陣営, 昇格先, 役割, 段, [体力, 攻撃, 守り, 速さ, 距離, 移動], 技, 説明
  const add = (id, name, line, tier, faction, next, role, row, n, skill, text) => { U[id] = { name, line, tier, faction, next, role, row, grade: 'normal', hp: n[0], atk: n[1], def: n[2], rate: n[3], range: n[4], speed: n[5], skill, text }; };

  // 戦士
  add('senshi', '戦士', 'senshi', 1, null, ['heishi', 'kaizoku', 'gravekeep'], '盾', 'front', [290, 14, 42, 0.8, 10, 14], { taunt: 1, guard: { every: 6, rate: 0.18 } }, '敵を引きつける。6秒ごとに盾を構え、体力18%分のダメージを防ぐ。');
  add('heishi', '兵士', 'senshi', 2, 'empire', ['kishi'], '盾', 'front', [400, 17, 62, 0.8, 10, 14], { taunt: 1, guard: { every: 6, rate: 0.24 } }, '敵を引きつける。6秒ごとに体力24%分の盾を構える。');
  add('kishi', '騎士', 'senshi', 3, 'empire', [], '盾', 'front', [540, 22, 85, 0.85, 10, 15], { taunt: 1, guard: { every: 6, rate: 0.26, allies: 0.12 } }, '敵を引きつける。6秒ごとに盾を構え、味方全員にも体力12%分の盾を配る。');
  add('kaizoku', '海賊', 'senshi', 2, 'outlaw', ['kaizokuou'], '盾・反撃', 'front', [360, 25, 40, 0.95, 10, 16], { taunt: 1, area: { every: 3, r: 14, k: 0.9 }, fx: { lifesteal: 0.12 } }, '敵を引きつける。3回に1回は周りも斬り、与えたダメージの12%を回復。');
  add('kaizokuou', '海賊王', 'senshi', 3, 'outlaw', [], '盾・反撃', 'front', [480, 36, 52, 1.0, 10, 17], { taunt: 1, area: { every: 2, r: 17, k: 1 }, fx: { lifesteal: 0.18, gold: 15 } }, '敵を引きつける。2回に1回は周りも斬り、18%を回復。勝つと+15G。');
  // 弓兵
  add('yumi', '弓兵', 'yumi', 1, null, ['crossbow', 'ranger', 'gunner'], '単体攻撃', 'back', [100, 21, 5, 1.1, 44, 12], { big: { every: 4, mul: 2 } }, '遠くの敵を射る。4回に1回は2倍の強さ。');
  add('crossbow', 'クロスボウ兵', 'yumi', 2, 'forest', ['longbow'], '単体攻撃', 'back', [135, 32, 8, 1.0, 46, 11], { big: { every: 3, mul: 2.6 } }, '重い矢を放つ。3回に1回は2.6倍の強さ。');
  add('longbow', '長弓兵', 'yumi', 3, 'forest', [], '単体攻撃', 'back', [175, 46, 10, 1.0, 60, 11], { big: { every: 3, mul: 3.4 } }, '誰よりも遠くを射る。3回に1回は3.4倍の強さ。');
  add('ranger', '巡察者', 'yumi', 2, 'forest', ['marksman'], '連射', 'back', [130, 23, 8, 1.2, 42, 13], { multi: 2 }, '一度に2体の敵を射る。');
  add('marksman', '名射手', 'yumi', 3, 'forest', [], '連射', 'back', [170, 29, 10, 1.3, 46, 13], { multi: 3, fx: { crit: 0.25 } }, '一度に3体の敵を射る。25%の確率でダメージ2倍。');
  // 槍兵
  add('yari', '槍兵', 'yari', 1, null, ['halberd', 'raider', 'abysspear'], '貫通', 'mid', [160, 20, 20, 0.85, 24, 14], { pierce: 5 }, '前衛の後ろから突き、一直線に並ぶ敵をまとめて貫く。');
  add('halberd', '槍衛兵', 'yari', 2, 'empire', ['konoe'], '貫通・足止め', 'mid', [230, 26, 36, 0.85, 26, 14], { pierce: 6, fx: { slow: 1 } }, '一直線に貫き、当てた敵を1秒遅くする。');
  add('konoe', '近衛兵', 'yari', 3, 'empire', [], '貫通・足止め', 'mid', [320, 36, 52, 0.9, 28, 15], { pierce: 7, guard: { every: 7, rate: 0.2 }, fx: { slow: 1.6 } }, '一直線に貫いて足止めする。7秒ごとに自分へ盾を張る。');
  add('raider', '略奪者', 'yari', 2, 'outlaw', ['muhou'], '貫通・とどめ', 'mid', [200, 31, 22, 0.95, 26, 17], { pierce: 6, fx: { execute: 0.4 } }, '一直線に貫く。体力30%以下の敵へ+40%。');
  add('muhou', '無法者', 'yari', 3, 'outlaw', [], '貫通・とどめ', 'mid', [270, 45, 30, 1.05, 28, 18], { pierce: 8, fx: { execute: 0.8 } }, '広い範囲を一直線に貫く。体力30%以下の敵へ+80%。');
  // 魔法使い
  add('mahou', '魔法使い', 'mahou', 1, null, ['hexer', 'healer', 'arcanist'], '魔法', 'back', [90, 31, 4, 0.7, 38, 11], { magic: 1 }, '魔法弾を放つ。敵の守りを無視する。');
  add('hexer', '呪術師', 'mahou', 2, 'tribe', ['archhexer'], '範囲攻撃', 'back', [125, 36, 6, 0.7, 38, 11], { magic: 1, area: { every: 1, r: 13, k: 0.7 } }, '呪いの炎で周りの敵もまとめて焼く。守りを無視する。');
  add('archhexer', '大呪術師', 'mahou', 3, 'tribe', [], '範囲攻撃', 'back', [165, 50, 8, 0.75, 42, 11], { magic: 1, area: { every: 1, r: 18, k: 0.85 } }, '広い範囲を呪いの炎で焼き尽くす。守りを無視する。');
  add('healer', '癒術師', 'mahou', 2, 'holy', ['bishop'], '回復', 'back', [150, 28, 10, 0.8, 38, 12], { magic: 1, heal: { mul: 1.3, n: 1 } }, '一番傷ついた味方を治す。全員元気なら光で攻撃。');
  add('bishop', '大司祭', 'mahou', 3, 'holy', [], '回復', 'back', [200, 38, 14, 0.85, 42, 12], { magic: 1, heal: { mul: 1.4, n: 3 } }, '傷ついた味方を3体まで同時に治す。');
  // 騎兵
  add('kihei', '騎兵', 'kihei', 1, null, ['charger', 'axecav', 'ghostcav'], '突撃', 'front', [185, 22, 22, 0.9, 11, 20], { charge: { every: 8, mul: 2.5, r: 0, stun: 0.5 } }, '開始直後と8秒ごとに突撃し、2.5倍の一撃で敵を押し返す。');
  add('charger', '突撃兵', 'kihei', 2, 'empire', ['heavycav'], '突撃', 'front', [260, 29, 38, 0.9, 11, 21], { charge: { every: 7, mul: 3, r: 12, stun: 0.8 } }, '7秒ごとに突撃。3倍の一撃で周りの敵ごと押し返す。');
  add('heavycav', '重騎兵', 'kihei', 3, 'empire', [], '突撃', 'front', [370, 40, 58, 0.9, 11, 21], { charge: { every: 6, mul: 3.6, r: 16, stun: 1.4 } }, '6秒ごとに突撃。3.6倍の一撃で広い範囲を押し返し、動きを止める。');
  add('axecav', '斧騎兵', 'kihei', 2, 'outlaw', ['outlawcav'], '突撃・範囲', 'front', [235, 30, 24, 1.0, 11, 21], { charge: { every: 8, mul: 2.5, r: 0, stun: 0.5 }, area: { every: 2, r: 13, k: 0.7 } }, '突撃のあとも、2回に1回は斧で周りをなぎ払う。');
  add('outlawcav', '無法騎兵', 'kihei', 3, 'outlaw', [], '突撃・範囲', 'front', [320, 42, 32, 1.1, 11, 23], { charge: { every: 7, mul: 2.8, r: 0, stun: 0.5, again: 1 }, area: { every: 2, r: 16, k: 0.85 } }, '敵を倒すたびにすぐ次の突撃ができる。斧で周りをなぎ払う。');
  // 決闘者
  add('kettou', '決闘者', 'kettou', 1, null, ['koutei', 'veteran', 'wingblade'], '一騎打ち', 'front', [180, 25, 20, 1.0, 10, 19], { duel: { per: 0.10, max: 0.6 } }, '一番強い敵を狙う。同じ相手を攻撃し続けるほど強くなる(最大+60%)。');
  add('koutei', '皇帝', 'kettou', 2, 'empire', ['kenseitei'], '一騎打ち', 'front', [250, 36, 28, 1.05, 10, 20], { duel: { per: 0.13, max: 1.0 } }, '一番強い敵を狙い、攻撃し続けるほど強くなる(最大+100%)。');
  add('kenseitei', '剣聖帝', 'kettou', 3, 'empire', [], '一騎打ち', 'front', [340, 52, 36, 1.15, 10, 21], { duel: { per: 0.16, max: 1.6 }, fx: { crit: 0.2 } }, '攻撃し続けるほど強くなる(最大+160%)。20%の確率でダメージ2倍。');
  add('veteran', 'ベテラン', 'kettou', 2, 'empire', ['shogun'], '一騎打ち・盾', 'front', [340, 26, 46, 0.95, 10, 18], { duel: { per: 0.08, max: 0.5, resist: 0.3 }, guard: { every: 6, rate: 0.16 } }, '強敵の前に立ち、その相手から受けるダメージを30%減らす。盾も構える。');
  add('shogun', '将軍', 'kettou', 3, 'empire', [], '一騎打ち・盾', 'front', [470, 36, 66, 1.0, 10, 19], { duel: { per: 0.10, max: 0.7, resist: 0.45 }, guard: { every: 6, rate: 0.2 }, aura: { def: 20 } }, '狙った相手からのダメージを45%減らす。いるだけで味方全員の守り+20。');
  // スキルツリーで陣営を解放すると選べる昇格先
  add('gravekeep', '墓守', 'senshi', 2, 'undead', ['deathknight'], '盾・不死', 'front', [380, 21, 48, 0.85, 10, 13], { taunt: 1, fx: { revive: 0.35 } }, '敵を引きつける。倒れても一度だけ体力35%で立ち上がる。');
  add('deathknight', '死霊騎士', 'senshi', 3, 'undead', [], '盾・不死', 'front', [510, 31, 62, 0.9, 10, 14], { taunt: 1, area: { every: 3, r: 15, k: 0.8 }, fx: { revive: 0.6, lifesteal: 0.1 } }, '敵を引きつける。体力60%で立ち上がり、与えたダメージの10%を回復。');
  add('gunner', '銃士', 'yumi', 2, 'engineer', ['cannoneer'], '範囲射撃', 'back', [140, 30, 10, 0.85, 42, 11], { area: { every: 2, r: 11, k: 0.6 } }, '2回に1回、弾がはじけて周りの敵にも当たる。');
  add('cannoneer', '砲術師', 'yumi', 3, 'engineer', [], '範囲射撃', 'back', [185, 43, 14, 0.85, 46, 11], { area: { every: 1, r: 14, k: 0.65 }, fx: { stun: 0.1 } }, '毎回、周りを巻きこむ砲弾を撃つ。10%の確率で気絶させる。');
  add('abysspear', '深淵の槍使い', 'yari', 2, 'abyss', ['abysslord'], '貫通・弱体', 'mid', [225, 27, 28, 0.9, 26, 15], { pierce: 6, fx: { weaken: 0.12 } }, '一直線に貫き、当てた敵の攻撃を12%下げる。');
  add('abysslord', '深淵の使徒', 'yari', 3, 'abyss', [], '貫通・弱体', 'mid', [310, 39, 40, 0.95, 28, 16], { pierce: 8, fx: { weaken: 0.2, sunder: 0.12 } }, '広く貫き、敵の攻撃を20%下げ、受けるダメージを12%増やす。');
  add('arcanist', '秘術師', 'mahou', 2, 'arcane', ['archsage'], '連鎖魔法', 'back', [120, 37, 6, 0.8, 38, 11], { magic: 1, fx: { chain: 0.7 } }, '30%の確率で、魔法が別の敵へ飛び移る。守りを無視する。');
  add('archsage', '大賢者', 'mahou', 3, 'arcane', [], '連鎖魔法', 'back', [160, 52, 8, 0.85, 42, 11], { magic: 1, multi: 2, fx: { chain: 0.9 } }, '同時に2体を狙い、30%の確率で魔法が飛び移る。守りを無視する。');
  add('ghostcav', '亡霊騎兵', 'kihei', 2, 'undead', ['hadesrider'], '突撃・吸命', 'front', [250, 30, 26, 0.95, 11, 22], { charge: { every: 7, mul: 2.7, r: 0, stun: 0.6 }, fx: { lifesteal: 0.18 } }, '7秒ごとに突撃し、与えたダメージの18%を回復。');
  add('hadesrider', '冥府の騎士', 'kihei', 3, 'undead', [], '突撃・吸命', 'front', [350, 42, 40, 1.0, 11, 23], { charge: { every: 6, mul: 3.2, r: 14, stun: 0.9 }, fx: { lifesteal: 0.22, killheal: 0.15 } }, '周りごと突撃し、22%を回復。敵を倒すと体力15%を回復。');
  add('wingblade', '翼の剣士', 'kettou', 2, 'celestial', ['seraph'], '一騎打ち・回復', 'front', [260, 33, 28, 1.1, 10, 23], { duel: { per: 0.10, max: 0.8 }, fx: { regen: 0.012 } }, '素早く強敵へ飛び、毎秒体力の1.2%を回復しながら戦う。');
  add('seraph', '天翼の剣聖', 'kettou', 3, 'celestial', [], '一騎打ち・回復', 'front', [355, 47, 38, 1.2, 10, 25], { duel: { per: 0.13, max: 1.2 }, guard: { every: 8, rate: 0.12, allies: 0.06 }, fx: { regen: 0.018 } }, '強敵へ飛び、毎秒1.8%を回復。8秒ごとに味方全員へ光の盾を配る。');
  // 道化師(ジョーカーが3つ揃うと来る)
  add('doukeshi', '道化師', 'jester', 1, null, ['ferret', 'trickster'], '気まぐれ', 'mid', [200, 34, 18, 1.0, 32, 13], { juggle: 1 }, '玉を投げる。相手も強さも気まぐれで、0.5〜2.5倍になる。');
  add('ferret', 'フェレット使い', 'jester', 2, null, ['ringmaster'], '召喚', 'mid', [280, 42, 26, 1.0, 32, 13], { juggle: 1, spawn: { id: 'pet_ferret', every: 6, max: 2 } }, '6秒ごとにフェレットを呼ぶ(同時に2匹まで)。');
  add('ringmaster', 'サーカス団長', 'jester', 3, null, [], '召喚', 'mid', [380, 58, 36, 1.0, 34, 13], { juggle: 1, spawn: { id: 'pet_lion', every: 7, max: 2 } }, '7秒ごとに獅子を呼ぶ(同時に2頭まで)。');
  add('trickster', 'トリックスター', 'jester', 2, null, ['illusionist'], '支援', 'mid', [260, 40, 24, 1.0, 34, 13], { juggle: 1, song: { every: 7, haste: 2.5, slow: 2 } }, '7秒ごとに味方全員を速く、敵全員を遅くする。');
  add('illusionist', '幻術師', 'jester', 3, null, [], '支援', 'mid', [350, 55, 34, 1.05, 36, 13], { juggle: 1, song: { every: 7, haste: 3.5, slow: 3, shield: 0.12 } }, '7秒ごとに味方を速く、敵を遅くし、味方全員に体力12%分の幻の盾を張る。');
})();
// 戦闘中だけ現れる仲間。体力と攻撃は呼んだ本人に対する倍率
DATA.pets = {
  pet_ferret: { name: 'フェレット', hp: 0.55, atk: 0.55, def: 10, rate: 1.4, range: 9, speed: 26, size: 7 },
  pet_lion:   { name: '獅子',       hp: 1.1,  atk: 0.95, def: 30, rate: 1.0, range: 11, speed: 20, size: 10, skill: { taunt: 1, area: { every: 3, r: 13, k: 0.8 } } }
};
