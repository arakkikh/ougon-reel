// スロットの見た目と動き
var G = globalThis.G || (globalThis.G = {});
G.SlotView = {
  W: 236, H: 214, AH: 28, CW: 72, CH: 50, FX: 10, FY: 32,
  reels: null, mode: 'idle', t: 0, lines: [], options: [], done: null, clock: 0, shake: 0, jack: 0, coins: [],

  init(canvas) {
    const S = G.SlotView; S.cv = canvas; S.c = canvas.getContext('2d');
    S.resize(S.W);
    canvas.addEventListener('pointerdown', e => {
      const q = G.local(e, canvas), x = q[0] * S.W / q[2], y = q[1] * S.H / q[3];
      if (S.mode !== 'idle') { S.skip(); return; }
      const reel = Math.floor((x - S.FX) / S.CW), dir = y < S.FY + 4 ? -1 : y > S.H - S.FY - 4 ? 1 : 0;
      if (reel < 0 || reel > 2) return; if (dir) { if (!S.blastSyms) S.onArrow(reel, dir); return; }
      if (S.blastSyms) S.onCell(S.reels[reel].strip[Math.floor((y - S.FY) / S.CH) + 1]);
    });
  },
  // w は画面上の横幅。k は「台の1」を画面の点いくつで描くか
  resize(w) {
    const S = G.SlotView, h = w * S.H / S.W; S.k = w / S.W * G.dpr; S.cv.style.width = w + 'px'; S.cv.style.height = h + 'px'; S.cv.width = Math.round(w * G.dpr); S.cv.height = Math.round(h * G.dpr);
  },
  set(grid) { G.SlotView.reels = grid.map(c => ({ strip: c.slice(), off: 0, stopped: true })); G.SlotView.lines = []; },

  spin(oldGrid, grid, hits, done) {
    const S = G.SlotView, syms = Object.keys(DATA.config.symbolWeight);
    // 左と中が止まった時点で揃いそうなら、右リールをためる
    const tense = G.LINES.some(l => {
      if (new Set(l.map(p => p[0])).size < 3) return false;
      const a = grid[0][l[0][1] + 1], b = grid[1][l[1][1] + 1];
      return a === b || a === 'wild' || b === 'wild';
    });
    S.reels = grid.map((col, i) => {
      const k = 14 + i * 7 + (i === 2 && tense ? 9 : 0), strip = col.slice();
      while (strip.length < k) strip.push(syms[Math.floor(Math.random() * syms.length)]);
      return { strip: strip.concat(oldGrid[i]), k, off: k, dur: 0.55 + i * 0.32 + (i === 2 && tense ? 0.75 : 0), stopped: false };
    });
    S.tense = tense; S.tensed = false; S.lines = []; S.pending = hits; S.done = done; S.t = 0; S.mode = 'spin';
  },
  nudge(oldGrid, reel, dir, grid, hits, done) {
    const S = G.SlotView; S.set(grid);
    // 動く前の並びをつなげて、1マスだけ滑らせる
    const o = oldGrid[reel];
    S.reels[reel] = dir > 0
      ? { strip: [o[0], o[0], o[1], o[2], o[3], o[4]], k: 1, off: 1, dur: 0.3, stopped: false }
      : { strip: [o[1], o[2], o[3], o[4], o[4]], k: -1, off: -1, base: o[0], dur: 0.3, stopped: false };
    S.tense = false; S.lines = []; S.pending = hits; S.done = done; S.t = 0; S.mode = 'spin';
  },
  // 爆裂: 消えるマスを光らせてから、上から落とす
  blast(oldGrid, grid, sym, cells, hits, done) {
    const S = G.SlotView; S.set(grid); S.lines = []; S.pending = hits; S.done = done; S.t = 0; S.mode = 'spin'; S.tense = false; S.shake = 0.8; G.Audio.play('fire');
    for (const q of cells) { const p = S.center(q[0], q[1]); for (let i = 0; i < 6; i++) S.coins.push({ x: p[0], y: p[1], vx: (Math.random() - 0.5) * 260, vy: -60 - Math.random() * 160, t: Math.random() }); }
    S.reels.forEach((r, x) => {
      const n = cells.filter(q => q[0] === x).length; if (!n) return;
      // 残ったマスは、それぞれ自分がいた高さから落ちる
      const kept = [0, 1, 2].filter(y => oldGrid[x][y + 1] !== sym); r.from = [0, 1, 2].map(y => y < n ? y - n : kept[y - n]); r.fall = 1; r.dur = 0.45 + x * 0.08; r.stopped = false; r.k = 0;
    });
  },
  skip() { const S = G.SlotView; if (S.mode === 'spin') S.t = 99; else if (S.mode === 'show') S.t = 99; },

  update(dt) {
    const S = G.SlotView; S.clock += dt; S.t += dt; S.jack = Math.max(0, S.jack - dt); S.shake = Math.max(0, S.shake - dt * 3);
    S.coins = S.coins.filter(o => { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 520 * dt; return o.y < S.H + 10; });
    if (S.mode === 'spin') {
      let all = true;
      S.reels.forEach((r, i) => {
        if (r.stopped) return;
        const p = Math.min(1, S.t / r.dur);
        r.off = r.k * (1 - (1 - Math.pow(1 - p, 2.2)));
        if (p >= 1) { r.off = 0; r.stopped = true; r.bump = 1; r.fall = 0; G.Audio.play('stop', i); S.shake = Math.max(S.shake, 0.25);
          if (i === 1 && S.tense && !S.reels[2].stopped) { S.tensed = true; G.Audio.play('tense'); } }
        else if (r.fall) { r.fall = 1 - p * p; all = false; }
        else { all = false; const n = Math.floor(r.off); if (n !== r.ln) { r.ln = n; G.Audio.play('tick'); } }
      });
      if (all) {
        S.tensed = false; S.t = 0; S.shown = -1;
        // 大当たり(2列以上がそろう、またはジョーカーがそろう)
        if (S.pending.length > 1 || S.pending.some(q => q.sym === 'wild')) { S.jack = 2; S.shake = 1; }
        if (S.pending.length) S.mode = 'show';
        else { S.mode = 'idle'; G.Audio.play('miss'); S.finish(); }
      }
    } else if (S.mode === 'show') {
      const n = Math.min(S.pending.length - 1, Math.floor(S.t / 0.34));
      if (n > S.shown) { S.shown = n; S.lines = S.pending.slice(0, n + 1); G.Audio.play('line', n); S.shake = 0.6 + n * 0.3;
        for (const q of G.LINES[S.pending[n].line]) { const p = S.center(q[0], q[1]); for (let i = 0; i < 7; i++) S.coins.push({ x: p[0], y: p[1], vx: (Math.random() - 0.5) * 210, vy: -90 - Math.random() * 170, t: Math.random() }); } }
      if (S.t > S.pending.length * 0.34 + 0.35) { S.mode = 'idle'; S.lines = S.pending; S.finish(); }
    }
    for (const r of S.reels) if (r.bump) r.bump = Math.max(0, r.bump - dt * 6);
  },
  finish() { const d = G.SlotView.done; G.SlotView.done = null; if (d) d(); },

  center(c, row) { const S = G.SlotView; return [S.FX + S.CW * c + S.CW / 2, S.FY + S.CH * row + S.CH / 2]; },

  draw() {
    const S = G.SlotView, c = S.c, w = 216, h = S.CH * 3;
    c.setTransform(S.k, 0, 0, S.k, 0, 0); c.clearRect(0, 0, S.W, S.H);
    if (S.shake) c.translate((Math.random() - 0.5) * 7 * S.shake, (Math.random() - 0.5) * 7 * S.shake);
    // 台枠
    c.fillStyle = '#1d1320'; c.fillRect(S.FX - 10, S.FY - 4, w + 20, h + 8); c.fillRect(S.FX - 8, S.FY - 6, w + 16, h + 12);
    c.fillStyle = S.tensed ? '#ffe27a' : '#f2b632'; c.fillRect(S.FX - 8, S.FY - 4, w + 16, h + 8); c.fillStyle = '#fff0b0'; c.fillRect(S.FX - 8, S.FY - 4, w + 16, 1.5); c.fillStyle = '#a86a18'; c.fillRect(S.FX - 8, S.FY + h + 2, w + 16, 2);
    // 枠の電球。回転中や当たりでは速く光る
    const fast = S.mode !== 'idle', step = Math.floor(S.clock * (S.tensed ? 16 : fast ? 9 : 2));
    for (let i = 0; i < 9; i++) for (const sd of [0, 1]) { const on = (i + step + sd) % 3 === 0; c.fillStyle = on ? '#ffffff' : '#a3201f'; c.fillRect((sd ? S.FX + w + 4 : S.FX - 4) - 2, S.FY + 6 + i * (h - 16) / 8, 4, 4); }
    c.save(); c.beginPath(); c.rect(S.FX, S.FY, w, h); c.clip();
    c.fillStyle = '#b9b4bf'; c.fillRect(S.FX, S.FY, w, h);
    S.reels.forEach((r, i) => {
      const x = S.FX + S.CW * i;
      for (let row = -1; row <= 3; row++) {
        const base = Math.floor(r.off), fr = r.off - base, idx = row + 1 + base;
        const sym = idx < 0 ? r.base : r.strip[idx]; if (!sym) continue;
        const y = S.FY + S.CH * (row - fr + (r.fall && row >= 0 && row < 3 ? (r.from[row] - row) * r.fall : 0)) + S.CH / 2 + (r.bump ? Math.sin(r.bump * 3.14) * 4 : 0);
        const u = DATA.units[sym];
        c.fillStyle = u ? '#d9d5dd' : '#ffe08a'; c.fillRect(x + 3, y - S.CH / 2 + 2, S.CW - 6, S.CH - 4); c.fillStyle = u ? '#ece9ef' : '#fff3c4'; c.fillRect(x + 3, y - S.CH / 2 + 2, S.CW - 6, 2);
        G.Art.draw(c, S.icon(sym), x + S.CW / 2, y, 43, S.k);
      }
      if (i) { c.fillStyle = '#4a4352'; c.fillRect(x - 1, S.FY, 2, h); }
    });
    if (S.jack > 0) S.glory(c, w, h);
    c.fillStyle = 'rgba(40,30,50,.3)'; c.fillRect(S.FX, S.FY, w, 4); c.fillRect(S.FX, S.FY + h - 4, w, 4);
    c.restore();

    // 揃ったライン
    for (const l of S.lines) S.line(G.LINES[l.line], '#ff8a1f', 5, 0.75 + 0.25 * Math.sin(S.clock * 9));

    // ナッジの予告
    const idle = S.mode === 'idle', opts = idle ? S.options : [], cur = opts.length ? opts[Math.floor(S.clock / 1.2) % opts.length] : null;
    if (cur) {
      const pulse = 0.55 + 0.45 * Math.sin(S.clock * 6);
      for (const h2 of cur.hits) {
        S.line(G.LINES[h2.line], '#e0332f', 4, pulse, true);
      }
    }
    if (S.blastSyms) {
      // 押せる絵柄を枠で示す。選んだ絵柄は光らせる
      if (idle) S.reels.forEach((r, x) => { for (let y = 0; y < 3; y++) { const s = r.strip[y + 1]; if (!S.blastSyms.includes(s)) continue; const p = S.center(x, y), on = s === S.pickSym; c.globalAlpha = on ? 0.6 + 0.4 * Math.sin(S.clock * 9) : 0.8; c.fillStyle = on ? '#e0332f' : '#a06a20'; const w = on ? 4 : 2, a = p[0] - 32, b = p[1] - 22; c.fillRect(a, b, 64, w); c.fillRect(a, b + 44 - w, 64, w); c.fillRect(a, b, w, 44); c.fillRect(a + 64 - w, b, w, 44); c.globalAlpha = 1; } });
      c.fillStyle = '#7a2a30'; c.fillRect(S.FX, 3, w, 19); c.fillRect(S.FX, S.H - 22, w, 19); c.fillStyle = '#f2b632'; for (let i = 0; i < 12; i++) for (const y of [11, S.H - 14]) c.fillRect(S.FX + 7 + i * 18, y, 4, 4);
    } else for (let reel = 0; reel < 3; reel++) for (const dir of [-1, 1]) {
      const o = opts.find(q => q.reel === reel && q.dir === dir), x = S.FX + S.CW * reel + 4, y = dir < 0 ? 0 : S.H - S.AH + 2, bw = S.CW - 8, bh = S.AH - 3;
      const on = o && o === cur;
      c.globalAlpha = o ? 1 : 0.35; c.fillStyle = on ? '#ffd84a' : o ? '#a06a20' : '#5b3a48';
      c.fillRect(x, y, bw, bh);
      c.fillStyle = on ? '#2b1900' : '#fbf3e2'; const ax = x + bw / 2 - (o ? 13 : 0), ay = y + bh / 2;
      for (let q = 0; q < 4; q++) c.fillRect(ax - 8 + q * 2, ay + dir * (q * 2 - 3) - 1, 16 - q * 4, 2);
      if (o) G.Art.draw(c, S.icon(o.hits[0].sym), x + bw / 2 + 12, ay, 22, S.k);
      c.globalAlpha = 1;
    }
    for (const o of S.coins) { const a = [8, 6, 2, 6][Math.floor(o.t * 14) % 4]; c.fillStyle = '#8a5a10'; c.fillRect(o.x - a / 2 - 1.5, o.y - 5.5, a + 3, 11); c.fillStyle = '#ffd84a'; c.fillRect(o.x - a / 2, o.y - 4, a, 8); }
  },
  // リールの絵柄。武器や兜のアイコンがあればそれを使う
  icon: sym => G.Art.images['sy_' + sym] ? 'sy_' + sym : sym,
  // 大当たりの、金色の光の柱と放射状の光
  glory(c, w, h) {
    const S = G.SlotView, a = Math.min(1, S.jack * 1.6), cx = S.FX + w / 2, cy = S.FY + h / 2, spin = Math.floor(S.clock * 12) * 0.05; c.save();
    c.globalAlpha = 0.5 * a; for (let i = 0; i < 14; i++) { const q = spin + i * 0.4488; c.fillStyle = i % 2 ? '#fff0a8' : '#f2b632'; for (let k = 18; k < 140; k += 4) { const n = 2 + Math.floor(k / 14) * 2; c.fillRect(Math.round((cx + Math.cos(q) * k - n / 2) / 2) * 2, Math.round((cy + Math.sin(q) * k - n / 2) / 2) * 2, n, n); } }
    const grow = Math.min(1, (2 - S.jack) * 5), wide = Math.round((26 + Math.floor(S.clock * 10) % 2 * 4) * grow); c.globalAlpha = 0.4 * a; for (const [k, col] of [[1, '#f2b632'], [0.66, '#ffe27a'], [0.3, '#fffbe0']]) { c.fillStyle = col; const n = Math.round(wide * k) * 2; c.fillRect(cx - n / 2, S.FY, n, h); }
    c.restore();
  },
  line(cells, col, w, alpha, dash) {
    const S = G.SlotView, c = S.c, p = cells.map(q => S.center(q[0], q[1]));
    // 点線状の四角でつなぐ
    c.save(); c.globalAlpha = alpha; c.fillStyle = col; const n = dash ? 12 : 40;
    for (let i = 0; i <= n; i++) c.fillRect(p[0][0] + (p[2][0] - p[0][0]) * i / n - w / 2, p[0][1] + (p[2][1] - p[0][1]) * i / n - w / 2, w, w);
    for (const q of p) { const x = q[0] - 33, y = q[1] - 23; c.fillRect(x, y, 66, 3); c.fillRect(x, y + 43, 66, 3); c.fillRect(x, y, 3, 46); c.fillRect(x + 63, y, 3, 46); }
    c.restore();
  }
};
