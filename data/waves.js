// ステージと難易度。1ランは「ステージ×難易度」を選んで始める
var DATA = globalThis.DATA || (globalThis.DATA = {});
// mix=ふつうのウェーブに出る組み合わせ(順番に使う) / strong=5,15,25の強敵 / boss=10,20,30のボス
// tune=難易度ごとの、後半の伸びの調整
// power=[体力, 攻撃, 30ウェーブ目までに体力がさらに何倍になるか] / crystal=もらえるクリスタルの基本
DATA.stages = [
  { id: 'forest', name: '森',         power: [1, 1, 1],       crystal: 2,  strong: 'boar',     boss: 'treant',   mix: [['goblin'], ['goblin', 'wolf'], ['goblin', 'thief'], ['orc', 'slinger'], ['wolf', 'slinger'], ['orc', 'goblin'], ['goblin', 'shaman', 'slinger'], ['orc', 'wolf', 'thief']] },
  { id: 'cave',   name: '洞窟',       power: [1.25, 1.15, 1.2], tune: { normal: 1.1, hard: 0.9 }, crystal: 3,  strong: 'troll',    boss: 'spider',   mix: [['bat'], ['skeleton'], ['bat', 'thief'], ['beetle', 'bat'], ['skeleton', 'shaman'], ['beetle', 'skeleton'], ['bat', 'skeleton', 'slinger'], ['beetle', 'shaman', 'thief']] },
  { id: 'waste',  name: '荒野',       power: [1.3, 1.17, 1.3], tune: { hard: 0.8 }, crystal: 4,  strong: 'ogre',     boss: 'sandking', mix: [['scorpion'], ['vulture', 'scorpion'], ['bandit', 'thief'], ['bandit', 'orc'], ['vulture'], ['scorpion', 'bandit'], ['vulture', 'orc', 'bandit'], ['scorpion', 'vulture', 'thief']] },
  { id: 'ruins',  name: '遺跡',       power: [1.5, 1.28, 1.5], tune: { hard: 0.78 },   crystal: 6,  strong: 'gargoyle', boss: 'colossus', mix: [['skeleton', 'ghost'], ['cursed'], ['ghost', 'thief'], ['statue', 'ghost'], ['cursed', 'skeleton'], ['ghost'], ['statue', 'cursed'], ['cursed', 'ghost', 'thief']] },
  { id: 'hell',   name: '灼熱の地獄', power: [1.8, 1.42, 2.4], tune: { hard: 0.79 }, crystal: 8,  strong: 'minotaur', boss: 'dragon',   mix: [['hound'], ['imp', 'hound'], ['hound', 'thief'], ['magma', 'imp'], ['cursed', 'imp'], ['magma', 'hound'], ['imp'], ['magma', 'imp', 'thief']] },
  { id: 'void',   name: '異空間',     power: [2.45, 1.65, 2.1], tune: { normal: 0.93, hard: 0.69 },  crystal: 11, strong: 'riftlord', boss: 'voidking', mix: [['shade'], ['watcher', 'shade'], ['shade', 'thief'], ['rift', 'watcher'], ['magma', 'watcher'], ['rift', 'shade'], ['watcher'], ['rift', 'watcher', 'thief']] }
];
// last=最後のウェーブ / late=後半のウェーブの伸び / power=敵の体力と攻撃の倍率 / crystal=クリスタルの倍率
DATA.modes = {
  easy:    { name: 'イージー',   last: 10, power: 0.98, late: 1, crystal: 1, color: '#8be892' },
  normal:  { name: 'ノーマル',   last: 20, power: 1.6, late: 4.3, crystal: 2, color: '#8fd0ff' },
  hard:    { name: 'ハード',     last: 30, power: 1.6, late: 3.3, crystal: 3, color: '#ff9a7a' },
  endless: { name: 'エンドレス', last: Infinity, power: 1.6, late: 2.0, crystal: 3, color: '#d79bff' }
};
