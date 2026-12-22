// ゲーム全体の決まりごと(金額・確率など)。数字を変えるだけで調整できます。
var DATA = globalThis.DATA || (globalThis.DATA = {});
DATA.config = {
  startGold: 500,        // 最初の所持金
  startLives: 3,         // 最初のライフ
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
  levelGrowth: 0.18,     // Lvが1上がるごとの能力の伸び
  maxLevel: 100,         // レベルの上限
  sameLineBonus: 2,      // 同じ系統を吸収したときのレベルの倍率
  shopSlots: 3,          // ショップに並ぶ道具の数
  corePrice: 360,        // ショップのコアの値段
  rerollPrice: 40,       // ショップを並べ替える料金(使うたび同じだけ上がる)
  mercPrice: 200,        // 傭兵を雇う料金
  drops: { normal: 1, strong: 4, boss: 6 }, // 勝ったときの星の雫
  trialGold: 9999,       // お試しモードの所持金
  // ウェーブごとの敵の伸び。(1 + step×(ウェーブ-1)) の pow 乗
  enemyHp: { step: 0.30, pow: 2.0 },
  enemyAtk: { step: 0.22, pow: 1.5 },
  endlessGrowth: 1.05,   // エンドレスで31ウェーブ目から1つごとにさらに掛かる倍率
  eliteFrom: 41,         // エンドレスでこのウェーブから精鋭が混ざる
  crowd: { base: 3, step: 0.42, max: 12 }, // 敵の数。base + step×ウェーブ(maxまで)
  baseGold: 300, stepGold: 10,           // ふつうのウェーブの報酬
  strongGold: 150, bossGold: 250,        // 強敵・ボスで足される報酬
  // 上級・希少・伝説の出る確率(解放した直後)
  gradeOdds: { adv: 0.08, rare: 0.03, legend: 0.005 },
  rageStart: 40,         // 長引いた戦闘で敵が強くなり始める秒数
  // 絵柄の出やすさ(大きいほど出る)
  symbolWeight: { senshi: 14, yumi: 14, yari: 14, mahou: 14, kihei: 14, kettou: 14, wild: 8 } // wild=ジョーカー
};
