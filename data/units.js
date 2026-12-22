// 仲間の数値。range は届く距離、rate は1秒あたりの行動回数。
// tier=星の数 / line=系統 / next=昇格先(第2段階で追加) / faction=陣営(1星は無し) / grade=等級
var DATA = globalThis.DATA || (globalThis.DATA = {});
// 等級。今は「通常」だけ。上級やレアを足すときは、ここに1行加えて units の grade に書く
DATA.grades = { normal: { name: '通常', mul: 1 } };
DATA.factions = {};
DATA.lines = {
  senshi: { name: '戦士',     color: '#4d7fc4' },
  yumi:   { name: '弓兵',     color: '#4c9a4a' },
  yari:   { name: '槍兵',     color: '#d08a35' },
  mahou:  { name: '魔法使い', color: '#8a5cc7' },
  kihei:  { name: '騎兵',     color: '#a4653a' },
  kettou: { name: '決闘者',   color: '#c23b4a' }
};
DATA.rows = { front: '前衛', mid: '中衛', back: '後衛' };
DATA.units = {
  senshi: { name: '戦士', line: 'senshi', tier: 1, grade: 'normal', faction: null, next: [], role: '盾', row: 'front',
    hp: 290, atk: 14, def: 42, rate: 0.8, range: 10, speed: 14, skill: 'guard', text: '敵を引きつける。6秒ごとに盾を構え、体力18%分のダメージを防ぐ。' },
  yumi: { name: '弓兵', line: 'yumi', tier: 1, grade: 'normal', faction: null, next: [], role: '単体攻撃', row: 'back',
    hp: 100, atk: 21, def: 5, rate: 1.1, range: 84, speed: 0, skill: 'snipe', text: '遠くの敵を射る。4回に1回は2倍の強さ。' },
  yari: { name: '槍兵', line: 'yari', tier: 1, grade: 'normal', faction: null, next: [], role: '貫通', row: 'mid',
    hp: 160, atk: 20, def: 20, rate: 0.85, range: 24, speed: 14, skill: 'pierce', text: '前衛の後ろから突き、一直線に並ぶ敵をまとめて貫く。' },
  mahou: { name: '魔法使い', line: 'mahou', tier: 1, grade: 'normal', faction: null, next: [], role: '魔法', row: 'back',
    hp: 90, atk: 31, def: 4, rate: 0.7, range: 70, speed: 0, skill: 'magic', text: '魔法弾を放つ。敵の守りを無視する。' },
  kihei: { name: '騎兵', line: 'kihei', tier: 1, grade: 'normal', faction: null, next: [], role: '突撃', row: 'front',
    hp: 185, atk: 22, def: 22, rate: 0.9, range: 11, speed: 20, skill: 'charge', text: '開始直後と8秒ごとに突撃し、2.5倍の一撃で敵を押し返す。' },
  kettou: { name: '決闘者', line: 'kettou', tier: 1, grade: 'normal', faction: null, next: [], role: '一騎打ち', row: 'front',
    hp: 180, atk: 25, def: 20, rate: 1.0, range: 10, speed: 19, skill: 'duel', text: '一番強い敵を狙う。同じ相手を攻撃し続けるほど強くなる(最大+60%)。' }
};
