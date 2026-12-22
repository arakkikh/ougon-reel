// 覚醒(レベルで目覚める追加スキル)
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
