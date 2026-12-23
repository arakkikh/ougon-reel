// ドット絵の続き(獣・道具・コア)。描き方の道具は js/figures.js のものを使う
(function () {
  const { put, R, E, T, L, dot, legs, torso, head, bow, C, FIG } = G.Figures.kit;
  const { INK, SKIN, STEEL, DSTEEL, GOLD, WOOD, RED, WHITE } = C, NAVY = '#33488f', BLUE = '#3c6fc0', PUR = '#7d50c8', DARK = '#3b2a45', GREEN = '#2f7d42', BLOND = '#e8b84a';
  FIG.pet_ferret = [24, f => { const a = f === 1 ? 1 : 0, H = '#c98a55'; put('#7a4a2a', L(0, 13 + a, 5, 16, 2)); put(H, E(10, 17, 6.5, 3.2)); for (const x of [5 + a, 13 - a]) put('#7a4a2a', R(x, 19, 3, 4)); put(H, E(17 + (f === 2 ? 1 : 0), 13, 4, 3.6)); put('#7a4a2a', R(15, 8, 2, 3)); put(WHITE, R(18, 14, 4, 2)); dot(18, 12, INK); dot(21, 14, INK); }];
  FIG.pet_lion = [40, f => { const a = f === 1 ? 1 : 0, q = f === 2 ? 2 : 0, H = '#e0a048', M = '#a8562a'; put(H, L(2, 18, 6, 24, 2)); put(M, E(2, 17, 2, 2)); for (const [x, o] of [[8, a], [13, -a], [22, a], [27, -a]]) put(H, R(x + o, 29, 4, 9)); put(H, E(17, 26, 12, 6)); put(M, E(28 + q, 18, 9, 9)); put(H, E(30 + q, 18, 6, 6)); put(H, R(25 + q, 10, 3, 3)); dot(30 + q, 16, INK, 2); dot(34 + q, 16, INK, 2); put(WHITE, R(31 + q, 20, 5, 3)); dot(34 + q, 20, INK); put(RED, R(24 + q, 26, 8, 2)); }];

  // 道具(16×16)
  const flask = k => [16, () => { put(k, E(8, 11, 5.4, 4.4)); put('#dfe7f2', R(6, 3, 4, 4)); put(WOOD, R(6, 1, 4, 2)); dot(5, 10, WHITE, 2); }];
  const tome = (k, m) => [16, () => { put(k, R(2, 2, 12, 12)); put(WHITE, R(4, 12, 10, 2), true); put(m, R(6, 5, 5, 4), true); }];
  Object.assign(FIG, {
    i_red: flask('#e0444a'), i_green: flask('#4fbf5c'), i_blue: flask('#4a9ae8'), i_book: tome('#3c6fc0', GOLD), i_tome: tome('#8d2140', '#ffe27a'),
    i_plate: [16, () => { put(STEEL, T(2, 2, 6, 2, 8, 4, 10, 2, 14, 2, 14, 7, 12, 14, 4, 14, 2, 7)); put(GOLD, R(7, 5, 2, 7), true); }],
    i_scroll: [16, () => { put('#f0ddb8', R(3, 3, 10, 10)); put('#cfa86a', R(1, 1, 14, 3)); put('#cfa86a', R(1, 12, 14, 3)); put(RED, R(5, 6, 6, 1), true); put(RED, R(5, 9, 4, 1), true); }],
    i_stone: [16, () => { put('#8f98a8', T(1, 13, 4, 6, 14, 5, 15, 12, 12, 14)); put('#dfe7f2', L(4, 9, 12, 4), true); dot(12, 1, GOLD, 3); dot(11, 2, GOLD); dot(13, 2, GOLD); }],
    i_gear: [16, () => { put('#c0c8d6', R(6, 1, 4, 14)); put('#c0c8d6', R(1, 6, 14, 4)); put('#c0c8d6', E(8, 8, 5.4, 5.4)); put(INK, E(8, 8, 1.7, 1.7), true); }],
    i_coin: [16, () => { put(GOLD, E(8, 8, 6.4, 6.4)); put('#fff0a0', R(7, 4, 2, 8), true); }],
    i_horn: [16, () => { put(GOLD, T(1, 6, 8, 5, 15, 1, 15, 13, 8, 10, 1, 9)); put(RED, R(5, 5, 2, 6)); }],
    i_card: [16, () => { put('#fdf8ea', R(3, 1, 10, 14)); put(RED, T(5, 7, 4, 3, 8, 6, 12, 3, 11, 7)); put('#3fa05c', E(8, 10, 2.4, 2.4)); }],
    i_hammer: [16, () => { put(WOOD, L(4, 14, 10, 6, 2)); put(DSTEEL, T(5, 2, 9, 1, 15, 7, 13, 10)); }],
    i_barrel: [16, () => { put('#a8623a', T(3, 4, 13, 4, 14, 9, 13, 15, 3, 15, 2, 9)); put(DSTEEL, R(2, 6, 12, 2)); put(DSTEEL, R(2, 11, 12, 2)); dot(9, 2, WHITE, 2); dot(10, 0, '#ff8a2e', 2); }],
    i_banner: [16, () => { put(WOOD, R(2, 1, 2, 14)); put(RED, T(4, 2, 14, 2, 11, 6, 14, 10, 4, 10)); put(GOLD, R(6, 5, 3, 2), true); }]
  });
  // コアは色の違う宝石
  for (const id in DATA.cores) FIG['core_' + id] = [16, () => { put(DATA.cores[id].color, T(4, 1, 12, 1, 16, 6, 8, 16, 0, 6)); put(WHITE, L(4, 5, 7, 3), true); put('#fff6dc', R(2, 6, 12, 1), true); }];
})();
