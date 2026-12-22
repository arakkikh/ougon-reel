// ショップの道具15種。on: 'unit'=仲間を1体選んで使う / 'run'=買うとすぐ効く
var DATA = globalThis.DATA || (globalThis.DATA = {});
DATA.items = {
  power:   { name: '力の薬',       icon: 'i_red',    price: 120, on: 'unit', add: { atk: 0.12 },  text: '1体の攻撃+12%' },
  life:    { name: '命の薬',       icon: 'i_green',  price: 110, on: 'unit', add: { hp: 0.15 },   text: '1体の体力+15%' },
  speed:   { name: '早さの薬',     icon: 'i_blue',   price: 130, on: 'unit', add: { rate: 0.08 }, text: '1体の行動の速さ+8%' },
  plate:   { name: '鉄の胸当て',   icon: 'i_plate',  price: 100, on: 'unit', add: { def: 14 },    text: '1体の守り+14' },
  book:    { name: '訓練書',       icon: 'i_book',   price: 150, on: 'unit', level: 1,            text: '1体のLv+1' },
  tome:    { name: '上級訓練書',   icon: 'i_tome',   price: 380, on: 'unit', level: 3,            text: '1体のLv+3' },
  scroll:  { name: '特性の巻物',   icon: 'i_scroll', price: 80,  on: 'unit', trait: true,         text: '1体の特殊効果を引き直す' },
  stone:   { name: '素質の砥石',   icon: 'i_stone',  price: 140, on: 'unit', reroll: true,        text: '1体の素質を引き直す(下がらない)' },
  gear:    { name: 'ナッジの歯車', icon: 'i_gear',   price: 90,  on: 'run',  text: 'このウェーブのナッジ+1回' },
  coin:    { name: '幸運の金貨',   icon: 'i_coin',   price: 180, on: 'run',  text: '次のスピンが必ず揃う' },
  whistle: { name: '召集の笛',     icon: 'i_horn',   price: 130, on: 'run',  text: '1星の仲間が1体来る(種類はおまかせ)' },
  card:    { name: 'ジョーカーの札', icon: 'i_card', price: 150, on: 'run',  text: '次のスピンで真ん中がジョーカーになる' },
  hammer:  { name: '城門の修理',   icon: 'i_hammer', price: 280, on: 'run',  text: 'ライフを1回復(最大まで)' },
  barrel:  { name: '爆弾樽',       icon: 'i_barrel', price: 110, on: 'run',  text: '次の戦闘、敵の体力-12%' },
  banner:  { name: '戦いの旗',     icon: 'i_banner', price: 100, on: 'run',  text: '次の戦闘、味方全員が最初の10秒速く動く' },
  ward:    { name: '守りの聖水',   icon: 'life',     price: 120, on: 'run',  text: '次の戦闘、全員に体力20%分の盾' },
  trap:    { name: '足止めの網',   icon: 'i_trap',   price: 110, on: 'run',  text: '次の戦闘、敵の動きが15%遅い' },
  feast:   { name: '勝利の宴',     icon: 'i_feast',  price: 480, on: 'run',  text: '出撃中の全員のLv+1' },
  mirror:  { name: '写し身の鏡',   icon: 'i_mirror', price: 170, on: 'unit', copy: true,          text: '選んだ仲間と同じ系統の1星が1体来る' },
  seal:    { name: '昇級の証',     icon: 'i_seal',   price: 520, on: 'unit', grade: true,         text: '1体の等級を1段上げる' },
  grease:  { name: '歯車の油',     icon: 'i_oil',    price: 90,  on: 'run',  text: 'スピンの料金が最初の値段に戻る' }
};
// 最初から店に並ぶ道具。残りはスキルツリーで解放する
DATA.baseItems = ['power', 'life', 'speed', 'plate', 'book', 'gear', 'whistle', 'hammer', 'barrel'];
