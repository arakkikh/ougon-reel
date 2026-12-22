// ステージごとの背景の色と飾り
var DATA = globalThis.DATA || (globalThis.DATA = {});
// ground=地面 / spot=地面の点 / road=道・上の縁・下の縁・点 / tuft=草の暗い色と明るい色 / flower=花や光の粒 / tall,low=飾りの絵 / wall=城壁の色・目地・明るい所
DATA.scenery = {
  forest: { ground: '#4d8a3f', spot: ['#5b9a48', '#437b39'], road: ['#b48a55', '#7d6238', '#caa26a', '#a07845', '#c79c64'], tuft: ['#36692f', '#6fb055'], flower: ['#ffe27a', '#f6efdf', '#e8788a'], tall: 'pine', low: 'bush' },
  cave:   { ground: '#4b4a62', spot: ['#57566f', '#403f55'], road: ['#77718a', '#38364a', '#918ba4', '#6a647c', '#857f98'], tuft: ['#35344a', '#6d6b88'], flower: ['#7fc8ff', '#b9e4ff', '#8ff0c8'], tall: 'cave_tall', low: 'cave_low' },
  waste:  { ground: '#c58f55', spot: ['#d29e62', '#b67f49'], road: ['#e2bd7e', '#a8713e', '#f0d096', '#d3ab6c', '#ecca90'], tuft: ['#8d6a38', '#d8b368'], flower: ['#f6efdf', '#a5694a', '#8d6a38'], tall: 'waste_tall', low: 'waste_low' },
  ruins:  { ground: '#6b7d58', spot: ['#788a63', '#5d6e4c'], road: ['#aaa68e', '#6a6652', '#c2bea5', '#97937c', '#b8b49b'], tuft: ['#4c5f3c', '#93a974'], flower: ['#59d8c4', '#dcd8bf', '#c2bea5'], tall: 'ruins_tall', low: 'ruins_low' },
  hell:   { ground: '#582f33', spot: ['#66383a', '#4a272d'], road: ['#8d5244', '#ff8a2e', '#ff8a2e', '#7a443b', '#a0624f'], tuft: ['#3a2026', '#a04a32'], flower: ['#ff8a2e', '#ffe27a', '#ff5a3a'], tall: 'hell_tall', low: 'hell_low' },
  void:   { ground: '#2c2350', spot: ['#392e64', '#231b42'], road: ['#564584', '#46d0c8', '#8f6fe0', '#4a3a75', '#665398'], tuft: ['#1f1840', '#6d55b0'], flower: ['#ffffff', '#fff3c0', '#46d0c8'], tall: 'void_tall', low: 'void_low' }
};
