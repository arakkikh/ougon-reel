// ドット絵。すべてこのゲームのために、1マスずつの点の集まりとして作ったもの。
// 全員右向きで描き、敵は左右を反転して使う。f: 0=立ち 1=歩き 2=攻撃
var G = globalThis.G || (globalThis.G = {});
(function () {
  const INK = '#1d1320', SKIN = '#f0bd8c', STEEL = '#b4c2d4', DSTEEL = '#7486a0', GOLD = '#f2b632', WOOD = '#96602f', RED = '#cf3b41', WHITE = '#f6efdf', GOB = '#74ad42', BOOT = '#5c3b2a';
  let N, g;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (h, t, k) => '#' + rgb(h).map((v, i) => Math.round(v + (t[i] - v) * k).toString(16).padStart(2, '0')).join('');
  const dark = h => mix(h, [38, 18, 52], 0.38), lite = h => mix(h, [255, 246, 205], 0.38);
  // 形(どのマスを塗るか)
  const R = (x, y, w, h) => (i, j) => i >= x && i < x + w && j >= y && j < y + h;
  const E = (cx, cy, a, b) => (i, j) => ((i - cx) / a) ** 2 + ((j - cy) / b) ** 2 <= 1.02;
  const T = (...p) => (i, j) => { let s = false; const n = p.length / 2; for (let a = 0, b = n - 1; a < n; b = a++) { const x1 = p[a * 2], y1 = p[a * 2 + 1], x2 = p[b * 2], y2 = p[b * 2 + 1]; if ((y1 > j + 0.5) !== (y2 > j + 0.5) && i + 0.5 < (x2 - x1) * (j + 0.5 - y1) / (y2 - y1) + x1) s = !s; } return s; };
  const L = (x1, y1, x2, y2, w) => { const m = new Set(), n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) || 1; w = w || 1; for (let k = 0; k <= n; k++) { const x = Math.round(x1 + (x2 - x1) * k / n), y = Math.round(y1 + (y2 - y1) * k / n); for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) m.add((x + a) + ',' + (y + b)); } return (i, j) => m.has(i + ',' + j); };
  // 部品を塗る。上と左は明るく、下と右は暗く。下の絵との境目も暗くする。flat=陰影なし
  function put(col, shape, flat) {
    const m = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (shape(i, j)) m.push([i, j]);
    const has = (i, j) => shape(i, j);
    if (!flat) for (const [i, j] of m) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b; if (!has(x, y) && x >= 0 && y >= 0 && x < N && y < N && g[y * N + x]) g[y * N + x] = mix(g[y * N + x], [29, 19, 32], 0.6); }
    for (const [i, j] of m) g[j * N + i] = flat ? col : !has(i, j + 1) || !has(i + 1, j) ? dark(col) : !has(i, j - 1) || !has(i - 1, j) ? lite(col) : col;
  }
  const dot = (x, y, col, h) => put(col, R(x, y, 1, h || 1), true);

  // 人型の土台。b=歩きの上下
  const legs = (f, col) => { const a = f === 1 ? 1 : 0; put(col || BOOT, R(11 + a, 26, 3, 4)); put(col || BOOT, R(17 - a, 26, 3, 4)); };
  const torso = (col, b, belt) => { put(col, T(10, 17 + b, 21, 17 + b, 22, 27, 9, 27)); put(belt || '#6d4526', R(10, 23 + b, 12, 1), true); };
  const head = (b, col) => { put(col || SKIN, E(15.5, 11.5 + b, 6, 5.6)); dot(17, 11 + b, INK, 2); dot(20, 11 + b, INK, 2); };
  const bow = (x, y, f) => { put(WOOD, L(x, y - 7, x + 3, y - 4)); put(WOOD, L(x + 3, y - 3, x + 3, y + 3)); put(WOOD, L(x + 3, y + 4, x, y + 7)); const k = f === 2 ? 0 : -3; put(WHITE, L(x, y - 6, x + k, y), true); put(WHITE, L(x + k, y, x, y + 6), true); if (f !== 2) { put(WHITE, L(x - 3, y, x + 5, y), true); dot(x + 5, y, STEEL); } };
  const goblin = (b, col) => { col = col || GOB; put(col, T(3, 6 + b, 12, 9 + b, 12, 14 + b)); put(col, T(29, 6 + b, 20, 9 + b, 20, 14 + b)); put(col, E(16, 11.5 + b, 6.5, 5.6)); for (const x of [15, 19]) { put('#ffe45c', R(x, 9 + b, 3, 3), true); dot(x + 1, 10 + b, INK, 2); } put(INK, R(15, 14 + b, 6, 1), true); dot(16, 14 + b, WHITE); dot(20, 14 + b, WHITE); };

  const FIG = {
    senshi: [32, f => {
      const b = f === 1 ? 1 : 0;
      if (f !== 2) { put(STEEL, L(5, 7 + b, 8, 18 + b, 2)); put(GOLD, L(6, 19 + b, 11, 17 + b)); }
      legs(f); torso('#3c6fc0', b); head(b);
      put(STEEL, (i, j) => E(15.5, 9.5 + b, 7, 6)(i, j) && (j <= 9 + b || i <= 12)); dot(18, 10 + b, STEEL, 3); put(RED, T(11, 4 + b, 14, 1 + b, 21, 2 + b, 18, 5 + b));
      put(RED, T(18, 16 + b, 27, 16 + b, 27, 23 + b, 22.5, 28 + b, 18, 23 + b)); put(GOLD, R(22, 17 + b, 1, 9), true); put(GOLD, R(19, 20 + b, 7, 1), true);
      if (f === 2) { put(GOLD, L(19, 13, 19, 17)); put(STEEL, L(20, 14, 30, 11, 2)); }
    }],
    yumi: [32, f => {
      const b = f === 1 ? 1 : 0;
      put('#7a4a2a', T(6, 13 + b, 10, 12 + b, 12, 23 + b, 8, 24 + b)); dot(7, 11 + b, WHITE, 2); dot(9, 10 + b, WHITE, 2);
      legs(f); torso('#58a848', b); head(b); put(SKIN, T(10, 9 + b, 5, 7 + b, 11, 14 + b));
      put('#2f7d42', (i, j) => E(14.5, 9 + b, 7, 7)(i, j) && (j <= 7 + b || i <= 11 && j <= 9 + b)); put('#2f7d42', T(9, 5 + b, 4, 3 + b, 12, 2 + b)); put('#f0d266', R(16, 8 + b, 5, 1), true);
      bow(24, 18 + b, f);
    }],
    yari: [32, f => {
      const b = f === 1 ? 1 : 0;
      legs(f); torso('#dd8f34', b); head(b); put(STEEL, E(15.5, 6 + b, 5.5, 4)); put(STEEL, R(8, 8 + b, 16, 2));
      if (f === 2) { put(WOOD, L(5, 20, 25, 20)); put(STEEL, T(25, 17, 32, 20.5, 25, 24)); put(RED, R(22, 19, 2, 4)); }
      else { put(WOOD, L(24, 8 + b, 24, 29)); put(STEEL, T(24.5, 0 + b, 28, 6 + b, 24.5, 9 + b, 21, 6 + b)); put(RED, T(25, 10 + b, 30, 12 + b, 25, 14 + b)); }
      put(SKIN, R(23, 19 + b, 3, 3));
    }],
    mahou: [32, f => {
      const b = f === 1 ? 1 : 0;
      put('#7d50c8', T(10, 16 + b, 21, 16 + b, 24, 30, 7, 30)); put(GOLD, R(8, 28, 15, 1), true); head(b);
      put(WHITE, T(12, 14 + b, 22, 14 + b, 20, 22 + b, 17, 25 + b, 13, 20 + b)); dot(18, 16 + b, '#b9a68e');
      put('#7d50c8', T(9, 8 + b, 22, 8 + b, 17, 3 + b, 12, 0 + b, 9, 1 + b, 12, 3 + b)); put('#7d50c8', R(6, 8 + b, 19, 2)); put(GOLD, R(10, 7 + b, 12, 1), true);
      const x = f === 2 ? 27 : 25; put(WOOD, L(x, 10 + b, 25, 29)); put(f === 2 ? '#d8fbff' : '#4fd0ee', E(x, 7 + b, f === 2 ? 4 : 2.6, f === 2 ? 4 : 2.6)); put('#7d50c8', R(23, 18 + b, 3, 3));
    }],
    kihei: [32, f => {
      const a = f === 1 ? 1 : 0, H = '#a8683a', M = '#4b2b1e';
      put(M, T(5, 18, 1, 20, 1, 28, 5, 24)); for (const [x, o] of [[6, a], [10, -a], [18, a], [22, -a]]) put(H, R(x + o, 24, 3, 6));
      put(H, E(14, 21, 10, 4.6)); put(H, T(19, 20, 22, 9, 27, 10, 26, 22)); put(H, T(22, 9, 28, 9, 31, 13, 30, 16, 24, 14)); put(H, R(23, 6, 2, 3)); put(M, T(18, 18, 21, 8, 23, 8, 21, 19)); dot(26, 11, INK);
      put(RED, R(8, 17, 9, 5)); put(DSTEEL, R(9, 10, 7, 8)); put(SKIN, E(12.5, 7, 4, 3.8)); put(STEEL, (i, j) => E(12.5, 6, 4.6, 4.2)(i, j) && j <= 6); put(INK, R(13, 7, 4, 1), true); put(RED, T(11, 2, 5, 0, 4, 5, 10, 4));
      put('#ead8b0', f === 2 ? L(6, 15, 31, 15) : L(4, 17, 30, 8)); put(STEEL, R(14, 13, 3, 3));
    }],
    kettou: [32, f => {
      const b = f === 1 ? 1 : 0;
      put('#8d2140', T(11, 16 + b, 18, 16 + b, 16, 29, 4, 29 - b)); legs(f, '#3b2a45'); torso(WHITE, b, GOLD); put('#e8b84a', R(9, 9 + b, 4, 10)); head(b); put('#e8b84a', R(9, 9 + b, 3, 9)); put('#a06a28', R(17, 14 + b, 5, 1), true);
      put(RED, E(14.5, 5.5 + b, 6, 3.4)); put(RED, R(7, 7 + b, 17, 2)); put(WHITE, T(12, 5 + b, 5, 0 + b, 3, 3 + b, 9, 7 + b));
      if (f === 2) { put('#e6eef6', L(23, 18, 31, 18)); put(GOLD, R(22, 16, 1, 5)); } else { put('#e6eef6', L(23, 19 + b, 28, 7 + b)); put(GOLD, L(20, 19 + b, 25, 21 + b)); }
    }],
    wild: [32, () => {
      put(RED, T(13, 12, 9, 5, 2, 5, 1, 12, 8, 17)); put('#3fa05c', T(18, 12, 22, 5, 29, 5, 30, 12, 23, 17)); put(GOLD, T(9, 12, 15.5, 1, 22, 12));
      for (const [x, y] of [[2, 13], [29, 13], [15.5, 2]]) put('#ffe27a', E(x, y, 2, 2)); put(WHITE, E(15.5, 18, 8, 8));
      put('#3fa05c', T(12.5, 12, 15, 17, 12.5, 21, 10, 17), true); put(RED, T(19.5, 12, 22, 17, 19.5, 21, 17, 17), true); dot(12, 16, INK, 2); dot(19, 16, INK, 2); put(RED, E(15.5, 19, 1.4, 1.4)); put(INK, R(11, 22, 10, 1), true); put('#8d2140', R(12, 23, 8, 1), true); dot(10, 21, INK); dot(21, 21, INK);
      put(RED, T(7, 26, 13, 26, 15.5, 28, 18, 26, 25, 26, 21, 31, 15.5, 29, 10, 31));
    }],

    goblin: [32, f => { const b = f === 1 ? 1 : 0; legs(f, '#4d7a30'); torso('#94602f', b); goblin(b); if (f === 2) put(WOOD, T(20, 18, 30, 13, 32, 18, 21, 21)); else put(WOOD, T(23, 20 + b, 25, 9 + b, 30, 9 + b, 26, 21 + b)); put(GOB, R(21, 18 + b, 3, 3)); }],
    thief: [32, f => { const b = f === 1 ? 1 : 0; put('#cf9f55', E(7, 18 + b, 6.5, 7)); put('#cf9f55', R(5, 8 + b, 5, 4)); put(GOLD, E(6.5, 18 + b, 2, 2)); legs(f, '#3b2a45'); torso('#5d4b75', b); goblin(b, '#8fbc58'); put('#5d4b75', (i, j) => E(16, 9 + b, 7.4, 7)(i, j) && j <= 8 + b); put('#5d4b75', R(14, 14 + b, 9, 3)); }],
    slinger: [32, f => { const b = f === 1 ? 1 : 0; legs(f, '#4d7a30'); torso('#a83f3c', b); goblin(b); put(RED, T(9, 9 + b, 23, 8 + b, 20, 3 + b, 12, 2 + b, 5, 5 + b)); bow(25, 19 + b, f); }],
    wolf: [32, f => {
      const a = f === 1 ? 2 : 0, C = '#8593a8', D = '#66748a'; put(D, T(7, 17, 1, 9, 1, 16, 5, 21)); for (const [x, o] of [[6, a], [10, -a], [18, a], [21, -a]]) put(D, R(x + o, 22, 3, 8));
      put(C, E(13.5, 19.5, 9.5, 5)); put(D, T(5, 16, 12, 13, 22, 14, 14, 18)); const q = f === 2 ? 2 : 0; put(C, E(21 + q, 14, 6, 5)); put(D, T(17 + q, 11, 17 + q, 4, 21 + q, 9)); put(D, T(22 + q, 9, 24 + q, 4, 26 + q, 11)); put('#c8d2de', T(24 + q, 13, 31, 15, 30, 18, 24 + q, 19)); dot(30, 15, INK); dot(23 + q, 13, '#ff5a48', 2); if (f === 2) { put(INK, R(26, 19, 4, 1), true); dot(28, 19, WHITE); } else dot(27, 18, WHITE);
    }],
    orc: [40, f => {
      const b = f === 1 ? 1 : 0, C = '#5e8f62'; put('#4a3326', R(11 + b, 32, 6, 6)); put('#4a3326', R(22 - b, 32, 6, 6)); put('#85603f', T(8, 17 + b, 29, 17 + b, 31, 34, 7, 34)); put(C, E(10, 23 + b, 4, 6));
      put(C, E(19, 11 + b, 8.5, 7.6)); put(DSTEEL, (i, j) => E(19, 9 + b, 9.4, 7.6)(i, j) && j <= 6 + b); put('#ffd84a', R(19, 9 + b, 3, 2), true); put('#ffd84a', R(24, 9 + b, 3, 2), true); dot(21, 9 + b, INK, 2); dot(26, 9 + b, INK, 2); put(INK, R(18, 15 + b, 9, 1), true); dot(19, 13 + b, WHITE, 3); dot(25, 13 + b, WHITE, 3);
      const x = f === 2 ? 24 : 21; for (let k = 0; k < 3; k++) { put('#a87040', R(x + k * 5, 16 + b, 5, 20)); put('#e0b078', R(x + 1 + k * 5, 17 + b, 3, 2), true); } put(DSTEEL, R(x, 22 + b, 15, 2)); put(DSTEEL, R(x, 31 + b, 15, 2));
    }],
    shaman: [32, f => { const b = f === 1 ? 1 : 0; put(WOOD, L(27, 12 + b, 27, 30)); put(f === 2 ? '#e2ffd8' : '#7fe884', E(27, 9 + b, f === 2 ? 4 : 2.6, f === 2 ? 4 : 2.6)); put('#f0ddb8', T(9, 13 + b, 22, 13 + b, 23, 30, 8, 30)); dot(16, 19 + b, INK, 2); dot(20, 19 + b, INK, 2); put(INK, R(17, 23 + b, 3, 1), true); put('#c4456e', (i, j) => E(15.5, 14 + b, 13, 12)(i, j) && j <= 14 + b); for (const [x, y, r] of [[8, 10, 2.2], [17, 6, 2.4], [23, 11, 1.8]]) put('#fff3df', E(x, y + b, r, r * 0.85)); }],
    sapling: [32, f => { const b = f === 1 ? 1 : 0; put('#7a5236', T(9, 27, 4, 31, 14, 30)); put('#7a5236', T(22, 27, 27, 31, 17, 30)); put('#96683f', T(10, 14 + b, 21, 14 + b, 22, 30, 9, 30)); dot(16, 19 + b, '#ff6b3a', 3); dot(20, 19 + b, '#ff6b3a', 3); put(INK, R(16, 25 + b, 4, 1), true); put('#7a5236', R(15, 9 + b, 2, 5)); put('#6f9c38', T(15, 11 + b, 4, 9 + b, 3, 2 + b, 13, 4 + b)); put('#8cba48', T(17, 10 + b, 28, 7 + b, 29, 0 + b, 19, 3 + b)); if (f === 2) put('#7a5236', L(22, 20, 30, 18, 2)); }],
    boar: [56, f => {
      const a = f === 1 ? 2 : 0, q = f === 2 ? 3 : 0, C = '#8a563a', M = '#3f2620'; for (const [x, o] of [[8, a], [15, -a], [29, a], [36, -a]]) put('#5b3829', R(x + o, 40, 6, 14));
      put(C, E(23, 32, 20, 13)); put(M, T(3, 28, 8, 17, 14, 19, 17, 13, 23, 16, 28, 12, 33, 17, 39, 16, 38, 25, 20, 23)); put(M, L(2, 28, 1, 35, 2));
      put(DSTEEL, T(9, 24, 31, 23, 33, 38, 11, 39)); put(GOLD, R(10, 25, 22, 1), true); for (const x of [14, 21, 28]) put(GOLD, E(x, 32, 1.6, 1.6)); put(C, E(41 + q, 32, 10, 10)); put(C, T(34 + q, 24, 34 + q, 16, 41 + q, 23)); put('#d99a84', E(50 + q, 36, 3.4, 4.4)); dot(50 + q, 34, INK, 2); dot(50 + q, 37, INK, 2);
      put('#ff5a48', R(42 + q, 28, 3, 3), true); dot(44 + q, 29, INK, 2); put(M, L(40 + q, 26, 46 + q, 28), true); put(WHITE, T(42 + q, 42, 49 + q, 43, 53 + q, 33, 52 + q, 45, 45 + q, 47));
    }],
    treant: [72, f => {
      const b = f === 1 ? 1 : 0, C = '#83583a', D = '#654029';
      put(D, T(26, 58, 8, 63, 4, 70, 32, 69)); put(D, T(46, 58, 64, 63, 68, 70, 40, 69)); put(D, T(25, 34 + b, 12, 38 + b, 4, 28 + b, 2, 32 + b, 9, 46 + b, 26, 45 + b));
      if (f === 2) put(D, T(47, 36, 60, 38, 71, 44, 70, 50, 58, 47, 47, 46)); else put(D, T(47, 34 + b, 60, 38 + b, 68, 26 + b, 70, 30 + b, 64, 46 + b, 46, 45 + b));
      put(C, T(24, 26 + b, 48, 26 + b, 47, 48, 52, 69, 21, 69, 26, 48)); for (const [x, y, h] of [[28, 50, 12], [44, 54, 10], [35, 58, 8]]) put(dark(C), R(x, y, 1, h), true);
      for (const [x, y, r, k] of [[14, 20, 11, '#3f6b2b'], [58, 20, 11, '#3f6b2b'], [27, 13, 13, '#55862f'], [46, 13, 13, '#4b7a2d'], [36, 20, 11, '#6a9c39'], [20, 25, 7, '#6a9c39'], [53, 25, 7, '#55862f']]) put(k, E(x, y + b, r, r * 0.86));
      for (const [x, y] of [[24, 8], [41, 7], [12, 17], [56, 16], [34, 15]]) put('#93c04e', R(x, y + b, 3, 1), true);
      put('#ff9a2e', T(31, 35 + b, 39, 39 + b, 32, 41 + b)); put('#ff9a2e', T(50, 34 + b, 43, 39 + b, 49, 41 + b)); dot(35, 38 + b, '#fff3a0', 2); dot(46, 38 + b, '#fff3a0', 2);
      put(INK, T(30, 47 + b, 34, 45 + b, 38, 48 + b, 42, 45 + b, 46, 48 + b, 49, 46 + b, 46, 56 + b, 34, 56 + b), true); for (const x of [34, 40, 45]) put('#ffb84d', R(x, 49 + b, 2, 3), true);
    }],
    life: [16, () => { put(RED, T(1, 2, 5, 2, 8, 0, 11, 2, 15, 2, 15, 9, 8, 16, 1, 9)); put(GOLD, R(7, 4, 2, 7), true); put(GOLD, R(4, 6, 8, 2), true); }],
    crown: [32, () => { put(GOLD, T(3, 25, 1, 9, 10, 16, 16, 5, 22, 16, 31, 9, 29, 25)); put(GOLD, R(4, 24, 24, 4)); for (const [x, y] of [[2, 8], [16, 5], [30, 8]]) put('#ffe27a', E(x, y, 1.8, 1.8)); put(RED, E(16, 20, 2, 2)); put('#3fa05c', E(9, 21, 1.5, 1.5)); put('#3fa05c', E(23, 21, 1.5, 1.5)); }],
    // 背景用
    pine: [40, () => { put('#5c3b2a', R(18, 32, 5, 8)); put('#1f5136', T(20, 10, 37, 34, 3, 34)); put('#286540', T(20, 5, 33, 24, 7, 24)); put('#347a48', T(20, 0, 29, 15, 11, 15)); }],
    bush: [24, () => { put('#286540', E(8, 16, 7, 6)); put('#286540', E(17, 17, 6, 5)); put('#347a48', E(12, 13, 7, 6)); dot(9, 12, '#e8586a'); dot(15, 15, '#e8586a'); }],
    rock: [16, () => { put('#8b8d94', T(1, 15, 3, 7, 8, 4, 13, 7, 15, 15)); }]
  };

  G.Figures = {
    // 続きの絵(js/figures2.js)で使う道具
    kit: { put, R, E, T, L, dot, legs, torso, head, bow, FIG, C: { INK, SKIN, STEEL, DSTEEL, GOLD, WOOD, RED, WHITE } },
    has: k => !!FIG[k], size: k => FIG[k][0],
    make(key, f) {
      N = FIG[key][0]; g = new Array(N * N).fill(null); FIG[key][1](f || 0);
      const out = g.slice();
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (!g[j * N + i] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => i + a >= 0 && j + b >= 0 && i + a < N && j + b < N && g[(j + b) * N + i + a])) out[j * N + i] = INK;
      const t = document.createElement('canvas'); t.width = t.height = N; const c = t.getContext('2d');
      out.forEach((h, k) => { if (h) { c.fillStyle = h; c.fillRect(k % N, Math.floor(k / N), 1, 1); } });
      return t;
    }
  };
})();
