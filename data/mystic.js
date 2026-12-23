// 刻印・宝具・願い石・エンドレスの支配者・実績
var DATA = globalThis.DATA || (globalThis.DATA = {});

// ---- 刻印 ---- 仲間を吸収すると、相手の系統と等級で決まった刻印を受け継ぐ。fx は段階1〜5の値
DATA.markSlots = { normal: 1, adv: 2, rare: 3, legend: 4, myth: 5 };
DATA.markBonus = { normal: 1, adv: 2, rare: 3, legend: 5, myth: 8 }; // 刻印の代わりにLvへ換えたときの追加
DATA.marks = {};
DATA.roman = ['', 'I', 'II', 'III', 'IV', 'V'];
// 体の大きい敵(強敵・ボス)への効き方。1でふつうの敵と同じ
DATA.markBig = { venom: 0.15, stun: 0.35, blind: 0.35, knock: 0, shrink: 0.5 };
DATA.markStagger = 1.6; // 吹き飛ばされた敵がよろけて、攻撃が遅れる秒数(段階Vのとき)
(function () {
  const p = v => Math.round(v * 100) + '%', M = (line, grade, name, fx, text) => { DATA.marks[line + '_' + grade] = { name, line, grade, fx, text }; };
  // even=段階1と5の間を均等に上げる / parts=吸収の前に見せる、変わる数値の名前
  const even = (a, b, n) => [0, 1, 2, 3, 4].map(i => +(a + (b - a) * i / 4).toFixed(n === undefined ? 4 : n)), sec = v => (Math.round(v * 10 + 1e-6) / 10).toFixed(1) + '秒', p1 = v => Math.round(v * 1000) / 10 + '%', num = v => (v % 1 ? '平均' : '') + v + '体'; // 1.5体=半分の確率でもう1体
  const N = (line, grade, name, fx, parts, text) => { M(line, grade, name, fx, text); DATA.marks[line + '_' + grade].parts = parts; };
  N('senshi', 'normal', '蓄勢', { windup: even(0.25, 0.8) }, [['次の攻撃の威力', v => '+' + p1(v)]], v => '攻撃すると力をため、次の通常攻撃の威力+' + p1(v[0]));
  N('yumi', 'normal', '斉射', { volley: even(0.4, 1.3) }, [['追撃の威力', p1]], v => '攻撃3回ごとに、威力' + p1(v[0]) + 'の追撃');
  N('yari', 'normal', '貫通', { skewer: even(0.25, 0.35), skewN: even(1, 3) }, [['後ろの敵へのダメージ', p1], ['当たる数', num]], v => '狙った敵の後ろ' + num(v[1]) + 'にも、ダメージの' + p1(v[0]));
  N('mahou', 'normal', '拡散', { spread: even(0.3, 0.3), spreadN: even(1, 3) }, [['伝わるダメージ', p1], ['伝わる数', num]], v => '近くの敵' + num(v[1]) + 'に、ダメージの' + p1(v[0]) + 'を伝える');
  N('kihei', 'normal', '過負荷', { overload: even(1, 3) }, [['次の攻撃の威力', v => '+' + p1(v)]], v => '敵を倒すと、次の攻撃の威力+' + p1(v[0]));
  N('kettou', 'normal', '連撃', { flurry: even(0.04, 0.06), flurryN: even(4, 6, 0) }, [['1回ごとの速さ', v => '+' + p1(v)], ['重なる回数', v => v + '回']], v => '攻撃を続けるたび、攻撃の速さ+' + p1(v[0]) + '(' + v[1] + '回まで)');
  N('senshi', 'adv', '猛撃', { bash: even(0.18, 0.18), bashT: even(0.5, 1.3) }, [['確率', p1], ['気絶の時間', sec]], v => p1(v[0]) + 'の確率で、敵を' + sec(v[1]) + '気絶させる');
  N('yumi', 'adv', '盲目', { blind: even(0.16, 0.16), blindT: even(0.4, 1.3) }, [['確率', p1], ['盲目の時間', sec]], v => p1(v[0]) + 'の確率で、敵の攻撃が' + sec(v[1]) + '当たらなくなる');
  N('yari', 'adv', '吹き飛ばし', { knock: even(0.18, 0.18), knockD: even(4, 12) }, [['確率', p1], ['押し戻す距離', v => '' + v]], v => p1(v[0]) + 'の確率で、敵を距離' + v[1] + '押し戻し、よろけさせる(強敵とボスはよろけるだけ)');
  N('mahou', 'adv', '猛毒', { venom: even(0.25, 0.25), venomT: even(2, 5), venomP: even(0.012, 0.02) }, [['確率', p1], ['毒の時間', sec], ['0.5秒ごとのダメージ', v => '最大体力の' + p1(v)]], v => p1(v[0]) + 'の確率で' + sec(v[1]) + 'の毒。0.5秒ごとに最大体力の' + p1(v[2]) + '(強敵とボスには弱まる)');
  N('kihei', 'adv', '防御', { ward: even(0.15, 0.3) }, [['防ぐ確率', p1]], v => p1(v[0]) + 'の確率で、敵の攻撃を完全に防ぐ');
  N('kettou', 'adv', '吸血', { lifesteal: even(0.04, 0.12) }, [['回復', v => 'ダメージの' + p1(v)]], v => '与えたダメージの' + p1(v[0]) + 'を回復');
  N('jester', 'normal', '縮小', { shrink: even(0.1, 0.2), shrinkV: even(0.2, 0.4) }, [['確率', p1], ['下がる攻撃力', v => '-' + p1(v)]], v => p1(v[0]) + 'の確率で敵を3秒縮め、攻撃力-' + p1(v[1]));
  M('senshi', 'rare', '不動の刻印',   { tough: [0.06, 0.09, 0.12, 0.15, 0.2] },    v => '受けるダメージ-' + p(v[0]));
  M('yumi',   'rare', '連鎖の刻印',   { chain: [0.5, 0.7, 0.9, 1.1, 1.4] },        v => '30%の確率で、別の敵に' + p(v[0]) + 'の稲妻');
  M('yari',   'rare', '威圧の刻印',   { weaken: [0.08, 0.11, 0.14, 0.18, 0.24] },  v => '当てた敵の攻撃-' + p(v[0]));
  M('mahou',  'rare', '炎の刻印',     { burst: [0.6, 0.8, 1, 1.25, 1.6] },         v => '20%の確率で、周りごと' + p(v[0]) + 'の爆発');
  M('kihei',  'rare', '追撃の刻印',   { killhaste: [2, 2.6, 3.2, 4, 5] },          v => '敵を倒すと' + v[0] + '秒速く動く');
  M('kettou', 'rare', '闘志の刻印',   { fury: [0.02, 0.028, 0.036, 0.045, 0.06] }, v => '攻撃するたび攻撃+' + Math.round(v[0] * 1000) / 10 + '%(10回まで)');
  M('senshi', 'legend', '再生の刻印', { regen: [0.01, 0.014, 0.018, 0.023, 0.03] }, v => '毎秒、体力の' + Math.round(v[0] * 1000) / 10 + '%を回復');
  M('yumi',   'legend', '狩人の刻印', { bane: [0.15, 0.21, 0.27, 0.34, 0.45] },    v => '強敵とボスへ+' + p(v[0]));
  M('yari',   'legend', '裁きの刻印', { killheal: [0.1, 0.14, 0.18, 0.23, 0.3] },  v => '敵を倒すと体力の' + p(v[0]) + 'を回復');
  M('mahou',  'legend', '隕石の刻印', { meteor: [1.6, 2, 2.4, 2.9, 3.6] },         v => '10%の確率で、3体に' + p(v[0]) + 'の隕石');
  M('kihei',  'legend', '地鳴りの刻印', { quake: [0.8, 1, 1.2, 1.5, 1.9] },        v => '8%の確率で、広い範囲に' + p(v[0]) + 'と気絶');
  M('kettou', 'legend', '不滅の刻印', { revive: [0.25, 0.32, 0.4, 0.5, 0.65] },    v => '一度だけ体力' + p(v[0]) + 'で立ち上がる');
  M('senshi', 'myth', '王威の刻印',   { awe: [0.1, 0.14, 0.18, 0.22, 0.28] },      v => 'いるだけで敵全員の攻撃-' + p(v[0]));
  M('yumi',   'myth', '天弓の刻印',   { volley: [0.9, 1.1, 1.3, 1.6, 2], chain: [0.8, 1, 1.2, 1.5, 1.9] }, v => p(v[0]) + 'の追撃と、' + p(v[1]) + 'の稲妻');
  M('yari',   'myth', '神槍の刻印',   { sunder: [0.18, 0.23, 0.28, 0.34, 0.42], execute: [0.4, 0.5, 0.6, 0.75, 1] }, v => '敵の受けるダメージ+' + p(v[0]) + '、弱った敵へ+' + p(v[1]));
  M('mahou',  'myth', '星界の刻印',   { meteor: [2.6, 3.1, 3.7, 4.4, 5.4], burst: [0.9, 1.1, 1.3, 1.6, 2] }, v => p(v[0]) + 'の隕石と、' + p(v[1]) + 'の爆発');
  M('kihei',  'myth', '天馬の刻印',   { quake: [1.4, 1.7, 2, 2.4, 3], killhaste: [3, 3.6, 4.2, 5, 6] }, v => p(v[0]) + 'の地震、倒すと' + v[1] + '秒速く動く');
  M('kettou', 'myth', '剣神の刻印',   { crit: [0.15, 0.19, 0.23, 0.28, 0.35], fury: [0.04, 0.05, 0.06, 0.075, 0.095] }, v => p(v[0]) + 'で2倍、攻撃するたび+' + Math.round(v[1] * 1000) / 10 + '%');
})();

