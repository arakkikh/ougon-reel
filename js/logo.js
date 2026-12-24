// 題名「黄金リールの王国」の専用ドット文字。フォントは使わず、1画ずつ描いてある。
// 数字4つ=四角(x,y,幅,高さ) / 太さt と点の並び=折れ線。漢字は38ドット、カタカナと「の」は29ドットの高さ
var G = globalThis.G || (globalThis.G = {});
G.Logo = {
  GLYPH: [
    { w: 38, h: 38, s: [[11, 0, 4, 12], [23, 0, 4, 12], [4, 3, 30, 3], [0, 9, 38, 3], [6, 15, 4, 15], [28, 15, 4, 15], [17, 9, 4, 21], [6, 15, 26, 3], [6, 21, 26, 3], [6, 27, 26, 3], { t: 4, p: [10, 32, 4, 34] }, { t: 4, p: [24, 32, 30, 34] }] }, // 黄
    { w: 38, h: 38, s: [{ t: 5, p: [16, 0, 0, 13] }, { t: 5, p: [17, 0, 33, 13] }, [12, 14, 14, 3], [5, 21, 28, 3], [17, 14, 4, 24], { t: 3, p: [8, 26, 11, 29] }, { t: 3, p: [27, 26, 24, 29] }, [1, 34, 36, 4]] }, // 金
    { w: 23, h: 29, s: [[1, 1, 5, 17], { t: 5, p: [17, 0, 17, 14, 14, 20, 7, 24] }] }, // リ
    { w: 26, h: 29, s: [[0, 12, 26, 5]] }, // ー
    { w: 31, h: 29, s: [{ t: 5, p: [6, 2, 6, 14, 4, 20, 0, 24] }, { t: 5, p: [15, 0, 15, 24, 19, 23, 26, 15] }] }, // ル
    { w: 31, h: 29, s: [{ t: 5, p: [15, 3, 13, 13, 9, 20, 5, 21, 1, 17, 1, 11, 5, 4, 11, 0, 17, 0, 23, 4, 26, 10, 25, 17, 20, 22, 15, 24] }] }, // の
    { w: 34, h: 38, s: [[2, 2, 30, 5], [4, 17, 26, 5], [0, 33, 34, 5], [15, 2, 5, 36]] }, // 王
    { w: 36, h: 38, s: [[0, 1, 36, 4], [0, 34, 36, 4], [0, 1, 4, 37], [32, 1, 4, 37], [8, 9, 20, 3], [10, 18, 16, 3], [8, 27, 20, 3], [16, 9, 4, 21], [23, 23, 4, 2]] } // 国
  ],
  GAP: 6, PAD: 6, GOLD: ['#fff2ac', '#ffcb3a', '#e8932a'], BROWN: '#6b3a1c', PURPLE: '#1d0f2e',
  // 1文字のドットの集まり
  dots(g) {
    const s = new Set(), put = (x, y, w, h) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (x + i >= 0 && x + i < g.w && y + j >= 0 && y + j < g.h) s.add((x + i) + ',' + (y + j)); };
    for (const q of g.s) if (Array.isArray(q)) put(...q); else for (let i = 0; i + 3 < q.p.length; i += 2) { const [a, b, c, d] = q.p.slice(i, i + 4), n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let k = 0; k <= n; k++) put(Math.round(a + (c - a) * k / n), Math.round(b + (d - b) * k / n), q.t, q.t); }
    return s;
  },
  // 文字の中のすき間(上下か左右を画にはさまれた所)。ここには縁を入れない
  holes(g, s) {
    const o = new Set(), on = (x, y) => s.has(x + ',' + y), hit = (x, y, dx, dy) => { for (let i = 1; i < 20; i++) if (on(x + dx * i, y + dy * i)) return true; return false; };
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (!on(x, y) && (hit(x, y, 1, 0) && hit(x, y, -1, 0) || hit(x, y, 0, 1) && hit(x, y, 0, -1))) o.add(x + ',' + y);
    // 囲まれた所(「国」の中のすみなど)も、すき間として扱う
    const out = new Set(), go = [[-1, -1]]; while (go.length) { const [x, y] = go.pop(), k = x + ',' + y; if (x < -1 || y < -1 || x > g.w || y > g.h || out.has(k) || on(x, y)) continue; out.add(k); go.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (!on(x, y) && !out.has(x + ',' + y)) o.add(x + ',' + y);
    return o;
  },
  make() {
    const L = G.Logo, W = L.GLYPH.reduce((a, g) => a + g.w + L.GAP, -L.GAP) + L.PAD * 2, H = 38 + L.PAD * 2, face = new Map(), hole = new Set(); let x0 = L.PAD;
    for (const g of L.GLYPH) { const s = L.dots(g), y0 = L.PAD + 38 - g.h - (g.h < 38 ? 2 : 0), mv = q => { const [x, y] = q.split(',').map(Number); return [x + x0, y + y0]; }; for (const q of s) { const [x, y] = mv(q); face.set(x + ',' + y, L.GOLD[Math.min(2, Math.floor((y - L.PAD) / 13))]); } for (const q of L.holes(g, s)) hole.add(mv(q).join()); x0 += g.w + L.GAP; }
    const grow = (list, R) => { const o = new Set(); for (const q of list) { const [x, y] = q.split(',').map(Number); for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) if (Math.abs(i) + Math.abs(j) <= R + 1) o.add((x + i) + ',' + (y + j)); } return o; };
    const cv = document.createElement('canvas'), mask = document.createElement('canvas'); cv.width = mask.width = W; cv.height = mask.height = H; const c = cv.getContext('2d'), m = mask.getContext('2d'), px = (k, q, col) => { const [x, y] = q.split(','); k.fillStyle = col; k.fillRect(+x, +y, 1, 1); };
    for (const q of grow([...face.keys(), ...hole], 4)) px(c, q, L.PURPLE); for (const q of grow(face.keys(), 2)) if (!hole.has(q)) px(c, q, L.BROWN); for (const q of hole) px(c, q, L.PURPLE); for (const [q, col] of face) { px(c, q, col); px(m, q, '#fff'); }
    return { word: cv, face: mask, W, H };
  }
};
