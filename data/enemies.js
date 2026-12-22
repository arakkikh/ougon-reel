// 敵の数値。ai: walk=仲間と戦う / runner=仲間を無視して灯台へ走る
var DATA = globalThis.DATA || (globalThis.DATA = {});
DATA.enemies = {
  shizuku: { name: '霧しずく',   hp: 62,  atk: 9,  def: 0,  rate: 0.8, range: 9,  speed: 13, size: 8,  ai: 'walk',   text: 'ふつうの影。' },
  hane:    { name: '群れ羽',     hp: 34,  atk: 7,  def: 0,  rate: 1.2, range: 9,  speed: 22, size: 7,  ai: 'walk',   text: '弱いが速く、数が多い。' },
  kokai:   { name: '黒よろい貝', hp: 125, atk: 12, def: 60, rate: 0.6, range: 9,  speed: 9,  size: 10, ai: 'walk',   text: '守りがとても固い。' },
  kaze:    { name: 'すり抜け風', hp: 58,  atk: 0,  def: 0,  rate: 0,   range: 0,  speed: 17, size: 8,  ai: 'runner', text: '戦わず灯台へ走る。通すとライフが減る。' },
  sumi:    { name: '墨吐き',     hp: 66,  atk: 14, def: 0,  rate: 0.6, range: 40, speed: 11, size: 9,  ai: 'walk',   text: '離れた場所から墨を飛ばす。' },
  moya:    { name: 'もや祈り',   hp: 85,  atk: 14, def: 5,  rate: 0.6, range: 40, speed: 10, size: 9,  ai: 'walk',   skill: 'heal', text: '他の影を治す。' },
  hasami:  { name: '大ばさみ',   hp: 620, atk: 34, def: 25, rate: 0.6, range: 13, speed: 9,  size: 17, ai: 'walk',   skill: 'smash', text: '強敵。周りをまとめて叩く。' },
  nushi:   { name: '霧ぬし',     hp: 1050, atk: 28, def: 20, rate: 0.5, range: 16, speed: 7,  size: 22, ai: 'walk',   skill: 'summon', text: 'ボス。霧しずくを呼び、周りをまとめて叩く。' }
};
