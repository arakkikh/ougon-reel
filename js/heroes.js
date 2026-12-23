// 仲間の絵。職ごとに体つき・姿勢・武器を別々に描く。大きさは ★1=32、★2と★3=40 マス。★3は光の縁取りがつく。
// 描き方の道具は js/figures.js のもの。f: 0=立ち 1=歩き 2=攻撃。足の裏は下から3マス目
(function () {
  const { put, R, E, T, L, dot, C, FIG } = G.Figures.kit;
  const { INK, SKIN, STEEL, DSTEEL, GOLD, WOOD, RED, WHITE } = C, BLUE = '#3c6fc0', NAVY = '#33488f', PLATE = '#dfe7f2', LEATHER = '#8a5a3a', HAIR = '#6b3f26';
  const RIM = '#ffe27a'; // ★3の光の縁取り
  const hero = (id, n, draw) => { FIG[id] = [n, f => draw(f === 1 ? 1 : 0, f), DATA.units[id].tier === 3 ? RIM : null]; };
  const eyes = (x, y, g) => { dot(x, y, INK, 2); dot(x + (g || 3), y, INK, 2); };

  // 弓。x,y0,y1=両端 / k=ふくらみ / pull=弦を引く幅
  const bow = (x, y0, y1, k, col, pull, w) => { const m = Math.round((y0 + y1) / 2), q = Math.round((y1 - y0) / 4); put(WHITE, L(x, y0, x - pull, m), true); put(WHITE, L(x - pull, m, x, y1), true); put(col, L(x, y0, x + k, y0 + q, w)); put(col, L(x + k, y0 + q, x + k, y1 - q, w)); put(col, L(x + k, y1 - q, x, y1, w)); };
  const arrow = (x0, x1, y, col) => { put(col || WOOD, L(x0, y, x1, y), true); put(STEEL, T(x1, y - 1, x1 + 3, y + 0.5, x1, y + 2)); };
  const feet = (col, y, h, ...xs) => { for (const x of xs) put(col, R(x, y, 4, h)); };
  G.Figures.hero = { hero, eyes, bow, arrow, feet, RIM }; // 続き(heroes2.js〜)でも使う

  // ---- 戦士の系統 ----
  // 戦士: 革の服に、短い剣と丸い小盾
  hero('senshi', 32, (b, f) => {
    if (f === 2) { put(STEEL, L(22, 17, 30, 15, 2)); put(GOLD, L(21, 14, 21, 20)); }
    else { put(STEEL, T(24, 17 + b, 27, 4 + b, 30, 2 + b, 29, 6 + b, 26, 18 + b)); put(GOLD, L(22, 17 + b, 28, 19 + b)); }
    put(HAIR, R(12 + b, 24, 3, 6)); put(HAIR, R(17 - b, 24, 3, 6));
    put('#4d7fc4', T(11, 15 + b, 21, 15 + b, 22, 26, 10, 26)); put(LEATHER, R(11, 21 + b, 11, 2)); put(SKIN, T(20, 16 + b, 25, 18 + b, 24, 21 + b, 19, 19 + b));
    put(SKIN, E(16, 10 + b, 5.6, 5.2)); put('#a8602c', (i, j) => E(15, 8.4 + b, 6.6, 5.4)(i, j) && (j <= 7 + b || i <= 11)); put('#a8602c', T(9, 6 + b, 7, 2 + b, 12, 3 + b)); put(RED, R(10, 7 + b, 12, 2), true); eyes(17, 10 + b);
    put(WOOD, E(9, 20 + b, 4.6, 4.6)); put(STEEL, E(9, 20 + b, 1.6, 1.6));
  });
  // 兵士: つばの広い鉄兜と、体を隠す四角い大盾
  hero('heishi', 40, (b, f) => {
    if (f !== 2) { put(STEEL, L(4, 7 + b, 8, 23 + b, 2)); put(GOLD, L(5, 25 + b, 12, 22 + b)); }
    put(DSTEEL, R(13 + b, 30, 4, 8)); put(DSTEEL, R(20 - b, 30, 4, 8));
    put(DSTEEL, T(11, 18 + b, 25, 18 + b, 26, 33, 10, 33)); put(BLUE, T(14, 19 + b, 23, 19 + b, 24, 33, 13, 33)); put(STEEL, E(11.5, 20 + b, 3.6, 3.4));
    put(SKIN, E(18.5, 13 + b, 5.6, 5)); 
    put(STEEL, (i, j) => E(18, 9.5 + b, 7, 6.6)(i, j) && j <= 10 + b); put(STEEL, R(8, 10 + b, 21, 2)); put(GOLD, R(17, 1 + b, 2, 4)); eyes(18, 13 + b);
    const x = f === 2 ? 18 : 22;
    if (f === 2) { put(STEEL, L(30, 21, 37, 21, 2)); put(GOLD, R(32, 18, 1, 8)); }
    put(BLUE, R(x, 15 + b, 14, 22)); put(STEEL, (i, j) => R(x, 15 + b, 14, 22)(i, j) && !R(x + 2, 17 + b, 10, 18)(i, j)); put(GOLD, R(x + 6, 18 + b, 2, 16), true); put(GOLD, R(x + 3, 24 + b, 8, 2), true); put(STEEL, E(x + 6.5, 24.5 + b, 2, 2));
  });
  // 騎士: 全身鎧に長い羽根飾り、マント、紋章の盾、かかげた大剣
  hero('kishi', 40, (b, f) => {
    put(BLUE, T(13, 18 + b, 21, 18 + b, 20, 37, 10, 37, 3, 36 - b, 7, 27));
    if (f === 2) { put(PLATE, T(29, 20, 35, 20, 38, 22.5, 35, 25, 29, 25)); put(GOLD, R(31, 18, 2, 9)); }
    else { put(PLATE, T(30, 22 + b, 30, 7 + b, 32, 2 + b, 34, 7 + b, 34, 22 + b)); put(DSTEEL, R(32, 7 + b, 1, 15), true); put(GOLD, R(28, 22 + b, 9, 2)); put(WOOD, R(31, 24 + b, 2, 4)); }
    for (const x of [15 + b, 22 - b]) { put(PLATE, R(x, 30, 5, 7)); put(DSTEEL, R(x, 35, 6, 2)); }
    put(PLATE, T(14, 18 + b, 28, 18 + b, 26, 26 + b, 28, 32, 13, 32, 16, 26 + b)); put(GOLD, R(15, 26 + b, 12, 2), true);
    put(PLATE, T(25, 20 + b, 33, 22 + b, 33, 26 + b, 25, 25 + b)); put(PLATE, E(27, 19 + b, 3.8, 3.2)); put(GOLD, R(25, 22 + b, 6, 1), true);
    put(BLUE, T(18, 7 + b, 10, 10 + b, 4, 18 + b, 2, 11 + b, 7, 4 + b, 14, 1 + b, 22, 4 + b));
    put(PLATE, E(21.5, 11 + b, 6, 6.2)); put(PLATE, T(22, 9 + b, 30, 13 + b, 25, 18 + b, 18, 17 + b)); put(INK, R(22, 10 + b, 6, 2), true); dot(25, 14 + b, INK); put(GOLD, R(16, 8 + b, 11, 1), true);
    put(WHITE, T(5, 19 + b, 19, 19 + b, 19, 28 + b, 12, 35 + b, 5, 28 + b)); put(BLUE, T(7, 21 + b, 17, 21 + b, 17, 27 + b, 12, 32 + b, 7, 27 + b)); put(GOLD, T(12, 21 + b, 16, 25 + b, 12, 31 + b, 8, 25 + b)); put(RED, E(11.5, 25.5 + b, 1.2, 1.6));
  });
  // 海賊: 赤いバンダナをなびかせ、大きく反った曲刀をふりかぶる
  hero('kaizoku', 40, (b, f) => {
    if (f === 2) put(PLATE, T(25, 21, 33, 18, 39, 21, 39, 27, 35, 24, 26, 25)); else put(PLATE, T(27, 16 + b, 32, 12 + b, 32, 6 + b, 28, 1 + b, 36, 3 + b, 38, 10 + b, 36, 15 + b, 30, 20 + b));
    put('#3b2a45', T(15, 26, 21, 26, 14 + b, 34, 9 + b, 34)); put('#3b2a45', T(19, 26, 25, 26, 30 - b, 34, 25 - b, 34)); put(HAIR, R(8 + b, 33, 6, 5)); put(HAIR, R(25 - b, 33, 7, 5));
    put(WHITE, T(13, 17 + b, 25, 17 + b, 25, 28, 13, 28)); put('#7a4a2a', T(12, 17 + b, 16, 17 + b, 17, 28, 11, 28)); put(RED, R(12, 25 + b, 14, 3)); put(RED, T(13, 27 + b, 16, 27 + b, 11, 33 + b, 8, 31 + b)); for (const y of [19, 22]) put(BLUE, R(17, y + b, 8, 1), true);
    put(SKIN, T(12, 18 + b, 15, 20 + b, 9, 26 + b, 6, 23 + b)); put(SKIN, f === 2 ? T(23, 18, 28, 21, 27, 25, 22, 22) : T(22, 18 + b, 28, 14 + b, 31, 17 + b, 24, 23 + b)); if (f !== 2) put(GOLD, L(26, 14 + b, 31, 20 + b, 2)); else put(GOLD, L(26, 18, 26, 26, 2));
    put(SKIN, E(19.5, 12 + b, 5.8, 5.4)); put(RED, (i, j) => E(19, 9.6 + b, 6.8, 5.8)(i, j) && j <= 9 + b); put(RED, T(13, 8 + b, 2, 5 + b, 5, 9 + b, 1, 13 + b, 13, 11 + b)); put(INK, R(22, 11 + b, 4, 3), true); dot(19, 12 + b, INK, 2); put(INK, L(14, 9 + b, 25, 11 + b), true); dot(14, 14 + b, GOLD, 2);
  });
  // 海賊王: 大きな船長帽、ひるがえる長い上着、左右に広げた二本の刀
  hero('kaizokuou', 40, (b, f) => {
    const s = PLATE, COAT = '#a62f3a', BLACK = '#2b2436';
    if (f === 2) { put(s, T(26, 20, 32, 17, 38, 20, 38, 24, 33, 22, 27, 23)); put(s, T(26, 26, 33, 26, 38, 30, 36, 33, 31, 29, 26, 29)); }
    else { put(s, T(29, 24 + b, 33, 19 + b, 34, 13 + b, 32, 7 + b, 37, 11 + b, 38, 18 + b, 36, 23 + b, 31, 27 + b)); put(s, T(11, 24 + b, 7, 19 + b, 6, 13 + b, 8, 7 + b, 3, 11 + b, 2, 18 + b, 4, 23 + b, 9, 27 + b)); }
    for (const x of [14 + b, 21 - b]) { put(BLACK, R(x, 31, 5, 6)); put(HAIR, R(x - 1, 34, 6, 3)); }
    put(COAT, T(14, 19 + b, 26, 19 + b, 27, 25 + b, 33, 36 - b, 25, 35, 21, 28 + b, 19, 28 + b, 15, 35, 7, 36 - b, 13, 25 + b)); put(WHITE, T(18, 19 + b, 23, 19 + b, 22, 27 + b, 18, 27 + b)); put(GOLD, R(14, 26 + b, 13, 2)); put(RIM, R(19, 25 + b, 3, 4)); put(GOLD, L(15, 29 + b, 11, 35), true); put(GOLD, L(25, 29 + b, 29, 35), true);
    if (f === 2) put(COAT, T(24, 19, 28, 21, 27, 29, 23, 26)); else { put(COAT, T(25, 19 + b, 31, 23 + b, 29, 27 + b, 23, 24 + b)); put(COAT, T(15, 19 + b, 9, 23 + b, 11, 27 + b, 17, 24 + b)); put(GOLD, L(29, 22 + b, 32, 27 + b, 2)); put(GOLD, L(10, 22 + b, 7, 27 + b, 2)); }
    put(GOLD, E(13.5, 20 + b, 3, 2)); put(GOLD, E(26.5, 20 + b, 3, 2));
    put(SKIN, E(21, 14 + b, 4.8, 4.4)); put(BLACK, T(15, 14 + b, 26, 15 + b, 25, 20 + b, 21, 24 + b, 17, 20 + b)); put(SKIN, R(19, 12 + b, 7, 3), true); eyes(20, 12 + b, 4); put(HAIR, R(19, 15 + b, 6, 1), true);
    put(BLACK, T(5, 7 + b, 11, 8 + b, 14, 3 + b, 20, 0 + b, 26, 3 + b, 29, 8 + b, 35, 7 + b, 30, 12 + b, 10, 12 + b)); put(GOLD, R(11, 11 + b, 19, 1), true); put(GOLD, L(8, 9 + b, 10, 11 + b), true); put(GOLD, L(30, 11 + b, 32, 9 + b), true); put(WHITE, E(20.5, 5 + b, 2.6, 2)); put(WHITE, R(19, 7 + b, 3, 2)); dot(19, 5 + b, INK); dot(21, 5 + b, INK); put(RED, T(12, 6 + b, 4, 2 + b, 7, 6 + b, 3, 7 + b, 11, 9 + b));
  });
})();
