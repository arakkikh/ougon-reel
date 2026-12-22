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
  // 戦場の座標 → 画面の座標。灯台側(下)を基準にする
  view() {
    const F = G.FieldView, h = F.battle ? F.h : F.h - F.BENCH, s = Math.min(F.w / 100, h / (F.battle ? 125 : 61));
    return { s, x: v => F.w / 2 + (v - 50) * s, y: v => h - (138 - v) * s, h };
  },
  benchPos(i, n) { const F = G.FieldView, step = Math.min(60, (F.w - 20) / Math.max(6, n)); return [F.w / 2 + (i - (Math.max(6, n) - 1) / 2) * step, F.h - F.BENCH / 2, step]; },
  shownBench() { return G.Run.bench(G.run).filter(u => !G.FieldView.hidden.has(u.uid)); },
  place(u) {
    const F = G.FieldView, v = F.view();
    if (u.pos !== null) { const p = G.Battle.cell(u.pos); return [v.x(p.x), v.y(p.y), v.s * 8]; }
    const b = F.shownBench(), q = F.benchPos(b.indexOf(u), b.length); return [q[0], q[1], Math.min(22, q[2] * 0.4)];
  },
  unitAt(x, y) {
    const F = G.FieldView; let best = null, bd = 36;
    for (const u of G.run.units) { if (F.hidden.has(u.uid)) continue; const p = F.place(u), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = u; } }
    return best;
  },
  dropAt(x, y) {
    const F = G.FieldView, v = F.view(); if (y > F.h - F.BENCH) return null;
    let best, bd = v.s * 15; for (let i = 0; i < 8; i++) { const p = G.Battle.cell(i), d = Math.hypot(v.x(p.x) - x, v.y(p.y) - y); if (d < bd) { bd = d; best = i; } }
    return best;
  },

  // 戦闘で起きたことを、光や数字に変える
  absorb(events) {
    const F = G.FieldView, A = G.Audio;
    for (const e of events) {
      if (e.k === 'hit') {
        F.fx.push({ k: 'num', x: e.x + (Math.random() - 0.5) * 6, y: e.y - 6, n: e.n, t: 0, life: 0.6, col: e.side === 'u' ? '#ff9aa8' : e.crit ? '#ffd34d' : '#ffffff', big: e.crit });
        if (['arrow', 'shot', 'fire'].includes(e.kind)) F.fx.push({ k: 'shot', x: e.fx, y: e.fy, tx: e.x, ty: e.y, t: 0, life: 0.14, col: e.side === 'u' ? '#c06be0' : e.kind === 'fire' ? '#ff9a3c' : '#9fe3ff' });
        else F.lunge[e.from] = { t: 0.16, dx: Math.sign(e.x - e.fx) * 1.5, dy: Math.sign(e.y - e.fy) * 3 };
        A.play(e.kind === 'fire' || e.kind === 'smash' ? 'fire' : e.kind === 'arrow' || e.kind === 'shot' ? 'arrow' : 'melee');
        if (e.kind === 'smash') F.shake = Math.max(F.shake, 0.5);
      } else if (e.k === 'heal') { F.fx.push({ k: 'num', x: e.x, y: e.y - 8, n: '+' + e.n, t: 0, life: 0.7, col: '#7fe0a8' }); A.play('heal'); }
      else if (e.k === 'area') F.fx.push({ k: 'ring', x: e.x, y: e.y, r: e.r, t: 0, life: 0.3, col: e.side === 'u' ? '#ff9a3c' : '#e0506f' });
      else if (e.k === 'shield') F.fx.push({ k: 'ring', x: e.x, y: e.y, r: 12, t: 0, life: 0.4, col: '#7fc4ff' });
      else if (e.k === 'bell') { F.fx.push({ k: 'ring', x: e.x, y: e.y, r: 45, t: 0, life: 0.6, col: '#ffd34d' }); A.play('bell'); }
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
    const sky = c.createLinearGradient(0, 0, 0, v.h); sky.addColorStop(0, '#1b2340'); sky.addColorStop(0.6, '#13304a'); sky.addColorStop(1, '#1d4152');
    c.fillStyle = sky; c.fillRect(0, 0, F.w, F.h);
    c.save(); if (F.shake) c.translate((Math.random() - 0.5) * 9 * F.shake, (Math.random() - 0.5) * 9 * F.shake);
    F.scenery(c, v);
    if (F.battle) F.drawBattle(c, v, alpha); else F.drawPrep(c, v);
    c.restore();
  },
  scenery(c, v) {
    const F = G.FieldView, t = F.clock;
    // 灯台の光
    const lx = v.x(50), ly = v.y(121);
    c.save(); c.globalAlpha = 0.13; c.fillStyle = '#ffd98a'; const a = -1.57 + Math.sin(t * 0.5) * 0.7, L = 900;
    c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + Math.cos(a - 0.16) * L, ly + Math.sin(a - 0.16) * L); c.lineTo(lx + Math.cos(a + 0.16) * L, ly + Math.sin(a + 0.16) * L); c.fill(); c.restore();
    // 波
    c.strokeStyle = 'rgba(160,205,225,.13)'; c.lineWidth = 1.5;
    for (let i = 0; i < 9; i++) { const y = v.y(8 + i * 14); if (y < 0) continue; c.beginPath(); for (let x = 0; x <= F.w + 14; x += 14) c.lineTo(x, y + Math.sin(x * 0.03 + t + i) * 2.5); c.stroke(); }
    // 岬と灯台
    c.fillStyle = '#0c1b2b'; c.beginPath(); c.moveTo(0, v.y(131)); c.quadraticCurveTo(v.x(50), v.y(122), F.w, v.y(131)); c.lineTo(F.w, v.h); c.lineTo(0, v.h); c.fill();
    const s = v.s; c.fillStyle = '#e8e0cf'; c.beginPath(); c.moveTo(lx - 2.6 * s, v.y(136)); c.lineTo(lx - 1.8 * s, v.y(123.5)); c.lineTo(lx + 1.8 * s, v.y(123.5)); c.lineTo(lx + 2.6 * s, v.y(136)); c.fill();
    c.fillStyle = '#c4553f'; c.fillRect(lx - 2.2 * s, v.y(128), 4.4 * s, 2.4 * s);
    c.fillStyle = '#ffd34d'; c.shadowColor = '#ffb84d'; c.shadowBlur = 14; c.fillRect(lx - 1.5 * s, v.y(120.6), 3 * s, 2.9 * s); c.shadowBlur = 0;
    c.fillStyle = '#c4553f'; c.beginPath(); c.moveTo(lx - 2.2 * s, v.y(120.6)); c.lineTo(lx, v.y(118.4)); c.lineTo(lx + 2.2 * s, v.y(120.6)); c.fill();
  },
  drawPrep(c, v) {
    const F = G.FieldView, d = F.drag && F.drag.moved ? F.drag : null, over = d ? F.dropAt(d.x, d.y) : undefined;
    c.font = '600 12px "Hiragino Sans",sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#9db0c8';
    // 左右に余白がある小さい画面では段の横、なければ段の上に名前を書く
    const wide = v.x(3.5) > 40, ly = i => wide ? v.y(i ? 111 : 90) : v.y(i ? 100.5 : 79.2);
    c.fillText('前衛', 10, ly(0)); c.fillText('後衛', 10, ly(1));
    c.textAlign = 'right'; c.fillText('出撃 ' + G.Run.field(G.run).filter(u => !F.hidden.has(u.uid)).length + '/' + DATA.config.maxField, F.w - 10, v.y(79.2));
    for (let i = 0; i < 8; i++) {
      const p = G.Battle.cell(i); c.beginPath(); c.roundRect(v.x(p.x) - 10.5 * v.s, v.y(p.y) - 8.8 * v.s, 21 * v.s, 17.6 * v.s, 10);
      c.fillStyle = over === i ? 'rgba(255,184,77,.35)' : 'rgba(255,255,255,.055)'; c.fill(); c.strokeStyle = d ? 'rgba(255,184,77,.6)' : 'rgba(255,255,255,.14)'; c.lineWidth = 1.2; c.stroke();
    }
    c.fillStyle = over === null ? '#2b3e58' : '#101d31'; c.fillRect(-10, F.h - F.BENCH, F.w + 20, F.BENCH + 10);
    const b = F.shownBench();
    if (b.length) for (let i = 0; i < Math.max(6, b.length); i++) { const q = F.benchPos(i, b.length); c.beginPath(); c.arc(q[0], q[1], Math.min(22, q[2] * 0.4), 0, 7); c.strokeStyle = i >= DATA.config.maxBench ? '#ff7d93' : 'rgba(255,255,255,.14)'; c.lineWidth = 1.2; c.stroke(); }
    if (!b.length) { c.fillStyle = '#9db0c8'; c.textAlign = 'center'; c.fillText('控え(出撃しない仲間の置き場)', F.w / 2, F.h - F.BENCH / 2); }
    for (const u of G.run.units) if (!F.hidden.has(u.uid) && !(d && d.u === u)) { const p = F.place(u); F.drawUnit(c, u, p[0], p[1] - (u.pos !== null ? v.s * 1.2 : 3), p[2]); }
    if (d) F.drawUnit(c, d.u, d.x, d.y - 26, v.s * 9);
  },
  drawUnit(c, u, x, y, r) {
    G.Art.token(c, u.id, x, y, r, 'u');
    const n = G.Run.stars(u), s = Math.max(2, r * 0.105); // 能力の良さを点で表す
    for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x + (i - (n - 1) / 2) * s * 2.7, y + r + s * 2, s, 0, 7); c.fillStyle = '#ffb84d'; c.fill(); }
  },
  drawBattle(c, v, alpha) {
    const F = G.FieldView, b = F.battle;
    for (const o of b.list.slice().sort((p, q) => p.y - q.y)) {
      const l = F.lunge[o.id], x = v.x((o.px === undefined ? o.x : o.px + (o.x - o.px) * alpha) + (l ? l.dx : 0));
      const y = v.y((o.py === undefined ? o.y : o.py + (o.y - o.py) * alpha) + (l ? l.dy : 0)) + (o.speed ? Math.sin(F.clock * 7 + o.id) * 1.3 : 0), r = v.s * o.size * (o.side === 'u' ? 0.72 : 0.66);
      if (o.haste > 0) { c.beginPath(); c.arc(x, y, r + 4, 0, 7); c.fillStyle = 'rgba(255,211,77,.3)'; c.fill(); }
      G.Art.token(c, o.key, x, y, r, o.side);
      if (o.shield > 0) { c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.strokeStyle = '#9fd4ff'; c.lineWidth = 2; c.stroke(); }
      const w = Math.max(22, r * 1.9), hy = y - r - 7; c.fillStyle = '#0009'; c.fillRect(x - w / 2 - 1, hy - 1, w + 2, 6);
      c.fillStyle = o.side === 'u' ? '#6fdc9b' : '#ff7189'; c.fillRect(x - w / 2, hy, w * Math.max(0, o.hp / o.max), 4);
    }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const f of F.fx) {
      const p = f.t / f.life; c.globalAlpha = 1 - p * p;
      if (f.k === 'num') { c.font = '700 ' + (f.big ? 19 : 14) + 'px "Hiragino Sans",sans-serif'; c.lineWidth = 3; c.strokeStyle = '#0a1220'; const y = v.y(f.y) - p * 20; const x = Math.max(44, Math.min(F.w - 44, v.x(f.x))); c.strokeText(f.n, x, y); c.fillStyle = f.col; c.fillText(f.n, x, y); }
      else if (f.k === 'shot') { c.beginPath(); c.arc(v.x(f.x + (f.tx - f.x) * p), v.y(f.y + (f.ty - f.y) * p), 4, 0, 7); c.fillStyle = f.col; c.globalAlpha = 1; c.fill(); }
      else if (f.k === 'ring') { c.beginPath(); c.arc(v.x(f.x), v.y(f.y), f.r * v.s * (0.4 + 0.6 * p), 0, 7); c.strokeStyle = f.col; c.lineWidth = 3; c.stroke(); }
      else { c.beginPath(); c.arc(v.x(f.x + f.vx * f.t), v.y(f.y + f.vy * f.t), 5 * (1 - p), 0, 7); c.fillStyle = f.col; c.fill(); }
      c.globalAlpha = 1;
    }
  }
};
