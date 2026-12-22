// 召喚時に1つ付く特殊効果。fx の中身を戦闘が読み取ります。
var DATA = globalThis.DATA || (globalThis.DATA = {});
DATA.traits = {
  ganjo:   { name: '頑丈',       text: '体力+25%',                    fx: { hpPct: 0.25 } },
  goriki:  { name: '怪力',       text: '攻撃+20%',                    fx: { atkPct: 0.20 } },
  hayate:  { name: '早業',       text: '行動の速さ+20%',              fx: { ratePct: 0.20 } },
  katai:   { name: '鉄の肌着',   text: '守り+25',                     fx: { defAdd: 25 } },
  kyuketsu:{ name: '血の誓い',   text: '与えたダメージの15%を回復',   fx: { lifesteal: 0.15 } },
  kaishin: { name: '鋭い目',     text: '20%の確率でダメージ2倍',      fx: { crit: 0.20 } },
  toge:    { name: 'とげ鎧',     text: '受けたダメージの25%を返す',   fx: { thorns: 0.25 } },
  maku:    { name: '守りの札',   text: '開始時に体力30%分の盾',       fx: { startShield: 0.30 } },
  iyashi:  { name: '薬草袋',     text: '毎秒、体力の1.5%を回復',      fx: { regen: 0.015 } },
  todome:  { name: 'とどめ',     text: '体力30%以下の敵へ+50%',       fx: { execute: 0.50 } },
  sente:   { name: '先手',       text: '無傷の敵へ+60%',              fx: { opener: 0.60 } },
  fukutsu: { name: '不屈',       text: '一度だけ体力30%で立ち上がる', fx: { revive: 0.30 } },
  nerai:   { name: '足止め',     text: '当てた敵を1秒遅くする',       fx: { slow: 1 } },
  hiroi:   { name: '金貨集め',   text: '出撃して勝つと+20G',          fx: { gold: 20 } }
};