// ---- 宝具 ---- 星の雫で買う。持っているだけで味方全員に効き、同じ物を買うと段階が上がる
DATA.rarity = { c: { name: '並', color: '#d9c3ae', max: 3 }, u: { name: '良', color: '#7fd4ff', max: 2 }, r: { name: '秘', color: '#e29bff', max: 1 }, l: { name: '至宝', color: '#ffd84a', max: 1 } };
DATA.gearSlots = 6;
DATA.gear = {
  fist:    { name: '力の籠手',     rar: 'c', cost: 2, icon: ['glove', '#d9603a'], fx: { atk: 0.04 },            text: '攻撃+4%' },
  coat:    { name: '旅人の外套',   rar: 'c', cost: 2, icon: ['coat', '#4f9a4a'],  fx: { hp: 0.05 },             text: '体力+5%' },
  buckler: { name: '守りの小盾',   rar: 'c', cost: 2, icon: ['shield', '#4d7fc4'], fx: { fx_startShield: 0.05 }, text: '開始時に体力5%分の盾' },
  ring:    { name: '早業の指輪',   rar: 'c', cost: 3, icon: ['ring', '#58d6e8'],  fx: { rate: 0.03 },           text: '行動の速さ+3%' },
  amulet:  { name: '鉄の護符',     rar: 'c', cost: 2, icon: ['orb', '#8a93a8'],   fx: { def: 6 },               text: '守り+6' },
  sandal:  { name: '羽の靴',       rar: 'c', cost: 2, icon: ['boot', '#e8c25a'],  fx: { move: 0.08 },           text: '移動の速さ+8%' },
  herb:    { name: '薬草の束',     rar: 'c', cost: 3, icon: ['leaf', '#62b85c'],  fx: { fx_regen: 0.003 },      text: '毎秒、体力の0.3%を回復' },
  lens:    { name: '鷹の眼鏡',     rar: 'c', cost: 2, icon: ['ring', '#e8b45a'],  fx: { range: 2 },             text: '遠距離の攻撃範囲+2' },
  bag:     { name: '商人の袋',     rar: 'c', cost: 3, icon: ['bag', '#a8683a'],   fx: { shop: 0.03 },           text: 'ショップの値段-3%' },
  wedge:   { name: 'とどめの短剣', rar: 'c', cost: 3, icon: ['blade', '#c22a4a'], fx: { fx_execute: 0.08 },     text: '体力30%以下の敵へ+8%' },
  venom:   { name: '毒の小瓶',     rar: 'u', cost: 5, icon: ['vial', '#7fbf3a'],  fx: { fx_poison: 0.10 },      text: '3秒間、毎秒攻撃の10%の毒' },
  hammer:  { name: '雷の槌',       rar: 'u', cost: 5, icon: ['mallet', '#ffd84a'], fx: { fx_stun: 0.04 },       text: '4%の確率で敵を気絶させる' },
  fang:    { name: '吸血の牙',     rar: 'u', cost: 5, icon: ['fang', '#f6efdf'],  fx: { fx_lifesteal: 0.04 },   text: '与えたダメージの4%を回復' },
  sigil:   { name: '会心の印',     rar: 'u', cost: 5, icon: ['orb', '#ff5a48'],   fx: { fx_crit: 0.04 },        text: '4%の確率でダメージ2倍' },
  spike:   { name: '茨の鎧',       rar: 'u', cost: 4, icon: ['coat', '#7a5a3a'],  fx: { fx_thorns: 0.08 },      text: '受けたダメージの8%を返す' },
  horn:    { name: '狩りの角笛',   rar: 'u', cost: 5, icon: ['fang', '#d08a35'],  fx: { boss: 0.08 },           text: '強敵とボスへ+8%' },
  chisel:  { name: '鎧砕きの鑿',   rar: 'u', cost: 5, icon: ['blade', '#8a93a8'], fx: { fx_sunder: 0.05 },      text: '当てた敵が受けるダメージ+5%' },
  piggy:   { name: '貯金の壺',     rar: 'u', cost: 4, icon: ['bag', '#e29bb0'],   fx: { interest: 0.03 },       text: '勝つと所持金の3%を追加(最大60G)' },
  storm:   { name: '稲妻の宝珠',   rar: 'r', cost: 7, icon: ['orb', '#7a8cff'],   fx: { fx_chain: 0.5 },        text: '30%の確率で、別の敵に50%の稲妻' },
  aegis:   { name: '聖騎士の盾',   rar: 'r', cost: 7, icon: ['shield', '#ffe48a'], fx: { fx_tough: 0.10 },      text: '受けるダメージ-10%' },
  string:  { name: '二重の弦',     rar: 'r', cost: 7, icon: ['ring', '#9be87a'],  fx: { fx_volley: 0.4 },       text: '3回に1回、40%の追撃' },
  tower:   { name: '物見の塔',     rar: 'r', cost: 7, icon: ['mallet', '#a8683a'], fx: { range: 10, atk: 0.05 }, text: '遠距離の攻撃範囲+10、攻撃+5%' },
  heart:   { name: '燃える心臓',   rar: 'l', cost: 9, icon: ['bag', '#ff3a2a'],   fx: { atk: 0.30, hp: -0.12 }, text: '攻撃+30%、体力-12%' },
  crown:   { name: '王者の冠',     rar: 'l', cost: 10, icon: ['crown', '#ffd84a'], fx: { atk: 0.10, hp: 0.10, rate: 0.05 }, text: '攻撃と体力+10%、行動の速さ+5%' },
  plume:   { name: '不死鳥の羽',   rar: 'l', cost: 9, icon: ['leaf', '#ff8a2e'],  fx: { fx_revive: 0.20 },      text: '全員が一度だけ体力20%で立ち上がる' },
  star:    { name: '流星の杖',     rar: 'l', cost: 9, icon: ['orb', '#d79bff'],   fx: { fx_meteor: 1.2 },       text: '10%の確率で、3体に120%の隕石' }
};

