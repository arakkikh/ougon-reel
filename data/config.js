// ゲーム全体の決まりごと(金額・確率など)。数字を変えるだけで調整できます。
var DATA = globalThis.DATA || (globalThis.DATA = {});
DATA.config = {
  startGold: 500,        // 最初の所持金
  startLives: 3,         // 最初のライフ
  lastWave: 10,          // 第1段階は10ウェーブまで
  spinCost: 100,         // 1回目の回す料金
  spinCostStep: 50,      // 同じ準備中に回すたび増える料金
  nudgePerWave: 1,       // 1ウェーブに使えるナッジの回数
  openingGuarantee: 3,   // ラン開始から何回以内に必ず1回揃うか
  pityMiss: 3,           // 何回連続で外れたら次を必ず揃えるか
  maxField: 6,           // 出撃できる数
  maxBench: 6,           // 控えの数
  sellPrice: 40,         // 売却額
  wipeRewardRate: 0.5,   // 全滅したときの報酬の割合
  rollMin: 0.85,         // 召喚時の能力のばらつき(下限)
  rollMax: 1.20,         // 召喚時の能力のばらつき(上限)
  levelGrowth: 0.30,     // Lvが1上がるごとの能力の伸び
  enemyHpGrowth: 0.14,   // ウェーブごとの敵の体力の伸び
  enemyAtkGrowth: 0.10,  // ウェーブごとの敵の攻撃の伸び
  rageStart: 40,         // 長引いた戦闘で敵が強くなり始める秒数
  // 絵柄の出やすさ(大きいほど出る)
  symbolWeight: { senshi: 14, yumi: 14, yari: 14, mahou: 14, kihei: 14, kettou: 14, wild: 8 } // wild=ジョーカー
};
