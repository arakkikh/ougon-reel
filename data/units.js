// 仲間の数値。range は届く距離、rate は1秒あたりの行動回数。
var DATA = globalThis.DATA || (globalThis.DATA = {});
DATA.factions = {
  minato: { name: '港', color: '#4f9be8' },
  ushio:  { name: '潮', color: '#35c2a1' },
  tomori: { name: '灯', color: '#f0a63c' }
};
DATA.units = {
  ikari:   { name: 'いかり番',   role: '盾役', faction: 'minato', row: 'front', hp: 270, atk: 13, def: 40, rate: 0.8, range: 10, speed: 14, skill: 'guard',
             text: '敵を引きつける。6秒ごとに盾で身を守る。' },
  hokiri:  { name: '帆切り',     role: '剣士', faction: 'minato', row: 'front', hp: 165, atk: 24, def: 18, rate: 1.0, range: 10, speed: 20, skill: 'cleave',
             text: '3回に1回、周りの敵もまとめて斬る。' },
  shibuki: { name: 'しぶき射ち', role: '弓',   faction: 'ushio',  row: 'back',  hp: 95,  atk: 21, def: 5,  rate: 1.1, range: 82, speed: 0,  skill: 'snipe',
             text: '遠くから射つ。4回に1回は2倍の強さ。' },
  shinju:  { name: '真珠守',     role: '回復', faction: 'ushio',  row: 'back',  hp: 110, atk: 16, def: 8,  rate: 0.9, range: 70, speed: 0,  skill: 'heal',
             text: '一番傷ついた仲間を治す。全員元気なら攻撃する。' },
  hidane:  { name: '火種使い',   role: '魔法', faction: 'tomori', row: 'back',  hp: 85,  atk: 30, def: 4,  rate: 0.5, range: 66, speed: 0,  skill: 'splash',
             text: '当たった場所の周りも燃やす。' },
  kane:    { name: '鐘鳴らし',   role: '支援', faction: 'tomori', row: 'back',  hp: 115, atk: 13, def: 10, rate: 0.8, range: 66, speed: 0,  skill: 'bell',
             text: '味方全員の攻撃+12%。7秒ごとに3秒間、行動を速くする。' }
};