// ---- 願い石 ---- 課題を達成すると、石ごとの特別な召喚ができる。rank: C<B<A<S(Sはエンドレスだけ)
// n=体数 odds=等級の確率 star=星 lv=追加Lv pick=3体から選ぶ same=一番強い仲間と同じ系統
DATA.wishes = {
  origin: { name: '始まりの石', rank: 'C', color: '#9fd4ff', make: { n: 1, odds: { adv: 0.33, rare: 0.11, legend: 0.01 } }, text: '等級の高い仲間が来やすい召喚' },
  twin:   { name: '双子の石',   rank: 'C', color: '#8fe07a', make: { n: 2 }, text: '仲間が2体来る' },
  kin:    { name: '同胞の石',   rank: 'C', color: '#d08a35', make: { n: 1, same: 1, lv: 2 }, text: '一番強い仲間と同じ系統がLv3で来る' },
  trio:   { name: '三つ星の石', rank: 'B', color: '#ffe48a', make: { n: 3 }, text: '仲間が3体来る' },
  omen:   { name: '予見の石',   rank: 'B', color: '#d79bff', make: { n: 1, pick: 3, odds: { adv: 0.4, rare: 0.1 } }, text: '3体の候補から1体を選ぶ' },
  master: { name: '熟練の石',   rank: 'B', color: '#ff9a7a', make: { n: 1, star: 2, lv: 4 }, text: '2星の仲間がLv5で来る' },
  shrine: { name: '聖域の石',   rank: 'A', color: '#e29bff', make: { n: 1, odds: { rare: 0.95, legend: 0.05 } }, text: '希少以上の仲間が必ず来る' },
  gamble: { name: '賭けの石',   rank: 'A', color: '#ff5a68', make: { n: 1, odds: { adv: 0.8, legend: 0.19, myth: 0.01 } }, text: '上級か、2割で伝説の仲間が来る' },
  rift:   { name: '裂け目の石', rank: 'A', color: '#59e8d8', make: { n: 2, odds: { adv: 0.7, rare: 0.3 } }, text: '上級以上の仲間が2体来る' },
  eclipse:{ name: '日蝕の石',   rank: 'S', color: '#ffd84a', make: { n: 1, odds: { legend: 0.94, myth: 0.06 } }, text: '伝説以上の仲間が必ず来る' },
  galaxy: { name: '銀河の石',   rank: 'S', color: '#8a5cff', make: { n: 1, star: 3, lv: 15, odds: { rare: 0.8, legend: 0.2 } }, text: '3星の仲間がLv16で来る' }
};
// 課題。ev=数える出来事 / n=必要な数(ランクごと) / top=合計ではなく一度に届けばよい
DATA.quests = {
  spin:    { text: 'スロットをN回回す',             n: { C: 5, B: 12, A: 20, S: 30 } },
  line:    { text: 'ラインをN本揃える',             n: { C: 3, B: 7, A: 12, S: 20 } },
  multi:   { text: '2ライン以上の同時揃いをN回',    n: { C: 1, B: 2, A: 4, S: 6 } },
  kill:    { text: '敵をN体倒す',                   n: { C: 15, B: 45, A: 90, S: 130 } },
  clean:   { text: '1体も通さずN回勝つ',            n: { C: 2, B: 5, A: 8, S: 10 } },
  alive:   { text: '誰も倒れずにN回勝つ',           n: { C: 1, B: 3, A: 5, S: 6 } },
  fast:    { text: '15秒以内にN回勝つ',             n: { C: 1, B: 3, A: 5, S: 5 } },
  absorb:  { text: '仲間をN体吸収させる',           n: { C: 3, B: 8, A: 14, S: 20 } },
  promote: { text: '仲間をN回昇格させる',           n: { C: 1, B: 2, A: 4, S: 4 } },
  buy:     { text: 'ショップで道具をN個買う',       n: { C: 2, B: 4, A: 7, S: 10 } },
  gear:    { text: '宝具をN回買う',                 n: { C: 1, B: 3, A: 5, S: 6 } },
  strong:  { text: '強敵かボスにN回勝つ',           n: { C: 1, B: 2, A: 3, S: 3 } },
  mark:    { text: '刻印をN回受け継ぐ',             n: { C: 2, B: 5, A: 9, S: 12 } },
  nonudge: { text: 'ナッジも爆裂も使わずN回勝つ',   n: { C: 1, B: 3, A: 4, S: 5 } },
  level:   { text: '仲間1体をLvNまで育てる',        n: { C: 5, B: 14, A: 28, S: 90 }, top: 1 },
  hold:    { text: '所持金をNG以上にする',          n: { C: 600, B: 900, A: 1300, S: 2000 }, top: 1 }
};

