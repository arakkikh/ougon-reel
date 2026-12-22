// ウェーブの内容。groups は [敵, 数, 出始める秒, 間隔の秒]
var DATA = globalThis.DATA || (globalThis.DATA = {});
// ステージ。5ウェーブごとに切り替わる
DATA.stages = [
  { id: 'forest', name: '森',         from: 1 },
  { id: 'cave',   name: '洞窟',       from: 6 },
  { id: 'waste',  name: '荒野',       from: 11 },
  { id: 'ruins',  name: '遺跡',       from: 16 },
  { id: 'hell',   name: '灼熱の地獄', from: 21 },
  { id: 'void',   name: '異空間',     from: 26 }
];
DATA.waves = [
  // 森
  { type: 'normal', gold: 300, groups: [['goblin', 3, 0, 3]] },
  { type: 'normal', gold: 310, groups: [['goblin', 4, 0, 1.5], ['wolf', 4, 4, 0.6]] },
  { type: 'normal', gold: 320, groups: [['goblin', 5, 0, 1.2], ['thief', 1, 4, 1]] },
  { type: 'normal', gold: 330, groups: [['orc', 3, 0, 1.5], ['slinger', 3, 2, 1]] },
  { type: 'strong', gold: 450, groups: [['boar', 1, 0, 1], ['goblin', 4, 3, 1.5]] },
  // 洞窟
  { type: 'normal', gold: 350, groups: [['bat', 7, 0, 0.6], ['skeleton', 3, 1, 1.5]] },
  { type: 'normal', gold: 360, groups: [['beetle', 4, 0, 1.2], ['shaman', 2, 3, 2]] },
  { type: 'normal', gold: 370, groups: [['skeleton', 7, 0, 0.8], ['thief', 2, 4, 1]] },
  { type: 'normal', gold: 380, groups: [['beetle', 3, 0, 1], ['bat', 8, 2, 0.5], ['slinger', 3, 3, 1]] },
  { type: 'boss',   gold: 600, groups: [['spider', 1, 0, 1], ['skeleton', 3, 3, 2]] },
  // 荒野
  { type: 'normal', gold: 400, groups: [['scorpion', 6, 0, 1], ['vulture', 3, 3, 1]] },
  { type: 'normal', gold: 410, groups: [['bandit', 5, 1, 0.8], ['orc', 4, 0, 1]] },
  { type: 'normal', gold: 420, groups: [['vulture', 7, 0, 0.7], ['scorpion', 4, 2, 1]] },
  { type: 'normal', gold: 430, groups: [['bandit', 5, 1, 0.8], ['scorpion', 5, 0, 0.8], ['thief', 2, 5, 1]] },
  { type: 'strong', gold: 600, groups: [['ogre', 1, 0, 1], ['bandit', 4, 3, 1.5]] },
  // 遺跡
  { type: 'normal', gold: 450, groups: [['statue', 4, 0, 1.2], ['ghost', 3, 2, 1.2]] },
  { type: 'normal', gold: 460, groups: [['cursed', 6, 0, 1], ['skeleton', 4, 3, 0.8]] },
  { type: 'normal', gold: 470, groups: [['ghost', 7, 0, 0.8], ['thief', 3, 4, 1]] },
  { type: 'normal', gold: 480, groups: [['statue', 4, 0, 1], ['cursed', 3, 2, 1], ['ghost', 3, 3, 1]] },
  { type: 'boss',   gold: 700, groups: [['colossus', 1, 0, 1], ['ghost', 3, 3, 2]] },
  // 灼熱の地獄
  { type: 'normal', gold: 500, groups: [['hound', 9, 0, 0.5], ['imp', 3, 2, 1]] },
  { type: 'normal', gold: 510, groups: [['magma', 5, 0, 1], ['imp', 3, 2, 1]] },
  { type: 'normal', gold: 520, groups: [['imp', 6, 0, 0.8], ['cursed', 4, 0, 1]] },
  { type: 'normal', gold: 530, groups: [['magma', 4, 0, 1], ['hound', 7, 3, 0.5], ['thief', 3, 5, 1]] },
  { type: 'strong', gold: 700, groups: [['minotaur', 1, 0, 1], ['imp', 4, 3, 1.5]] },
  // 異空間
  { type: 'normal', gold: 550, groups: [['shade', 7, 0, 0.7], ['watcher', 3, 2, 1]] },
  { type: 'normal', gold: 560, groups: [['rift', 5, 0, 1], ['watcher', 3, 2, 1]] },
  { type: 'normal', gold: 570, groups: [['watcher', 6, 0, 0.8], ['magma', 3, 0, 1], ['thief', 3, 5, 1]] },
  { type: 'normal', gold: 580, groups: [['rift', 4, 0, 1], ['shade', 7, 2, 0.6], ['watcher', 2, 3, 1]] },
  { type: 'boss',   gold: 900, groups: [['voidking', 1, 0, 1], ['rift', 2, 4, 3]] }
];
