// 仲間の絵の続き(弓兵・槍兵・魔法使いの系統)。決まりは js/heroes.js と同じ
(function () {
  const { put, R, E, T, L, dot, C } = G.Figures.kit, { hero, eyes, bow, arrow, feet, RIM } = G.Figures.hero;
  const { INK, SKIN, STEEL, DSTEEL, GOLD, WOOD, RED, WHITE } = C, PLATE = '#dfe7f2', GREEN = '#2f7d42', LEAF = '#58a848', BROWN = '#5a4a30', BLOND = '#e8b84a', HAIR = '#6b3f26', BOOT = '#5c3b2a', BONE = '#efe6cc', PUR = '#7d50c8';

  // ---- 弓兵の系統 ----
  // 弓兵: 短い弓と、背中の矢筒
  hero('yumi', 32, (b, f) => {
    put(HAIR, T(4, 13 + b, 8, 12 + b, 12, 23 + b, 8, 25 + b)); for (const x of [3, 5, 7]) put(WHITE, R(x, 9 + b + (x === 5 ? -1 : 0), 1, 4), true);
    put(BOOT, R(12 + b, 24, 3, 6)); put(BOOT, R(17 - b, 24, 3, 6)); put(LEAF, T(11, 15 + b, 20, 15 + b, 22, 26, 10, 26)); put(BOOT, R(11, 21 + b, 10, 1), true);
    put(SKIN, E(15.5, 10 + b, 5.4, 5)); put(BLOND, (i, j) => E(14.5, 8.6 + b, 6.4, 5.2)(i, j) && (j <= 7 + b || i <= 11)); put(GREEN, R(9, 7 + b, 12, 1), true); eyes(17, 10 + b);
    put(SKIN, R(18, 17 + b, 7, 3)); bow(24, 11 + b, 26 + b, 3, WOOD, f === 2 ? 0 : 4); if (f !== 2) arrow(18, 27, 18 + b);
  });
  // クロスボウ兵: 片ひざをついて、重い機械弓をかまえる
  hero('crossbow', 40, (b, f) => {
    put(HAIR, R(4, 20 + b, 6, 10)); for (const x of [4, 6, 8]) put(RED, R(x, 17 + b, 1, 4), true);
    put(BOOT, T(9, 30, 18, 28, 19, 33, 5, 37, 3, 34)); put(BOOT, T(18, 27, 26, 27, 26, 37, 21, 37, 21, 31, 17, 31)); put(BOOT, R(21, 35, 8, 3));
    put('#3f8f50', T(10, 18 + b, 21, 18 + b, 22, 31, 9, 31)); put(HAIR, L(10, 19 + b, 20, 29, 2));
    put(SKIN, E(17, 13.5 + b, 5.4, 5)); eyes(19, 13 + b); put(DSTEEL, (i, j) => E(16, 10 + b, 6.6, 5.4)(i, j) && j <= 11 + b); put(DSTEEL, R(9, 11 + b, 14, 2)); put(DSTEEL, R(9, 12 + b, 3, 5));
    const y = 20 + b, x = f === 2 ? -1 : 0; put(WOOD, R(12 + x, y, 22, 4)); put(WOOD, T(10 + x, y, 14 + x, y, 14 + x, y + 7, 10 + x, y + 6)); put(DSTEEL, T(30 + x, y - 10, 33 + x, y - 9, 36 + x, y, 36 + x, y + 4, 33 + x, y + 13, 30 + x, y + 14, 33 + x, y + 4, 33 + x, y)); put(STEEL, R(18 + x, y - 2, 5, 3)); put(SKIN, R(17 + x, y + 3, 4, 3));
    if (f !== 2) { put(WHITE, L(30, y - 9, 22, y), true); put(WHITE, L(22, y + 3, 30, y + 13), true); arrow(22, 35, y - 1, WHITE); }
  });
  // 長弓兵: 自分の背より大きい弓
  hero('longbow', 40, (b, f) => {
    put('#d9e6c8', T(10, 17 + b, 17, 17 + b, 16, 36, 4, 36 - b)); feet('#8a7a4a', 30, 7, 12 + b, 18 - b);
    put('#e9f1da', T(11, 17 + b, 20, 17 + b, 22, 32, 9, 32)); put(GOLD, R(10, 24 + b, 11, 2)); put(GREEN, T(11, 17 + b, 20, 17 + b, 15.5, 22 + b));
    put(BLOND, T(9, 8 + b, 14, 8 + b, 12, 26 + b, 6, 27 + b)); put(SKIN, E(15.5, 11.5 + b, 5, 4.8)); put(SKIN, T(11, 11 + b, 5, 8 + b, 11, 14 + b)); put(BLOND, (i, j) => E(14.5, 9.4 + b, 6, 5)(i, j) && (j <= 8 + b || i <= 11)); put(GOLD, R(10, 8 + b, 11, 1), true); eyes(17, 11 + b);
    put(SKIN, R(17, 18 + b, 12, 3)); bow(27, 3, 35, 7, GOLD, f === 2 ? 0 : 9, 2); if (f !== 2) { put('#7fe88a', L(19, 19, 33, 19), true); put('#d8ffd0', T(32, 16, 38, 19.5, 32, 23)); }
  });
  // 巡察者: とがった緑の頭巾と長い外套、低くかまえた弓
  hero('ranger', 40, (b, f) => {
    put(GREEN, T(12, 14 + b, 21, 14 + b, 27, 27, 25, 36, 20, 34, 15, 37, 10, 34, 4, 37, 6, 25)); feet(BOOT, 33, 5, 11 + b, 18 - b);
    put('#8a7a45', T(16, 18 + b, 22, 18 + b, 23, 31, 16, 31)); put(BOOT, R(16, 24 + b, 7, 2));
    put(GREEN, T(10, 18 + b, 8, 11 + b, 4, 3 + b, 14, 5 + b, 22, 8 + b, 25, 13 + b, 23, 19 + b)); put('#1c3324', E(20, 13 + b, 4.2, 4.2), true); put(SKIN, E(20.5, 13.6 + b, 3, 2.8), true); eyes(20, 13 + b, 2); put(BROWN, R(17, 16 + b, 7, 3));
    if (f === 2) { bow(29, 14, 32, 4, WOOD, 0); put(SKIN, R(23, 22, 7, 3)); }
    else { put(WOOD, L(17, 30 + b, 22, 27 + b, 2)); put(WOOD, L(22, 27 + b, 32, 21 + b, 2)); put(WOOD, L(32, 21 + b, 36, 16 + b, 2)); put(WHITE, L(17, 30 + b, 36, 17 + b), true); put(SKIN, R(25, 22 + b, 3, 4)); }
  });
  // 名射手: 大きな羽根帽子と、光る矢
  hero('marksman', 40, (b, f) => {
    put('#8d2140', T(12, 18 + b, 18, 18 + b, 15, 30, 9, 35, 2, 33 - b, 6, 27)); feet(BOOT, 28, 9, 11 + b, 19 - b); put(BOOT, R(10 + b, 28, 6, 3)); put(BOOT, R(18 - b, 28, 6, 3));
    put(GREEN, T(12, 17 + b, 21, 17 + b, 22, 29, 10, 29)); put(GOLD, R(11, 23 + b, 11, 2)); put(GOLD, L(12, 18 + b, 20, 23 + b), true);
    put(SKIN, E(17.5, 13 + b, 4.8, 4.4)); eyes(19, 13 + b); put(BLOND, R(12, 12 + b, 3, 6)); put('#1f5a35', T(6, 9 + b, 12, 9 + b, 14, 5 + b, 22, 5 + b, 23, 9 + b, 28, 12 + b, 17, 12 + b)); put(GOLD, R(12, 9 + b, 11, 1), true);
    put(RED, T(15, 8 + b, 8, 7 + b, 3, 12 + b, 2, 6 + b, 7, 2 + b, 13, 3 + b)); put(SKIN, R(20, 18 + b, 9, 3)); bow(27, 8, 32, 5, '#7a4a2a', f === 2 ? 0 : 8, 2);
    if (f !== 2) { put(GOLD, R(18, 18, 14, 2)); put('#fffbe0', R(19, 18, 14, 1), true); put('#fffbe0', E(34, 18.5, 3, 3)); put(GOLD, R(34, 14, 1, 10), true); }
  });

  // ---- 槍兵の系統 ----
  // 槍兵: 革の帽子と、短い槍
  hero('yari', 32, (b, f) => {
    put(BOOT, R(11 + b, 24, 3, 6)); put(BOOT, R(16 - b, 24, 3, 6)); put('#dd8f34', T(10, 15 + b, 19, 15 + b, 21, 26, 9, 26)); put(BOOT, R(10, 21 + b, 10, 1), true);
    put(SKIN, E(14.5, 10 + b, 5.4, 5)); eyes(16, 10 + b); put('#96602f', (i, j) => E(14, 7.6 + b, 6, 4.4)(i, j) && j <= 8 + b); put('#96602f', R(8, 7 + b, 3, 6));
    if (f === 2) { put(WOOD, L(8, 19, 24, 19)); put(STEEL, T(24, 16, 31, 19.5, 24, 23)); } else { put(WOOD, L(10, 26 + b, 25, 11 + b)); put(STEEL, T(23, 9 + b, 30, 5 + b, 27, 13 + b)); put(RED, R(22, 12 + b, 3, 3)); } put(SKIN, R(17, 17 + b, 4, 3));
  });
  // 槍衛兵: まっすぐ立てた槍と、だ円の大きな盾
  hero('halberd', 40, (b, f) => {
    feet(DSTEEL, 31, 7, 12 + b, 18 - b); put('#3c6fc0', T(10, 18 + b, 22, 18 + b, 24, 33, 9, 33)); put(STEEL, T(10, 18 + b, 22, 18 + b, 21, 26 + b, 11, 26 + b)); put(STEEL, E(10.5, 20 + b, 3, 3));
    put(SKIN, E(16.5, 13 + b, 5, 4.8)); eyes(18, 13 + b); put(STEEL, T(9, 12 + b, 12, 7 + b, 16.5, 1 + b, 21, 7 + b, 24, 12 + b)); put(DSTEEL, R(9, 11 + b, 15, 2)); put(STEEL, R(19, 12 + b, 2, 4)); put(DSTEEL, R(9, 13 + b, 3, 5));
    if (f === 2) { put(WOOD, L(6, 17, 31, 17, 2)); put(STEEL, T(30, 13, 39, 18, 30, 23)); } else { put(WOOD, R(31, 9 + b, 2, 29 - b)); put(STEEL, T(28, 9 + b, 32, 0, 36, 9 + b, 32, 12 + b)); put(RED, R(30, 11 + b, 4, 2)); }
    put('#3c6fc0', E(23.5, 26 + b, 6.5, 9)); put(STEEL, (i, j) => E(23.5, 26 + b, 6.5, 9)(i, j) && !E(23.5, 26 + b, 4.8, 7.2)(i, j)); put(GOLD, E(23.5, 26 + b, 2, 2));
  });
  // 近衛兵: 大きく広がる赤マント、立て飾りの兜、長い槍
  hero('konoe', 40, (b, f) => {
    put('#c22a3a', T(11, 17 + b, 24, 17 + b, 27, 27, 30, 37, 16, 36, 2, 37 - b, 6, 26)); put('#7a1f33', T(8, 27, 10, 24, 8, 36, 5, 36), true); feet(GOLD, 32, 5, 13 + b, 20 - b);
    put(PLATE, T(13, 18 + b, 23, 18 + b, 24, 33, 13, 33)); put(GOLD, R(13, 25 + b, 11, 2)); put(RED, R(17, 27 + b, 3, 7)); put(GOLD, E(12, 19.5 + b, 3.6, 3)); put(GOLD, E(24, 19.5 + b, 3, 3));
    put(RED, T(6, 10 + b, 8, 3 + b, 15, 1 + b, 22, 2 + b, 25, 6 + b, 18, 6 + b, 11, 8 + b, 9, 14 + b)); put(GOLD, E(17.5, 11 + b, 5.6, 5.6)); put(INK, R(18, 11 + b, 6, 2), true); put(INK, R(20, 11 + b, 1, 5), true);
    if (f === 2) { put('#7a4a2a', L(5, 23, 28, 23, 2)); put(PLATE, T(28, 19, 38, 24, 28, 29)); put(GOLD, R(27, 19, 2, 10)); } else { put('#7a4a2a', R(31, 12, 2, 26)); put(PLATE, T(32, 2, 35.5, 9, 32, 14, 28.5, 9)); put(GOLD, R(28, 12, 8, 2)); } put(GOLD, R(f === 2 ? 22 : 29, 22 + b, 5, 4));
  });
  // 略奪者: 毛皮をまとい、投げ槍をふりかぶる。背中に予備の槍
  hero('raider', 40, (b, f) => {
    put(WOOD, L(5, 28, 8, 9 + b)); put(DSTEEL, T(6, 9 + b, 9, 4 + b, 11, 10 + b)); put(WOOD, L(5, 29, 3, 12 + b)); put(DSTEEL, T(1, 12 + b, 2, 6 + b, 5, 12 + b));
    put(HAIR, T(12, 27, 18, 27, 13 + b, 37, 7 + b, 37)); put(HAIR, T(17, 27, 23, 27, 28 - b, 37, 22 - b, 37)); put('#d99a6a', T(11, 19 + b, 22, 19 + b, 22, 28, 11, 28)); put(HAIR, R(10, 26 + b, 13, 3)); put('#a8764a', T(10, 28, 23, 28, 22, 32, 19, 30, 16, 33, 13, 30, 11, 32));
    put('#a8764a', T(5, 22 + b, 6, 17 + b, 11, 15 + b, 22, 15 + b, 27, 18 + b, 27, 23 + b, 23, 21 + b, 20, 24 + b, 16, 21 + b, 12, 24 + b, 9, 21 + b));
    put('#d99a6a', E(17, 12 + b, 5, 4.8)); eyes(19, 12 + b); put(HAIR, T(10, 14 + b, 9, 7 + b, 13, 3 + b, 15, 6 + b, 18, 2 + b, 20, 6 + b, 24, 5 + b, 22, 10 + b, 13, 10 + b)); put(RED, R(18, 14 + b, 4, 1), true);
    if (f === 2) { put('#d99a6a', T(22, 18, 32, 20, 32, 23, 22, 22)); } else { put('#d99a6a', T(23, 20 + b, 26, 11 + b, 29, 12 + b, 27, 22 + b)); put(WOOD, L(12, 6 + b, 33, 12 + b)); put(DSTEEL, T(32, 8 + b, 39, 14 + b, 31, 15 + b)); }
    if (f === 2) { put(WOOD, L(26, 21, 34, 21)); put(DSTEEL, T(34, 18, 40, 21.5, 34, 25)); }
  });
  // 無法者: 覆面と、大きな鉤のついた槍。ぼろぼろの外套
  hero('muhou', 40, (b, f) => {
    put('#8d2140', T(12, 17 + b, 20, 17 + b, 18, 28, 14, 34, 11, 30, 7, 36, 6, 30, 2, 32 - b, 6, 23)); put('#33293f', T(13, 27, 19, 27, 15 + b, 37, 9 + b, 37)); put('#33293f', T(18, 27, 24, 27, 28 - b, 37, 22 - b, 37));
    put('#4a3f5a', T(12, 18 + b, 23, 18 + b, 23, 29, 12, 29)); put(RED, R(12, 25 + b, 12, 2)); put(RED, L(13, 18 + b, 22, 25 + b, 2)); put(DSTEEL, T(8, 21 + b, 9, 15 + b, 12, 17 + b, 16, 20 + b, 12, 23 + b));
    put('#d8482f', T(11, 13 + b, 4, 13 + b, 8, 9 + b, 4, 6 + b, 11, 6 + b, 11, 2 + b, 16, 5 + b, 21, 2 + b, 22, 7 + b, 24, 10 + b)); put('#33293f', E(18, 12.6 + b, 5, 5)); put(SKIN, R(17, 11 + b, 6, 3), true); dot(19, 11 + b, INK, 2); dot(22, 11 + b, INK, 2);
    if (f === 2) { put(HAIR, L(8, 23, 30, 23, 2)); put('#ff8a78', T(29, 21, 38, 21, 38, 30, 35, 33, 30, 32, 34, 29, 34, 25, 29, 25)); }
    else { put(HAIR, L(24, 37, 31, 10 + b, 2)); put('#ff8a78', T(28, 12 + b, 28, 4 + b, 32, 1 + b, 37, 4 + b, 38, 12 + b, 36, 18 + b, 34, 17 + b, 35, 9 + b, 32, 5 + b, 31, 6 + b, 31, 12 + b)); put(RED, R(28, 15 + b, 5, 2)); } put('#33293f', R(f === 2 ? 21 : 26, 23 + b, 4, 4));
  });

  // ---- 魔法使いの系統 ----
  // 魔法使い: 三角帽と杖
  hero('mahou', 32, (b, f) => {
    put(PUR, T(11, 15 + b, 19, 15 + b, 23, 29, 7, 29)); put(GOLD, R(8, 27, 14, 1), true); put(SKIN, E(15.5, 12 + b, 4.6, 4.2)); eyes(17, 11 + b); put(WHITE, T(12, 14 + b, 21, 14 + b, 19, 20 + b, 16, 24 + b, 13, 20 + b));
    put(PUR, T(9, 9 + b, 12, 4 + b, 8, 1 + b, 15, 1 + b, 20, 5 + b, 22, 9 + b)); put(PUR, R(5, 9 + b, 21, 2)); put(GOLD, R(10, 8 + b, 12, 1), true);
    const x = f === 2 ? 27 : 26; put(WOOD, L(x, 12 + b, 25, 29)); put(f === 2 ? '#e6fdff' : '#4fd0ee', E(x, 9 + b, f === 2 ? 3.8 : 2.6, f === 2 ? 3.8 : 2.6)); put(PUR, R(20, 18 + b, 6, 3));
  });
  // 呪術師: 角のある骨の仮面、骨飾り、ねじれた杖
  hero('hexer', 40, (b, f) => {
    put('#4f7d5a', T(10, 20 + b, 23, 19 + b, 28, 30, 27, 37, 23, 34, 19, 37, 15, 34, 10, 37, 5, 34, 7, 27)); put('#6f5a3a', T(8, 21 + b, 12, 17 + b, 22, 17 + b, 27, 22 + b, 22, 25 + b, 12, 25 + b)); for (const x of [11, 15, 19, 23]) put(BONE, R(x, 23 + b, 2, 4));
    put(BONE, T(11, 9 + b, 7, 8 + b, 4, 1 + b, 7, 3 + b, 9, 5 + b, 13, 6 + b)); put(BONE, T(22, 6 + b, 26, 5 + b, 28, 3 + b, 31, 1 + b, 28, 8 + b, 24, 9 + b));
    put(BONE, T(11, 6 + b, 24, 6 + b, 25, 13 + b, 22, 20 + b, 14, 20 + b, 10, 13 + b)); put(INK, E(16, 11 + b, 1.8, 2), true); put(INK, E(21.5, 11 + b, 1.8, 2), true); dot(16, 11 + b, '#a6e85a'); dot(21, 11 + b, '#a6e85a'); put(INK, R(15, 16 + b, 7, 1), true); for (const x of [16, 18, 20]) put(INK, R(x, 15 + b, 1, 3), true); put(RED, L(12, 14 + b, 14, 17 + b), true);
    const x = f === 2 ? 34 : 32; put(WOOD, L(30, 37, x, 16 + b, 2)); put(BONE, E(x + 0.5, 12 + b, 3.8, 3.4)); put(BONE, R(x - 1, 15 + b, 4, 2)); dot(x, 12 + b, f === 2 ? '#a6ff5a' : INK, 2); dot(x + 2, 12 + b, f === 2 ? '#a6ff5a' : INK, 2); put('#4f7d5a', T(23, 22 + b, 31, 24 + b, 31, 28 + b, 23, 27 + b));
  });
  // 大呪術師: 宙に浮き、まわりを呪具がめぐる
  hero('archhexer', 40, (b, f) => {
    const q = f === 2 ? 1 : 0; put('#5a3a8c', T(13, 17 + b, 25, 17 + b, 30, 25, 26, 29, 21, 31, 22, 35, 17, 37, 15, 32, 10, 29, 8, 25)); put('#7d50c8', T(16, 18 + b, 22, 18 + b, 23, 29, 15, 29)); put(GOLD, R(12, 24 + b, 15, 2));
    for (const [x, y, k] of [[6, 7, RED], [11, 3, '#4fd0ee'], [18, 1, GOLD], [25, 3, '#4fd0ee'], [30, 7, RED]]) put(k, T(15, 10 + b, 22, 10 + b, x + 2, y + b, x - 1, y + 1 + b));
    put(GOLD, T(12, 7 + b, 25, 7 + b, 25, 13 + b, 21, 19 + b, 16, 19 + b, 12, 13 + b)); put('#5a1f6e', R(14, 10 + b, 4, 3), true); put('#5a1f6e', R(20, 10 + b, 4, 3), true); dot(16, 11 + b, '#ff8af0', 2); dot(22, 11 + b, '#ff8af0', 2); put(INK, R(16, 15 + b, 6, 1), true);
    for (const [x, y] of [[4.5, 18 - b], [33.5, 17 + b], [5.5, 31 + b], [32.5, 32 - b]]) { put(q ? '#f0c0ff' : BONE, E(x, y, 2.8 + q * 0.6, 2.6 + q * 0.6)); dot(Math.round(x) - 1, Math.round(y), '#d063ff'); dot(Math.round(x) + 1, Math.round(y), '#d063ff'); }
  });
  // 癒術師: 白い長衣と、両手でかかげる光の玉
  hero('healer', 40, (b, f) => {
    put(WHITE, T(13, 17 + b, 22, 17 + b, 27, 37, 8, 37)); put('#8fd0b0', T(16, 18 + b, 20, 18 + b, 21, 37, 15, 37)); put(GOLD, R(12, 25 + b, 12, 1), true);
    put(WHITE, T(10, 8 + b, 17, 3 + b, 24, 8 + b, 25, 19 + b, 22, 24 + b, 13, 24 + b, 9, 20 + b)); put(SKIN, E(18.5, 12.5 + b, 4.4, 4.4)); eyes(18, 12 + b); put(GOLD, R(12, 7 + b, 11, 1), true); put(RED, R(17, 5 + b, 1, 3), true); put(RED, R(16, 6 + b, 3, 1), true);
    put(WHITE, T(21, 20 + b, 30, 17 + b, 31, 20 + b, 23, 26 + b)); const r = f === 2 ? 5 : 3.8; put('#8ff0a0', E(32, 13 + b, r, r)); put('#e8ffe8', E(31, 12 + b, 1.6, 1.6), true); put(SKIN, R(29, 17 + b, 5, 2));
  });
  // 大司祭: 高い冠、背中の大きな光輪、十字の杖
  hero('bishop', 40, (b, f) => {
    put('#ffd84a', (i, j) => { const q = ((i - 17) / 14.5) ** 2 + ((j - 14 - b) / 12) ** 2; return q <= 1 && q > 0.74; }, true);
    put('#fdf8ea', T(12, 19 + b, 23, 19 + b, 31, 30, 27, 32, 29, 37, 5, 37, 8, 32, 3, 30)); put(RED, T(15, 20 + b, 20, 20 + b, 21, 37, 14, 37)); put(GOLD, R(17, 22 + b, 1, 12), true); put(GOLD, R(15, 25 + b, 5, 1), true); put(GOLD, T(10, 19 + b, 25, 19 + b, 21, 23 + b, 14, 23 + b));
    put(SKIN, E(17.5, 15 + b, 4.6, 4)); eyes(18, 14 + b); put(WHITE, T(13, 17 + b, 22, 17 + b, 18, 23 + b)); put(WHITE, T(11, 12 + b, 10, 6 + b, 17.5, 0 + b, 25, 6 + b, 24, 12 + b)); put(GOLD, R(11, 10 + b, 13, 2)); put(GOLD, R(17, 3 + b, 1, 7), true);
    put(GOLD, L(33, 10 + b, 33, 37)); put(GOLD, R(29, 7 + b, 9, 2)); put(f === 2 ? '#fffbe0' : GOLD, R(32, 3 + b, 3, 9)); put(RED, E(33, 7.5 + b, 1.2, 1.2)); put(SKIN, R(31, 25 + b, 4, 3));
  });
})();