// ---- エンドレスの支配者 ---- 40から先のボスを倒すと、3つの扉から次の10ウェーブを選ぶ
DATA.hosts = {
  deep:   { name: '巨躯の支配者', color: '#7fb0ff', text: '敵の体力+10%', hp: 1.10 },
  blood:  { name: '血の支配者',   color: '#ff5a68', text: '敵の攻撃+12%、体力-5%', atk: 1.12, hp: 0.95 },
  frost:  { name: '霜の支配者',   color: '#8fe8ff', text: '敵の体力+20%、行動の速さ-10%', hp: 1.20, rate: 0.90 },
  venom:  { name: '毒の支配者',   color: '#9be87a', text: '敵の攻撃+6%、味方の回復-30%', atk: 1.06, heal: 0.70 },
  gold:   { name: '黄金の支配者', color: '#ffd84a', text: '敵の体力+15%、クリスタル+25%', hp: 1.15, crystal: 1.25 },
  shadow: { name: '影の支配者',   color: '#b79aff', text: '遠距離から受けるダメージ-20%、近距離は+10%', far: 0.80, near: 1.10 },
  sand:   { name: '砂の支配者',   color: '#e8b45a', text: '敵の行動の速さ+15%、体力-8%', rate: 1.15, hp: 0.92 },
  ash:    { name: '灰の支配者',   color: '#c8c2b8', text: '敵の体力+6%、毒と刻印の追加ダメージ-40%', hp: 1.06, proc: 0.60 }
};
DATA.doorRewards = { core: 'コアを1つ選ぶ', drops: '星の雫', gold: 'お金', wish: '願い石が1つすぐ叶う' };
DATA.medals = [[40, '銅'], [55, '銀'], [70, '金'], [90, '虹']];
// 精鋭とボスの特性
DATA.foeTraits = {
  lifesteal: { name: '吸血', v: 0.3 }, thorns: { name: '棘', v: 0.15 }, startShield: { name: '結界', v: 0.5 }, regen: { name: '再生', v: 0.012 }, revive: { name: '不死', v: 0.4 },
  slow: { name: '冷気', v: 2 }, tough: { name: '鉄壁', v: 0.3 }, crit: { name: '狂暴', v: 0.3 }, stun: { name: '雷撃', v: 0.15 }, fury: { name: '激昂', v: 0.05 }
};

