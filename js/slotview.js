// スロットの見た目と動き
var G = globalThis.G || (globalThis.G = {});
G.SlotView = {
  W: 236, H: 214, AH: 28, CW: 72, CH: 50, FX: 10, FY: 32,
  reels: null, mode: 'idle', t: 0, lines: [], options: [], done: null, clock: 0, shake: 0, coins: [],

  init(canvas) {
    const S = G.SlotView; S.cv = canvas; S.c = canvas.getContext('2d');
    canvas.width = S.W * G.dpr; canvas.height = S.H * G.dpr;
    canvas.addEventListener('pointerdown', e => {
      const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) * S.W / r.width, y = (e.clientY - r.top) * S.H / r.height;
      if (S.mode !== 'idle') { S.skip(); return; }
      const reel = Math.floor((x - S.FX) / S.CW), dir = y < S.FY + 4 ? -1 : y > S.H - S.FY - 4 ? 1 : 0;
      if (reel >= 0 && reel < 3 && dir) S.onArrow(reel, dir);
    });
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
  skip() { const S = G.SlotView; if (S.mode === 'spin') S.t = 99; else if (S.mode === 'show') S.t = 99; },

  update(dt) {
    const S = G.SlotView; S.clock += dt; S.t += dt; S.shake = Math.max(0, S.shake - dt * 3);
    S.coins = S.coins.filter(o => { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 520 * dt; return o.y < S.H + 10; });
    if (S.mode === 'spin') {
      let all = true;
      S.reels.forEach((r, i) => {
        if (r.stopped) return;
        const p = Math.min(1, S.t / r.dur);
        r.off = r.k * (1 - (1 - Math.pow(1 - p, 2.2)));
        if (p >= 1) { r.off = 0; r.stopped = true; r.bump = 1; G.Audio.play('stop', i); S.shake = Math.max(S.shake, 0.25);
          if (i === 1 && S.tense && !S.reels[2].stopped) { S.tensed = true; G.Audio.play('tense'); } }
        else { all = false; const n = Math.floor(r.off); if (n !== r.ln) { r.ln = n; G.Audio.play('tick'); } }
      });
      if (all) {
        S.tensed = false; S.t = 0; S.shown = -1;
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
    c.setTransform(G.dpr, 0, 0, G.dpr, 0, 0); c.clearRect(0, 0, S.W, S.H);
    if (S.shake) c.translate((Math.random() - 0.5) * 7 * S.shake, (Math.random() - 0.5) * 7 * S.shake);
    // 台枠
    const gold = c.createLinearGradient(0, S.FY, 0, S.FY + h); gold.addColorStop(0, '#ffe08a'); gold.addColorStop(0.5, '#c98a1e'); gold.addColorStop(1, '#8a5510');
    c.fillStyle = gold; c.beginPath(); c.roundRect(S.FX - 8, S.FY - 5, w + 16, h + 10, 12); c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#5a3208'; c.stroke();
    // 枠の電球。回転中や当たりでは速く光る
    const fast = S.mode !== 'idle', step = Math.floor(S.clock * (S.tensed ? 16 : fast ? 9 : 2));
    for (let i = 0; i < 9; i++) for (const sd of [0, 1]) { const on = (i + step + sd) % 3 === 0; c.beginPath(); c.arc(sd ? S.FX + w + 4 : S.FX - 4, S.FY + 8 + i * (h - 16) / 8, 2.6, 0, 7); c.fillStyle = on ? '#fffbe0' : '#a3201f'; c.fill(); }
    c.save(); c.beginPath(); c.roundRect(S.FX, S.FY, w, h, 7); c.clip();
    c.fillStyle = '#f3ead6'; c.fillRect(S.FX, S.FY, w, h);
    S.reels.forEach((r, i) => {
      const x = S.FX + S.CW * i;
      for (let row = -1; row <= 3; row++) {
        const base = Math.floor(r.off), fr = r.off - base, idx = row + 1 + base;
        const sym = idx < 0 ? r.base : r.strip[idx]; if (!sym) continue;
        const y = S.FY + S.CH * (row - fr) + S.CH / 2 + (r.bump ? Math.sin(r.bump * 3.14) * 4 : 0);
        const u = DATA.units[sym];
        c.fillStyle = u ? G.Art.color(sym) + '4a' : '#ffd34d90';
        c.beginPath(); c.roundRect(x + 5, y - S.CH / 2 + 3, S.CW - 10, S.CH - 6, 9); c.fill();
        G.Art.draw(c, sym, x + S.CW / 2, y, 44);
      }
      if (i) { c.fillStyle = '#c9b994'; c.fillRect(x - 0.75, S.FY, 1.5, h); }
    });
    const g = c.createLinearGradient(0, S.FY, 0, S.FY + h);
    g.addColorStop(0, 'rgba(40,25,5,.35)'); g.addColorStop(0.16, 'rgba(40,25,5,0)'); g.addColorStop(0.84, 'rgba(40,25,5,0)'); g.addColorStop(1, 'rgba(40,25,5,.35)');
    c.fillStyle = g; c.fillRect(S.FX, S.FY, w, h);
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
    for (let reel = 0; reel < 3; reel++) for (const dir of [-1, 1]) {
      const o = opts.find(q => q.reel === reel && q.dir === dir), x = S.FX + S.CW * reel + 4, y = dir < 0 ? 0 : S.H - S.AH + 2, bw = S.CW - 8, bh = S.AH - 3;
      const on = o && o === cur;
      c.globalAlpha = o ? 1 : 0.35; c.fillStyle = on ? '#f5c044' : o ? '#8a6428' : '#4a2c2a';
      c.beginPath(); c.roundRect(x, y, bw, bh, 8); c.fill();
      c.fillStyle = on ? '#2b1900' : '#fbf3e2'; const ax = x + bw / 2 - (o ? 13 : 0), ay = y + bh / 2;
      c.beginPath(); c.moveTo(ax - 7, ay - dir * 4); c.lineTo(ax + 7, ay - dir * 4); c.lineTo(ax, ay + dir * 5); c.fill();
      if (o) G.Art.draw(c, o.hits[0].sym, x + bw / 2 + 12, ay, 23);
      c.globalAlpha = 1;
    }
    for (const o of S.coins) { c.beginPath(); c.ellipse(o.x, o.y, 5.5 * Math.abs(Math.cos(o.t * 11)) + 1, 5.5, 0, 0, 7); c.fillStyle = '#ffd84a'; c.fill(); c.lineWidth = 1.3; c.strokeStyle = '#8a5a10'; c.stroke(); }
  },
  line(cells, col, w, alpha, dash) {
    const S = G.SlotView, c = S.c, p = cells.map(q => S.center(q[0], q[1]));
    c.save(); c.globalAlpha = alpha; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; if (dash) c.setLineDash([7, 8]);
    c.shadowColor = col; c.shadowBlur = 8; c.beginPath(); c.moveTo(p[0][0], p[0][1]); c.lineTo(p[2][0], p[2][1]); c.stroke(); c.setLineDash([]);
    for (const q of p) { c.lineWidth = 3; c.beginPath(); c.roundRect(q[0] - 31, q[1] - 22, 62, 44, 9); c.stroke(); }
    c.restore();
  }
};
