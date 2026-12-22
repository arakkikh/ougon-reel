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
  mentor:  { name: '師の教え',       color: '#b48cff', text: '吸収で上がるLvがさらに+1',       fx: { absorb: 1 } },
  // ここから下はスキルツリーで解放する
  drum:    { name: '進軍太鼓',       color: '#d9603a', text: '味方全員の行動の速さ+8%',        fx: { rate: 0.08 } },
  scope:   { name: '遠見の水晶',     color: '#58d6e8', text: '遠距離の仲間の攻撃範囲+8',       fx: { range: 8 } },
  boots:   { name: '風の長靴',       color: '#9be87a', text: '移動の速さ+25%、攻撃+4%',        fx: { move: 0.25, atk: 0.04 } },
  thorn:   { name: '茨の冠',         color: '#4f9a4a', text: '全員が受けたダメージの10%を返す', fx: { fx_thorns: 0.10 } },
  chalice: { name: '血の杯',         color: '#c22a4a', text: '全員が与ダメージの6%を回復',     fx: { fx_lifesteal: 0.06 } },
  bell:    { name: '開戦の鐘',       color: '#e8c25a', text: '全員が体力12%分の盾を持って開始', fx: { fx_startShield: 0.12 } },
  dice:    { name: '賭博師の賽',     color: '#f6efdf', text: '全員が8%の確率でダメージ2倍',    fx: { fx_crit: 0.08 } },
  stamp:   { name: '徴税の印',       color: '#caa04a', text: 'ウェーブの報酬+12%',             fx: { reward: 0.12 } },
  satchel: { name: '商人の鞄',       color: '#a8683a', text: 'ショップの値段-10%',             fx: { shop: 0.10 } },
  shell:   { name: '亀の甲羅',       color: '#5a8a6a', text: '味方全員の守り+15',              fx: { def: 15 } },
  axe:     { name: '処刑人の斧',     color: '#8a93a8', text: '体力30%以下の敵へ+20%',          fx: { fx_execute: 0.20 } },
  leaf:    { name: '世界樹の葉',     color: '#7fe884', text: '全員が毎秒体力の0.8%を回復',     fx: { fx_regen: 0.008 } },
  hunt:    { name: '巨獣狩りの証',   color: '#ff5a48', text: '強敵とボスへのダメージ+12%',     fx: { boss: 0.12 } },
  sage:    { name: '賢者の書',       color: '#7a8cff', text: '同じ系統の吸収が3倍になる',      fx: { sameLine: 1 } }
};
DATA.baseCores = ['oil', 'laugh', 'twin', 'sword', 'hunter', 'hoof', 'vault', 'forge', 'wall', 'mentor'];