// ---- 実績 ---- key の合計(または最高)が n に届くと達成。報酬はクリスタル
DATA.feats = {};
(function () {
  const F = (cat, key, name, text, n, crystal) => { DATA.feats[key + '_' + n] = { cat, key, name, text, n, crystal }; };
  F('進軍', 'clear', '最初の勝利', 'どこかのステージをクリア', 1, 5); F('進軍', 'clear', '歴戦の王国', 'ステージを10回クリア', 10, 15); F('進軍', 'clear', '不落の王国', 'ステージを40回クリア', 40, 40);
  DATA.stages.forEach((s, i) => { F('進軍', 'hard' + i, s.name + 'の覇者', s.name + 'のハードをクリア', 1, 15 + i * 5); });
  F('進軍', 'endless', '果てなき道', 'エンドレスでウェーブ30を突破', 30, 20); for (const [w, m] of DATA.medals) F('進軍', 'endless', m + 'のメダル', 'エンドレスでウェーブ' + w + 'を突破', w, w); F('進軍', 'endless', '奈落の向こう', 'エンドレスでウェーブ110を突破', 110, 150);
  F('スロット', 'spin', '回し始め', '合計50回回す', 50, 5); F('スロット', 'spin', '回し続ける者', '合計1000回回す', 1000, 30); F('スロット', 'line', '百本揃い', '合計100本揃える', 100, 10); F('スロット', 'lines', '三重奏', '一度に3ライン揃える', 3, 10); F('スロット', 'lines', '四重奏', '一度に4ライン揃える', 4, 20); F('スロット', 'jackpot', '大当たり', '9マスすべて同じ絵柄にする', 1, 50); F('スロット', 'jester', '道化の訪れ', 'ジョーカーを3つ揃える', 1, 10); F('スロット', 'blast', '爆裂の使い手', '爆裂で30回揃える', 30, 15);
  F('仲間', 'absorb', '力の継承', '合計50体を吸収させる', 50, 10); F('仲間', 'absorb', '大いなる継承', '合計500体を吸収させる', 500, 30); F('仲間', 'star3', '三つ星の誕生', '3星に昇格させる', 1, 10); F('仲間', 'star3', '精鋭の軍団', '合計30回、3星に昇格させる', 30, 25); F('仲間', 'level', '目覚め', '仲間1体をLv30にする', 30, 10); F('仲間', 'level', '頂', '仲間1体をLv100にする', 100, 30); F('仲間', 'g_legend', '伝説との出会い', '伝説の仲間を召喚する', 1, 20); F('仲間', 'g_myth', '神話との出会い', '神話の仲間を召喚する', 1, 40); F('仲間', 'mark5', '刻印の極み', '刻印を段階5にする', 1, 15); F('仲間', 'facs', '同盟', '3つの陣営のボーナスを同時に出す', 3, 20);
  F('収集', 'units', '仲間集め', '図鑑の仲間を20種見つける', 20, 10); F('収集', 'units', '仲間図鑑の完成', '図鑑の仲間を全種見つける', 47, 40); F('収集', 'foes', '敵を知る者', '図鑑の敵を全種見つける', 35, 30); F('収集', 'cores', 'コア図鑑の完成', '図鑑のコアを全種見つける', 24, 30); F('収集', 'gears', '宝具図鑑の完成', '図鑑の宝具を全種見つける', 26, 30); F('収集', 'wish', '願いの成就', '願い石を30回叶える', 30, 25); F('収集', 'gearfull', '宝物庫', '宝具を6つ持つ', 6, 15);
  F('挑戦', 'c_clean', '鉄壁の守り', 'ノーマル以上を、ライフを1つも失わずクリア', 1, 25); F('挑戦', 'c_noshop', '質素な軍', 'ノーマル以上を、ショップで何も買わずクリア', 1, 25); F('挑戦', 'c_few', '少数精鋭', 'ノーマル以上を、出撃4体以下のままクリア', 1, 30); F('挑戦', 'c_nonudge', '運だけの勝負', 'ノーマル以上を、ナッジも爆裂も使わずクリア', 1, 20); F('挑戦', 'c_one', '一族の絆', 'ノーマル以上を、出撃を2系統以下にしたままクリア', 1, 30); F('挑戦', 'c_heart', '最後の灯', 'ライフ残り1でクリア', 1, 10);
  F('記録', 'kill', '千の敵', '合計1000体を倒す', 1000, 10); F('記録', 'kill', '万の敵', '合計10000体を倒す', 10000, 40); F('記録', 'boss', 'ボス狩り', 'ボスに合計25回勝つ', 25, 15); F('記録', 'boss', 'ボス殺し', 'ボスに合計100回勝つ', 100, 40); F('記録', 'run', '挑み続ける者', '50回出撃する', 50, 20); F('記録', 'run', '百戦錬磨', '100回出撃する', 100, 40);
})();
