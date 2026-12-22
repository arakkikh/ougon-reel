// 覚醒と、ランが終わっても残る永続強化
var DATA = globalThis.DATA || (globalThis.DATA = {});
// 覚醒するレベル。系統ごとに3段階
DATA.awakenLevels = [30, 60, 100];
// stat=能力の伸び / fx=特殊効果 / skill=技を足す(数値) / set=技が無ければ付ける
DATA.awaken = {
  senshi: [{ name: '鉄壁',       text: '守り+30、開始時に体力30%分の盾', stat: { def: 30 }, fx: { startShield: 0.3 } },
           { name: '不死身',     text: '一度だけ体力40%で立ち上がる', fx: { revive: 0.4 } },
           { name: '守護神',     text: '5秒ごとに自分と味方全員へ盾', replace: { guard: { every: 5, rate: 0.3, allies: 0.15 } } }],
  yumi:   [{ name: '急所狙い',   text: '20%の確率でダメージ2倍', fx: { crit: 0.2 } },
           { name: '重ね矢',     text: '同時に狙う敵+1体', multi: 1 },
           { name: '神速',       text: '行動の速さ+40%', stat: { rate: 0.4 } }],
  yari:   [{ name: '足払い',     text: '当てた敵を1秒遅くする', fx: { slow: 1 } },
           { name: '追い討ち',   text: '体力30%以下の敵へ+50%', fx: { execute: 0.5 } },
           { name: '千人貫き',   text: '貫く太さが2倍、攻撃+30%', stat: { atk: 0.3 }, scale: { pierce: 2 } }],
  mahou:  [{ name: '早口詠唱',   text: '行動の速さ+20%', stat: { rate: 0.2 } },
           { name: '大魔法陣',   text: '範囲攻撃が広がり、治せる仲間+1体', wide: 1 },
           { name: '魔力解放',   text: '攻撃と回復+40%', stat: { atk: 0.4 } }],
  kihei:  [{ name: '猛突進',     text: '突撃の強さ+100%', charge: { mul: 1 } },
           { name: '馬上の守り', text: '開始時に体力40%分の盾、与ダメージの10%を回復', fx: { startShield: 0.4, lifesteal: 0.1 } },
           { name: '疾風怒濤',   text: '突撃が3秒早く戻る', charge: { every: -3 } }],
  kettou: [{ name: '先の先',     text: '無傷の敵へ+50%', fx: { opener: 0.5 } },
           { name: '闘気',       text: '与えたダメージの20%を回復', fx: { lifesteal: 0.2 } },
           { name: '天下無双',   text: '攻撃を続けたときの伸びの上限+100%', duel: 1 }],
  jester: [{ name: '大当たり',   text: '25%の確率でダメージ2倍', fx: { crit: 0.25 } },
           { name: '死んだふり', text: '一度だけ体力50%で立ち上がる', fx: { revive: 0.5 } },
           { name: '開演の時間', text: '行動の速さ+40%', stat: { rate: 0.4 } }]
};
// 永続強化10種。cost の数が最大の段階。fx は1段階あたり
DATA.perks = {
  purse:   { name: '王家の支援金', icon: 'i_coin',   text: '最初の所持金+40G',             cost: [6, 10, 16, 24, 34],  fx: { gold: 40 } },
  gate:    { name: '城門の補強',   icon: 'i_hammer', text: 'ライフの最大+1',               cost: [60],                 fx: { life: 1 } },
  body:    { name: '兵士の鍛錬',   icon: 'i_plate',  text: '味方全員の体力+2%',            cost: [8, 14, 20, 28, 38],  fx: { hp: 0.02 } },
  edge:    { name: '武器の手入れ', icon: 'i_red',    text: '味方全員の攻撃+2%',            cost: [8, 14, 20, 28, 38],  fx: { atk: 0.02 } },
  gear:    { name: '歯車の改良',   icon: 'i_gear',   text: '最初の5ウェーブはナッジ+1回',  cost: [45],                 fx: { nudge: 1 } },
  talent:  { name: '名門の血筋',   icon: 'i_stone',  text: '召喚時の素質の最低値+2%',      cost: [12, 24, 40],         fx: { roll: 0.02 } },
  trade:   { name: '商人の縁',     icon: 'i_scroll', text: 'ショップの値段-3%',            cost: [10, 20, 34],         fx: { shop: 0.03 } },
  tax:     { name: '税の取り立て', icon: 'i_banner', text: 'ウェーブの報酬+2%',            cost: [8, 14, 20, 28, 38],  fx: { reward: 0.02 } },
  stall:   { name: '商店の増築',   icon: 'core_vault', text: 'ショップに道具が4つ並ぶ',   cost: [45],                 fx: { slots: 1 } },
  veteran: { name: '近衛の派遣',   icon: 'i_horn',   text: '最初から仲間が1体いる(Lv2〜4)', cost: [10, 22, 36], fx: { ally: 1 } }
};
