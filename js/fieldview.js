// 戦場の見た目と、ドラッグでの配置(横画面。左が城門、右から敵が来る)
var G = globalThis.G || (globalThis.G = {});
G.FieldView = {
  BENCH: 52, padL: 0, padR: 0, padB: 0, fx: [], shake: 0, clock: 0, drag: null, hidden: new Set(), battle: null, lunge: {}, hurt: {},
  RANK: { S: '#ffd84a', A: '#ff9d6b', B: '#9fd4ff', C: '#e2dccd', D: '#b3aa9a' },
  FONT: 'DotJP,"Hiragino Sans",sans-serif',

  init(cv) {
    const F = G.FieldView; F.cv = cv; F.c = cv.getContext('2d'); F.resize();
    cv.addEventListener('pointerdown', e => {
      if (F.drag) return; const [x, y] = G.local(e, cv); if (F.battle) { F.focusAt(x, y); const o = F.battle.list.find(q => q.id === F.focus), w = o && o.uid && G.run.units.find(q => q.uid === o.uid); clearTimeout(F.press); if (w) F.press = setTimeout(() => F.onHold(w), 450); return; } const u = F.unitAt(x, y); if (!u) return;
      F.drag = { u, x, y, sx: x, sy: y, moved: false, pid: e.pointerId };
      const d = F.drag; d.timer = setTimeout(() => { if (F.drag === d && !d.moved) { d.held = true; F.onHold(u); } }, 450); // 長押しで刻印の説明
      try { cv.setPointerCapture(e.pointerId); } catch (er) { /* 古い端末 */ }
    });
    cv.addEventListener('pointermove', e => { const d = F.drag; if (!d || d.pid !== e.pointerId) return; [d.x, d.y] = G.local(e, cv); if (Math.hypot(d.x - d.sx, d.y - d.sy) > 8) d.moved = true; });
    cv.addEventListener('pointerup', e => { clearTimeout(F.press); const d = F.drag; if (!d || d.pid !== e.pointerId) return; F.drag = null; clearTimeout(d.timer); if (d.held) { F.onRelease(); return; }
      const s = d.moved && F.stackAt(d.x, d.y, d.u); if (!d.moved) F.onTap(d.u); else if (s) F.onStack(s, d.u); else { const t = F.dropAt(d.x, d.y); if (t !== undefined) F.onDrop(d.u, t); } });
    cv.addEventListener('pointercancel', () => { clearTimeout(F.press); if (F.drag) clearTimeout(F.drag.timer); F.drag = null; F.onRelease(); });
  },
  // 戦闘中に味方を押すと、その攻撃範囲を見せる(もう一度押すと消える)
  focusAt(x, y) {
    const F = G.FieldView, v = F.view(); let best = null, bd = 34;
    for (const o of F.battle.list) if (o.side === 'u') { const d = Math.hypot(v.X(o.y) - x, v.Y(o.x) - y); if (d < bd) { bd = d; best = o.id; } }
    F.focus = best === F.focus ? null : best;
  },
  // 攻撃範囲の輪。size=本人の大きさ
  rangeRing(c, v, x, y, r) {
    const kx = Math.abs(v.X(1) - v.X(0)), ky = v.s; c.fillStyle = 'rgba(255,216,74,.10)'; c.beginPath(); c.ellipse(x, y, r * kx, r * ky, 0, 0, 7); c.fill();
    const n = Math.min(64, Math.round(r * 1.6) + 12); c.fillStyle = '#ffd84a'; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + G.FieldView.clock * 0.15; c.fillRect(Math.round(x + Math.cos(a) * r * kx - v.d), Math.round(y + Math.sin(a) * r * ky - v.d), v.d * 2, v.d * 2); }
  },
  resize() {
    const F = G.FieldView, p = F.cv.parentElement; if (!p.clientWidth || !p.clientHeight) return;
    if (F.w === p.clientWidth && F.h === p.clientHeight) return;
    F.w = p.clientWidth; F.h = p.clientHeight; F.cv.width = Math.round(F.w * G.dpr); F.cv.height = Math.round(F.h * G.dpr);
  },
  // 戦場の座標 → 画面の座標。X は進んだ距離、Y は列の位置から決まる。padL はカメラ部分をよける幅
  view() {
    const F = G.FieldView, h = F.battle ? F.h - F.padB : F.h - F.BENCH - F.padB, w = F.w - F.padL, span = 139 - G.Battle.EDGE;
    // 戦闘中は、敵の出る場所(EDGE)がちょうど画面の右端になるよう横に広げる
    const s = Math.min(h / 59, w / (F.battle ? span : 66)), sx = F.battle ? w / span : s;
    return { s, h, X: y => F.padL + (139 - y) * sx, Y: x => h / 2 + (x - 27) * s, d: G.Art.dot(s * 9.8 / 32, G.dpr) };
  },
  benchPos(i, n) { const F = G.FieldView, a = F.padL + 42, step = Math.min(50, (F.w - F.padR - a - 88) / Math.max(6, n)); return [a + step * (i + 0.5), F.h - F.padB - F.BENCH / 2, step]; },
  shownBench() { return G.Run.bench(G.run).filter(u => !G.FieldView.hidden.has(u.uid)); },
  // 仲間の絵の中央
  place(u) {
    const F = G.FieldView, v = F.view();
    if (u.pos !== null) { const p = G.Battle.cell(u.pos); return [v.X(p.y), v.Y(p.x)]; }
    const b = F.shownBench(), q = F.benchPos(b.indexOf(u), b.length); return [q[0], q[1]];
  },
  unitAt(x, y) {
    const F = G.FieldView; let best = null, bd = 34;
    for (const u of G.run.units) { if (F.hidden.has(u.uid)) continue; const p = F.place(u), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = u; } }
    return best;
  },
  // ドラッグ中の仲間 u を吸収させると、刻印の段階が上がる相手
  canStack(t, u) { return t !== u && !u.lock && !G.FieldView.hidden.has(t.uid) && G.Run.markPlan(t, u).kind === 'up'; },
  stackAt(x, y, u) { const F = G.FieldView; let best = null, bd = 27; for (const t of G.run.units) if (F.canStack(t, u)) { const p = F.place(t), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = t; } } return best; },
  dropAt(x, y) {
    const F = G.FieldView, v = F.view(); if (y > v.h) return null;
    let best, bd = v.s * 13; for (let i = 0; i < 12; i++) { const p = G.Battle.cell(i), d = Math.hypot(v.X(p.y) - x, v.Y(p.x) - y); if (d < bd) { bd = d; best = i; } }
    return best;
  },

  // 戦闘で起きたことを、光や数字に変える
  absorb(events) {
    const F = G.FieldView, A = G.Audio, far = ['arrow', 'shot', 'magic'];
    for (const e of events) {
      if (e.k === 'hit') {
        const magic = e.kind === 'magic', big = e.kind === 'smash';
        const toxic = e.kind === 'venom' || e.kind === 'dot'; F.fx.push({ k: 'num', x: e.x - 5, y: e.y + (Math.random() - 0.5) * 6, n: e.n, t: 0, life: 0.6, col: toxic ? '#8bea4a' : e.side === 'u' ? '#ff9aa8' : e.crit ? '#ffd84a' : '#ffffff', big: e.crit });
        if (far.includes(e.kind)) F.fx.push({ k: 'shot', x: e.fx, y: e.fy, tx: e.x, ty: e.y, t: 0, life: 0.16, magic, col: e.side === 'u' ? '#ff8f70' : '#fff0c0' });
        if (toxic) continue;
        F.lunge[e.from] = { t: 0.2, dy: far.includes(e.kind) ? 0 : Math.sign(e.y - e.fy) * 2, cut: !far.includes(e.kind) }; if (!F.hurt[e.to]) F.hurt[e.to] = 0.3;
        A.play(magic || big ? 'fire' : far.includes(e.kind) ? 'arrow' : 'melee');
        if (big) F.shake = Math.max(F.shake, e.side === 'u' ? 0.5 : 0.22);
      } else if (e.k === 'heal') { F.fx.push({ k: 'num', x: e.x - 6, y: e.y, n: '+' + e.n, t: 0, life: 0.7, col: '#7fe884' }); A.play('heal'); }
      else if (e.k === 'area') F.fx.push({ k: 'ring', x: e.x, y: e.y, r: e.r, t: 0, life: 0.3, col: e.side !== 'u' ? '#ff5a68' : e.magic ? '#d79bff' : '#ffb84d' });
      else if (e.k === 'song') { F.fx.push({ k: 'ring', x: e.x, y: e.y, r: 46, t: 0, life: 0.7, col: '#e86ad0' }, { k: 'ring', x: e.x, y: e.y, r: 28, t: 0, life: 0.7, col: '#ffe27a' }); A.play('bell'); }
      else if (e.k === 'bolt') { F.fx.push({ k: 'thrust', x: e.x, y: e.y, tx: e.tx, ty: e.ty, t: 0, life: 0.25, col: e.soft ? '#d79bff' : '#8fd8ff' }); if (!e.soft) A.play('fire'); }
      else if (e.k === 'miss' || e.k === 'block') F.fx.push({ k: 'num', x: e.x - 6, y: e.y, n: e.k === 'miss' ? 'はずれ' : '防いだ', t: 0, life: 0.6, col: e.k === 'miss' ? '#c9bfd6' : '#8fd0ff' });
      else if (e.k === 'power') F.fx.push({ k: 'ring', x: e.x, y: e.y, r: 10, t: 0, life: 0.4, col: '#ff9a4a' });
      else if (e.k === 'push') F.fx.push({ k: 'thrust', x: e.x, y: e.y + 9, tx: e.x, ty: e.y, t: 0, life: 0.25, col: '#ffffff' });
      else if (e.k === 'burst') F.fx.push({ k: 'ring', x: e.x, y: e.y, r: e.r, t: 0, life: 0.4, col: e.col });
      else if (e.k === 'meteor') F.fx.push({ k: 'beam', x: e.x, y: e.y, t: 0, life: 0.35, col: '#ff8a2e' }, { k: 'ring', x: e.x, y: e.y, r: 9, t: 0, life: 0.45, col: '#ffcf4a' });
      else if (e.k === 'stun') F.fx.push({ k: 'num', x: e.x, y: e.y, n: '気絶', t: 0, life: 0.6, col: '#ffe27a' });
      else if (e.k === 'cast') F.lunge[e.from] = { t: 0.2, dy: 0 };
      else if (e.k === 'shield') F.fx.push({ k: 'ring', x: e.x, y: e.y, r: e.all ? 26 : 9, t: 0, life: 0.4, col: '#7fc4ff' });
      else if (e.k === 'thrust') F.fx.push({ k: 'thrust', x: e.x, y: e.y, tx: e.tx, ty: e.ty, t: 0, life: 0.2 });
      else if (e.k === 'revive' || e.k === 'call') F.fx.push({ k: 'ring', x: e.x, y: e.y, r: 20, t: 0, life: 0.5, col: e.k === 'call' ? '#93c04e' : '#ffd84a' });
      else if (e.k === 'die') { A.play('die'); F.fx.push({ k: 'gone', x: e.x, y: e.y, key: e.key, side: e.side, t: 0, life: 0.55 }); if (e.size > 14) { F.shake = 1; A.play('fire'); for (const r of [14, 26, 40]) F.fx.push({ k: 'ring', x: e.x, y: e.y, r, t: 0, life: 0.6, col: r === 26 ? '#ffffff' : '#ffd84a' }); }
        // 1.2秒以内に続けて倒すと連続撃破
        if (e.side === 'e') { const t = F.battle ? F.battle.t : 0; F.combo = t - (F.comboAt || -9) < 1.2 && t >= F.comboAt ? F.combo + 1 : 1; F.comboAt = t; if (F.combo >= 3) F.comboShow = { n: F.combo, t: 1 }; } for (let i = 0; i < 8; i++) { const a = i * 0.785; F.fx.push({ k: 'puff', x: e.x, y: e.y, vx: Math.cos(a) * 15, vy: Math.sin(a) * 15, t: 0, life: 0.4, col: i % 2 ? '#f6efdf' : '#a99bb8' }); } }
      else if (e.k === 'pass') { A.play('pass'); F.shake = 1; F.fx.push({ k: 'num', x: e.x, y: 116, n: '突破された', t: 0, life: 1, col: '#ff7d93', big: true }); }
    }
    if (F.fx.length > 160) F.fx.splice(0, F.fx.length - 160);
  },
  update(dt) {
    const F = G.FieldView; F.clock += dt; F.shake = Math.max(0, F.shake - dt * 2.5);
    F.fx = F.fx.filter(f => (f.t += dt) < f.life);
    if (F.comboShow && (F.comboShow.t -= dt) <= 0) F.comboShow = null;
    for (const k in F.hurt) if ((F.hurt[k] -= dt) <= 0) delete F.hurt[k];
    for (const k in F.lunge) if ((F.lunge[k].t -= dt) <= 0) delete F.lunge[k];
  },

  draw(alpha) {
    const F = G.FieldView, c = F.c; if (!F.w) return; const v = F.view();
    c.setTransform(G.dpr, 0, 0, G.dpr, 0, 0); c.imageSmoothingEnabled = false; c.fillStyle = F.scene().ground; c.fillRect(0, 0, F.w, F.h);
    c.save(); if (F.shake) c.translate(Math.round((Math.random() - 0.5) * 9 * F.shake), Math.round((Math.random() - 0.5) * 9 * F.shake));
    F.scenery(c, v);
    if (F.battle) F.drawBattle(c, v, alpha); else F.drawPrep(c, v);
    c.restore();
  },
  // 今のステージの色と飾り
  stageId() { return G.Run.stage(G.run).id; },
  scene() { return DATA.scenery[G.FieldView.stageId()]; },
  // 背景は小さなドット画として一度だけ描き、引き伸ばして使う
  scenery(c, v) {
    const F = G.FieldView, wood = F.stageId() === 'forest', d = wood ? G.Art.big(v.d) : v.d, H = F.battle ? F.h : v.h, id = [F.w, H, v.s, d, F.padL, F.stageId()].join();
    if (F.bgId !== id) { F.bg = document.createElement('canvas'); F.bg.width = Math.ceil(F.w / d); F.bg.height = Math.ceil(H / d); F.bgId = id; (wood ? G.Forest : F).paint(F.bg.getContext('2d'), F.bg.width, F.bg.height, y => Math.round(v.X(y) / d), x => Math.round(v.Y(x) / d)); }
    c.imageSmoothingEnabled = false; c.drawImage(F.bg, 0, 0, F.bg.width * d, F.bg.height * d);
    // 城門のかがり火(ドットの炎)
    const k = Math.floor(F.clock * 8);
    for (const q of [14.5, 41.5]) {
      const x = v.X(124), y = v.Y(q); c.globalAlpha = 0.16 + (k % 2) * 0.04; c.fillStyle = '#ffb84d'; for (const [w, h] of [[22, 10], [18, 16], [10, 22]]) c.fillRect(x - w * d / 2, y - h * d / 2, w * d, h * d); c.globalAlpha = 1;
      c.fillStyle = '#5c3b2a'; c.fillRect(x - d, y, 2 * d, 6 * d); c.fillStyle = '#ff8a2e'; c.fillRect(x - 2 * d, y - 3 * d, 4 * d, 4 * d); c.fillRect(x - d + (k % 3 - 1) * d, y - 5 * d, 2 * d, 2 * d); c.fillStyle = '#ffe27a'; c.fillRect(x - d, y - 2 * d, 2 * d, 3 * d);
    }
  },
  paint(c, w, h, X, Y) {
    const r = G.rng(2024), P = G.FieldView.scene(), px = (x, y, a, b, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), a, b); };
    px(0, 0, w, h, P.ground);
    for (let i = 0; i < w * h / 26; i++) px(r.next() * w, r.next() * h, 1 + r.int(2), 1, r.next() < 0.5 ? P.spot[0] : P.spot[1]);
    // 魔物が来る土の道
    for (let x = 0; x < w; x++) { const m = Y(28) + Math.sin(x * 0.045) * 3, a = Math.round(h * 0.23 + Math.sin(x * 0.11) * 2 + r.int(2)); px(x, m - a, 1, a * 2, P.road[0]); px(x, m - a, 1, 1, P.road[1]); px(x, m + a - 1, 1, 1, P.road[2]); }
    for (let i = 0; i < w / 2; i++) px(r.next() * w, Y(28) + (r.next() - 0.5) * h * 0.4, 1 + r.int(3), 1, r.next() < 0.5 ? P.road[3] : P.road[4]);
    // 草むらと花
    for (let i = 0; i < w / 5; i++) { const x = r.next() * w, y = r.next() * h; if (Math.abs(y - Y(28)) < h * 0.27) continue; px(x, y, 1, 3, P.tuft[0]); px(x + 2, y + 1, 1, 2, P.tuft[0]); px(x + 1, y - 1, 1, 3, P.tuft[1]); if (r.next() < 0.35) px(x + 1, y - 2, 1, 1, r.pick(P.flower)); }
    // 森。奥(右)ほど深い
    const pic = (k, x, y) => { const s = G.Art.sprite(k); c.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height)); };
    for (let x = X(74); x < w + 20; x += 15) { const o = r.int(6); pic(P.tall, x + o, Y(1) + r.int(5)); }
    for (let x = X(120); x < X(74); x += 34) pic(P.low, x + r.int(12), Y(0) + r.int(3));
    for (let x = X(74); x < w + 20; x += 17) pic(P.tall, x + r.int(6), Y(57) + 24 + r.int(5));
    // 城壁。左端に縦に立つ
    const e = X(124.5); px(0, 0, e, h, '#8b8d99');
    for (let y = 0, k = 0; y < h; y += 6, k++) { px(0, y, e, 1, '#5f606e'); for (let x = (k % 2) * 6; x < e; x += 12) { px(x, y, 1, 6, '#5f606e'); px(x + 1, y + 1, Math.min(10, e - x - 1), 1, '#a4a6b2'); } }
    px(e, 0, 3, h, 'rgba(20,20,40,.35)'); for (let y = 0; y < h; y += 12) { px(e - 3, y, 6, 7, '#a4a6b2'); px(e - 3, y + 6, 6, 1, '#4b4c58'); px(e + 2, y, 1, 7, '#4b4c58'); }
    // 門と旗
    const g0 = Y(19), g1 = Y(37), a = X(136); px(a - 4, g0 - 5, e + 9 - a, g1 - g0 + 10, '#6d6e7c'); px(a - 4, g0 - 5, e + 9 - a, 1, '#b9bbc6'); px(e + 4, g0 - 5, 1, g1 - g0 + 10, '#3f404c'); px(a, g0, e + 2 - a, g1 - g0, '#6d4526');
    for (let y = g0; y < g1; y += 5) px(a, y, e + 2 - a, 1, '#4a2d1a'); px(e - 8, g0, 2, g1 - g0, '#f2b632'); px(e, g0, 2, g1 - g0, '#f2b632'); px(e - 5, (g0 + g1) / 2 - 2, 3, 4, '#ffe27a');
    for (const q of [7, 49]) { const y = Y(q), x = e - 22; px(x, y - 8, 14, 16, '#cf3b41'); px(x, y - 8, 14, 2, '#f2b632'); px(x, y + 6, 14, 2, '#8d2140'); px(x + 6, y - 4, 2, 8, '#f2b632'); px(x + 3, y - 1, 8, 2, '#f2b632'); }
  },
  text(c, s, x, y, size, col, align) { c.font = size + 'px ' + G.FieldView.FONT; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = '#1d1320'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); },

  drawPrep(c, v) {
    const F = G.FieldView, s = v.s, d = F.drag && F.drag.moved ? F.drag : null, over = d ? F.dropAt(d.x, d.y) : undefined;
    for (let i = 0; i < 12; i++) {
      const p = G.Battle.cell(i), x = Math.round(v.X(p.y) - 7.4 * s), y = Math.round(v.Y(p.x) - 6 * s), w = Math.round(14.8 * s), h = Math.round(12 * s);
      c.fillStyle = over === i ? 'rgba(255,216,74,.5)' : 'rgba(20,20,40,.22)'; c.fillRect(x, y, w, h);
      c.fillStyle = d ? '#ffd84a' : 'rgba(255,248,220,.6)'; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { c.fillRect(a ? x + w - 8 : x, b ? y + h - 2 : y, 8, 2); c.fillRect(a ? x + w - 2 : x, b ? y + h - 8 : y, 2, 8); }
    }
    // 控え
    c.fillStyle = over === null ? '#6b4030' : '#3a2433'; c.fillRect(-10, v.h, F.w + 20, F.h - v.h + 10); c.fillStyle = '#f2b632'; c.fillRect(-10, v.h, F.w + 20, 2);
    F.text(c, '控え', F.padL + 22, F.h - F.padB - F.BENCH / 2 + 1, 13, '#d9c3ae');
    const b = F.shownBench();
    for (let i = 0; i < Math.max(6, b.length); i++) { const q = F.benchPos(i, b.length), w = Math.min(44, q[2] - 4); c.fillStyle = i >= G.Run.maxBench(G.run) ? '#8d2140' : '#271826'; c.fillRect(Math.round(q[0] - w / 2), v.h + 6, w, F.BENCH - 10); }
    // 上級から上は、枠の色で区別する(上級=金)
    for (const u of G.run.units) if (u.grade && !F.hidden.has(u.uid) && !(d && d.u === u)) { const p = F.place(u), n = b.length, w = u.pos !== null ? Math.round(14.8 * s) - 4 : Math.min(44, F.benchPos(0, n)[2] - 4), h = u.pos !== null ? Math.round(12 * s) - 4 : F.BENCH - 10; c.strokeStyle = DATA.grades[u.grade].color; c.lineWidth = 2; c.strokeRect(Math.round(p[0] - w / 2) + 1, Math.round(u.pos !== null ? p[1] - h / 2 : v.h + 6) + 1, w - 2, h - 2); }
    for (const u of G.run.units.slice().sort((p, q) => (p.pos === null ? 9 : p.pos % 4) - (q.pos === null ? 9 : q.pos % 4))) if (!F.hidden.has(u.uid) && !(d && d.u === u)) { const p = F.place(u); if (u.pos !== null) F.drawUnit(c, u, p[0], p[1] + 4.8 * s, v.d); else F.drawUnit(c, u, p[0], v.h + F.BENCH - 9, G.Art.dot(34 / 32, G.dpr)); }
    if (d) F.drawStack(c, v, d.u); F.drawAllMarks(c, v, d && d.u);
    Object.values(DATA.rows).forEach((n, i) => F.text(c, n, v.X(82 + i * 16), Math.max(8, v.Y(1.6)), 12, '#fff6dc'));
    F.text(c, '出撃 ' + G.Run.field(G.run).filter(u => !F.hidden.has(u.uid)).length + '/' + G.Run.maxField(G.run), F.w - F.padR - 8, 14, 14, '#ffd84a', 'right');
    F.drawInfo(c, v);
    F.drawFx(c, v);
    if (d) { const r = G.Battle.range(d.u, G.run); c.save(); c.beginPath(); c.rect(0, 0, F.w, v.h); c.clip(); F.rangeRing(c, v, d.x, d.y, r); c.restore(); F.drawUnit(c, d.u, d.x, d.y + 4, v.d); F.text(c, '攻撃範囲 ' + r, Math.max(50, Math.min(F.w - 50, d.x)), Math.max(12, d.y - 40), 13, '#ffd84a'); }
  },
  drawUnit(c, u, x, y, d) {
    const F = G.FieldView, k = G.Run.rank(u), n = G.Figures.size(u.id), side = 14 * d + (n - 32) * d * 0.3; G.Art.stand(c, u.id, x, y, d, Math.floor(F.clock * 2 + u.uid * 0.5) % 2, 'u');
    F.text(c, k, x + side, y - 5, 12, F.RANK[k]);
    F.aura(c, G.Run.awakened(u).length, x, y, d);
    if (u.lv > 1) F.text(c, String(u.lv), x - side, y - 5, 12, '#ffffff');
  },
  // 刻印の印と段階を、足元に並べる。tight=せまい所では数字を印に重ねる
  drawMarks(c, u, x, y, tight) {
    const F = G.FieldView, m = u.marks || [], z = m.length < 3 && (u.pos !== null || F.battle) ? 16 : 11, bench = u.pos === null && !F.battle, w = tight ? (bench ? 13 : 17) : bench ? 27 : F.battle ? (z === 16 ? 40 : 31) : z === 16 ? 38 : 27, a = x - (m.length - 1) * w / 2;
    m.forEach((q, i) => { const n = DATA.roman[q.lv], col = q.lv === 5 ? '#ffd84a' : '#ffffff', X = a + i * w; if (tight) { G.Art.draw(c, 'mk_' + q.id, X, y, bench ? 11 : 13); F.text(c, n, X, y + (bench ? 7 : 9), bench ? 9 : 11, col); } else { const o = z === 16 ? 2 : 0; G.Art.draw(c, 'mk_' + q.id, X - 7 - o, y + o, z); F.text(c, n, X + o / 2, y + 1 + o, z === 16 ? 13 : 11, col, 'left'); } });
  },
  drawAllMarks(c, v, skip) { const F = G.FieldView; for (const u of G.run.units) if (u.marks && u !== skip && !F.hidden.has(u.uid)) { const p = F.place(u); if (u.pos !== null) F.drawMarks(c, u, p[0], p[1] + 4.8 * v.s + 5, u.marks.length > 3); else F.drawMarks(c, u, p[0] - (u.marks.length > 1 ? 0 : 5), v.h + 13, u.marks.length > 1); }
    // 「昇格!」は、ほかの印に隠れないよう最後に、Lvと素質の間へ重ねる
    if (Math.floor(F.clock * 3) % 3) for (const u of G.run.units) if (u !== skip && !F.hidden.has(u.uid) && G.Run.canPromote(u)) { const p = F.place(u); F.text(c, '昇格!', p[0], u.pos !== null ? p[1] + 4.8 * v.s - 6 : v.h + F.BENCH - 24, 12, '#ffd84a'); } },
  // 重ねると刻印の段階が上がる相手を光らせる
  drawStack(c, v, u) {
    const F = G.FieldView, k = 0.5 + 0.5 * Math.sin(F.clock * 8); for (const t of G.run.units) if (F.canStack(t, u)) { const p = F.place(t), field = t.pos !== null, r = field ? 6.4 * v.s : 20, q = G.Run.markPlan(t, u);
      c.globalAlpha = 0.25 + 0.3 * k; c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(p[0], p[1], r + 3 * k, 0, 7); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#ffd84a'; c.lineWidth = 3; c.stroke(); G.Art.stand(c, t.id, p[0], field ? p[1] + 4.8 * v.s : v.h + F.BENCH - 9, field ? v.d : G.Art.dot(34 / 32, G.dpr), 0, 'u');
      F.text(c, DATA.marks[q.id].name + ' ' + DATA.roman[q.lv], Math.max(34, Math.min(F.w - 40, p[0])), Math.max(10, p[1] - r - 5), 12, '#ffd84a'); }
  },
  // 刻印の段階が上がったときの大きな文字
  pop(u, text, gold) { const F = G.FieldView, p = F.place(u); F.fx.push({ k: 'pop', x: 0, y: 0, sx: p[0], sy: p[1] - 30 - 26 * F.fx.filter(f => f.k === 'pop').length, n: text, gold, t: 0, life: 1.7 }); },
  // 気絶=星、盲目=黒い目、毒=緑のしずく
  drawStatus(c, o, x, top, v) {
    const F = G.FieldView, d = Math.max(1, v.d), px = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(a), Math.round(b), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }; let at = x - ((o.blind > 0) + !!(o.venom || o.dot) - 1) * 8 * d;
    if (o.stun > 0) for (let i = 0; i < 3; i++) { const a = F.clock * 5 + i * 2.094, X = x + Math.cos(a) * 11 * d, Y = top + Math.sin(a) * 3 * d; px(X - 3 * d, Y - d, 6 * d, 2 * d, '#1d1320'); px(X - d, Y - 3 * d, 2 * d, 6 * d, '#1d1320'); px(X - 2 * d, Y - d / 2, 4 * d, d, '#ffe45c'); px(X - d / 2, Y - 2 * d, d, 4 * d, '#ffe45c'); }
    const Y = top - 13 * d;
    if (o.blind > 0) { px(at - 7 * d, Y - 2 * d, 14 * d, 5 * d, '#ffffff'); px(at - 5 * d, Y - 4 * d, 10 * d, 9 * d, '#ffffff'); px(at - 6 * d, Y - d, 12 * d, 3 * d, '#14101c'); px(at - 4 * d, Y - 3 * d, 8 * d, 7 * d, '#14101c'); px(at - d, Y - d, 3 * d, 3 * d, '#ffffff'); px(at, Y, d, d, '#14101c'); at += 16 * d; }
    if (o.venom || o.dot) { px(at - 4 * d, Y - 2 * d, 8 * d, 7 * d, '#17300c'); px(at - 2 * d, Y - 5 * d, 4 * d, 4 * d, '#17300c'); px(at - 3 * d, Y - d, 6 * d, 5 * d, '#8bea4a'); px(at - d, Y - 4 * d, 2 * d, 4 * d, '#8bea4a'); px(at - 2 * d, Y, d, 2 * d, '#e6ffd0'); }
  },
  // 覚醒した仲間は、足元から光の粒が立ちのぼる
  aura(c, n, x, y, d) {
    const col = ['#ffe27a', '#7fe8ff', '#ff9af0'][n - 1]; if (!n) return; c.fillStyle = col;
    for (let i = 0; i < 3 + n * 2; i++) { const p = (G.FieldView.clock * 0.7 + i * 0.37) % 1, a = i * 2.4; c.globalAlpha = 1 - p; c.fillRect(Math.round(x + Math.cos(a) * 13 * d), Math.round(y - p * 26 * d), 2 * d, 3 * d); } c.globalAlpha = 1;
  },
  // 右の空いた場所に、陣営ボーナスを並べる
  drawInfo(c, v) {
    const F = G.FieldView, x = F.w - F.padR - 8; let y = 34;
    for (const f of G.Battle.factions(G.Run.field(G.run).filter(u => !F.hidden.has(u.uid)))) { const d = DATA.factions[f.id]; F.text(c, d.name + ' ' + f.n + (f.next ? '/' + f.next.n : ''), x, y, 13, f.step ? d.color : '#a99bb0', 'right'); y += 17; }
  },
  // 召喚された場所に金の光とコインを出す
  welcome(u) {
    if (u.pos === null) return; const p = G.Battle.cell(u.pos), F = G.FieldView;
    F.fx.push({ k: 'beam', x: p.x, y: p.y, t: 0, life: 0.7 });
    for (let i = 0; i < 9; i++) F.fx.push({ k: 'coin', x: p.x, y: p.y, vx: (Math.random() - 0.5) * 130, vy: -90 - Math.random() * 110, t: 0, life: 0.8 });
  },
  drawBattle(c, v, alpha) {
    const F = G.FieldView, b = F.battle, bars = [], fo = b.list.find(o => o.id === F.focus); if (fo) F.rangeRing(c, v, v.X(fo.y), v.Y(fo.x), fo.range);
    for (const o of b.list.slice().sort((p, q) => p.x - q.x)) {
      const l = F.lunge[o.id], seen = o.py !== undefined, wy = (seen ? o.py + (o.y - o.py) * alpha : o.y) + (l ? l.dy : 0), wx = seen ? o.px + (o.x - o.px) * alpha : o.x;
      const x = v.X(wy), y = v.Y(wx) + v.s * 4, move = seen && Math.abs(o.y - o.py) + Math.abs(o.x - o.px) > 0.05;
      const f = l ? 2 : Math.floor(F.clock * (move ? 7 : 2) + o.id * 0.5) % 2, n = G.Figures.size(o.key);
      if (o.shield > 0) { c.fillStyle = 'rgba(127,196,255,.75)'; const w = 13 * v.d; c.fillRect(x - w, y - v.d * 2, w * 2, v.d * 4); }
      const D = o.tiny > 0 ? v.d * 0.62 : v.d; const top = G.Art.stand(c, o.key, x, y, D, f, o.side, F.hurt[o.id] > 0.2); if (l && l.cut) F.slash(c, x, y, D, l, o.side); if (o.wake) F.aura(c, o.wake, x, y, v.d); if (o.dot || o.venom) { c.fillStyle = '#9be84a'; for (let i = 0; i < 3; i++) c.fillRect(Math.round(x + (i * 6 - 6) * v.d), Math.round(y - (4 + (F.clock * 12 + i * 5) % 14) * v.d), 2 * v.d, 2 * v.d); } if (o.slow > 0) { c.fillStyle = '#8fd8ff'; for (let i = -1; i < 2; i++) c.fillRect(Math.round(x + i * 6 * v.d), Math.round(y - v.d), 3 * v.d, v.d * 2); } bars.push([o, x, G.Art.images[o.key] ? top - 7 : y - n * D * 0.98 - 3, n * v.d, y]);
    }
    for (const [o, x, y, w0] of bars) { const w = Math.round(Math.min(90, w0 * 0.72)), X = Math.round(x - w / 2), Y = Math.max(4, Math.round(y)); c.fillStyle = '#1d1320'; c.fillRect(X - 2, Y - 2, w + 4, 7); c.fillStyle = '#5a4560'; c.fillRect(X, Y, w, 3); c.fillStyle = o.side === 'u' ? '#62d66b' : '#ff5a68'; c.fillRect(X, Y, Math.ceil(w * Math.max(0, o.hp / o.max)), 3); }
    for (const [o, x, y, , foot] of bars) { if (o.side === 'e') F.drawStatus(c, o, x, Math.max(24, y), v); else if (o.uid) { const u = G.run.units.find(q => q.uid === o.uid); if (u && u.marks) F.drawMarks(c, u, x, foot - 1, u.marks.length > 3); } }
    for (const [o, x, y] of bars) if (o.elite) F.text(c, o.elite, x, Math.max(14, y - 10), 11, '#ffd84a');
    F.drawFx(c, v);
    if (F.comboShow) { const p = F.comboShow.t; c.globalAlpha = Math.min(1, p * 3); F.text(c, F.comboShow.n + '連続撃破!', F.padL + (F.w - F.padL) * 0.5, v.h * 0.16, 22 + Math.min(10, F.comboShow.n) + (p > 0.85 ? 6 : 0), '#ffd84a'); c.globalAlpha = 1; }
  },
  // 武器の軌跡。前へ向かって、弧を描く白い光
  slash(c, x, y, d, l, side) {
    const p = 1 - l.t / 0.2, s = side === 'e' ? -1 : 1; for (let i = 0; i < 7; i++) { const a = -1.25 + (p * 1.1 + i / 7) * 1.25, n = (i > 3 ? 3 : 2) * d; if (a > 1) continue; c.globalAlpha = 0.35 + i * 0.09; c.fillStyle = i > 4 ? '#ffffff' : '#ffe9a8'; c.fillRect(Math.round(x + s * Math.cos(a) * 21 * d - n / 2), Math.round(y - 15 * d + Math.sin(a) * 17 * d - n / 2), n, n); } c.globalAlpha = 1;
  },
  drawFx(c, v) {
    const F = G.FieldView, d = v.d, sq = (x, y, n, col) => { c.fillStyle = col; c.fillRect(Math.round(x - n * d / 2), Math.round(y - n * d / 2), n * d, n * d); };
    for (const f of F.fx) {
      if (f.k === 'pop') { const q = f.t / f.life, k = Math.min(1, f.t * 7), size = (f.gold ? 30 : 25) * (1.5 - 0.5 * k); c.globalAlpha = q > 0.75 ? (1 - q) * 4 : 1; F.text(c, f.n, Math.max(90, Math.min(F.w - 90, f.sx)), Math.max(22, f.sy - q * 14), size, f.gold ? '#ffd84a' : '#ffffff'); c.globalAlpha = 1; continue; }
      const p = f.t / f.life, x = v.X(f.y), y = v.Y(f.x); c.globalAlpha = p > 0.7 ? (1 - p) / 0.3 : 1;
      if (f.k === 'gone') { if (Math.floor(f.t * 18) % 2 === 0) { c.globalAlpha = 1; G.Art.stand(c, f.key, x, y + v.s * 4, v.d, 0, f.side, f.t < 0.12); } }
      else if (f.k === 'num') F.text(c, f.n, Math.max(F.padL + 48, Math.min(F.w - 30, x)), Math.max(10, y - p * 18), f.big ? 20 : 14, f.col);
      else if (f.k === 'shot') { const a = v.X(f.y + (f.ty - f.y) * p), b = v.Y(f.x + (f.tx - f.x) * p); if (f.magic) { sq(a, b, 6, '#2e8fc0'); sq(a, b, 3, '#e6fdff'); } else { const g = Math.sign(v.X(f.ty) - x) || 1; c.fillStyle = f.col; c.fillRect(Math.round(a - 5 * d), Math.round(b), 10 * d, d); sq(a + g * 5 * d, b, 3, '#c8d2de'); } }
      else if (f.k === 'ring') { const R = f.r * v.s * (0.4 + 0.6 * p); for (let i = 0; i < 16; i++) sq(x + Math.cos(i * 0.3927) * R, y + Math.sin(i * 0.3927) * R * 0.8, 3, f.col); }
      else if (f.k === 'thrust') { const X2 = v.X(f.ty), Y2 = v.Y(f.tx); for (let i = 0; i <= 10; i++) sq(x + (X2 - x) * i / 10, y + (Y2 - y) * i / 10, p < 0.5 ? 3 : 2, f.col || '#fff0b8'); }
      else if (f.k === 'beam') { const w = Math.round(12 * v.s * (1 - p * 0.7)), b = y + 6 * v.s; c.globalAlpha *= 0.55; c.fillStyle = '#ffd84a'; c.fillRect(Math.round(x - w / 2), 0, w, b); c.fillStyle = '#fff6c8'; c.fillRect(Math.round(x - w / 4), 0, Math.round(w / 2), b); }
      else if (f.k === 'coin') { const a = x + f.vx * f.t, b = y + f.vy * f.t + 260 * f.t * f.t, w = [4, 3, 1, 3][Math.floor(f.t * 14) % 4]; c.fillStyle = '#8a5a10'; c.fillRect(Math.round(a - (w + 2) * d / 2), Math.round(b - 3 * d), (w + 2) * d, 6 * d); c.fillStyle = '#ffd84a'; c.fillRect(Math.round(a - w * d / 2), Math.round(b - 2 * d), w * d, 4 * d); }
      else sq(v.X(f.y + f.vy * f.t), v.Y(f.x + f.vx * f.t), p < 0.5 ? 4 : 2, f.col);
      c.globalAlpha = 1;
    }
  }
};
