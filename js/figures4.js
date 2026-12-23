// ドット絵の続き(宝具、刻印、願い石)
(function () {
  const { put, R, E, T, L, dot, bow, C, FIG } = G.Figures.kit;
  const { INK, STEEL, DSTEEL, GOLD, WOOD, RED, WHITE } = C, BONE = '#e9e4cf', SOUL = '#7ff0b0', TEAL = '#5ac8b8', ARC = '#8f9cff';
  // 宝具の形。色を変えて使い回す
  const shape = {
    glove: k => { put(k, R(3, 5, 9, 8)); for (const x of [3, 6, 9]) put(k, R(x, 2, 2, 4)); put(k, R(12, 7, 3, 4)); put(GOLD, R(3, 12, 9, 3)); },
    coat: k => { put(k, T(5, 1, 11, 1, 15, 6, 12, 8, 13, 15, 3, 15, 4, 8, 1, 6)); put(GOLD, R(7, 3, 2, 11), true); },
    shield: k => { put(k, T(1, 2, 15, 2, 15, 8, 8, 16, 1, 8)); put(WHITE, R(7, 3, 2, 10), true); put(WHITE, R(3, 6, 10, 2), true); },
    ring: k => { put(GOLD, (i, j) => { const q = ((i - 7.5) / 6) ** 2 + ((j - 10) / 5.5) ** 2; return q <= 1 && q > 0.35; }); put(k, T(8, 0, 12, 4, 8, 7, 4, 4)); },
    orb: k => { put(k, E(8, 7, 6, 6)); put(WHITE, R(5, 4, 3, 2), true); put(GOLD, T(3, 12, 13, 12, 14, 15, 2, 15)); },
    boot: k => { put(k, T(4, 1, 10, 1, 10, 9, 15, 11, 15, 14, 3, 14)); put(WHITE, T(4, 4, 0, 1, 1, 7)); },
    leaf: k => { put(k, T(14, 1, 15, 8, 8, 14, 3, 12, 4, 6)); put(WHITE, L(3, 14, 12, 4), true); },
    bag: k => { put(k, E(8, 10, 6, 5.4)); put(k, T(5, 1, 11, 1, 10, 6, 6, 6)); put(GOLD, R(5, 5, 6, 1), true); put(GOLD, R(7, 9, 2, 3), true); },
    blade: k => { put(STEEL, T(12, 0, 15, 3, 7, 11, 5, 9)); put(k, L(3, 8, 8, 13, 2)); put(WOOD, L(2, 14, 5, 11, 2)); },
    vial: k => { put('#dfe7f2', R(6, 1, 4, 6)); put(k, T(6, 6, 10, 6, 14, 14, 2, 14)); dot(6, 11, WHITE, 2); },
    mallet: k => { put(k, R(2, 2, 12, 6)); put(WOOD, R(7, 8, 3, 8)); put(WHITE, R(3, 3, 8, 1), true); },
    fang: k => { put(k, T(2, 2, 13, 1, 12, 8, 6, 15, 8, 7)); put(GOLD, R(2, 1, 3, 4)); },
    crown: k => { put(k, T(1, 13, 1, 3, 5, 8, 8, 1, 11, 8, 15, 3, 15, 13)); put(RED, R(7, 9, 2, 2), true); }
  };
  for (const id in DATA.gear) { const [s, k] = DATA.gear[id].icon; FIG['gr_' + id] = [16, () => shape[s](k)]; }
  // 刻印は、系統の色の円に等級の色の縁。印の形は系統ごとに違う
  const sign = { senshi: () => put(WHITE, T(4, 5, 12, 5, 12, 9, 8, 13, 4, 9), true), yumi: () => { put(WHITE, L(4, 12, 12, 4), true); put(WHITE, T(8, 3, 13, 3, 13, 8), true); }, yari: () => { put(WHITE, R(7, 6, 2, 7), true); put(WHITE, T(8, 2, 11, 7, 5, 7), true); }, mahou: () => put(WHITE, T(8, 3, 9.5, 6.5, 13, 8, 9.5, 9.5, 8, 13, 6.5, 9.5, 3, 8, 6.5, 6.5), true), kihei: () => put(WHITE, (i, j) => { const q = ((i - 7.5) / 4.2) ** 2 + ((j - 7.5) / 4.6) ** 2; return q <= 1 && q > 0.35 && !(j > 9 && i > 5 && i < 10); }, true), kettou: () => { put(WHITE, L(4, 4, 11, 11), true); put(WHITE, L(11, 4, 4, 11), true); }, jester: () => { put(WHITE, E(5, 6, 1.5, 1.5), true); put(WHITE, E(10.5, 6, 1.5, 1.5), true); put(WHITE, R(5, 10, 6, 2), true); } };
  // 新しい13種の刻印は、効果がわかる形にする
  const own = {
    senshi_normal: () => { put(WHITE, T(8, 2, 13, 8, 10, 8, 10, 13, 6, 13, 6, 8, 3, 8), true); },
    yumi_normal: () => { for (const y of [4, 7, 10]) { put(WHITE, R(3, y, 8, 1), true); put(WHITE, T(10, y - 1, 13, y + 0.5, 10, y + 2), true); } },
    yari_normal: () => { put(WHITE, R(2, 7, 9, 2), true); put(WHITE, T(10, 4, 14, 8, 10, 12), true); put(WHITE, R(5, 4, 1, 8), true); put(WHITE, R(8, 4, 1, 8), true); },
    mahou_normal: () => { put(WHITE, E(7.5, 7.5, 1.8, 1.8), true); for (const [x, y] of [[3, 4], [11, 4], [3, 10], [11, 10]]) put(WHITE, R(x, y, 2, 2), true); },
    kihei_normal: () => put(WHITE, T(9, 2, 4, 9, 7, 9, 6, 14, 12, 6, 8, 6), true),
    kettou_normal: () => { for (const x of [3, 7]) { put(WHITE, L(x, 4, x + 4, 7, 1), true); put(WHITE, L(x, 11, x + 4, 8, 1), true); put(WHITE, L(x + 1, 4, x + 5, 7, 1), true); put(WHITE, L(x + 1, 11, x + 5, 8, 1), true); } },
    senshi_adv: () => put('#ffe27a', T(8, 2, 9.5, 6, 14, 6, 10.5, 9, 12, 13, 8, 10.6, 4, 13, 5.5, 9, 2, 6, 6.5, 6), true),
    yumi_adv: () => { put(WHITE, E(7.5, 7.5, 5, 3), true); put('#1d1320', E(7.5, 7.5, 2, 2), true); put(WHITE, L(3, 12, 12, 3), true); },
    yari_adv: () => { put(WHITE, R(3, 4, 2, 8), true); put(WHITE, R(6, 7, 4, 2), true); put(WHITE, T(9, 4, 14, 8, 9, 12), true); },
    mahou_adv: () => { put('#9be84a', T(8, 2, 12, 9, 10.5, 13, 5.5, 13, 4, 9), true); put('#1d1320', R(6, 9, 1, 2), true); put('#1d1320', R(9, 9, 1, 2), true); },
    kihei_adv: () => { put(WHITE, T(3, 3, 13, 3, 13, 8, 8, 14, 3, 8), true); put(DATA.lines.kihei.color, R(7, 5, 2, 6), true); },
    kettou_adv: () => { put('#ff9aa8', T(8, 2, 12, 9, 10.5, 13, 5.5, 13, 4, 9), true); put(WHITE, R(6, 8, 1, 3), true); },
    jester_normal: () => { put('#1d1320', T(2, 5, 6, 8, 2, 11), true); put('#1d1320', T(14, 5, 10, 8, 14, 11), true); put('#1d1320', E(7.5, 7.5, 1.4, 1.4), true); }
  };
  for (const id in DATA.marks) { const m = DATA.marks[id]; FIG['mk_' + id] = [16, () => { put(DATA.grades[m.grade].color, E(7.5, 7.5, 7.6, 7.6)); put(DATA.lines[m.line].color, E(7.5, 7.5, 5.8, 5.8), true); (own[id] || sign[m.line])(); }]; }
  for (const id in DATA.wishes) { const w = DATA.wishes[id]; FIG['w_' + id] = [16, () => { put('#6a6478', T(3, 14, 1, 7, 4, 2, 11, 1, 15, 6, 14, 13, 9, 16)); put(w.color, T(8, 3, 9.4, 6.4, 13, 8, 9.4, 9.6, 8, 13, 6.6, 9.6, 3, 8, 6.6, 6.4), true); dot(7, 7, WHITE, 2); }]; }
  FIG.drop = [16, () => { put('#ffe27a', T(8, 0, 13, 9, 11, 14, 5, 14, 3, 9)); put(WHITE, L(6, 10, 8, 4), true); dot(9, 11, '#ffb02e', 2); }];
})();
