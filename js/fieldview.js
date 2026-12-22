// 戦場の見た目と、ドラッグでの配置
var G = globalThis.G || (globalThis.G = {});
G.FieldView = {
  BENCH: 62, fx: [], shake: 0, clock: 0, drag: null, hidden: new Set(), battle: null, lunge: {},

  init(cv) {
    const F = G.FieldView; F.cv = cv; F.c = cv.getContext('2d'); F.resize();
    window.addEventListener('resize', F.resize);
    new ResizeObserver(F.resize).observe(cv.parentElement);
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => {
      if (F.battle || F.drag) return; const [x, y] = at(e), u = F.unitAt(x, y); if (!u) return;
      F.drag = { u, x, y, sx: x, sy: y, moved: false, pid: e.pointerId };
      try { cv.setPointerCapture(e.pointerId); } catch (er) { /* 古い端末 */ }
    });
    cv.addEventListener('pointermove', e => { const d = F.drag; if (!d || d.pid !== e.pointerId) return; [d.x, d.y] = at(e); if (Math.hypot(d.x - d.sx, d.y - d.sy) > 8) d.moved = true; });
    cv.addEventListener('pointerup', e => { const d = F.drag; if (!d || d.pid !== e.pointerId) return; F.drag = null;
      if (!d.moved) F.onTap(d.u); else { const t = F.dropAt(d.x, d.y); if (t !== undefined) F.onDrop(d.u, t); } });
    cv.addEventListener('pointercancel', () => { F.drag = null; });
  },
  resize() {
    const F = G.FieldView, r = F.cv.parentElement.getBoundingClientRect(); if (!r.width || !r.height) return;
    F.w = r.width; F.h = r.height; F.cv.width = Math.round(r.width * G.dpr); F.cv.height = Math.round(r.height * G.dpr);
  },
  // 戦場の座標 → 画面の座標。城門側(下)を基準にする
  view() {
    const F = G.FieldView, h = F.battle ? F.h : F.h - F.BENCH, s = Math.min(F.w / 100, h / (F.battle ? 125 : 68));
    return { s, x: v => F.w / 2 + (v - 50) * s, y: v => h - (138 - v) * s, h };
  },
  benchPos(i, n) { const F = G.FieldView, step = Math.min(60, (F.w - 20) / Math.max(6, n)); return [F.w / 2 + (i - (Math.max(6, n) - 1) / 2) * step, F.h - F.BENCH / 2, step]; },
  shownBench() { return G.Run.bench(G.run).filter(u => !G.FieldView.hidden.has(u.uid)); },
  place(u) {
    const F = G.FieldView, v = F.view();
    if (u.pos !== null) { const p = G.Battle.cell(u.pos); return [v.x(p.x), v.y(p.y), v.s * 6.9]; }
    const b = F.shownBench(), q = F.benchPos(b.indexOf(u), b.length); return [q[0], q[1], Math.min(22, q[2] * 0.4)];
  },
  unitAt(x, y) {
    const F = G.FieldView; let best = null, bd = 36;
    for (const u of G.run.units) { if (F.hidden.has(u.uid)) continue; const p = F.place(u), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = u; } }
    return best;
  },
  dropAt(x, y) {
    const F = G.FieldView, v = F.view(); if (y > F.h - F.BENCH) return null;
    let best, bd = v.s * 15; for (let i = 0; i < 12; i++) { const p = G.Battle.cell(i), d = Math.hypot(v.x(p.x) - x, v.y(p.y) - y); if (d < bd) { bd = d; best = i; } }
    return best;
  },

  // 戦闘で起きたことを、光や数字に変える
  absorb(events) {
    const F = G.FieldView, A = G.Audio;
    for (const e of events) {
      if (e.k === 'hit') {
        F.fx.push({ k: 'num', x: e.x + (Math.random() - 0.5) * 6, y: e.y - 6, n: e.n, t: 0, life: 0.6, col: e.side === 'u' ? '#ff9aa8' : e.crit ? '#ffd34d' : '#ffffff', big: e.crit });
        if (['arrow', 'shot', 'magic'].includes(e.kind)) F.fx.push({ k: 'shot', x: e.fx, y: e.fy, tx: e.x, ty: e.y, t: 0, life: 0.14, col: e.side === 'u' ? '#ff8f70' : e.kind === 'magic' ? '#c58cff' : '#fff0c0' });
        else F.lunge[e.from] = { t: 0.16, dx: Math.sign(e.x - e.fx) * 1.5, dy: Math.sign(e.y - e.fy) * 3 };
        A.play(e.kind === 'magic' || e.kind === 'smash' ? 'fire' : e.kind === 'arrow' || e.kind === 'shot' ? 'arrow' : 'melee');
        if (e.kind === 'smash') F.shake = Math.max(F.shake, e.side === 'u' ? 0.5 : 0.22);
      } else if (e.k === 'heal') { F.fx.push({ k: 'num', x: e.x, y: e.y - 8, n: '+' + e.n, t: 0, life: 0.7, col: '#7fe0a8' }); A.play('heal'); }
      else if (e.k === 'area') F.fx.push({ k: 'ring', x: e.x, y: e.y, r: e.r, t: 0, life: 0.3, col: e.side === 'u' ? '#ff9a3c' : '#e0506f' });
      else if (e.k === 'shield') F.fx.push({ k: 'ring', x: e.x, y: e.y, r: 12, t: 0, life: 0.4, col: '#7fc4ff' });
      else if (e.k === 'thrust') F.fx.push({ k: 'thrust', x: e.x, y: e.y, tx: e.tx, ty: e.ty, t: 0, life: 0.2 });
      else if (e.k === 'revive' || e.k === 'call') F.fx.push({ k: 'ring', x: e.x, y: e.y, r: 24, t: 0, life: 0.5, col: e.k === 'call' ? '#b48cff' : '#ffb84d' });
      else if (e.k === 'die') { A.play('die'); for (let i = 0; i < 6; i++) { const a = i * 1.05; F.fx.push({ k: 'puff', x: e.x, y: e.y, vx: Math.cos(a) * 16, vy: Math.sin(a) * 16, t: 0, life: 0.4, col: e.side === 'u' ? '#8fb6e8' : '#8b6a9c' }); } }
      else if (e.k === 'pass') { A.play('pass'); F.shake = 1; F.fx.push({ k: 'num', x: e.x, y: 122, n: '突破された', t: 0, life: 1, col: '#ff7d93', big: true }); }
    }
    if (F.fx.length > 160) F.fx.splice(0, F.fx.length - 160);
  },
  update(dt) {
    const F = G.FieldView; F.clock += dt; F.shake = Math.max(0, F.shake - dt * 2.5);
    F.fx = F.fx.filter(f => (f.t += dt) < f.life);
    for (const k in F.lunge) if ((F.lunge[k].t -= dt) <= 0) delete F.lunge[k];
  },

  draw(alpha) {
    const F = G.FieldView, c = F.c, v = F.view(); if (!F.w) return;
    c.setTransform(G.dpr, 0, 0, G.dpr, 0, 0);
    c.fillStyle = '#1d3b27'; c.fillRect(0, 0, F.w, F.h);
    c.save(); if (F.shake) c.translate((Math.random() - 0.5) * 9 * F.shake, (Math.random() - 0.5) * 9 * F.shake);
    F.scenery(c, v);
    if (F.battle) F.drawBattle(c, v, alpha); else F.drawPrep(c, v);
    c.restore();
  },
  // ステージごとの背景。重いので大きさごとに一度だけ描く
  scenery(c, v) {
    const F = G.FieldView, id = [F.w, F.h, v.s, v.h].join();
    if (F.bgId !== id) {
      const t = F.bg = document.createElement('canvas'); t.width = F.w * G.dpr; t.height = F.h * G.dpr; F.bgId = id;
      const g = t.getContext('2d'); g.scale(G.dpr, G.dpr); F.paintForest(g, v); F.paintGate(g, v);
    }
    c.drawImage(F.bg, 0, 0, F.w, F.h);
    // 城門のかがり火
    for (const s of [-1, 1]) {
      const x = v.x(50 + s * 13), y = v.y(125.5), k = 1 + Math.sin(F.clock * 9 + s) * 0.12;
      const g = c.createRadialGradient(x, y, 0, x, y, v.s * 9 * k); g.addColorStop(0, 'rgba(255,180,70,.5)'); g.addColorStop(1, 'rgba(255,150,40,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, v.s * 9 * k, 0, 7); c.fill();
      c.fillStyle = '#ff9a2e'; c.beginPath(); c.ellipse(x, y, v.s * 1.1, v.s * 2 * k, 0, 0, 7); c.fill(); c.fillStyle = '#ffe27a'; c.beginPath(); c.ellipse(x, y + v.s * 0.5, v.s * 0.55, v.s * 1.1 * k, 0, 0, 7); c.fill();
    }
  },
  paintForest(c, v) {
    const F = G.FieldView, r = G.rng(12345), s = v.s;
    const g = c.createLinearGradient(0, 0, 0, F.h); g.addColorStop(0, '#1d3b27'); g.addColorStop(0.5, '#2f5a33'); g.addColorStop(1, '#3d6b3a'); c.fillStyle = g; c.fillRect(0, 0, F.w, F.h);
    // 魔物が来る道
    c.fillStyle = '#6f6a42'; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(v.x(38), v.y(-10)); c.bezierCurveTo(v.x(18), v.y(30), v.x(44), v.y(60), v.x(30), v.y(126)); c.lineTo(v.x(70), v.y(126)); c.bezierCurveTo(v.x(82), v.y(70), v.x(58), v.y(40), v.x(62), v.y(-10)); c.fill(); c.globalAlpha = 1;
    for (let i = 0; i < 90; i++) { const x = r.next() * F.w, y = v.y(r.next() * 124); c.strokeStyle = r.next() < 0.5 ? 'rgba(150,190,95,.35)' : 'rgba(15,40,20,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 3, y - 4); c.lineTo(x, y); c.lineTo(x + 3, y - 5); c.stroke(); }
    // 両脇の木。奥から手前へ重ねる
    const cols = ['#1f4a2c', '#28582f', '#336837'];
    for (let y = -6; y < 76; y += 7) for (const side of [-1, 1]) {
      const deep = y < 14, n = deep ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const x = v.x(50 + side * (deep ? 47 - k * 13 : 51)) + (r.next() - 0.5) * 5 * s, yy = v.y(y + r.next() * 4 - (deep ? k * 4 : 0)), R = s * (7 + r.next() * 3);
        c.fillStyle = '#3d2a1c'; c.fillRect(x - s, yy, s * 2, R * 0.9);
        for (let j = 0; j < 3; j++) { c.fillStyle = cols[j]; c.beginPath(); c.moveTo(x, yy - R * (1.5 - j * 0.12) + j * R * 0.1); c.lineTo(x + R * (0.95 - j * 0.24), yy + R * (0.45 - j * 0.38)); c.lineTo(x - R * (0.95 - j * 0.24), yy + R * (0.45 - j * 0.38)); c.fill(); }
      }
    }
  },
  paintGate(c, v) {
    const F = G.FieldView, s = v.s, top = v.y(125), n = Math.ceil(F.w / (s * 6)) + 1;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, top - s * 2.4, F.w, s * 3);
    c.fillStyle = '#8d877c'; c.fillRect(0, top, F.w, v.h - top);
    for (let i = 0; i < n; i++) c.fillRect(F.w / 2 + (i - n / 2) * s * 6, top - s * 2.2, s * 3.6, s * 2.6);
    c.strokeStyle = 'rgba(50,42,36,.45)'; c.lineWidth = 1.2;
    for (let y = 0; y < 4; y++) { const yy = top + s * (1 + y * 3.2); c.beginPath(); c.moveTo(0, yy); c.lineTo(F.w, yy); c.stroke(); for (let x = -1; x < 18; x++) { const xx = F.w / 2 + (x - 8.5 + (y % 2) / 2) * s * 7; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + s * 3.2); c.stroke(); } }
    const cx = v.x(50); for (const q of [-1, 1]) { c.fillStyle = '#a39c8f'; c.fillRect(cx + q * 9.5 * s - s * 2.6, v.y(119.5), s * 5.2, v.h); for (let i = -1; i < 2; i++) c.fillRect(cx + q * 9.5 * s + i * s * 2 - s * 0.7, v.y(118), s * 1.4, s * 2); c.fillStyle = '#b02a3a'; c.fillRect(cx + q * 9.5 * s - s * 1.3, v.y(123), s * 2.6, s * 6); c.beginPath(); c.moveTo(cx + q * 9.5 * s - s * 1.3, v.y(129)); c.lineTo(cx + q * 9.5 * s, v.y(131.5)); c.lineTo(cx + q * 9.5 * s + s * 1.3, v.y(129)); c.fill(); }
    c.fillStyle = '#4a2f1e'; c.beginPath(); c.moveTo(cx - 6 * s, v.h); c.lineTo(cx - 6 * s, v.y(127)); c.quadraticCurveTo(cx, v.y(120), cx + 6 * s, v.y(127)); c.lineTo(cx + 6 * s, v.h); c.fill();
    c.strokeStyle = '#e0b03a'; c.lineWidth = 2.5; c.stroke(); c.strokeStyle = 'rgba(20,10,5,.6)'; c.lineWidth = 1.5; for (const x of [-3, 0, 3]) { c.beginPath(); c.moveTo(cx + x * s, v.y(124)); c.lineTo(cx + x * s, v.h); c.stroke(); }
  },
  drawPrep(c, v) {
    const F = G.FieldView, d = F.drag && F.drag.moved ? F.drag : null, over = d ? F.dropAt(d.x, d.y) : undefined;
    c.font = '700 12px "Hiragino Sans",sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#fbf3e2';
    c.fillText('出撃 ' + G.Run.field(G.run).filter(u => !F.hidden.has(u.uid)).length + '/' + DATA.config.maxField, F.w - 10, Math.max(8, v.y(72.4)));
    for (let i = 0; i < 12; i++) {
      const p = G.Battle.cell(i); c.beginPath(); c.roundRect(v.x(p.x) - 11 * v.s, v.y(p.y) - 7.2 * v.s, 22 * v.s, 14.4 * v.s, 8);
      c.fillStyle = over === i ? 'rgba(245,192,68,.5)' : 'rgba(20,30,15,.3)'; c.fill(); c.strokeStyle = d ? 'rgba(245,192,68,.8)' : 'rgba(255,245,215,.28)'; c.lineWidth = 1.2; c.stroke();
    }
    // 段の名前は、左に余白があれば横、なければ一番左のマスの角に書く
    const wide = v.x(3) > 34; c.textAlign = 'left'; c.fillStyle = 'rgba(251,243,226,.85)'; c.font = '700 11px "Hiragino Sans",sans-serif';
    Object.values(DATA.rows).forEach((n, i) => c.fillText(n, wide ? 6 : v.x(3) + 4, v.y(82 + i * 16) - (wide ? 0 : 7.2 * v.s - 9)));
    c.fillStyle = over === null ? '#5a3430' : '#231614'; c.fillRect(-10, F.h - F.BENCH, F.w + 20, F.BENCH + 10);
    const b = F.shownBench();
    if (b.length) for (let i = 0; i < Math.max(6, b.length); i++) { const q = F.benchPos(i, b.length); c.beginPath(); c.arc(q[0], q[1], Math.min(22, q[2] * 0.4), 0, 7); c.strokeStyle = i >= DATA.config.maxBench ? '#ff7d93' : 'rgba(255,255,255,.14)'; c.lineWidth = 1.2; c.stroke(); }
    if (!b.length) { c.fillStyle = '#cbb59c'; c.textAlign = 'center'; c.fillText('控え(出撃しない仲間の置き場)', F.w / 2, F.h - F.BENCH / 2); }
    for (const u of G.run.units) if (!F.hidden.has(u.uid) && !(d && d.u === u)) { const p = F.place(u); F.drawUnit(c, u, p[0], p[1], p[2]); }
    F.drawFx(c, v);
    if (d) F.drawUnit(c, d.u, d.x, d.y - 26, v.s * 8.5);
  },
  RANK: { S: '#ffd84a', A: '#ff9d6b', B: '#9fd4ff', C: '#d8d2c4', D: '#a79f92' },
  drawUnit(c, u, x, y, r) {
    G.Art.token(c, u.id, x, y, r, 'u');
    // 素質の印
    const k = G.Run.rank(u), bx = x + r * 0.92, by = y - r * 0.72; c.beginPath(); c.arc(bx, by, 8, 0, 7); c.fillStyle = '#231614'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = G.FieldView.RANK[k]; c.stroke();
    c.font = '700 10px "Hiragino Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = G.FieldView.RANK[k]; c.fillText(k, bx, by + 0.5);
  },
  // 召喚された場所に金の光とコインを出す
  welcome(u) {
    if (u.pos === null) return; const p = G.Battle.cell(u.pos), F = G.FieldView;
    F.fx.push({ k: 'beam', x: p.x, y: p.y, t: 0, life: 0.7 });
    for (let i = 0; i < 9; i++) F.fx.push({ k: 'coin', x: p.x, y: p.y, vx: (Math.random() - 0.5) * 34, vy: -22 - Math.random() * 22, t: 0, life: 0.8 });
  },
  drawBattle(c, v, alpha) {
    const F = G.FieldView, b = F.battle;
    for (const o of b.list.slice().sort((p, q) => p.y - q.y)) {
      const l = F.lunge[o.id], x = v.x((o.px === undefined ? o.x : o.px + (o.x - o.px) * alpha) + (l ? l.dx : 0));
      const y = v.y((o.py === undefined ? o.y : o.py + (o.y - o.py) * alpha) + (l ? l.dy : 0)) + (o.speed ? Math.sin(F.clock * 7 + o.id) * 1.3 : 0), r = v.s * o.size * (o.side === 'u' ? 0.78 : 0.74);
      if (o.haste > 0) { c.beginPath(); c.arc(x, y, r + 4, 0, 7); c.fillStyle = 'rgba(255,211,77,.3)'; c.fill(); }
      G.Art.token(c, o.key, x, y, r, o.side);
      if (o.shield > 0) { c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.strokeStyle = '#9fd4ff'; c.lineWidth = 2; c.stroke(); }
      const w = Math.max(22, r * 1.9), hy = y - r * 1.3 - 6; c.fillStyle = '#0009'; c.fillRect(x - w / 2 - 1, hy - 1, w + 2, 6);
      c.fillStyle = o.side === 'u' ? '#6fdc9b' : '#ff7189'; c.fillRect(x - w / 2, hy, w * Math.max(0, o.hp / o.max), 4);
    }
    F.drawFx(c, v);
  },
  drawFx(c, v) {
    const F = G.FieldView; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const f of F.fx) {
      const p = f.t / f.life; c.globalAlpha = 1 - p * p;
      if (f.k === 'num') { c.font = '700 ' + (f.big ? 19 : 14) + 'px "Hiragino Sans",sans-serif'; c.lineWidth = 3; c.strokeStyle = '#0a1220'; const y = v.y(f.y) - p * 20; const x = Math.max(44, Math.min(F.w - 44, v.x(f.x))); c.strokeText(f.n, x, y); c.fillStyle = f.col; c.fillText(f.n, x, y); }
      else if (f.k === 'shot') { c.beginPath(); c.arc(v.x(f.x + (f.tx - f.x) * p), v.y(f.y + (f.ty - f.y) * p), 4, 0, 7); c.fillStyle = f.col; c.globalAlpha = 1; c.fill(); }
      else if (f.k === 'ring') { c.beginPath(); c.arc(v.x(f.x), v.y(f.y), f.r * v.s * (0.4 + 0.6 * p), 0, 7); c.strokeStyle = f.col; c.lineWidth = 3; c.stroke(); }
      else if (f.k === 'thrust') { c.strokeStyle = '#ffe9b0'; c.lineWidth = 4 * (1 - p) + 1; c.beginPath(); c.moveTo(v.x(f.x), v.y(f.y)); c.lineTo(v.x(f.tx), v.y(f.ty)); c.stroke(); }
      else if (f.k === 'beam') { const w = 9 * v.s * (1 - p * 0.6), g = c.createLinearGradient(0, v.y(f.y - 34), 0, v.y(f.y + 6)); g.addColorStop(0, 'rgba(255,216,74,0)'); g.addColorStop(1, 'rgba(255,232,140,.9)'); c.fillStyle = g; c.fillRect(v.x(f.x) - w / 2, v.y(f.y - 34), w, 40 * v.s); }
      else if (f.k === 'coin') { const x = v.x(f.x + f.vx * f.t), y = v.y(f.y + f.vy * f.t + 60 * f.t * f.t); c.beginPath(); c.ellipse(x, y, 5 * Math.abs(Math.cos(f.t * 12)) + 1, 5, 0, 0, 7); c.fillStyle = '#ffd84a'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#8a5a10'; c.stroke(); }
      else { c.beginPath(); c.arc(v.x(f.x + f.vx * f.t), v.y(f.y + f.vy * f.t), 5 * (1 - p), 0, 7); c.fillStyle = f.col; c.fill(); }
      c.globalAlpha = 1;
    }
  }
};
