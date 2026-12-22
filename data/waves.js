// ウェーブの内容。groups は [敵, 数, 出始める秒, 間隔の秒]
var DATA = globalThis.DATA || (globalThis.DATA = {});
DATA.waves = [
  { type: 'normal', gold: 300, groups: [['shizuku', 3, 0, 3]] },
  { type: 'normal', gold: 310, groups: [['shizuku', 4, 0, 1.5], ['hane', 4, 4, 0.6]] },
  { type: 'normal', gold: 320, groups: [['shizuku', 5, 0, 1.2], ['kaze', 1, 4, 1]] },
  { type: 'normal', gold: 330, groups: [['kokai', 3, 0, 1.5], ['shizuku', 5, 2, 1]] },
  { type: 'strong', gold: 450, groups: [['hasami', 1, 0, 1], ['shizuku', 4, 3, 1.5]] },
  { type: 'normal', gold: 340, groups: [['hane', 11, 0, 0.4], ['sumi', 4, 1, 1]] },
  { type: 'normal', gold: 350, groups: [['kokai', 4, 0, 1], ['kaze', 3, 3, 1], ['sumi', 3, 3, 1]] },
  { type: 'normal', gold: 360, groups: [['shizuku', 8, 0, 0.6], ['moya', 2, 2, 2], ['sumi', 3, 3, 1]] },
  { type: 'normal', gold: 370, groups: [['kokai', 4, 0, 0.8], ['hane', 9, 2, 0.4], ['kaze', 3, 4, 1]] },
  { type: 'boss',   gold: 600, groups: [['nushi', 1, 0, 1], ['shizuku', 3, 2, 2], ['sumi', 2, 6, 2]] }
];
