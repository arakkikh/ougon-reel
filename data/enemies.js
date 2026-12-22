// 敵の数値。ai: walk=仲間と戦う / runner=仲間を無視して城門へ走る
var DATA = globalThis.DATA || (globalThis.DATA = {});
DATA.enemies = {
  goblin:  { name: 'ゴブリン',         hp: 62,  atk: 9,  def: 0,  rate: 0.8, range: 9,  speed: 13, size: 8,  ai: 'walk',   text: 'こん棒を振り回す、森の魔物。' },
  wolf:    { name: 'はぐれ狼',         hp: 34,  atk: 7,  def: 0,  rate: 1.2, range: 9,  speed: 22, size: 7.5,ai: 'walk',   text: '弱いが速く、群れで来る。' },
  orc:     { name: '丸太オーク',       hp: 125, atk: 12, def: 70, rate: 0.6, range: 9,  speed: 9,  size: 11, ai: 'walk',   text: '丸太の盾で守りが固い。魔法がよく効く。' },
  thief:   { name: '宝さらい',         hp: 44,  atk: 0,  def: 0,  rate: 0,   range: 0,  speed: 17, size: 8,  ai: 'runner', text: '戦わず城門へ走る。通すとライフが減る。' },
  slinger: { name: 'ゴブリン射手',     hp: 62,  atk: 13, def: 0,  rate: 0.6, range: 40, speed: 11, size: 8,  ai: 'walk',   text: '離れた場所から矢を放つ。' },
  shaman:  { name: 'きのこ祈祷師',     hp: 85,  atk: 14, def: 5,  rate: 0.6, range: 40, speed: 10, size: 9,  ai: 'walk',   skill: { heal: { mul: 1, n: 1 } }, text: '他の魔物を治す。' },
  sapling: { name: '呪いの苗木',       hp: 45,  atk: 7,  def: 0,  rate: 0.8, range: 9,  speed: 13, size: 7,  ai: 'walk',   text: '大樹から生まれた手下。' },
  boar:    { name: '鎧大猪',           hp: 560, atk: 30, def: 25, rate: 0.6, range: 13, speed: 9,  size: 17, ai: 'walk',   skill: { area: { every: 3, r: 20, k: 0.7 }, smash: 1 }, text: '強敵。3回に1回、周りをまとめて突き飛ばす。' },
  treant:  { name: '森喰いの大樹',     hp: 1380, atk: 31, def: 20, rate: 0.5, range: 16, speed: 7,  size: 22, ai: 'walk',   skill: { area: { every: 3, r: 20, k: 0.7 }, smash: 1, call: { id: 'sapling', every: 9 } }, text: 'ボス。呪いの苗木を生み、周りを根でなぎ払う。' }
};
