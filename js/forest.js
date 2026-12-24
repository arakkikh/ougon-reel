// 6ステージの背景。空、遠くの景色、手前の地面、左右の飾りを、1ドットずつ描く。
// w,h=絵の広さ(ドット) / X,Y=戦場の座標をドットの位置に直す式 / id=ステージ(js/fieldview.js の scenery から呼ばれる)
var G = globalThis.G || (globalThis.G = {});
G.Forest = {
  // sky=空の色(上から) / land=地面の2色、奥の縁、縁の明るい線 / tuft=地面の小さな飾りの暗い色と明るい色 / dot=花や光の粒の色
  look: {
    forest: { sky: ['#3f8fe0', '#58a6ec', '#79bff4', '#a2d8f8', '#cdeefb'], land: ['#62ae45', '#59a340', '#173a24', '#93d45c'], tuft: ['#3f8434', '#8fd05a'], dot: ['#fff6dc', '#ffe27a', '#ff9aa8'] },
    cave: { sky: ['#1d1b33', '#272544', '#343158', '#434070', '#565288'], land: ['#77748f', '#6f6c87', '#1a182b', '#a19fb8'], tuft: ['#56536d', '#9a97b2'], dot: ['#7fe0ff', '#8ff0c8', '#c0b4ff'] },
    waste: { sky: ['#e88a4a', '#f0a35a', '#f6bd70', '#fbd58c', '#fdeab2'], land: ['#dcae6a', '#d3a35f', '#5a3420', '#f5d596'], tuft: ['#a87a42', '#efcd8c'], dot: ['#f6f1e4', '#b8653f', '#8fa650'] },
    ruins: { sky: ['#4f9ea6', '#6bb4b4', '#8ac8c0', '#aedccb', '#d6eed6'], land: ['#93a878', '#899e6f', '#27382c', '#c2d39c'], tuft: ['#667c50', '#b4c98c'], dot: ['#e6e2cc', '#5fdcc8', '#ffe27a'] },
    hell: { sky: ['#3a141e', '#5c1c24', '#86282a', '#b84430', '#e8743a'], land: ['#94594e', '#8a5049', '#24100f', '#c98062'], tuft: ['#5c302c', '#b8705a'], dot: ['#ffb02e', '#ff7a2e', '#ffe27a'] },
    void: { sky: ['#120d2c', '#1c1442', '#2a1d5c', '#3d2a7c', '#573c9c'], land: ['#7a68b4', '#715fab', '#150f30', '#a99ae0'], tuft: ['#534389', '#a493dc'], dot: ['#5fe0d4', '#ffffff', '#ff9ae0'] }
  },
  paint(c, w, h, X, Y, id) {
    const K = G.Forest.look[id], r = G.rng(2024), px = (x, y, a, b, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); };
    const disc = (cx, cy, R, col) => { for (let y = -R; y <= R; y++) { const q = Math.floor(Math.sqrt(R * R - y * y + R * 0.6)); px(cx - q, cy + y, q * 2 + 1, 1, col); } };
    // とがった岩や結晶。col=[縁, 明るい, 普通, 暗い]。down=上から下がる
    const spike = (x, base, half, H, col, down) => { for (let i = 0; i <= H; i++) { const q = Math.max(0, Math.round(half * i / H)), y = down ? base + H - i : base - H + i; px(x - q - 1, y, q * 2 + 3, 1, col[0]); if (i < 2) continue; px(x - q, y, q * 2 + 1, 1, col[2]); px(x - q, y, Math.ceil(q * 0.6), 1, col[1]); px(x + Math.ceil(q * 0.45), y, q - Math.ceil(q * 0.45) + 1, 1, col[3]); } };
    // 四角い石。col=[縁, 明るい, 普通, 暗い]
    const slab = (x, y, a, b, col) => { px(x - 1, y - 1, a + 2, b + 2, col[0]); px(x, y, a, b, col[2]); px(x, y, a, 1, col[1]); px(x, y, 1, b, col[1]); px(x + a - Math.max(1, a * 0.25), y + 1, Math.max(1, a * 0.25), b - 1, col[3]); };
    const hz = Math.round(Y(10)), e = Math.round(X(124.5)), W = w - e, sx = Math.round(e + W * 0.57), sy = Math.round(hz * 0.5), R = Math.round(hz * 0.4);
    // 空。境目は市松もようでなじませる
    const bh = hz / K.sky.length; K.sky.forEach((col, i) => { px(0, i * bh, w, bh + 1, col); if (i) for (let x = 0; x < w; x += 2) { px(x, i * bh - 1, 1, 1, col); px(x + 1, i * bh, 1, 1, K.sky[i - 1]); } });
    const sun = cols => { for (let i = 0; i < 16; i++) { const a = i * 0.3927; for (let k = R + 4; k < R + (i % 2 ? 9 : 14); k++) px(sx + Math.cos(a) * k, sy + Math.sin(a) * k, 1, 1, cols[0]); } disc(sx, sy, R + 2, cols[0]); disc(sx, sy, R, cols[1]); disc(sx - 1, sy - 1, R - 3, cols[2]); disc(sx - 3, sy - 3, Math.round(R * 0.45), cols[3]); };
    const cloud = (list, col, low) => { for (const [q, y, s] of list) { const x = e + W * q, z = hz * y; for (const [a, b, g] of [[-14, 0, 28], [-10, -3, 18], [-4, -6, 10]]) px(x + a * s, z + b, g * s, 4, col); px(x - 14 * s, z + 3, 28 * s, 1, low); } };
    const bump = (base, H, step, cols, seed) => { const q = G.rng(seed); for (let x = -8; x < w + 10; x += step + q.int(4)) { const R = H + q.int(4); disc(x, base, R + 1, cols[0]); disc(x, base, R, cols[1]); disc(x - 1, base - 2, Math.max(2, R - 4), cols[2]); for (let i = 0; i < 5; i++) px(x - R / 2 + q.int(R), base - R * 0.7 + q.int(R), 2, 1, cols[3]); } };
    const row = (base, half, H, step, col, seed) => { const q = G.rng(seed); for (let x = e - 4; x < w + 8; x += step + q.int(5)) spike(x, base, half + q.int(3), H + q.int(Math.round(H * 0.6)), col); };
    G.Forest[id + 'Back']({ px, disc, spike, slab, sun, cloud, bump, row, hz, e, w, W, sx, sy, R, r });
    // 手前の地面
    const [g1, g2, edge, lip] = K.land; px(0, hz + 2, w, h, g1); px(0, hz + 2, w, 1, edge); px(0, hz + 3, w, 2, lip);
    for (let y = hz + 5, k = 0; y < h; k++) { const t = 7 + k * 4; if (k % 2) px(0, y, w, t, g2); for (let x = 0; x < w; x += 2) px(x, y - 1, 1, 1, k % 2 ? g2 : g1); y += t; }
    for (let i = 0; i < w * h / 190; i++) { const x = r.next() * w, y = hz + 7 + r.next() * (h - hz - 7), f = r.next() < 0.16 && r.pick(K.dot); G.Forest[id + 'Bit'](px, x, y, K.tuft, f, i); }
    G.Forest[id + 'Side']({ px, disc, spike, slab, hz, e, w, h });
    // 城壁と門
    px(0, 0, e, h, '#8b8d99'); for (let y = 0, k = 0; y < h; y += 7, k++) { px(0, y, e, 1, '#5f606e'); for (let x = (k % 2) * 7; x < e; x += 14) { px(x, y, 1, 7, '#5f606e'); px(x + 1, y + 1, Math.min(12, e - x - 1), 1, '#b2b4c0'); } }
    px(e, 0, 1, h, '#24202c'); px(e + 1, hz + 5, 3, h, 'rgba(20,20,30,.35)');
    const g0 = Y(19), gb = Y(37), a = X(136); px(a - 4, g0 - 5, e + 4 - a, gb - g0 + 10, '#3f404c'); px(a - 2, g0 - 3, e + 2 - a, gb - g0 + 6, '#6d6e7c'); px(a, g0, e - a, gb - g0, '#6d4526'); for (let y = g0; y < gb; y += 6) px(a, y, e - a, 1, '#4a2d1a'); px(e - 7, g0, 2, gb - g0, '#f2b632');
  },
  // 地面の小さな飾り。f=花や光の粒の色(出ないときもある)
  grass(px, x, y, t, f, mid) { px(x, y, 1, 2, t[0]); px(x + 2, y, 1, 2, t[0]); px(x + 1, y - 1, 1, 2, t[1]); if (f) { px(x + 5, y, 3, 1, f); px(x + 6, y - 1, 1, 3, f); px(x + 6, y, 1, 1, mid); } },
  pebble(px, x, y, t, i) { const n = 2 + i % 3; px(x, y, n, 1, t[1]); px(x, y + 1, n + 1, 1, t[0]); },

  // ---- 森 ----
  forestBack({ sun, cloud, bump, hz }) {
    sun(['#fff3b0', '#ffcf3f', '#ffe36b', '#fff6bd']); cloud([[0.2, 0.3, 0.75], [0.4, 0.5, 0.6], [0.8, 0.26, 0.75]], '#ffffff', '#b9dcf2');
    bump(hz - 3, 7, 9, ['#3b7c74', '#4c968a', '#5ba598', '#6bb5a5'], 5); bump(hz + 1, 5, 7, ['#173a24', '#2a7038', '#3c8d42', '#63b54f'], 9);
  },
  forestBit(px, x, y, t, f) { G.Forest.grass(px, x, y, t, f, '#f2a632'); },
  forestSide({ px, disc, hz, e, w }) {
    const tree = (x, foot, z) => { const T = Math.round(9 * z);
      px(x - T / 2 - 1, 0, T + 2, foot, '#24140f'); px(x - T / 2, 0, T, foot, '#7a4a2a'); px(x - T / 2, 0, T * 0.3, foot, '#a56a3b'); px(x + T * 0.25, 0, T * 0.25, foot, '#54301f');
      for (let y = 5; y < foot - 3; y += 7) px(x - T * 0.1, y, 2, 3, '#54301f');
      px(x - T / 2 - 4, foot - 2, T + 8, 3, '#24140f'); px(x - T / 2 - 3, foot - 2, T + 6, 2, '#7a4a2a');
      const leaf = [[-15, 6, 12], [15, 7, 12], [0, 3, 15], [-8, 15, 9], [9, 16, 9]]; for (const [a, b, R] of leaf) disc(Math.round(x + a * z), Math.round(b * z), Math.round(R * z) + 1, '#12301d'); for (const [a, b, R] of leaf) disc(Math.round(x + a * z), Math.round(b * z), Math.round(R * z), '#27713a'); for (const [a, b, R] of leaf) disc(Math.round(x + a * z - 2), Math.round(b * z - 3), Math.round(R * z * 0.65), '#3f9a45');
      const q = G.rng(x + 3); for (let i = 0; i < 26; i++) px(x - 22 * z + q.int(Math.round(44 * z)), q.int(Math.round(17 * z)), 3, 1, '#74c556'); };
    tree(e + 11, hz + 5, 0.7); tree(w - 9, hz + 8, 0.85); tree(w - 34, hz + 4, 0.55);
  },

  // ---- 洞窟。奥に光る大きな結晶 ----
  caveBack({ px, disc, spike, row, hz, e, w, sx, sy, R, r }) {
    disc(sx, sy + 4, R + 9, '#3c4478'); disc(sx, sy + 4, R + 4, '#4a6296'); for (let i = 0; i < 40; i++) { const a = r.next() * 6.28, k = R + 4 + r.next() * 9; px(sx + Math.cos(a) * k, sy + 4 + Math.sin(a) * k, 1, 1, '#7fb8d8'); }
    row(hz + 1, 4, 11, 9, ['#1f1d36', '#4c4974', '#3c3961', '#302d50'], 5);
    const ice = ['#17345a', '#e2fbff', '#7fd8f4', '#3f92cc']; spike(sx - 11, hz + 1, 4, Math.round(hz * 0.42), ice); spike(sx + 12, hz + 1, 4, Math.round(hz * 0.5), ice); spike(sx, hz + 1, 7, Math.round(hz * 0.85), ice);
    for (let x = e + 3; x < w; x += 7 + r.int(8)) spike(x, 0, 2 + r.int(3), 5 + r.int(Math.round(hz * 0.34)), ['#121022', '#57547c', '#413e64', '#2d2a4a'], true);
    row(hz + 2, 5, 4, 13, ['#16142a', '#7d7a9c', '#5c597c', '#454262'], 11);
  },
  caveBit(px, x, y, t, f, i) { if (f) { px(x, y, 5, 1, f); px(x + 1, y - 1, 3, 1, '#ffffff'); px(x + 2, y + 1, 1, 2, '#e6e2f4'); } else G.Forest.pebble(px, x, y, t, i); },
  caveSide({ px, spike, hz, e, w }) {
    const rock = ['#151327', '#8583a4', '#5f5c80', '#403d5e'], gem = ['#1b2f5a', '#d8f8ff', '#6fc8f0', '#3a7fc0'];
    spike(e + 9, 0, 10, hz * 0.8, rock, true); spike(e + 10, hz + 6, 8, 12, rock); spike(e + 16, hz + 7, 2, 8, gem); spike(e + 5, hz + 7, 3, 10, gem);
    spike(w - 8, 0, 14, hz * 0.9, rock, true); spike(w - 10, hz + 8, 12, 15, rock); spike(w - 22, hz + 8, 3, 11, gem); spike(w - 17, hz + 9, 2, 7, gem); spike(w - 40, hz + 5, 6, 9, rock);
  },

  // ---- 荒野。夕焼けと台地、砂丘、サボテン ----
  wasteBack({ px, sun, cloud, hz, e, w, W }) {
    sun(['#fff4c4', '#fff0a8', '#fffad8', '#ffffff']); cloud([[0.18, 0.28, 0.8], [0.82, 0.22, 0.7]], '#fdeed0', '#f0b87a');
    const mesa = (x, a, H) => { for (let i = 0; i < H; i++) { const q = a + Math.floor(i / 3), y = hz - H + i; px(x - q - 1, y, q * 2 + 2, 1, '#6a3626'); px(x - q, y, q * 2, 1, i % 6 < 2 ? '#c8764c' : '#b4623f'); px(x - q, y, q * 0.5, 1, '#de9360'); px(x + q * 0.5, y, q * 0.5, 1, '#944a34'); } px(x - a - 1, hz - H - 1, a * 2 + 2, 1, '#6a3626'); };
    mesa(e + W * 0.27, 10, Math.round(hz * 0.5)); mesa(e + W * 0.39, 5, Math.round(hz * 0.34)); mesa(e + W * 0.76, 9, Math.round(hz * 0.44)); mesa(e + W * 0.94, 14, Math.round(hz * 0.6));
    for (let x = 0; x < w; x++) { const a = Math.round(5 + Math.sin(x * 0.07) * 3), b = Math.round(3 + Math.sin(x * 0.11 + 2) * 2); px(x, hz + 2 - a, 1, a, '#e4b26c'); px(x, hz + 2 - a, 1, 1, '#8a5530'); px(x, hz + 3 - a, 1, 1, '#f8d898'); px(x, hz + 2 - b, 1, b, '#cf9a58'); }
  },
  wasteBit(px, x, y, t, f, i) { if (f === '#f6f1e4') { px(x, y, 5, 1, f); px(x, y - 1, 1, 3, f); px(x + 4, y - 1, 1, 3, f); } else if (f) { px(x, y, 3, 2, f); px(x, y, 2, 1, '#efcd8c'); } else if (i % 3) { px(x, y, 6, 1, t[1]); px(x + 1, y + 1, 5, 1, t[0]); } else G.Forest.grass(px, x, y, t); },
  wasteSide({ px, disc, hz, e, w }) {
    const cactus = (x, foot, H, z) => { const bar = (a, y, b, k) => { px(a - 1, y - 1, b + 2, k + 2, '#1c3524'); px(a, y, b, k, '#4d9a4c'); px(a, y, Math.max(1, b * 0.35), k, '#8fd06a'); px(a + b - 1, y, 1, k, '#2f6e3c'); }; const T = Math.round(6 * z), q = Math.round(4 * z);
      bar(x - T / 2 - q * 2, foot - H * 0.72, q, H * 0.34); bar(x + T / 2 + q, foot - H * 0.86, q, H * 0.4); bar(x - T / 2 - q * 2, foot - H * 0.4, q * 2 + 1, q); bar(x + T / 2 - 1, foot - H * 0.5, q * 2 + 1, q); bar(x - T / 2, foot - H, T, H); for (let y = foot - H + 3; y < foot - 2; y += 5) px(x, y, 1, 2, '#e8f2c0'); px(x - 2, foot - H - 2, 4, 2, '#ff8aa0'); };
    const stone = (x, y, R) => { disc(x, y, R + 1, '#4a2a1c'); disc(x, y, R, '#a86240'); disc(x - 1, y - 1, Math.round(R * 0.55), '#cf8a5a'); };
    cactus(e + 14, hz + 6, Math.round(hz * 0.85), 1); stone(e + 27, hz + 4, 3); cactus(w - 12, hz + 9, Math.round(hz * 1.05), 1.25); stone(w - 32, hz + 5, 5); stone(w - 25, hz + 7, 3);
  },

  // ---- 遺跡。白い神殿と、つたの絡む柱 ----
  ruinsBack({ px, slab, sun, cloud, bump, hz, e, W }) {
    sun(['#f4f8dc', '#f4eeb0', '#fbf8d0', '#ffffff']); cloud([[0.18, 0.24, 0.8], [0.8, 0.3, 0.6]], '#f4fbf0', '#a8d4c8');
    const far = ['#4f7f7e', '#a8ccbc', '#8ab4a8', '#6f9c94'], temple = (x, a, H) => { for (let i = 0; i < 7; i++) { px(x - a * i / 7 - 1, hz - H - 7 + i, a * 2 * i / 7 + 2, 1, i === 0 ? far[0] : far[2]); } slab(x - a, hz - H, a * 2, 3, far); for (let q = -a + 2; q < a - 2; q += 7) slab(x + q, hz - H + 4, 3, H - 4, far); };
    temple(e + W * 0.33, 19, Math.round(hz * 0.42)); temple(e + W * 0.83, 14, Math.round(hz * 0.34)); bump(hz + 1, 5, 7, ['#22402f', '#4a7a4c', '#63945a', '#8ab870'], 9);
  },
  ruinsBit(px, x, y, t, f, i) { if (f === '#e6e2cc') { px(x, y, 7, 3, '#7c8468'); px(x, y, 6, 2, f); } else if (f) G.Forest.grass(px, x, y, t, f, '#ffffff'); else if (i % 4) G.Forest.grass(px, x, y, t); else { px(x, y, 9, 1, t[0]); px(x + 8, y, 1, 4, t[0]); } },
  ruinsSide({ px, slab, hz, e, w }) {
    const col = ['#2e3430', '#f0ecd6', '#c6c2aa', '#918d78'], pillar = (x, foot, H, a, cut) => { slab(x - a / 2, foot - H, a, H, col); for (let q = 2; q < a - 1; q += 3) px(x - a / 2 + q, foot - H + 2, 1, H - 4, '#a5a18a'); slab(x - a / 2 - 3, foot - 3, a + 6, 4, col); if (cut) { px(x, foot - H - 1, a / 2 + 1, 3, 'rgba(0,0,0,0)'); slab(x - a / 2, foot - H - 3, a / 2, 3, col); } else slab(x - a / 2 - 3, foot - H - 1, a + 6, 4, col);
      const q = G.rng(x + 1); for (let i = 0; i < H * 0.6; i++) { const y = foot - H + i, o = Math.round(Math.sin(i * 0.5) * 2); px(x - a / 2 + 1 + o, y, 2, 1, '#3f7a3c'); if (i % 3 === 0) { px(x - a / 2 - 1 + o + q.int(4), y, 3, 2, '#5fa84e'); px(x - a / 2 + o + q.int(3), y, 1, 1, '#a4dc7c'); } } };
    pillar(e + 12, hz + 6, hz + 4, 9); pillar(w - 12, hz + 8, hz + 7, 13); pillar(w - 38, hz + 5, Math.round(hz * 0.55), 9, true);
  },

  // ---- 灼熱の地獄。火山と溶岩 ----
  hellBack({ px, disc, row, hz, e, W, sx, r }) {
    const H = Math.round(hz * 0.72); for (const [q, y, s] of [[-9, 0.1, 9], [3, 0.03, 12], [13, 0.12, 7], [-20, 0.03, 7], [24, 0.02, 9]]) { disc(sx + q, hz * y, s, '#4a1c24'); disc(sx + q - 1, hz * y - 2, Math.round(s * 0.65), '#6e2a2c'); }
    for (let i = 0; i < H; i++) { const a = 6 + i * 1.05, y = hz + 2 - H + i; px(sx - a - 1, y, a * 2 + 2, 1, '#1c0c10'); px(sx - a, y, a * 2, 1, '#4a2228'); px(sx - a, y, a * 0.6, 1, '#6e3434'); px(sx + a * 0.5, y, a * 0.5, 1, '#321620'); }
    px(sx - 6, hz + 1 - H, 12, 2, '#ffe27a'); for (let i = 0; i < H; i++) { const y = hz + 2 - H + i; px(sx - 1 + Math.sin(i * 0.4) * 2, y, 3, 1, '#ff7a2e'); px(sx + Math.sin(i * 0.4) * 2, y, 1, 1, '#ffe27a'); if (i > H * 0.3) px(sx - i * 0.5, y, 2, 1, '#ff7a2e'); if (i > H * 0.45) px(sx + i * 0.62, y, 2, 1, '#ff5a2e'); }
    for (let i = 0; i < 46; i++) px(e + r.next() * W, r.next() * hz, 1 + r.int(2), 1, r.next() < 0.5 ? '#ffb02e' : '#ff7a2e');
    row(hz + 2, 4, 8, 9, ['#16080c', '#5a2a2c', '#3a181e', '#260e14'], 5);
    px(0, hz, e + W, 2, '#ff7a2e'); for (let x = 0; x < e + W; x += 5) px(x, hz, 3, 1, '#ffe27a');
  },
  hellBit(px, x, y, t, f, i) { if (f) { px(x, y, 6, 1, '#ff7a2e'); px(x + 5, y + 1, 5, 1, '#ff7a2e'); px(x + 2, y, 3, 1, '#ffe27a'); px(x, y + 1, 5, 1, '#5c241f'); px(x + 5, y + 2, 5, 1, '#5c241f'); } else G.Forest.pebble(px, x, y, t, i); },
  hellSide({ px, spike, hz, e, w }) {
    const rock = ['#12070a', '#7a4040', '#48202a', '#2a1018'], crag = (x, foot, a, H) => { spike(x, foot, a, H, rock); for (let i = Math.round(H * 0.35); i < H - 1; i++) { const q = Math.round(Math.sin(i * 0.45) * 1.5); px(x + q, foot - H + i, 2, 1, '#ff7a2e'); px(x + q, foot - H + i, 1, 1, '#ffd84a'); } };
    crag(e + 9, hz + 6, 9, hz * 0.95); crag(e + 21, hz + 6, 5, hz * 0.4); crag(w - 10, hz + 9, 14, hz * 1.1); crag(w - 28, hz + 7, 8, hz * 0.6); crag(w - 42, hz + 5, 5, hz * 0.35);
  },

  // ---- 異空間。輪のある星と、浮かぶ島 ----
  voidBack({ px, disc, row, hz, e, w, W, sx, sy, R, r }) {
    for (let i = 0; i < 90; i++) px(e + r.next() * W, r.next() * hz, 1, 1, r.pick(['#ffffff', '#b8a4ff', '#7fe8e0'])); for (const [q, y] of [[0.24, 0.24], [0.44, 0.16], [0.72, 0.5]]) { const x = e + W * q, z = hz * y; px(x - 2, z, 5, 1, '#ffffff'); px(x, z - 2, 1, 5, '#ffffff'); }
    const ring = front => { for (let a = 0; a < 6.283; a += 0.02) if ((Math.sin(a) > 0) === front) { px(sx + Math.cos(a) * (R + 11), sy + Math.sin(a) * 4 - Math.cos(a) * 4, 2, 1, '#ffe27a'); px(sx + Math.cos(a) * (R + 7), sy + Math.sin(a) * 3 - Math.cos(a) * 3, 2, 1, '#e89ad8'); } };
    ring(false); disc(sx, sy, R + 1, '#0e2a40'); disc(sx, sy, R, '#2b8f98'); disc(sx - 1, sy - 1, R - 3, '#46c4bc'); disc(sx - 3, sy - 3, Math.round(R * 0.45), '#a4f0e0'); ring(true);
    for (const [q, y, a] of [[0.3, 0.62, 11], [0.8, 0.42, 9]]) { const x = e + W * q, z = hz * y; for (let i = 0; i < a * 0.9; i++) { const k = a - i * 1.1; px(x - k - 1, z + i, k * 2 + 2, 1, '#120c28'); px(x - k, z + i, k * 2, 1, i < 2 ? '#a99ae0' : '#5b4898'); } px(x - a, z - 1, a * 2, 1, '#120c28'); }
    row(hz + 2, 3, 7, 10, ['#0e0a22', '#8f78e0', '#5a44a4', '#3a2a78'], 5);
  },
  voidBit(px, x, y, t, f, i) { if (f) { px(x - 1, y, 3, 1, f); px(x, y - 1, 1, 3, f); px(x, y, 1, 1, '#ffffff'); } else if (i % 3) { px(x, y, 7, 1, t[0]); px(x + 6, y, 1, 3, t[0]); px(x + 1, y + 1, 4, 1, t[1]); } else G.Forest.pebble(px, x, y, t, i); },
  voidSide({ spike, hz, e, w }) {
    const v = ['#120c2a', '#d4beff', '#8a62dc', '#55369c'], t = ['#0c2838', '#d4fff4', '#52d0c8', '#23828c'];
    spike(e + 11, hz + 6, 7, hz * 0.95, v); spike(e + 4, hz + 6, 4, hz * 0.55, v); spike(e + 20, hz + 7, 4, hz * 0.4, t);
    spike(w - 10, hz + 8, 10, hz * 1.1, v); spike(w - 24, hz + 8, 6, hz * 0.65, v); spike(w - 2, hz + 9, 5, hz * 0.6, t); spike(w - 36, hz + 6, 4, hz * 0.4, t);
  }
};
