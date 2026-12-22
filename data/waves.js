// ウェーブの内容。groups は [敵, 数, 出始める秒, 間隔の秒]
var DATA = globalThis.DATA || (globalThis.DATA = {});
// ステージ。最終的には5ウェーブごとに切り替わる(第1段階は10ウェーブすべて森)
DATA.stages = [{ id: 'forest', name: '森', from: 1, to: 10 }];
DATA.waves = [
  { type: 'normal', gold: 300, groups: [['goblin', 3, 0, 3]] },
  { type: 'normal', gold: 310, groups: [['goblin', 4, 0, 1.5], ['wolf', 4, 4, 0.6]] },
  { type: 'normal', gold: 320, groups: [['goblin', 5, 0, 1.2], ['thief', 1, 4, 1]] },
  { type: 'normal', gold: 330, groups: [['orc', 3, 0, 1.5], ['goblin', 5, 2, 1]] },
  { type: 'strong', gold: 450, groups: [['boar', 1, 0, 1], ['goblin', 4, 3, 1.5]] },
  { type: 'normal', gold: 340, groups: [['wolf', 11, 0, 0.4], ['slinger', 4, 1, 1]] },
  { type: 'normal', gold: 350, groups: [['orc', 4, 0, 1], ['thief', 3, 3, 1], ['slinger', 3, 3, 1]] },
  { type: 'normal', gold: 360, groups: [['goblin', 8, 0, 0.6], ['shaman', 2, 2, 2], ['slinger', 3, 3, 1]] },
  { type: 'normal', gold: 370, groups: [['orc', 4, 0, 0.8], ['wolf', 9, 2, 0.4], ['thief', 3, 4, 1]] },
  { type: 'boss',   gold: 600, groups: [['treant', 1, 0, 1], ['goblin', 3, 2, 2], ['slinger', 2, 6, 2]] }
];
