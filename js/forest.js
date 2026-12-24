// 森の背景。青空、大きな太陽、左右の木、奥の茂み、手前の草地を、1ドットずつ描く。
// w,h=絵の広さ(ドット) / X,Y=戦場の座標をドットの位置に直す式(js/fieldview.js の scenery から呼ばれる)
var G = globalThis.G || (globalThis.G = {});
G.Forest = {
  paint(c, w, h, X, Y) {
    const r = G.rng(2024), px = (x, y, a, b, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); };
    const disc = (cx, cy, R, col) => { for (let y = -R; y <= R; y++) { const q = Math.floor(Math.sqrt(R * R - y * y + R * 0.6)); px(cx - q, cy + y, q * 2 + 1, 1, col); } };
    const hz = Math.round(Y(10)), e = Math.round(X(124.5));
    // 空:上ほど濃い青。境目は市松もようでなじませる
    const sky = ['#3f8fe0', '#58a6ec', '#79bff4', '#a2d8f8', '#cdeefb'], bh = hz / sky.length;
    sky.forEach((col, i) => { px(0, i * bh, w, bh + 1, col); if (i) for (let x = 0; x < w; x += 2) { px(x, i * bh - 1, 1, 1, col); px(x + 1, i * bh, 1, 1, sky[i - 1]); } });
    // 大きな太陽
    const sx = Math.round(e + (w - e) * 0.57), sy = Math.round(hz * 0.5), R = Math.round(hz * 0.4);
    for (let i = 0; i < 16; i++) { const a = i * 0.3927; for (let k = R + 4; k < R + (i % 2 ? 9 : 14); k++) px(sx + Math.cos(a) * k, sy + Math.sin(a) * k, 1, 1, '#fff3b0'); }
    disc(sx, sy, R + 2, '#fff3b0'); disc(sx, sy, R, '#ffcf3f'); disc(sx - 1, sy - 1, R - 3, '#ffe36b'); disc(sx - 3, sy - 3, Math.round(R * 0.45), '#fff6bd');
    // 雲
    for (const [q, y, s] of [[0.2, 0.3, 0.75], [0.4, 0.5, 0.6], [0.8, 0.26, 0.75]]) { const x = e + (w - e) * q, z = hz * y; for (const [a, b, g] of [[-14, 0, 28], [-10, -3, 18], [-4, -6, 10]]) px(x + a * s, z + b, g * s, 4, '#ffffff'); px(x - 14 * s, z + 3, 28 * s, 1, '#b9dcf2'); }
    // 奥の森の影、その手前の茂み
    const bump = (base, H, step, cols, seed) => { const q = G.rng(seed); for (let x = -8; x < w + 10; x += step + q.int(4)) { const R = H + q.int(4); disc(x, base, R + 1, cols[0]); disc(x, base, R, cols[1]); disc(x - 1, base - 2, Math.max(2, R - 4), cols[2]); for (let i = 0; i < 5; i++) px(x - R / 2 + q.int(R), base - R * 0.7 + q.int(R), 2, 1, cols[3]); } };
    bump(hz - 3, 7, 9, ['#3b7c74', '#4c968a', '#5ba598', '#6bb5a5'], 5);
    bump(hz + 1, 5, 7, ['#173a24', '#2a7038', '#3c8d42', '#63b54f'], 9);
    // 手前の草地
    px(0, hz + 2, w, h, '#62ae45'); px(0, hz + 2, w, 1, '#173a24'); px(0, hz + 3, w, 2, '#93d45c');
    for (let y = hz + 5, k = 0; y < h; k++) { const t = 7 + k * 4; if (k % 2) px(0, y, w, t, '#59a340'); for (let x = 0; x < w; x += 2) px(x, y - 1, 1, 1, k % 2 ? '#59a340' : '#62ae45'); y += t; }
    for (let i = 0; i < w * h / 190; i++) { const x = r.next() * w, y = hz + 7 + r.next() * (h - hz - 7); px(x, y, 1, 2, '#3f8434'); px(x + 2, y, 1, 2, '#3f8434'); px(x + 1, y - 1, 1, 2, '#8fd05a'); if (r.next() < 0.16) { const f = r.pick(['#fff6dc', '#ffe27a', '#ff9aa8']); px(x + 5, y, 3, 1, f); px(x + 6, y - 1, 1, 3, f); px(x + 6, y, 1, 1, '#f2a632'); } }
    // 左右の木
    const tree = (x, foot, z) => { const T = Math.round(9 * z);
      px(x - T / 2 - 1, 0, T + 2, foot, '#24140f'); px(x - T / 2, 0, T, foot, '#7a4a2a'); px(x - T / 2, 0, T * 0.3, foot, '#a56a3b'); px(x + T * 0.25, 0, T * 0.25, foot, '#54301f');
      for (let y = 5; y < foot - 3; y += 7) px(x - T * 0.1, y, 2, 3, '#54301f');
      px(x - T / 2 - 4, foot - 2, T + 8, 3, '#24140f'); px(x - T / 2 - 3, foot - 2, T + 6, 2, '#7a4a2a');
      const leaf = [[-15, 6, 12], [15, 7, 12], [0, 3, 15], [-8, 15, 9], [9, 16, 9]]; for (const [a, b, R] of leaf) disc(Math.round(x + a * z), Math.round(b * z), Math.round(R * z) + 1, '#12301d'); for (const [a, b, R] of leaf) disc(Math.round(x + a * z), Math.round(b * z), Math.round(R * z), '#27713a'); for (const [a, b, R] of leaf) disc(Math.round(x + a * z - 2), Math.round(b * z - 3), Math.round(R * z * 0.65), '#3f9a45');
      const q = G.rng(x + 3); for (let i = 0; i < 26; i++) px(x - 22 * z + q.int(Math.round(44 * z)), q.int(Math.round(17 * z)), 3, 1, '#74c556'); };
    tree(e + 11, hz + 5, 0.7); tree(w - 9, hz + 8, 0.85); tree(w - 34, hz + 4, 0.55);
    // 城壁と門(これまでと同じ場所)
    px(0, 0, e, h, '#8b8d99'); for (let y = 0, k = 0; y < h; y += 7, k++) { px(0, y, e, 1, '#5f606e'); for (let x = (k % 2) * 7; x < e; x += 14) { px(x, y, 1, 7, '#5f606e'); px(x + 1, y + 1, Math.min(12, e - x - 1), 1, '#b2b4c0'); } }
    px(e, 0, 1, h, '#24202c'); px(e + 1, hz + 5, 3, h, 'rgba(20,30,20,.35)');
    const g0 = Y(19), g1 = Y(37), a = X(136); px(a - 4, g0 - 5, e + 4 - a, g1 - g0 + 10, '#3f404c'); px(a - 2, g0 - 3, e + 2 - a, g1 - g0 + 6, '#6d6e7c'); px(a, g0, e - a, g1 - g0, '#6d4526'); for (let y = g0; y < g1; y += 6) px(a, y, e - a, 1, '#4a2d1a'); px(e - 7, g0, 2, g1 - g0, '#f2b632');
  }
};
