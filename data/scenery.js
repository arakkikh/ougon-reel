// ステージごとの地面の色(ステージ選択の札と、背景を描くまでの下地に使う)。背景の絵は js/forest.js
var DATA = globalThis.DATA || (globalThis.DATA = {});
DATA.scenery = {
  forest: { ground: '#4d8a3f' },
  cave: { ground: '#4b4a62' },
  waste: { ground: '#c58f55' },
  ruins: { ground: '#6b7d58' },
  hell: { ground: '#582f33' },
  void: { ground: '#2c2350' }
};
