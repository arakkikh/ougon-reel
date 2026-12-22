// 召喚時に1つ付く特殊効果。fx の中身を戦闘が読み取ります。
var DATA = globalThis.DATA || (globalThis.DATA = {});
DATA.traits = {
  ganjo:   { name: '頑丈',     text: '体力+25%',                       fx: { hpPct: 0.25 } },
  goriki:  { name: '剛力',     text: '攻撃+20%',                       fx: { atkPct: 0.20 } },
  hayate:  { name: '早業',     text: '行動の速さ+20%',                 fx: { ratePct: 0.20 } },
  katai:   { name: '石肌',     text: '守り+25',                        fx: { defAdd: 25 } },
  kyuketsu:{ name: '潮吸い',   text: '与えたダメージの15%を回復',      fx: { lifesteal: 0.15 } },
  kaishin: { name: '鋭い目',   text: '20%の確率でダメージ2倍',         fx: { crit: 0.20 } },
  toge:    { name: 'とげ貝',   text: '受けたダメージの25%を返す',      fx: { thorns: 0.25 } },
  maku:    { name: '泡の膜',   text: '開始時に体力30%分の盾',          fx: { startShield: 0.30 } },
  iyashi:  { name: '夜露',     text: '毎秒、体力の1.5%を回復',         fx: { regen: 0.015 } },
  todome:  { name: 'とどめ',   text: '体力30%以下の敵へ+50%',          fx: { execute: 0.50 } },
  sente:   { name: '先手',     text: '無傷の敵へ+60%',                 fx: { opener: 0.60 } },
  fukutsu: { name: '残り火',   text: '一度だけ体力30%で立ち上がる',    fx: { revive: 0.30 } },
  nerai:   { name: 'からめ手', text: '当てた敵を1秒遅くする',          fx: { slow: 1 } },
  hiroi:   { name: '拾いもの', text: '出撃して勝つと+20G',             fx: { gold: 20 } }
};
