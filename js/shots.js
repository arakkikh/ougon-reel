// 飛び道具の見た目。ダメージの計算はもう終わっていて、ここでは「構える→飛ぶ→当たる」に合わせて、数字・体力・倒れる動きを見せる時を遅らせるだけ
var G = globalThis.G || (globalThis.G = {});
(function () {
  const INK = '#1d1320', F = () => G.FieldView;
  // 色: [ふち, 中, 明るい所]
  const C = { wood: ['#5a3416', '#a8692f', '#ffffff'], steel: ['#3a4456', '#8fa3bd', '#ffffff'], gold: ['#a8630c', '#ffd84a', '#fffbe0'], blue: ['#1f5fae', '#4fc0ff', '#eafcff'], sage: ['#3f46b8', '#8f9cff', '#f0f2ff'], curse: ['#5a1f8a', '#b85cff', '#f7dcff'], heal: ['#1f7a3a', '#6fe884', '#f0fff0'], fire: ['#a8380c', '#ff9a3a', '#fff0b0'], red: ['#7a1020', '#ff4a50', '#ffe0d0'], jest: ['#a02060', '#ff6ab0', '#fff0c0'] };
  // kind: arrow=矢 / orb=光の玉 / ball=弾。arc=弧の高さ / fast=速さ / fat=太さ
  const S = {
    yumi: { kind: 'arrow', c: C.wood, arc: 0.2, fast: 150 }, ranger: { kind: 'arrow', c: C.wood, arc: 0.16, fast: 165 }, crossbow: { kind: 'arrow', c: C.steel, arc: 0, fast: 215, fat: 1 }, longbow: { kind: 'arrow', c: C.steel, arc: 0, fast: 215, fat: 1, long: 3 }, marksman: { kind: 'arrow', c: C.gold, arc: 0, fast: 200, glow: 1 },
    gunner: { kind: 'ball', c: C.fire, arc: 0, fast: 230, r: 1 }, cannoneer: { kind: 'ball', c: C.steel, arc: 0.16, fast: 150, r: 3 },
    mahou: { kind: 'orb', c: C.blue, arc: 0, fast: 125, r: 3 }, arcanist: { kind: 'orb', c: C.sage, arc: 0, fast: 130, r: 3 }, archsage: { kind: 'orb', c: C.sage, arc: 0, fast: 135, r: 4 }, hexer: { kind: 'orb', c: C.curse, arc: 0.1, fast: 115, r: 3 }, archhexer: { kind: 'orb', c: C.curse, arc: 0.1, fast: 115, r: 4 }, healer: { kind: 'orb', c: C.heal, arc: 0, fast: 130, r: 2 }, bishop: { kind: 'orb', c: C.gold, arc: 0, fast: 130, r: 3 },
    jester: { kind: 'ball', c: C.jest, arc: 0.24, fast: 130, r: 2 },
    foeArrow: { kind: 'arrow', c: C.red, arc: 0.12, fast: 150 }, foeOrb: { kind: 'orb', c: C.red, arc: 0, fast: 120, r: 3 }, foeBig: { kind: 'orb', c: C.red, arc: 0, fast: 110, r: 5 }
  };
  // 絵の中の、弓・杖・筒の先の場所
  const TIP = { yumi: [36, 35], crossbow: [38, 35], longbow: [38, 33], ranger: [36, 34], marksman: [38, 35], gunner: [38, 35], cannoneer: [40, 37], mahou: [31, 29], hexer: [31, 26], archhexer: [36, 27], healer: [31, 26], bishop: [32, 22], arcanist: [31, 28], archsage: [29, 24], doukeshi: [32, 26], ferret: [33, 31], ringmaster: [34, 31], trickster: [35, 33], illusionist: [31, 28], slinger: [34, 39], shaman: [32, 33], bandit: [35, 36], ghost: [32, 36], imp: [33, 35], watcher: [30, 27], voidking: [50, 38], dragon: [57, 29], spider: [56, 44] };
  // 弓の [弦のx, 上端, 下端, 矢の高さ]
  const BOW = { yumi: [31, 29, 42, 35], crossbow: [33, 32, 40, 35], longbow: [30, 20, 46, 33], ranger: [31, 27, 42, 35], marksman: [31, 25, 46, 35], slinger: [31, 34, 45, 39], bandit: [33, 32, 41, 36] };
  const EXTRA = { proc: 1, dot: 1, venom: 1, thorns: 1 };

  const M = G.Shots = {
    list: [], pend: {}, linger: new Map(), gone: new Set(), seen: new Map(), at: {}, casting: {}, felt: {}, MAX: 70,
    reset() { M.list = []; M.pend = {}; M.linger = new Map(); M.gone = new Set(); M.seen = new Map(); M.at = {}; M.casting = {}; M.felt = {}; G.Motion.reset(); },
    // 遠くから攻撃する者の弾の種類。近くで戦う者は null
    style(o) {
      if (!o) return null;
      if (o.side === 'e') return o.key === 'spider' ? S.foeBig : o.S.magic ? (o.size > 14 ? S.foeBig : S.foeOrb) : o.range > 30 ? (o.key === 'slinger' || o.key === 'bandit' ? S.foeArrow : S.foeOrb) : null;
      if (S[o.key]) return S[o.key]; const u = DATA.units[o.key]; return u && u.line === 'jester' ? S.jester : null;
    },
    few() { return G.calm || M.list.length > 12 || F().fx.length > 80; }, // 小さな光を減らすか
    // 画面に見せる体力。まだ当たっていない分は減らさない
    hp(o) { return Math.max(0, Math.min(o.max, o.hp + (M.pend[o.id] || 0))); },
    // 毒や気絶は、それを運ぶ弾が当たってから見せる
    feels(o, k) {
      const id = o.id + k; if (k === 'venom' || k === 'dot' ? !o[k] : !(o[k] > 0)) { delete M.felt[id]; return false; }
      if (M.felt[id] === undefined) M.felt[id] = M.n || 0; return !M.list.some(s => s.to === o.id && s.num <= M.felt[id]);
    },
    // まだ立っているように見せる仲間や敵(とどめの弾が飛んでいる途中)
    shown(b) { return M.linger.size ? b.list.concat([...M.linger.values()].filter(o => !b.list.includes(o))) : b.list; },

    // ---- 戦闘で起きたことを受け取る ----
    take(b, events) {
      for (const o of b.list) M.seen.set(o.id, o);
      for (let i = 0; i < events.length;) {
        const a = events[i].act; let j = i + 1; if (a === undefined) { M.release(events[i]); i = j; continue; }
        while (j < events.length && events[j].act === a) j++;
        M.group(M.seen.get(a), events.slice(i, j)); i = j;
      }
    },
    // 1回の行動で起きたことをまとめて、弾に乗せる
    group(A, list) {
      G.Motion.hit(A, list); const st = M.style(A), heal = list.some(e => e.k === 'cast'); let cur = null, blast = null;
      if (st || heal) { M.casting[A.id] = 0.28; F().lunge[A.id] = { t: 0.16, dy: 0 }; }
      for (const e of list) {
        if (heal && e.k === 'heal') { const s = M.add(A, { st: { kind: 'orb', c: A.side === 'e' ? C.fire : C.heal, arc: 0.3, fast: 120, r: 2 }, to: e.to, heal: 1 }); M.attach(s, e); continue; }
        if (e.k === 'area' && st) { blast = cur = M.add(A, { st, to: e.to, wx: e.x, wy: e.y, blast: 1 }); M.attach(cur, e); continue; }
        if (e.k === 'bolt') { cur = M.add(A, { st: { kind: 'hop', c: e.soft ? C.curse : C.blue, zig: !e.soft, fast: 170, arc: 0 }, to: e.to, src: e.at, parent: cur }); continue; }
        if (e.tag === 'volley') cur = M.add(A, { st: st || S.yumi, to: e.to, wait: 0.11, second: 1 });
        else if ((e.k === 'hit' && !EXTRA[e.kind]) || (e.k === 'block' && !e.extra) || e.k === 'miss') cur = st ? blast || M.add(A, { st, to: e.to, dud: e.k !== 'hit' }) : null;
        if (cur) M.attach(cur, e); else M.release(e);
      }
    },
    add(A, s) {
      const o = M.seen.get(s.to), f = s.src !== undefined ? M.seen.get(s.src) : A, d = o && f ? Math.hypot(o.x - f.x, o.y - f.y) : 20;
      Object.assign(s, { from: A.id, side: A.side, key: A.key, fx: f ? f.x : A.x, fy: f ? f.y : A.y, t: -(s.wait || 0), life: Math.max(s.st.kind === 'hop' ? 0.09 : 0.15, Math.min(0.42, d / s.st.fast)), on: [], num: M.n = (M.n || 0) + 1 });
      if (!s.parent && s.st.kind !== 'hop') { const p = M.tip(A); if (p) { s.x0 = p[0]; s.y0 = p[1]; } if (!s.heal) G.Audio.play(s.st.kind === 'orb' ? 'cast' : 'arrow'); }
      M.list.push(s); if (M.list.length > M.MAX) M.land(M.list[0]); // 多すぎるときは、古い弾から当てる
      return s;
    },
    attach(s, e) {
      s.on.push(e); if (e.k === 'hit') M.pend[e.to] = (M.pend[e.to] || 0) + (e.real || 0); else if (e.k === 'heal') M.pend[e.to] = (M.pend[e.to] || 0) - e.n;
      else if (e.k === 'die' && M.seen.has(e.id)) M.linger.set(e.id, M.seen.get(e.id));
    },
    // 見せる。相手がもう倒れていたら、その分の数字は出さない
    release(e, s) {
      if (s && (e.k === 'hit' || e.k === 'heal')) M.pend[e.to] = e.k === 'hit' ? (M.pend[e.to] || 0) - (e.real || 0) : (M.pend[e.to] || 0) + e.n;
      if (e.k === 'revive') { M.gone.delete(e.id); M.linger.delete(e.id); }
      if (e.k === 'die') { M.gone.add(e.id); M.linger.delete(e.id); } else if (e.to !== undefined && M.gone.has(e.to)) return;
      F().show(e, s);
    },
    land(s) {
      const i = M.list.indexOf(s); if (i < 0) return; if (s.parent && M.list.includes(s.parent)) M.land(s.parent); M.list.splice(M.list.indexOf(s), 1);
      const out = M.gone.has(s.to) && !s.blast; M.path(s); if (s.x1 !== undefined) M.impact(s, out); for (const e of s.on) M.release(e, s);
    },
    update(dt) {
      for (const k in M.casting) if ((M.casting[k] -= dt) <= 0) delete M.casting[k];
      for (const s of M.list.slice()) { if (s.parent) { if (M.list.includes(s.parent)) continue; s.parent = null; } if ((s.t += dt) >= s.life) M.land(s); }
    },

    // ---- 位置 ----
    dirOf(side) { return side === 'e' ? -1 : 1; },
    // 弓や杖の先
    tip(o, raw) {
      const p = M.at[o.id]; if (!p) return null; const im = G.Art.images[o.key], t = raw || TIP[o.key]; if (!im || !t) return [p.x + 14 * p.q * M.dirOf(o.side), p.y - 14 * p.q];
      return [p.x + (t[0] - im.width / 2) * p.q * M.dirOf(o.side), p.y + (t[1] - im.width + 1) * p.q];
    },
    // 体の真ん中
    body(id) { const p = M.at[id]; return p ? [p.x, (p.y + p.top) / 2] : null; },
    // 出発点と、今の行き先を決める。行き先は相手を追いかける
    path(s) {
      const v = F().view(), hop = s.st.kind === 'hop';
      if (s.x0 === undefined) { const p = hop ? M.body(s.src) : null; s.x0 = p ? p[0] : v.X(s.fy); s.y0 = p ? p[1] : v.Y(s.fx); }
      const q = s.blast && s.wx !== undefined && !M.at[s.to] ? null : M.body(s.to); if (q) { s.x1 = q[0]; s.y1 = q[1]; } else if (s.x1 === undefined) { const o = M.seen.get(s.to); s.x1 = v.X(o ? o.y : s.wy || 0); s.y1 = v.Y(o ? o.x : s.wx || 0); }
      s.h = Math.min(v.h * 0.2, Math.abs(s.x1 - s.x0) * (s.st.arc || 0));
    },
    pos(s, p) { return [s.x0 + (s.x1 - s.x0) * p, s.y0 + (s.y1 - s.y0) * p - s.h * 4 * p * (1 - p)]; },

    // ---- 描く ----
    q() { return G.Art.big(F().view().d); },
    dot(c, x, y, n, col) { const q = M.unit; c.fillStyle = col; c.fillRect((Math.round(x / q) - (n >> 1)) * q, (Math.round(y / q) - (n >> 1)) * q, n * q, n * q); },
    disc(c, x, y, r, col) { const q = M.unit, X = Math.round(x / q), Y = Math.round(y / q); c.fillStyle = col; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r + r * 0.8 - j * j)); if (w >= 0) c.fillRect((X - w) * q, (Y + j) * q, (w * 2 + 1) * q, q); } },
    line(c, x0, y0, x1, y1, n, col) { const m = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / M.unit)); for (let i = 0; i <= m; i++) M.dot(c, x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m, n, col); },
    // 矢。先端が (x,y)
    arrow(c, x, y, a, st) {
      const q = M.unit, ux = Math.cos(a) * q, uy = Math.sin(a) * q, L = 10 + (st.long || 0), n = st.fat ? 2 : 1, wood = st.c === C.wood ? '#e0a050' : st.c[1], at = i => [x - ux * i, y - uy * i];
      for (let i = 0; i <= L; i++) M.dot(c, ...at(i), n + 2, st.glow ? '#ff9a1a' : INK);
      for (let i = 2; i <= L; i++) M.dot(c, ...at(i), n, i > L - 3 ? st.c[2] : wood); for (let i = 0; i < 4; i++) M.dot(c, ...at(i), i === 2 ? n + 1 : n, st.c === C.red ? '#ffd0c0' : '#ffffff');
      for (const k of [-1, 1]) { const [X, Y] = at(L); M.dot(c, X - uy * k * 1.5, Y + ux * k * 1.5, 1, st.c[2]); }
    },
    orb(c, x, y, r, col) { M.disc(c, x, y, r + 1, col[0]); M.disc(c, x, y, r, col[1]); M.disc(c, x - M.unit * 0.6, y - M.unit * 0.6, Math.max(0, r - 2), col[2]); },
    draw(c) {
      M.unit = M.q(); const few = M.few();
      for (const s of M.list) {
        if (s.parent || s.t < 0) continue; M.path(s); const p = Math.min(1, s.t / s.life), st = s.st, [x, y] = M.pos(s, p), n = few ? 3 : st.kind === 'arrow' ? 14 : 8;
        if (st.kind === 'hop') { M.hop(c, s, p); continue; }
        // 尾
        for (let i = n; i > 0; i--) { const b = p - i * (st.kind === 'arrow' ? 0.4 : 0.5) / n; if (b < 0) continue; const [X, Y] = M.pos(s, b); c.globalAlpha = (1 - i / (n + 1)) * 0.75; if (st.kind === 'orb') M.disc(c, X, Y, Math.max(0, Math.round(st.r * (1 - i / (n + 1)))), st.c[1]); else M.dot(c, X, Y, st.kind === 'ball' ? 2 : i < n / 2 ? 2 : 1, s.side === 'e' ? st.c[1] : st.glow ? '#ffe27a' : '#ffffff'); }
        c.globalAlpha = 1;
        if (st.kind === 'arrow') { const [X, Y] = M.pos(s, Math.min(1, p + 0.02)), [W, Z] = M.pos(s, Math.max(0, p - 0.02)); if (st.glow && !few) { c.globalAlpha = 0.35; M.disc(c, x, y, 5, '#ffd84a'); c.globalAlpha = 1; } M.arrow(c, x, y, Math.atan2(Y - Z, X - W), st); }
        else { M.orb(c, x, y, st.r, st.c); if (st.kind === 'orb' && !few) for (let i = 0; i < 3; i++) { const a = s.t * 18 + i * 2.1; M.dot(c, x + Math.cos(a) * (st.r + 3) * M.unit, y + Math.sin(a) * (st.r + 3) * M.unit, 1, st.c[2]); } }
      }
    },
    // 敵から敵へ走る光。zig=稲妻
    hop(c, s, p) {
      const n = Math.max(4, Math.ceil(Math.hypot(s.x1 - s.x0, s.y1 - s.y0) / M.unit / 2)), q = M.unit, w = i => s.st.zig ? [[0, 0], [2, -3], [-1, 3], [3, 1]][(i + s.num) % 4] : [0, 0];
      for (const [m, col] of [[4, s.st.c[0]], [2, s.st.c[2]]]) for (let i = 0; i <= n * p; i++) { const k = i / n; c.globalAlpha = 0.35 + 0.65 * k / Math.max(0.01, p); M.dot(c, s.x0 + (s.x1 - s.x0) * k + w(i)[0] * q, s.y0 + (s.y1 - s.y0) * k + w(i)[1] * q - (s.st.zig ? 0 : Math.sin(k * 3.14) * 6 * q), m, col); }
      c.globalAlpha = 1;
    },
    // 当たった瞬間。out=相手がもう倒れていて、その場で消える
    impact(s, out) {
      const X = F().fx, st = s.st, few = M.few(), add = o => X.push(Object.assign({ x: 0, y: 0, sx: s.x1, sy: s.y1, t: 0, c: st.c }, o)), sparks = (n, col, life) => { for (let i = 0; i < n; i++) { const a = (i + 0.3) * 6.283 / n; add({ k: 'spark', a, sp: 90 + (i % 3) * 45, col, life }); } };
      if (out) { sparks(3, '#ffffff', 0.2); return; }
      if (st.kind === 'hop') { sparks(few ? 2 : 5, st.c[2], 0.22); return; }
      if (st.kind === 'arrow') { if (!G.calm) add({ k: 'trail', x0: s.x0, y0: s.y0, h: s.h, col: s.side === 'e' ? st.c[1] : st.glow ? '#ffe27a' : '#ffffff', life: 0.2 }); if (s.dud) return; const e = M.pos(s, 0.97); add({ k: 'stuck', to: s.to, dx: 0, a: Math.atan2(s.y1 - e[1], s.x1 - e[0]), st, life: 0.32 }); sparks(few ? 3 : 7, s.side === 'e' ? '#ff8a70' : '#ffe27a', 0.26); return; }
      if (s.heal) { add({ k: 'pillar', to: s.to, life: 0.6 }); return; } if (s.dud) return;
      if (s.blast) { add({ k: 'boom', r: st.r > 3 ? 11 : 8, life: 0.34 }); sparks(few ? 4 : 10, st.c[2], 0.34); return; }
      add({ k: 'halo', r: st.r + 6, life: 0.28 }); sparks(few ? 3 : 8, st.c[2], 0.28);
    },
    // fieldview の drawFx から呼ばれる。描いたら true
    drawFx(c, f, p) {
      M.unit = M.q(); const q = M.unit;
      if (f.k === 'spark') { const d = f.sp * f.t * (1 - p * 0.4); M.dot(c, f.sx + Math.cos(f.a) * d, f.sy + Math.sin(f.a) * d, p < 0.5 ? 2 : 1, f.col); return true; }
      if (f.k === 'trail') { const s = { x0: f.x0, y0: f.y0, x1: f.sx, y1: f.sy, h: f.h }; const n = 44; for (let i = 0; i <= n; i++) if (i / n > p * 0.7) { const [x, y] = M.pos(s, i / n); c.globalAlpha = 0.85 * (1 - p) * (0.3 + 0.7 * i / n); M.dot(c, x, y, i > n * 0.6 ? 2 : 1, f.col); } return true; }
      if (f.k === 'stuck') { const b = M.gone.has(f.to) ? null : M.body(f.to); if (b) M.arrow(c, b[0] + Math.cos(f.a) * 2 * q, b[1] + Math.sin(f.a) * 2 * q, f.a, f.st); return true; }
      if (f.k === 'halo') { const r = Math.round(f.r * (0.4 + 0.6 * p)), n = r * 6; if (p < 0.35) M.disc(c, f.sx, f.sy, Math.max(1, Math.round(r * 0.6)), f.c[2]); for (let i = 0; i < n; i++) { const a = i / n * 6.283; M.dot(c, f.sx + Math.cos(a) * r * q, f.sy + Math.sin(a) * r * q, p < 0.5 ? 2 : 1, f.c[1]); } return true; }
      if (f.k === 'boom') { const r = Math.round(f.r * Math.min(1, 0.4 + p)); if (p < 0.6) { M.disc(c, f.sx, f.sy, r, f.c[0]); M.disc(c, f.sx, f.sy, Math.max(0, r - 2), f.c[1]); if (p < 0.35) M.disc(c, f.sx, f.sy, Math.max(0, r - 5), f.c[2]); } for (let i = 0; i < 7; i++) { const a = i * 0.9; M.disc(c, f.sx + Math.cos(a) * r * q, f.sy + Math.sin(a) * r * q - p * 8 * q, Math.max(0, Math.round(3 * (1 - p))), i % 2 ? f.c[1] : f.c[0]); } return true; }
      if (f.k === 'pillar') { // 回復: 光の柱と、のぼる十字
        const o = M.at[f.to]; if (!o || M.gone.has(f.to)) return true; const w = Math.round(11 * (1 - p * 0.5)) * q, x = Math.round(o.x / q) * q, top = o.top - 14 * q, A = c.globalAlpha;
        c.globalAlpha = A * 0.4; c.fillStyle = f.c[1]; c.fillRect(x - w, top, w * 2, o.y - top); c.globalAlpha = A * 0.55; c.fillStyle = f.c[2]; c.fillRect(x - Math.round(w / q / 2) * q, top, Math.round(w / q / 2) * 2 * q, o.y - top); c.globalAlpha = A;
        if (!M.few()) for (let i = 0; i < 4; i++) { const X = x + [-9, 8, -3, 12][i] * q, Y = o.y - ((p * 26 + i * 7) % 30) * q; M.line(c, X - 2 * q, Y, X + 2 * q, Y, 1, f.c[2]); M.line(c, X, Y - 2 * q, X, Y + 2 * q, 1, f.c[2]); } return true; }
      if (f.k === 'lance') { // 貫通: 後ろまで抜ける線
        const v = F().view(), x0 = v.X(f.y), y0 = v.Y(f.x), x1 = v.X(f.ty), y1 = v.Y(f.tx), h = Math.min(1, p * 2.2), a = Math.max(0, p * 1.6 - 0.6); for (const [n, col] of [[4, '#c06a10'], [2, '#fff6c0']]) M.line(c, x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * h, y0 + (y1 - y0) * h, n, col); if (h < 1 || p < 0.7) M.arrow(c, x0 + (x1 - x0) * h, y0 + (y1 - y0) * h, Math.atan2(y1 - y0, x1 - x0), { c: C.gold, fat: 1 }); return true; }
      if (f.k === 'zone') { // 範囲攻撃の届く広さ
        const v = F().view(), x = v.X(f.y), y = v.Y(f.x), kx = Math.abs(v.X(1) - v.X(0)), g = Math.min(1, 0.6 + p * 2), A = c.globalAlpha, n = Math.max(20, Math.round(f.r * 3)); c.globalAlpha = A * (M.few() ? 0.16 : 0.28); c.fillStyle = f.col; c.beginPath(); c.ellipse(x, y, f.r * kx * g, f.r * v.s * g, 0, 0, 7); c.fill(); c.globalAlpha = A; for (let i = 0; i < n; i++) { const a = i / n * 6.283; M.dot(c, x + Math.cos(a) * f.r * kx * g, y + Math.sin(a) * f.r * v.s * g, 2, f.col); } return true; }
      return false;
    },

    // ---- 構え ----
    // もうすぐ攻撃するなら 0〜1(1で放つ)
    ready(o, b) {
      const st = M.style(o); if (!st && !o.S.heal) return 0; if (!(o.rate > 0) || o.stun > 0 || o.hp <= 0) return 0;
      const w = Math.min(0.62 / o.rate, 0.34 * Math.sqrt(F().speed || 1)); if (o.cd >= w) return 0;
      const reach = q => q.hp > 0 && G.Battle.gap(o, q) <= o.range;
      if (!b.list.some(q => q.side === o.side ? o.S.heal && q !== o && q.hp / q.max < 0.92 && reach(q) : q.y > G.Battle.SEEN && reach(q))) return 0;
      return 1 - Math.max(0, o.cd) / w;
    },
    // 足元の魔法陣(体の下に描く)
    under(c, o, x, y, k) {
      const st = M.style(o); if (!(o.S.heal || (st && st.kind === 'orb'))) return; const on = M.casting[o.id] ? 1 : k; if (!on) return; M.unit = M.q(); const q = M.unit, col = (st || { c: C.heal }).c, r = (o.size > 14 ? 20 : 11) * (0.55 + 0.45 * on), t = F().clock * 2, A = c.globalAlpha;
      c.globalAlpha = 0.3 * on; c.fillStyle = col[1]; c.beginPath(); c.ellipse(x, y, r * q, r * q * 0.4, 0, 0, 7); c.fill(); c.globalAlpha = on;
      for (const [R, n, z] of [[r, 40, 1], [r * 0.62, 22, 1]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283; M.dot(c, x + Math.cos(a) * R * q, y + Math.sin(a) * R * q * 0.4, z, col[1]); }
      if (!M.few()) for (let i = 0; i < 6; i++) { const a = t + i * 1.047; M.dot(c, x + Math.cos(a) * r * 0.82 * q, y + Math.sin(a) * r * 0.33 * q, 2, col[2]); } c.globalAlpha = A;
    },
    // 引きしぼった弓、光る杖の先(体の上に描く)
    over(c, o, k) {
      if (!k) return; M.unit = M.q(); const st = M.style(o), q = M.unit, g = M.dirOf(o.side), tip = M.tip(o); if (!tip) return;
      if (st && st.kind === 'arrow') {
        const w = BOW[o.key]; if (!w || !G.Art.images[o.key]) { M.arrow(c, tip[0], tip[1], g > 0 ? 0 : Math.PI, st); return; }
        const pull = Math.round(6 * k), P = (x, y) => M.tip(o, [x, y]), a = P(w[0], w[1]), b = P(w[0], w[2]), m = P(w[0] - 2 - pull, w[3]); M.line(c, ...a, ...m, 1, '#ffffff'); M.line(c, ...b, ...m, 1, '#ffffff');
        const h = P(w[0] + 11 + (st.long || 0) - pull, w[3]); M.arrow(c, h[0], h[1], g > 0 ? 0 : Math.PI, st); if (k > 0.7) M.star(c, h[0] + g * q, h[1], st.glow ? 4 : 3, '#ffffff'); return;
      }
      const col = (st || { c: C.heal }).c, r = 1 + Math.round(3 * k); if (st && st.kind === 'ball') { M.star(c, tip[0], tip[1], r, col[2]); return; }
      c.globalAlpha = 0.45; M.disc(c, tip[0], tip[1], r + 3, col[1]); c.globalAlpha = 1; M.disc(c, tip[0], tip[1], r, col[1]); M.disc(c, tip[0], tip[1], Math.max(0, r - 2), '#ffffff');
      if (!M.few()) for (let i = 0; i < 5; i++) { const a = i * 1.257 + k * 3, d = (1 - k) * 14 + 5; M.dot(c, tip[0] + Math.cos(a) * d * q, tip[1] + Math.sin(a) * d * q, 1, col[2]); }
    },
    star(c, x, y, r, col) { const q = M.unit; M.line(c, x - r * q, y, x + r * q, y, 1, col); M.line(c, x, y - r * q, x, y + r * q, 1, col); }
  };
})();
