// 絵を描く係。画像の指定があれば画像、なければ js/figures.js の絵を使う
var G = globalThis.G || (globalThis.G = {});
G.Art = {
  cache: {}, images: {},
  load() {
    for (const k in DATA.art) if (DATA.art[k]) {
      const im = new Image(); im.onload = () => { G.Art.images[k] = im; }; im.src = DATA.art[k];
    }
  },
  // 毎回描くと重いので、大きさごとに一度だけ描いて使い回す
  sprite(key, px) {
    px = Math.max(8, Math.round(px));
    const id = key + px; if (G.Art.cache[id]) return G.Art.cache[id];
    const t = document.createElement('canvas'); t.width = t.height = px; const c = t.getContext('2d');
    c.translate(px / 2, px / 2); c.scale(px / 112, px / 112); G.Figures.draw(c, key);
    return (G.Art.cache[id] = t);
  },
  draw(c, key, x, y, size) { c.drawImage(G.Art.images[key] || G.Art.sprite(key, size * (G.dpr || 1)), x - size / 2, y - size / 2, size, size); },
  html(key, size) {
    const src = DATA.art[key] || G.Art.sprite(key, size * (G.dpr || 1)).toDataURL();
    return '<img class="ico" alt="" width="' + size + '" height="' + size + '" src="' + src + '">';
  },
  color(key) { return DATA.units[key] ? DATA.lines[DATA.units[key].line].color : '#e0b03a'; },
  // 足元の台座と人物
  token(c, key, x, y, r, side) {
    c.beginPath(); c.ellipse(x, y + r * 0.85, r * 0.95, r * 0.36, 0, 0, 7); c.fillStyle = side === 'e' ? 'rgba(70,10,20,.6)' : 'rgba(10,20,10,.5)'; c.fill();
    c.lineWidth = 2; c.strokeStyle = side === 'e' ? '#d8505f' : G.Art.color(key); c.stroke();
    G.Art.draw(c, key, x, y - r * 0.12, r * 2.4);
  }
};
