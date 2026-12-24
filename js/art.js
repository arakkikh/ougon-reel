// 絵を描く係。画像の指定があれば画像、なければ(読み込めないときも) js/figures.js などのドット絵を使う
var G = globalThis.G || (globalThis.G = {});
G.Art = {
  cache: {}, images: {}, info: {}, ver: ((document.currentScript && document.currentScript.src.match(/\?v=\w+/)) || [''])[0],
  load() {
    for (const k in DATA.art) if (DATA.art[k]) {
      const im = new Image(); im.onload = () => { G.Art.info[k] = G.Art.measure(im); G.Art.images[k] = im; document.querySelectorAll('img.ico[data-k="' + k + '"]').forEach(e => { e.outerHTML = G.Art.html(k, +e.getAttribute('width')); }); }; // 先に出ていた古い絵も入れ替える
      im.src = DATA.art[k] + G.Art.ver;
    }
  },
  // 画像の中で、絵のある範囲(l,r,t,b)と、足元の幅(fl,fr)を調べる
  measure(im) {
    const n = im.width, t = document.createElement('canvas'); t.width = n; t.height = im.height; const c = t.getContext('2d'); c.drawImage(im, 0, 0);
    const p = c.getImageData(0, 0, n, im.height).data, o = { l: n, r: 0, t: im.height, b: 0, fl: n, fr: 0 };
    for (let y = 0; y < im.height; y++) for (let x = 0; x < n; x++) if (p[(y * n + x) * 4 + 3] > 127) { o.l = Math.min(o.l, x); o.r = Math.max(o.r, x + 1); o.t = Math.min(o.t, y); o.b = Math.max(o.b, y + 1); if (y > im.height - 7) { o.fl = Math.min(o.fl, x); o.fr = Math.max(o.fr, x + 1); } }
    if (o.fr <= o.fl) { o.fl = o.l + 4; o.fr = o.r - 4; } // 浮いている敵は、体の幅で影を付ける
    return o;
  },
  mirror(s) { const t = document.createElement('canvas'); t.width = s.width; t.height = s.height; const c = t.getContext('2d'); c.translate(s.width, 0); c.scale(-1, 1); c.drawImage(s, 0, 0); return t; },
  sprite(key, f, flip) {
    f = f || 0; const id = key + f + (flip ? 'L' : ''); if (G.Art.cache[id]) return G.Art.cache[id];
    let t = G.Figures.make(key, f); if (flip) t = G.Art.mirror(t);
    return (G.Art.cache[id] = t);
  },
  // 画像があれば画像、なければドット絵。white=攻撃を受けたときの白い姿
  pic(key, f, flip, white) {
    const A = G.Art, im = A.images[key], id = 'pic_' + key + (im ? '' : f || 0) + (flip ? 'L' : '') + (white ? 'W' : '') + (im ? 'i' : ''); if (A.cache[id]) return A.cache[id];
    let t = im ? (flip ? A.mirror(im) : im) : A.sprite(key, f, flip);
    if (white) { const s = t; t = document.createElement('canvas'); t.width = s.width; t.height = s.height; const c = t.getContext('2d'); c.drawImage(s, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#ffffff'; c.fillRect(0, 0, t.width, t.height); }
    return (A.cache[id] = t);
  },
  // 1ドットが画面の点の整数倍になる大きさ(にじませないため)。k は画面の細かさ
  dot(want, k) { return Math.max(1, Math.round(want * k)) / k; },
  // 画像は、js の絵より1ドットを大きくする(絵が粗いぶん、背丈がそろう)
  big(d) { return G.Art.dot(d * 1.4, G.dpr || 1); },
  // 中央(x,y)に、だいたい size の大きさで描く
  draw(c, key, x, y, size, k) {
    k = k || G.dpr || 1; c.imageSmoothingEnabled = false;
    const s = G.Art.pic(key), n = s.width, w = n * G.Art.dot(size / n, k);
    c.drawImage(s, Math.round((x - w / 2) * k) / k, Math.round((y - w / 2) * k) / k, w, w);
  },
  // 足元(x,y)に立たせる。d は1ドットの大きさ。頭の上の位置を返す
  // pose=攻撃の動きの1コマ(js/motion.js)。足の位置は、いつもの絵と同じ
  stand(c, key, x, y, d, f, side, white, pose) {
    const A = G.Art, k = G.dpr || 1, R = q => Math.round(q * k) / k, o = A.info[key], flip = side === 'e'; c.imageSmoothingEnabled = false; c.fillStyle = 'rgba(12,10,20,.38)';
    if (A.images[key]) {
      const q = A.big(d), n = A.images[key].width, mid = (o.fl + o.fr) / 2 - n / 2, sx = x + (flip ? -mid : mid) * q, sw = Math.round((o.fr - o.fl) / 2 + 1) * q, up = f === 1 ? q : 0; // 待っているときは1ドットだけ上下する
      c.fillRect(R(sx - sw), R(y - q), sw * 2, q * 2); c.fillRect(R(sx - sw + q), R(y - q * 2), sw * 2 - q * 2, q * 4);
      const s = pose && G.Motion.sheet(key, pose);
      if (s) {
        const m = DATA.motion[key], X = R(x - n * q / 2), Y = R(y - (n - 1) * q) - m.oy * q, put = im => c.drawImage(im, pose.i * m.w, 0, m.w, m.h, 0, Y, m.w * q, m.h * q);
        c.save(); if (flip) { c.translate(X + n * q + m.ox * q, 0); c.scale(-1, 1); } else c.translate(X - m.ox * q, 0);
        put(s); if (white) { c.globalAlpha *= 0.5; put(G.Motion.sheet(key, pose, true)); } c.restore(); // 白く光っても、構えの形が見えるようにする
      }
      else c.drawImage(A.pic(key, 0, flip, white), R(x - n * q / 2), R(y - (n - 1) * q - up), n * q, n * q); return y - (n - 1 - o.t) * q;
    }
    const n = G.Figures.size(key), w = n * d, sw = Math.round(n * 0.36) * d; c.fillRect(x - sw, y - d * 2, sw * 2, d * 2); c.fillRect(x - sw + d * 2, y - d * 3, sw * 2 - d * 4, d * 4);
    c.drawImage(A.pic(key, f, flip, white), R(x - w / 2), R(y - w), w, w);
    return y - w;
  },
  // 画面の部品に入れる絵。画像は余白を切り、画面の点の整数倍に拡大してから置く
  html(key, size) {
    const A = G.Art, im = A.images[key], tag = (cls, src, grow) => '<img class="ico' + cls + '" data-k="' + key + '"' + (grow ? ' style="transform:scale(' + grow + ');transform-origin:50% 90%"' : '') + ' alt="" width="' + size + '" height="' + size + '" src="' + src + '">';
    if (im) {
      const k = Math.max(3, Math.round(G.dpr || 1)), id = 'html_' + key + size + '_' + k; if (A.cache[id]) return tag('', ...A.cache[id]);
      const o = A.info[key], w = o.r - o.l, h = o.b - o.t, m = Math.max(w, h), small = im.width <= 20; let S = size * k, q = Math.max(1, Math.floor(S / (small ? Math.max(m, size < 24 ? 0 : 16.5) : Math.max(26, m)))), grow = 0;
      // 大きな敵は、1ドットを1段大きくして少しはみ出させる(小さな敵より小さく見えないように)
      if (q === 1 && m * 2 <= S * 1.3) { q = 2; if (m * 2 > S) { grow = m * 2 / S; S = m * 2; } }
      const t = document.createElement('canvas'); t.width = t.height = S; const c = t.getContext('2d'); c.imageSmoothingEnabled = false;
      c.drawImage(im, o.l, o.t, w, h, Math.round((S - w * q) / 2), small || h * q > S * 0.8 ? Math.round((S - h * q) / 2) : Math.round(S * 0.94 - h * q), w * q, h * q);
      return tag('', ...(A.cache[id] = [t.toDataURL(), grow]));
    }
    // ★2と★3の仲間は、場所の広さは同じまま、絵だけ1.25倍に見せる(css の t2)
    const n = DATA.units[key] ? G.Figures.size(key) : 32; return tag(n === 40 ? ' t2' : '', A.sprite(key).toDataURL());
  },
  color(key) { return DATA.units[key] ? DATA.lines[DATA.units[key].line].color : '#e0b03a'; }
};
