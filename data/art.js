// 絵の差し替え。images フォルダに画像を入れ、たとえば senshi: 'images/senshi.png' と書くと
// その画像に変わります(正方形の透過PNGがおすすめ)。null のときは js/figures.js の絵を使います。
var DATA = globalThis.DATA || (globalThis.DATA = {});
DATA.art = {
  // 仲間
  senshi: null, yumi: null, yari: null, mahou: null, kihei: null, kettou: null,
  // ジョーカー
  wild: null,
  // 敵
  goblin: null, wolf: null, orc: null, thief: null, slinger: null, shaman: null, sapling: null, boar: null, treant: null,
  // ライフの印
  life: null
};
