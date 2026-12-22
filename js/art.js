// 絵を描く係。画像があれば画像、なければ絵文字を使う
var G = globalThis.G || (globalThis.G = {});
G.Art = {
  cache: {}, images: {},
  load() {
    for (const k in DATA.art) if (DATA.art[k].img) {
      const im = new Image(); im.onload = () => { G.Art.images[k] = im; }; im.src = DATA.art[k].img;
    }
  },
  // 絵文字は端末ごとに位置がずれるので、実際に描かれた範囲を測って中央にそろえる
  sprite(key, px) {
    px = Math.max(8, Math.round(px));
    const id = key + px;
    if (G.Art.cache[id]) return G.Art.cache[id];
    const t = document.createElement('canvas'), n = t.width = t.height = px * 2, c = t.getContext('2d', { willReadFrequently: true });
    c.font = px + 'px "Apple Color Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(DATA.art[key].emoji, px, px);
    const d = c.getImageData(0, 0, n, n).data; let x0 = n, x1 = 0, y0 = n, y1 = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const out = document.createElement('canvas'); out.width = out.height = px;
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    if (w > 0 && h > 0) { const k = Math.min(px / w, px / h); out.getContext('2d').drawImage(t, x0, y0, w, h, (px - w * k) / 2, (px - h * k) / 2, w * k, h * k); }
    return (G.Art.cache[id] = out);
  },
  draw(c, key, x, y, size) {
    const im = G.Art.images[key] || G.Art.sprite(key, size * (G.dpr || 1));
    c.drawImage(im, x - size / 2, y - size / 2, size, size);
  },
  // 画面の部品(ボタンなど)に入れる小さな絵
  html(key, size) {
    const a = DATA.art[key];
    const src = a.img || G.Art.sprite(key, size * (G.dpr || 1)).toDataURL();
    return '<img class="ico" alt="" width="' + size + '" height="' + size + '" src="' + src + '">';
  },
  token(c, key, x, y, r, side) {
    const col = side === 'e' ? '#b0486f' : DATA.factions[DATA.units[key].faction].color;
    c.beginPath(); c.ellipse(x, y + r * 0.95, r * 0.8, r * 0.25, 0, 0, 7); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill();
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = side === 'e' ? '#2a1830' : '#14243c'; c.fill();
    c.lineWidth = Math.max(2, r * 0.13); c.strokeStyle = col; c.stroke();
    G.Art.draw(c, key, x, y, r * 1.2);
  }
};
