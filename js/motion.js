// 攻撃の動き。次の攻撃までの残り時間を見て早めに構え、ダメージが決まった瞬間に「攻撃」の絵を合わせる(見た目だけで、計算には触れない)
// 絵は1枚に5コマ: 0=構え 1=溜め 2=攻撃 3=振り切り 4=戻り(歩きの walk は4コマのくり返し)。作り方は tools/motion/
var G = globalThis.G || (globalThis.G = {});
G.Motion = {
  sheets: {}, white: {}, on: {}, tm: {}, came: {}, feet: {}, KINDS: ['atk', 'heal', 'big', 'call', 'guard', 'song', 'in', 'out', 'walk'],
  load() { for (const k in DATA.motion) for (const n of G.Motion.KINDS) if (DATA.motion[k][n]) { const im = new Image(); im.onload = () => { G.Motion.sheets[k + n] = im; }; im.src = DATA.motion[k][n] + G.Art.ver; } },
  reset() { G.Motion.on = {}; G.Motion.tm = {}; G.Motion.came = {}; G.Motion.feet = {}; },
  has(o, n) { return !!G.Motion.sheets[o.key + n] && !!G.Art.images[o.key]; },
  speed(o) { return (o.haste > 0 ? 1.35 : 1) * (o.slow > 0 ? 0.6 : 1); },
  // 次の攻撃が大技か(何回目に出るかは決まっている)
  bigNext(o) { return !!(o.charged || o.S.area && (o.n + 1) % o.S.area.every === 0); },
  kind(o, n) { return G.Motion.has(o, n) ? n : 'atk'; },
  // 行動が起きた瞬間に呼ばれる
  hit(o, list) {
    const M = G.Motion, F = G.FieldView, big = o.side === 'e' && list.some(e => e.k === 'area'), n = M.kind(o, list.some(e => e.k === 'cast') ? 'heal' : big ? 'big' : 'atk'); if (o.size > 14 && big) M.quake(list.find(e => e.k === 'area'));
    if (M.has(o, n)) M.play(o, n, 1 / Math.max(0.1, o.rate * M.speed(o)));
  },
  // gap=次の攻撃までの時間。攻撃が速いときは短くし、足りなければ「戻り」を省く
  play(o, n, gap) { const s = G.FieldView.speed || 1, L = Math.min(o.size > 14 ? 0.55 : 0.36, 0.42 * gap * Math.min(2, s) / s); G.Motion.on[o.id] = { n, t: 0, L, fresh: true }; },
  // 登場と撃破は5枚を順に見せる。p=進み具合(0〜1)
  step5(p, at) { let i = 0; while (i < 4 && p >= at[i]) i++; return i; }, IN: [0.16, 0.38, 0.62, 0.86], OUT: [0.13, 0.3, 0.56, 0.8],
  // 時間で出る技(呼ぶ・歌う・守る)が出た瞬間と、ボスが画面に入った瞬間を見つける
  watch(b) {
    const M = G.Motion, F = G.FieldView;
    for (const o of b.list) {
      if (o.hp <= 0 || !DATA.motion[o.key]) continue; const z = M.tm[o.id] || (M.tm[o.id] = {}), q = M.on[o.id];
      for (const n of ['call', 'song', 'guard']) if (o.S[n]) { if (z[n] !== undefined && o.tm[n] > z[n] + 1 && M.has(o, n) && (M.came[o.id] || !M.has(o, 'in')) && !(q && (q.fresh || q.n === 'in'))) M.play(o, n, 3); z[n] = o.tm[n]; }
      if (!M.came[o.id] && o.y > M.DOOR) { M.came[o.id] = true; if (M.has(o, 'in')) M.on[o.id] = { n: 'in', t: 0, L: 1.3 * Math.min(2, F.speed || 1) / (F.speed || 1), fresh: true }; }
    }
  },
  DOOR: 5, // ボスがここまで来たら登場の動きを始める
  update(dt) { const M = G.Motion, F = G.FieldView; if (F.battle) M.watch(F.battle); for (const k in M.on) { const q = M.on[k]; if (q.n === 'in' && !q.hit && q.t / q.L > M.IN[1]) { q.hit = true; F.shake = Math.max(F.shake, 0.3); } } for (const k in M.on) { const q = M.on[k]; if (!q.fresh && (q.t += dt) >= q.L) delete M.on[k]; } },
  // 大技が当たったとき: 軽い揺れと土煙
  quake(e) { const F = G.FieldView; F.shake = Math.max(F.shake, 0.3); for (let i = 0; i < (G.Shots.few() ? 5 : 10); i++) { const a = i * 0.63; F.fx.push({ k: 'puff', x: e.x + 3, y: e.y, vx: Math.sin(a) * 7, vy: Math.cos(a) * 26, t: 0, life: 0.45, col: i % 2 ? '#d8c8a0' : '#b8a47c' }); } },
  // 歩きの絵。実際に進んだ長さに合わせて足を出すので、速い者は速く、遅い者はゆっくり歩く
  walk(o) {
    const M = G.Motion, F = G.FieldView; if (!M.has(o, 'walk')) return null; const z = M.feet[o.id] || (M.feet[o.id] = { y: o.y, x: o.x, d: o.id * 0.37, at: -9 }), gone = Math.hypot(o.y - z.y, o.x - z.x); z.y = o.y; z.x = o.x;
    if (gone > 0.02 && gone < 6) { z.d += Math.min(gone / (o.size > 14 ? 9 : 6.5), Math.min(0.1, F.clock - z.at) * 3.4 / Math.min(2, F.speed || 1)); z.at = F.clock; } // 速すぎてちらつかないように上限をつける
    return F.clock - z.at < 0.12 && !(o.stun > 0) ? { n: 'walk', i: Math.floor(z.d * 4) % 4 } : null;
  },
  // 今どの絵を見せるか。{ n, i } か null(いつもの絵)
  pose(o, b) {
    const M = G.Motion, q = M.on[o.id]; if (!DATA.motion[o.key] || o.hp <= 0) return null;
    if (q) { q.fresh = false; const p = q.t / q.L; if (q.n === 'in') return { n: 'in', i: M.step5(p, M.IN) }; return { n: q.n, i: q.L < 0.17 ? (p < 0.45 ? 2 : 3) : p < 0.3 ? 2 : p < 0.72 ? 3 : 4 }; }
    if (!M.came[o.id] && M.has(o, 'in')) return { n: 'in', i: 0 };
    if (o.ai === 'runner' && !(o.stun > 0) && !b.result && M.has(o, 'atk')) return { n: 'atk', i: Math.floor(G.FieldView.clock * 10 + o.id) % 5 }; // 宝さらいは戦わず、袋を揺らして走る
    if (b.result || o.stun > 0 || !(o.rate > 0)) return null; const s = G.FieldView.speed || 1, v = M.speed(o), k = Math.pow(s, 0.75);
    for (const n of ['call', 'song', 'guard']) if (o.tm[n] > 0 && o.S[n] && M.has(o, n)) { const w = 0.7 * k; if (o.tm[n] < w && !(M.near(o, b) && o.cd / v < o.tm[n])) return { n, i: o.tm[n] > w * 0.65 ? 0 : 1 }; }
    const big = o.side === 'e' && M.bigNext(o), w = Math.min(0.6 / (o.rate * v), (big ? 0.95 : o.size > 14 ? 0.6 : 0.42) * k), left = o.cd / v; if (left >= w) return null; const how = M.near(o, b); if (!how) return null;
    const n = M.kind(o, how === 'heal' ? 'heal' : big ? 'big' : 'atk'); if (!M.has(o, n)) return null; return { n, i: left > w * 0.68 && w / s > 0.16 ? 0 : 1, big: big && how !== 'heal', at: how };
  },
  // 届く所に相手がいるか。回復するときは 'heal'、攻撃するときは相手。歩いて近づく者は、届く少し手前から構える
  near(o, b) {
    const reach = q => G.Battle.gap(o, q) <= o.range; if (o.S.heal && b.list.some(q => q.side === o.side && q.hp > 0 && q.hp / q.max < (q === o ? 0.7 : 0.92) && (o.side === 'e' || reach(q)))) return 'heal';
    const list = b.list.filter(q => q.side !== o.side && q.hp > 0 && (o.side === 'e' || q.y > G.Battle.SEEN)); if (!list.length) return null; const t = o.ai === 'diver' ? G.Battle.rearmost(list) : G.Battle.nearest(o, list); return t && G.Battle.gap(o, t) <= o.range + o.speed * 0.3 * (G.FieldView.speed || 1) ? t : null;
  },
  // 大技の届く範囲を、地面に赤く見せる
  warn(c, v, b) {
    for (const o of b.list) { if (o.side !== 'e' || o.size <= 14) continue; const p = G.Motion.pose(o, b); if (!p || !p.big || !p.at || p.i > 1) continue;
      const r = o.charged && o.S.charge ? o.S.charge.r || 6 : o.S.area.r, x = v.X(p.at.y), y = v.Y(p.at.x) + v.s * 3, kx = Math.abs(v.X(1) - v.X(0)), k = 0.5 + 0.5 * Math.sin(G.FieldView.clock * 16), every = o.S.area && o.S.area.every === 1;
      c.save(); c.globalAlpha = (every ? 0.1 : 0.2) + 0.1 * k; c.fillStyle = '#ff3a2a'; c.beginPath(); c.ellipse(x, y, r * kx, r * v.s, 0, 0, 7); c.fill(); c.globalAlpha = every ? 0.45 : 0.9; c.strokeStyle = '#ff5a46'; c.lineWidth = 2; c.setLineDash([8, 5]); c.stroke(); c.restore(); }
  },
  // 大技の前は体を震わせる
  shiver(p) { return p && p.big && p.i === 1 && !G.calm ? (Math.floor(G.FieldView.clock * 30) % 2 ? 1 : -1) : 0; },
  sheet(key, p, white) {
    const M = G.Motion, id = key + p.n, im = M.sheets[id]; if (!im || !white) return im; if (M.white[id]) return M.white[id];
    const t = document.createElement('canvas'); t.width = im.width; t.height = im.height; const c = t.getContext('2d'); c.drawImage(im, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#ffffff'; c.fillRect(0, 0, t.width, t.height); return (M.white[id] = t);
  }
};
