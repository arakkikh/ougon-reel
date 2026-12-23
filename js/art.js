// 絵を描く係。画像の指定があれば画像、なければ js/figures.js のドット絵を使う
var G = globalThis.G || (globalThis.G = {});
G.Art = {
  cache: {}, images: {},
  load() {
    for (const k in DATA.art) if (DATA.art[k]) {
      const im = new Image(); im.onload = () => { G.Art.images[k] = im; }; im.src = DATA.art[k];
    }
  },
  sprite(key, f, flip) {
    f = f || 0; const id = key + f + (flip ? 'L' : ''); if (G.Art.cache[id]) return G.Art.cache[id];
    let t = G.Figures.make(key, f);
    if (flip) { const s = t; t = document.createElement('canvas'); t.width = s.width; t.height = s.height; const c = t.getContext('2d'); c.translate(s.width, 0); c.scale(-1, 1); c.drawImage(s, 0, 0); }
    return (G.Art.cache[id] = t);
  },
  // 1ドットが画面の点の整数倍になる大きさ(にじませないため)。k は画面の細かさ
  dot(want, k) { return Math.max(1, Math.round(want * k)) / k; },
  // 中央(x,y)に、だいたい size の大きさで描く
  draw(c, key, x, y, size, k) {
    k = k || G.dpr || 1; c.imageSmoothingEnabled = false;
    const im = G.Art.images[key], n = G.Figures.size(key), w = im ? size : n * G.Art.dot(size / n, k);
    c.drawImage(im || G.Art.sprite(key), Math.round((x - w / 2) * k) / k, Math.round((y - w / 2) * k) / k, w, w);
  },
  // 足元(x,y)に立たせる。d は1ドットの大きさ。頭の上の位置を返す
  stand(c, key, x, y, d, f, side) {
    const n = G.Figures.size(key), w = n * d, k = G.dpr || 1; c.imageSmoothingEnabled = false;
    c.fillStyle = 'rgba(12,10,20,.38)'; const sw = Math.round(n * 0.36) * d; c.fillRect(x - sw, y - d * 2, sw * 2, d * 2); c.fillRect(x - sw + d * 2, y - d * 3, sw * 2 - d * 4, d * 4);
    c.drawImage(G.Art.images[key] || G.Art.sprite(key, f, side === 'e'), Math.round((x - w / 2) * k) / k, Math.round((y - w) * k) / k, w, w);
    return y - w;
  },
  // ★2と★3の仲間は、場所の広さは同じまま、絵だけ1.25倍に見せる(css の t2)
  html(key, size) { const n = DATA.units[key] ? G.Figures.size(key) : 32; return '<img class="ico' + (n === 40 ? ' t2' : '') + '" alt="" width="' + size + '" height="' + size + '" src="' + (DATA.art[key] || G.Art.sprite(key).toDataURL()) + '">'; },
  color(key) { return DATA.units[key] ? DATA.lines[DATA.units[key].line].color : '#e0b03a'; }
};
