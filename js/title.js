// タイトル画面の1枚絵。夕暮れの城、黄金の巨大スロットマシン、左に味方、右に魔物の影。小さなドット画に描いてから、整数倍に拡大する
var G = globalThis.G || (globalThis.G = {});
G.Title = {
  t: 0, pad: 0, SYMS: ['senshi', 'yumi', 'mahou', 'kihei', 'kettou', 'yari', 'wild'],
  HEROES: [['longbow', -126, -8], ['archsage', -92, -8], ['bishop', -142, 3], ['kishi', -109, 4], ['shogun', -76, 3]],
  // 影にする魔物と、光る目の場所(絵の中のドット)
  FOES: [['voidking', 88, -10, [[29, 28], [34, 28]], 1], ['dragon', 127, -3, [[42, 21], [43, 21]]], ['imp', 74, 3, [[23, 34], [27, 34]]], ['slinger', 101, 4, [[21, 32], [25, 32]]]],
  view(w, h) { const k = G.dpr || 1, d = Math.max(1, Math.round(h / 146 * k)) / k; return { d, w: Math.ceil(w / d), h: Math.ceil(h / d) }; },

  draw(cv, w, h, dt) {
    const T = G.Title, v = T.view(w, h), k = G.dpr || 1; T.t += dt; if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
    if (!T.low || T.low.width !== v.w || T.low.height !== v.h) { T.low = document.createElement('canvas'); T.low.width = v.w; T.low.height = v.h; T.back = null; }
    if (!T.back) { T.back = [0, 1].map(() => { const q = document.createElement('canvas'); q.width = v.w; q.height = v.h; return q; }); T.sky(T.back[0].getContext('2d'), v.w, v.h); T.castle(T.back[1].getContext('2d'), v.w, v.h); }
    const c = T.low.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(T.back[0], 0, 0); T.rays(c, v); T.clouds(c, v); c.drawImage(T.back[1], 0, 0); T.machine(c, v); T.cast(c, v); T.torches(c, v); T.embers(c, v);
    const o = cv.getContext('2d'); o.setTransform(k, 0, 0, k, 0, 0); o.imageSmoothingEnabled = false; o.drawImage(T.low, 0, 0, v.w * v.d, v.h * v.d); T.logo(o, w, h);
  },
  px(c, x, y, a, b, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); },
  disc(c, x, y, R, col) { c.fillStyle = col; for (let j = -R; j <= R; j++) { const q = Math.floor(Math.sqrt(R * R - j * j + R * 0.6)); c.fillRect(Math.round(x) - q, Math.round(y) + j, q * 2 + 1, 1); } },

  // ---- 動かない部分 ----
  sky(c, w, h) {
    const T = G.Title, px = (...a) => T.px(c, ...a), cx = Math.round(w / 2), hz = Math.round(h * 0.72), cols = ['#241638', '#341c4a', '#4d2458', '#702e60', '#9a3d5e', '#c65554', '#e87a48', '#f8a94e', '#ffd27a'], bh = hz / cols.length, r = G.rng(77);
    cols.forEach((col, i) => { px(0, i * bh, w, bh + 2, col); if (i) for (let x = 0; x < w; x += 2) { px(x, i * bh - 1, 1, 1, col); px(x + 1, i * bh, 1, 1, cols[i - 1]); } }); px(0, hz, w, h - hz, '#3a2038');
    for (let i = 0; i < 46; i++) { const x = r.int(w), y = r.int(Math.round(h * 0.26)); px(x, y, 1, 1, i % 4 ? '#c9a8d8' : '#fff6dc'); }
    T.disc(c, cx, hz - 26, 42, '#fbb95a'); T.disc(c, cx, hz - 26, 36, '#ffd27a'); T.disc(c, cx, hz - 26, 29, '#ffe9a8');
    // 遠くの山
    for (const [base, H, col, s] of [[hz + 2, 22, '#8c3f5c', 5], [hz + 4, 14, '#5f2c50', 9]]) { const q = G.rng(s); for (let x = -20; x < w + 20; x += 17 + q.int(12)) { const top = H + q.int(12), half = 20 + q.int(12); for (let i = 0; i < top; i++) px(x - half * i / top, base - top + i, half * 2 * i / top + 1, 1, col); } }
  },
  castle(c, w, h) {
    const T = G.Title, px = (...a) => T.px(c, ...a), cx = Math.round(w / 2), hz = Math.round(h * 0.72), INK = '#1c1024', r = G.rng(31);
    const S = ['#6a4a6c', '#54395a', '#3f2946', '#e39a5c']; // 明るい石 / 石 / 影 / 夕日の縁
    const wall = (x, y, a, b, sun) => { px(x - 1, y - 1, a + 2, b + 2, INK); px(x, y, a, b, S[1]); px(sun < 0 ? x + a - 2 : x, y, 2, b, S[3]); px(sun < 0 ? x : x + a - Math.round(a * 0.28), y, Math.round(a * 0.28), b, S[2]); for (let i = 0; i < a * b / 34; i++) { const X = x + 3 + r.int(Math.max(1, a - 8)), Y = y + 3 + r.int(Math.max(1, b - 5)); px(X, Y, 4, 1, S[2]); px(X, Y + 1, 3, 1, S[0]); } };
    const crown = (x, y, a, sun) => { px(x - 3, y - 1, a + 6, 5, INK); px(x - 2, y, a + 4, 3, S[0]); for (let i = 0; i * 5 < a + 2; i++) { px(x - 3 + i * 5, y - 5, 5, 5, INK); px(x - 2 + i * 5, y - 4, 3, 5, S[0]); px(x - 2 + i * 5, y - 4, 3, 1, S[3]); } };
    const roof = (x, y, a, H) => { for (let i = 0; i <= H; i++) { const q = Math.round((a / 2 + 4) * i / H); px(x + a / 2 - q - 1, y - H + i, q * 2 + 2, 1, INK); if (i > 1) { px(x + a / 2 - q, y - H + i, q * 2, 1, '#8a2a3c'); px(x + a / 2 - q, y - H + i, Math.max(1, q * 0.5), 1, '#c2473f'); px(x + a / 2 + q * 0.4, y - H + i, q * 0.6, 1, '#5c1c34'); } } px(x + a / 2 - 1, y - H - 9, 1, 10, INK); px(x + a / 2, y - H - 9, 8, 4, '#f2b632'); px(x + a / 2, y - H - 7, 6, 3, '#c07a1c'); };
    const win = (x, y) => { px(x - 1, y - 1, 5, 8, INK); px(x, y, 3, 6, '#ffc45c'); px(x, y, 3, 2, '#fff0b0'); };
    // 奥の塔 → 城壁 → 手前の塔
    for (const s of [-1, 1]) { const X = q => s < 0 ? cx - q : cx + q; const tw = (q, y, a, H, rf) => { const x = Math.round(X(q) - a / 2); wall(x, y, a, H, -s); if (rf) roof(x, y, a, rf); else crown(x, y, a); return x; }; let x = tw(52, 44, 15, 60, 17); win(x + 6, 54); x = tw(75, 60, 13, 46, 0); win(x + 5, 70); wall(s < 0 ? cx - 160 : cx + 40, 84, 120, 22, -s); for (let i = 0; i < 24; i++) { px(X(44 + i * 5) - 1, 80, 3, 5, INK); px(X(44 + i * 5), 81, 2, 4, S[0]); } x = tw(134, 54, 19, 52, 20); win(x + 8, 66); win(x + 8, 82); }
    // 手前の石だたみ
    px(0, hz, w, h - hz, '#4b3044'); px(0, hz, w, 1, INK); px(0, hz + 1, w, 1, '#e39a5c'); px(0, hz + 2, w, 1, '#7d4f58');
    for (let y = hz + 5, n = 0; y < h; y += 5 + n, n++) { px(0, y, w, 1, '#38223a'); for (let x = (n % 2) * 9 - 4; x < w; x += 17 + n * 2) { px(x, y, 1, 5 + n, '#38223a'); px(x + 2, y + 1, 6, 1, '#5e3e50'); } }
    for (let i = 0; i < 26; i++) { const y = hz + 3 + i, q = Math.max(0, 58 - i * 0.5); c.globalAlpha = 0.16 * (1 - i / 26); px(cx - q, y, q * 2, 1, '#ffd84a'); } c.globalAlpha = 1;
  },

  // ---- 動く部分 ----
  rays(c, v) { const cx = v.w / 2, cy = v.h * 0.5; c.fillStyle = '#ffe9a8'; for (let i = 0; i < 12; i++) { const a = i * 0.5236 + G.Title.t * 0.05; c.globalAlpha = 0.07 + 0.03 * Math.sin(G.Title.t + i); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 240, cy + Math.sin(a) * 240); c.lineTo(cx + Math.cos(a + 0.2) * 240, cy + Math.sin(a + 0.2) * 240); c.fill(); } c.globalAlpha = 1; },
  clouds(c, v) { const T = G.Title; for (const [x, y, s, sp, a, b] of [[20, 30, 1.2, 1.6, '#a8506a', '#f09a6a'], [130, 52, 0.8, 2.4, '#c86a5c', '#ffc07a'], [230, 38, 1.3, 1.3, '#a8506a', '#f09a6a'], [300, 60, 0.9, 2, '#c86a5c', '#ffc07a']]) { const X = ((x + T.t * sp + 40) % (v.w + 80)) - 40; for (const [p, q, g] of [[-15, 0, 30], [-10, -3, 19], [-3, -6, 10]]) { T.px(c, X + p * s, y + q, g * s, 4, a); T.px(c, X + p * s + 1, y + q, g * s - 2, 1, b); } } },
  // 黄金の巨大スロットマシン
  machine(c, v) {
    const T = G.Title, px = (...a) => T.px(c, ...a), cx = Math.round(v.w / 2), W = 86, x = cx - W / 2, top = 52, bot = Math.round(v.h * 0.72) + 5, INK = '#2a1420', g = ['#fff0a0', '#ffd048', '#e09a24', '#a8641a'], t = T.t;
    const slab = (x, y, a, b, col) => { px(x - 1, y - 1, a + 2, b + 2, INK); px(x, y, a, b, col[1]); px(x, y, a, 2, col[0]); px(x, y, 2, b, col[0]); px(x + a - 3, y + 2, 3, b - 2, col[2]); px(x, y + b - 2, a, 2, col[3]); };
    // 横のレバー
    px(x + W, top + 24, 8, 7, INK); px(x + W, top + 25, 7, 5, g[2]); px(x + W + 5, top + 6, 4, 22, INK); px(x + W + 6, top + 7, 2, 20, '#d8dce8'); T.disc(c, x + W + 7, top + 4, 5, INK); T.disc(c, x + W + 7, top + 4, 4, '#d8323c'); px(x + W + 5, top + 2, 2, 2, '#ffb0a8');
    slab(x - 5, bot - 9, W + 10, 9, g); slab(x, top + 6, W, bot - top - 14, g); slab(x + 6, top, W - 12, 9, g); // 台・胴・上の飾り
    // 上の飾りの宝石
    for (const [a, col, q] of [[-24, '#4fc0ff', 2], [-12, '#6fe884', 2], [0, '#ff4a50', 3], [12, '#6fe884', 2], [24, '#4fc0ff', 2]]) { T.disc(c, cx + a, top + 4, q + 1, INK); T.disc(c, cx + a, top + 4, q, col); px(cx + a - 1, top + 3, 1, 1, '#ffffff'); }
    // 窓とリール
    const rx = x + 8, ry = top + 13, rw = W - 16, rh = 27; px(rx - 2, ry - 2, rw + 4, rh + 4, INK); px(rx - 1, ry - 1, rw + 2, rh + 2, g[3]);
    const turn = Math.floor(t / 8), p = t % 8, stop = n => n % 2 ? T.SYMS[Math.floor(n / 2) % T.SYMS.length] : 'crown';
    for (let i = 0; i < 3; i++) {
      // 8秒に1回、左から順に止まる。王冠と、仲間の絵柄が交互に揃う
      const X = rx + i * 24, w = 22, N = 10 + i * 5, q = Math.min(1, Math.max(0, (p - 5.2) / (1.3 + i * 0.5))), a = N * (1 - (1 - q) * (1 - q)), n = Math.floor(a); px(X, ry, w, rh, '#efe6d2'); c.save(); c.beginPath(); c.rect(X, ry, w, rh); c.clip();
      for (let k = n - 1; k <= n + 1; k++) { if (q === 0 && k || q === 1 && k !== N || k < 0 || k > N) continue; const id = k === 0 ? stop(turn) : k === N ? stop(turn + 1) : T.SYMS[(k * 3 + i) % T.SYMS.length], im = G.Art.pic(id === 'crown' ? id : 'sy_' + id), s = im.width > 20 ? 20 : im.width; c.drawImage(im, Math.round(X + w / 2 - s / 2), Math.round(ry + rh / 2 - s / 2 + (a - k) * 24), s, s); }
      c.restore(); px(X, ry, w, 4, 'rgba(60,30,50,.35)'); px(X, ry + rh - 4, w, 4, 'rgba(60,30,50,.3)'); if (i < 2) px(X + w, ry, 2, rh, INK);
    }
    // 光る電球
    const on = Math.floor(t * 5); for (let i = 0; i < 26; i++) { const e = i < 9 ? [x + 5 + i * 9.4, top + 9] : i < 13 ? [x + W - 5, top + 13 + (i - 9) * 9.5] : i < 22 ? [x + W - 6 - (i - 13) * 9.4, bot - 13] : [x + 3, bot - 21 - (i - 22) * 9.5], lit = (i + on) % 3 === 0; if (lit) { c.globalAlpha = 0.4; px(e[0] - 1, e[1] - 1, 4, 4, '#fffbe0'); c.globalAlpha = 1; } px(e[0], e[1], 2, 2, lit ? '#ffffff' : (i % 2 ? '#d8323c' : '#c07a1c')); }
  },
  // 題名。ドット文字を太らせ、金と赤の縁を重ねる。ときどき光が走る
  logo(o, w, h) {
    const T = G.Title, N = 16, text = '黄金リールの王国', A = 17, W = text.length * A * 2 + 14, H = N * 2 + 16, k = G.dpr || 1, u = Math.max(1, Math.floor(Math.min(w * 0.7 / W, h * 0.26 / H) * k)) / k;
    if (!T.word || T.wordFont !== T.fontReady) {
      const a = document.createElement('canvas'); a.width = A * text.length; a.height = N + 4; const g = a.getContext('2d'); g.font = N + 'px DotJP'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; [...text].forEach((t, i) => g.fillText(t, i * A, 15)); const p = g.getImageData(0, 0, a.width, a.height).data, on = new Set();
      for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) if (p[(y * a.width + x) * 4 + 3] > 110) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) on.add((x * 2 + i + 7) + ',' + (y * 2 + j + 5));
      const grow = (R, dy) => { const s = new Set(); for (const q of on) { const [x, y] = q.split(',').map(Number); for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) if (i * i + j * j <= R * R + 1) s.add((x + i) + ',' + (y + j + (dy || 0))); } return s; }, layer = (s, f) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); for (const q of s) { const [x, y] = q.split(',').map(Number); g.fillStyle = f(x, y); g.fillRect(x, y, 1, 1); } return c; };
      const word = document.createElement('canvas'); word.width = W; word.height = H; const c = word.getContext('2d'); c.drawImage(layer(grow(4), () => '#1c1024'), 0, 0); c.drawImage(layer(grow(4, 2), () => '#1c1024'), 0, 0); c.drawImage(layer(grow(3), (x, y) => y < 12 ? '#fff0a0' : y < 26 ? '#f2b632' : '#a8641a'), 0, 0); c.drawImage(layer(grow(1), () => '#6a1430'), 0, 0); c.drawImage(layer(on, (x, y) => y < 12 ? '#fffbe0' : y < 20 ? '#ffe27a' : y < 28 ? '#ffc53c' : '#f09a2a'), 0, 0); T.word = word; T.face = layer(on, () => '#ffffff'); T.wordFont = T.fontReady;
    }
    const x = Math.round((w - W * u) / 2 * k) / k, y = 6; o.drawImage(T.word, x, y, W * u, H * u); const cr = G.Art.images.crown; if (cr) for (const s of [-1, 1]) o.drawImage(cr, w / 2 + s * (W * u / 2 + 26) - 10 * u, y + 7 * u, 20 * u, 20 * u);
    // 走る光
    const p = (T.t % 5) / 0.9; if (p < 1) { T.glint = T.glint || document.createElement('canvas'); const q = T.glint; q.width = W; q.height = H; const g = q.getContext('2d'); for (let j = 0; j < H; j++) { g.fillStyle = '#fff'; g.fillRect(Math.round(p * (W + 50) - 30 - j * 0.6), j, 12, 1); g.fillRect(Math.round(p * (W + 50) - 12 - j * 0.6), j, 3, 1); } g.globalCompositeOperation = 'destination-in'; g.drawImage(T.face, 0, 0); o.drawImage(q, x, y, W * u, H * u); }
  },
  cast(c, v) {
    // 横幅がせまい画面では、中央へ寄せて切れないようにする
    const T = G.Title, fit = Math.min(1, (v.w / 2 - T.pad / v.d - 74) / 80), near = q => Math.round(Math.sign(q) * (62 + (Math.abs(q) - 62) * fit)), cx = Math.round(v.w / 2), y0 = Math.round(v.h * 0.72) + 13, sh = (x, y, n) => { T.px(c, x - n, y - 1, n * 2, 3, 'rgba(20,8,24,.45)'); T.px(c, x - n + 2, y - 2, n * 2 - 4, 5, 'rgba(20,8,24,.45)'); };
    [...T.HEROES].sort((a, b) => a[2] - b[2]).forEach(([id, dx, dy], i) => { const im = G.Art.images[id], x = cx + near(dx), y = y0 + dy, up = Math.round(1 + Math.sin(T.t * 2 + i * 1.3)); sh(x, y, 9); if (im) c.drawImage(im, x - im.width / 2, y - im.height + 1 - up); else { const s = G.Art.sprite(id, 0); c.drawImage(s, x - s.width / 2, y - s.height + 1 - up); } });
    T.FOES.forEach(([id, dx, dy, eyes, far], i) => {
      const s = T.shade(id, far), x = cx + near(dx), y = y0 + dy, up = Math.round(1 + Math.sin(T.t * 1.6 + i * 1.9)), n = s.width, X = Math.round(x - n / 2), Y = y - n + 1 - up; c.drawImage(s, X, Y);
      if ((T.t * 0.9 + i * 0.7) % 4 > 0.18) for (const [a, b] of eyes) { T.px(c, X + n - 1 - a, Y + b, 1, 2, '#ff4a3c'); T.px(c, X + n - 1 - a, Y + b, 1, 1, '#ffd0a0'); }
    });
  },
  // 魔物の影。夕日の当たる左の縁だけ赤く光る
  shade(id, far) {
    const T = G.Title, key = id + (G.Art.images[id] ? 'i' : ''); T.dark = T.dark || {}; if (T.dark[key]) return T.dark[key]; const im = G.Art.pic(id, 0, true), n = im.width, mk = () => { const q = document.createElement('canvas'); q.width = q.height = n; return q; };
    const tint = (dx, col) => { const q = mk(), g = q.getContext('2d'); g.drawImage(im, dx, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, n, n); return q; }, o = mk(), g = o.getContext('2d'); g.drawImage(tint(0, far ? '#e8805a' : '#d0563c'), 0, 0); const body = tint(1, far ? '#4c2150' : '#24102c'), e = body.getContext('2d'); e.globalCompositeOperation = 'destination-in'; e.drawImage(im, 0, 0); g.drawImage(body, 0, 0); return (T.dark[key] = o);
  },
  torches(c, v) {
    const T = G.Title, cx = Math.round(v.w / 2), y = Math.round(v.h * 0.72) - 6; for (const [s, i] of [[-1, 0], [1, 1]]) { const x = cx + s * 60, k = Math.floor(T.t * 9) + i * 3; for (const [r, a] of [[15, 0.1], [10, 0.13], [6, 0.18]]) { c.globalAlpha = a + (k % 2) * 0.03; T.disc(c, x, y - 4, r, '#ffb84d'); } c.globalAlpha = 1; T.px(c, x - 2, y, 5, 19, '#1c1024'); T.px(c, x - 1, y, 3, 18, '#7a4a2a'); T.px(c, x - 4, y - 1, 9, 4, '#1c1024'); T.px(c, x - 3, y, 7, 2, '#c07a1c'); T.px(c, x - 3, y - 7, 7, 6, '#ff7a2e'); T.px(c, x - 2 + (k % 3 - 1), y - 11, 4, 5, '#ff8a2e'); T.px(c, x - 1 + (k % 2), y - 13, 2, 3, '#ffb84d'); T.px(c, x - 2, y - 5, 4, 4, '#ffe27a'); }
  },
  embers(c, v) { if (G.calm) return; const T = G.Title; for (let i = 0; i < 16; i++) { const p = (T.t * (0.06 + (i % 4) * 0.02) + i * 0.173) % 1; c.globalAlpha = (1 - p) * 0.8; T.px(c, (i * 47 + Math.sin(T.t + i) * 5) % v.w, v.h * 0.95 - p * v.h * 0.7, 1, 1, i % 2 ? '#ffd27a' : '#ff9a4a'); } c.globalAlpha = 1; },

  // ---- ほかの画面で使う絵 ----
  // ステージの小さな絵。戦場の背景と同じ描き方で、遠くの景色から地面までを切り取る
  scene(id) {
    const T = G.Title; T.pics = T.pics || {}; if (T.pics[id]) return T.pics[id]; const s = 1.9, q = document.createElement('canvas'), o = document.createElement('canvas'); q.width = 190; q.height = 96; G.Forest.paint(q.getContext('2d'), 190, 96, y => Math.round((124.5 - y) * s), x => Math.round((x + 6) * s), id);
    o.width = 78; o.height = 70; o.getContext('2d').drawImage(q, -70, 0); return (T.pics[id] = o.toDataURL());
  },
  // 錠前の絵
  lock() {
    const T = G.Title; if (T.lockPic) return T.lockPic; const q = document.createElement('canvas'); q.width = 12; q.height = 14; const c = q.getContext('2d'), px = (...a) => T.px(c, ...a);
    px(2, 0, 8, 7, '#1c1024'); px(3, 1, 6, 6, '#d8dce8'); px(5, 3, 2, 4, '#1c1024'); px(0, 5, 12, 9, '#1c1024'); px(1, 6, 10, 7, '#e0a02c'); px(1, 6, 10, 1, '#ffe490'); px(1, 12, 10, 1, '#a8641a'); px(5, 8, 2, 3, '#1c1024'); return (T.lockPic = q.toDataURL());
  },
  // 勝敗の場面。勝ち=金の光と味方の姿 / 負け=暗い城門
  end(cv, dt) {
    const T = G.Title, E = T.ending, k = G.dpr || 1, d = Math.max(1, Math.round(2 * k)) / k, W = cv.clientWidth, H = cv.clientHeight, w = Math.ceil(W / d), h = Math.ceil(H / d); if (!E || !w) return; E.t += dt;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const c = cv.getContext('2d'), px = (...a) => T.px(c, ...a), cx = Math.round(w / 2), g = h - 9, t = E.t; c.imageSmoothingEnabled = false;
    if (E.win) {
      const cols = ['#7a3a1c', '#a85a20', '#d08a2a', '#eeb03c', '#ffd668']; cols.forEach((col, i) => px(0, i * g / 5, w, g / 5 + 2, col)); c.fillStyle = '#fff3b0';
      for (let i = 0; i < 14; i++) { const a = i * 0.4488 + t * 0.12; c.globalAlpha = 0.3; c.beginPath(); c.moveTo(cx, g - 14); c.lineTo(cx + Math.cos(a) * 200, g - 14 + Math.sin(a) * 200); c.lineTo(cx + Math.cos(a + 0.2) * 200, g - 14 + Math.sin(a + 0.2) * 200); c.fill(); } c.globalAlpha = 1;
      px(0, g, w, 9, '#6b3f2a'); px(0, g, w, 1, '#1c1024'); px(0, g + 1, w, 2, '#ffd668');
      if (!G.calm) for (let i = 0; i < 22; i++) { const q = (t * (0.25 + (i % 5) * 0.05) + i * 0.137) % 1; px((i * 41 + 7) % w, q * g, 1 + i % 2, 1 + i % 2, ['#fffbe0', '#ffe27a', '#ff9aa8', '#8fe8ff'][i % 4]); }
      const step = Math.min(30, (w - 30) / Math.max(1, E.ids.length)), at = i => (i % 2 ? 1 : -1) * Math.ceil(i / 2); // 一番活躍した仲間を中央に置く
      E.ids.map((id, i) => [id, i]).reverse().forEach(([id, i]) => { const im = G.Art.pic(id), n = im.width, x = Math.round(cx + at(i) * step), up = Math.max(0, Math.round(Math.sin(t * 5 + i * 1.1) * 2)), o = G.Art.info[id]; px(x - 8, g + 2, 16, 2, 'rgba(30,10,20,.45)'); c.drawImage(im, Math.round(x - n / 2), g + 4 - n - up); if (!i && E.best) { const cr = G.Art.images.crown; if (cr) c.drawImage(cr, 0, 0, 20, 20, x - 10, g + 4 - n - up + (o ? o.t : 0) - 14, 20, 20); } });
    } else {
      ['#120b1e', '#1a1028', '#241634', '#301c3e'].forEach((col, i) => px(0, i * g / 4, w, g / 4 + 2, col)); T.disc(c, w - 26, 13, 7, '#5c4a6c'); T.disc(c, w - 23, 11, 6, '#1a1028');
      const wall = (x, y, a, b) => { px(x - 1, y - 1, a + 2, b + 2, '#0c0714'); px(x, y, a, b, '#33263f'); for (let j = 0; j < b; j += 6) { px(x, y + j, a, 1, '#241a2e'); for (let i = j % 12 ? 0 : 6; i < a; i += 12) px(x + i, y + j, 1, 6, '#241a2e'); } };
      wall(0, 27, w, g - 27); for (let x = 0; x < w; x += 10) { px(x, 21, 6, 7, '#0c0714'); px(x + 1, 22, 4, 6, '#33263f'); } for (const x of [cx - 45, cx + 27]) { wall(x, 14, 18, g - 14); for (let i = 0; i < 18; i += 7) px(x + i, 9, 4, 6, '#33263f'); }
      px(cx - 23, 24, 46, g - 24, '#0c0714'); px(cx - 21, 26, 42, g - 26, '#08040e'); // 破られた門
      for (const [x, y, b] of [[-21, 26, 13], [-16, 26, 8], [-11, 26, 15], [10, 26, 9], [15, 26, 17]]) { px(cx + x, y, 4, b, '#4a3222'); px(cx + x, y, 1, b, '#6b4a30'); } for (const [x, a] of [[-30, 11], [-14, 8], [6, 12], [22, 7]]) { px(cx + x, g - 1, a, 3, '#4a3222'); px(cx + x, g - 1, a, 1, '#6b4a30'); }
      const blink = i => (t + i * 1.3) % 3.4 > 0.16; [[-9, 0], [3, 1], [12, 2]].forEach(([x, i]) => { if (blink(i)) { px(cx + x, g - 12 - i * 3 % 5, 1, 2, '#ff4a3c'); px(cx + x + 4, g - 12 - i * 3 % 5, 1, 2, '#ff4a3c'); } });
      px(0, g, w, 9, '#1c1226'); px(0, g, w, 1, '#0c0714'); for (const s of [-1, 1]) { const x = cx + s * 54; px(x - 1, g - 16, 3, 16, '#4a3222'); px(x - 3, g - 18, 7, 3, '#5c4a4a'); if (!G.calm) for (let i = 0; i < 4; i++) { const q = (t * 0.3 + i * 0.25) % 1; c.globalAlpha = (1 - q) * 0.5; px(x + Math.sin(q * 6 + i) * 2, g - 20 - q * 18, 2, 2, '#8d8098'); c.globalAlpha = 1; } }
    }
  }
};
