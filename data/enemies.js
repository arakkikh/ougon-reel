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
  treant:  { name: '森喰いの大樹',     hp: 1380, atk: 31, def: 20, rate: 0.5, range: 16, speed: 7,  size: 22, ai: 'walk',   skill: { area: { every: 3, r: 20, k: 0.7 }, smash: 1, call: { id: 'sapling', every: 9 } }, text: 'ボス。呪いの苗木を生み、周りを根でなぎ払う。' },
  // 洞窟
  bat:       { name: '洞窟コウモリ',   hp: 32,  atk: 7,  def: 0,  rate: 1.2, range: 9,  speed: 24, size: 7,  ai: 'diver',  text: '前衛を飛び越え、後ろの仲間を狙う。' },
  beetle:    { name: '石殻虫',         hp: 110, atk: 11, def: 90, rate: 0.7, range: 9,  speed: 9,  size: 10, ai: 'walk',   text: '石のように固い殻。魔法がよく効く。' },
  skeleton:  { name: '骨の兵',         hp: 60,  atk: 11, def: 5,  rate: 0.8, range: 9,  speed: 13, size: 8,  ai: 'walk',   fx: { revive: 0.4 }, text: '倒れても一度だけ立ち上がる。' },
  spiderling:{ name: '子蜘蛛',         hp: 30,  atk: 6,  def: 0,  rate: 1.0, range: 9,  speed: 18, size: 7,  ai: 'walk',   text: '大蜘蛛が呼ぶ手下。' },
  spider:    { name: '洞窟の大蜘蛛',   hp: 900, atk: 26, def: 15, rate: 0.6, range: 34, speed: 8, size: 20, ai: 'walk',   skill: { call: { id: 'spiderling', every: 8 }, area: { every: 3, r: 16, k: 0.6 }, smash: 1 }, fx: { slow: 1.5 }, text: 'ボス。糸で動きを遅くし、子蜘蛛を次々に呼ぶ。' },
  // 荒野
  scorpion:  { name: '赤さそり',       hp: 70,  atk: 11, def: 30, rate: 0.8, range: 10, speed: 14, size: 9,  ai: 'walk',   fx: { slow: 1.5 }, text: '毒針で仲間の動きを遅くする。' },
  vulture:   { name: '荒野の禿鷹',     hp: 48,  atk: 11, def: 0,  rate: 1.0, range: 10, speed: 22, size: 8,  ai: 'diver',  text: '空から後ろの仲間を襲う。' },
  bandit:    { name: '砂賊',           hp: 66,  atk: 15, def: 5,  rate: 0.65,range: 46, speed: 12, size: 8,  ai: 'walk',   text: '遠くから弩を撃つ。' },
  ogre:      { name: '荒野の大鬼',     hp: 820, atk: 36, def: 30, rate: 0.6, range: 14, speed: 9,  size: 18, ai: 'walk',   skill: { area: { every: 2, r: 20, k: 0.7 }, smash: 1 }, text: '強敵。2回に1回、大金づちで周りごと叩きつぶす。' },
  // 遺跡
  statue:    { name: '動く石像',       hp: 150, atk: 14, def: 80, rate: 0.55,range: 10, speed: 8,  size: 11, ai: 'walk',   text: '重く固い。ゆっくり近づいてくる。' },
  ghost:     { name: '遺跡の亡霊',     hp: 60,  atk: 14, def: 40, rate: 0.7, range: 36, speed: 13, size: 8,  ai: 'walk',   skill: { magic: 1 }, text: '守りを無視する青い火を放つ。' },
  cursed:    { name: '呪われた騎士',   hp: 105, atk: 15, def: 45, rate: 0.8, range: 10, speed: 12, size: 9,  ai: 'walk',   skill: { guard: { every: 6, rate: 0.25 } }, text: '6秒ごとに盾を張り直す。' },
  colossus:  { name: '遺跡の巨像',     hp: 1150, atk: 31, def: 40, rate: 0.5, range: 16, speed: 7,  size: 22, ai: 'walk',   skill: { guard: { every: 10, rate: 0.08 }, area: { every: 2, r: 22, k: 0.7 }, smash: 1 }, text: 'ボス。盾を張り直しながら、広い範囲を踏みつぶす。' },
  // 灼熱の地獄
  hound:     { name: '炎の猟犬',       hp: 52,  atk: 13, def: 0,  rate: 1.2, range: 9,  speed: 23, size: 8,  ai: 'walk',   text: '火をまとい、群れで駆けてくる。' },
  imp:       { name: '火吹き小鬼',     hp: 62,  atk: 14, def: 0,  rate: 0.7, range: 42, speed: 12, size: 8,  ai: 'walk',   skill: { magic: 1, area: { every: 2, r: 10, k: 0.6 } }, text: '守りを無視する火の玉。時々まわりも燃やす。' },
  magma:     { name: '溶岩人形',       hp: 150, atk: 14, def: 40, rate: 0.6, range: 10, speed: 9,  size: 11, ai: 'walk',   fx: { thorns: 0.12 }, text: '触れると熱い。受けたダメージの一部を返す。' },
  minotaur:  { name: '獄炎の牛魔',     hp: 1050, atk: 38, def: 35, rate: 0.65,range: 14, speed: 11, size: 19, ai: 'walk',   skill: { charge: { every: 8, mul: 2, r: 16, stun: 1 }, area: { every: 3, r: 18, k: 0.7 }, smash: 1 }, text: '強敵。8秒ごとに突進し、まとめて弾き飛ばす。' },
  // 異空間
  shade:     { name: '虚ろの影',       hp: 64,  atk: 14, def: 0,  rate: 1.0, range: 10, speed: 20, size: 8,  ai: 'diver',  text: '影に溶けて、後ろの仲間へ忍び寄る。' },
  watcher:   { name: '見つめる瞳',     hp: 80,  atk: 17, def: 10, rate: 0.6, range: 48, speed: 11, size: 9,  ai: 'walk',   skill: { magic: 1 }, text: '遠くから守りを無視する光線を放つ。' },
  rift:      { name: '裂け目の獣',     hp: 180, atk: 18, def: 45, rate: 0.7, range: 11, speed: 12, size: 11, ai: 'walk',   fx: { regen: 0.015 }, text: '傷が少しずつふさがっていく。' },
  voidking:  { name: '異空の王',       hp: 2150, atk: 42, def: 45, rate: 0.6, range: 40, speed: 7,  size: 22, ai: 'walk',   skill: { magic: 1, song: { every: 9, haste: 3, slow: 2.5 }, call: { id: 'shade', every: 11 }, area: { every: 2, r: 18, k: 0.6 } }, text: '最後のボス。時をゆがめて仲間を遅くし、影を呼び出す。' }
};
