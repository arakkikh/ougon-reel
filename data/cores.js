// コア10種。持っているだけでラン中ずっと効く。同じものは1つまで
var DATA = globalThis.DATA || (globalThis.DATA = {});
DATA.cores = {
  oil:     { name: '黄金の潤滑油',   color: '#f2b632', text: 'スピンの料金-20G',               fx: { spinOff: 20 } },
  laugh:   { name: '笑うジョーカー', color: '#e86ad0', text: 'ジョーカーが出やすくなる',       fx: { weight: { wild: 6 } } },
  twin:    { name: '二段歯車',       color: '#b4c2d4', text: 'ナッジが毎ウェーブ+1回',         fx: { nudge: 1 } },
  sword:   { name: '剣の紋章',       color: '#5a8fe0', text: '戦士と決闘者の絵柄が出やすい',   fx: { weight: { senshi: 8, kettou: 8 } } },
  hunter:  { name: '狩人の紋章',     color: '#62b85c', text: '弓兵と魔法使いの絵柄が出やすい', fx: { weight: { yumi: 8, mahou: 8 } } },
  hoof:    { name: '蹄の紋章',       color: '#c07a45', text: '槍兵と騎兵の絵柄が出やすい',     fx: { weight: { yari: 8, kihei: 8 } } },
  vault:   { name: '王家の金庫',     color: '#ffe27a', text: '勝つと所持金の10%を追加(最大60G)', fx: { interest: 0.10 } },
  forge:   { name: '鍛冶場の火',     color: '#ff7a48', text: '味方全員の攻撃+10%',             fx: { atk: 0.10 } },
  wall:    { name: '聖なる壁',       color: '#8fd8ff', text: '味方全員の体力+12%',             fx: { hp: 0.12 } },
  mentor:  { name: '師の教え',       color: '#b48cff', text: '吸収で上がるLvがさらに+1',       fx: { absorb: 1 } }
};
