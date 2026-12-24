// 効果音。音のファイルは使わず、その場で作って鳴らす
var G = globalThis.G || (globalThis.G = {});
G.Audio = {
  on: true, ctx: null, last: {},
  // iPhoneでは画面に触れたときにしか音を始められない
  unlock() {
    if (!G.Audio.on) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      if (!G.Audio.ctx) { G.Audio.ctx = new AC(); G.Audio.out = G.Audio.ctx.createGain(); G.Audio.out.gain.value = 0.35; G.Audio.out.connect(G.Audio.ctx.destination); }
      if (G.Audio.ctx.state !== 'running') G.Audio.ctx.resume().catch(() => {});
    } catch (e) { G.Audio.ctx = null; }
  },
  tone(f, d, type, v, f2, at) {
    const A = G.Audio, c = A.ctx; if (!A.on || !c || c.state !== 'running') return;
    const t = c.currentTime + (at || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v || 0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(A.out); o.start(t); o.stop(t + d + 0.02);
  },
  play(name, n) {
    // 同じ音が重なりすぎないようにする
    const now = performance.now(), T = G.Audio.tone; if (now - (G.Audio.last[name] || -99) < 45) return; G.Audio.last[name] = now;
    n = n || 0;
    switch (name) {
      case 'tap': T(520, 0.06, 'triangle', 0.25); break;
      case 'tick': T(300, 0.03, 'square', 0.05); break;
      case 'stop': T(170 - n * 10, 0.12, 'square', 0.22, 80); break;
      case 'tense': T(330, 0.7, 'sawtooth', 0.07, 760); break;
      case 'line': [0, 4, 7, 12].forEach((s, i) => T(440 * Math.pow(2, (s + n * 3) / 12), 0.28, 'triangle', 0.3, 0, i * 0.06)); break;
      case 'buy': T(880, 0.08, 'square', 0.12); T(1320, 0.18, 'square', 0.12, 0, 0.07); break;
      case 'promote': [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => T(330 * Math.pow(2, s / 12), 0.5, 'triangle', 0.28, 0, 0.5 + i * 0.09)); T(120, 0.6, 'sawtooth', 0.1, 900); break;
      case 'streak': [0, 4, 7].forEach((s, i) => T(523 * Math.pow(2, (s + Math.min(n, 6) * 2) / 12), 0.2, 'square', 0.1, 0, 0.3 + i * 0.07)); break;
      case 'boss': T(110, 0.9, 'sawtooth', 0.2, 55); T(82, 0.9, 'square', 0.12, 41, 0.25); T(220, 0.5, 'triangle', 0.2, 110, 0.5); break;
      case 'miss': T(220, 0.2, 'sine', 0.2, 150); break;
      case 'melee': T(190, 0.07, 'square', 0.09, 90); break;
      case 'arrow': T(900, 0.06, 'triangle', 0.1, 400); break;
      case 'thud': T(420, 0.05, 'square', 0.06, 160); break;
      case 'cast': T(520, 0.14, 'sine', 0.1, 1180); break;
      case 'fire': T(260, 0.2, 'sawtooth', 0.1, 60); break;
      case 'heal': T(660, 0.14, 'sine', 0.12, 990); break;
      case 'bell': T(1180, 0.6, 'sine', 0.16); T(1770, 0.4, 'sine', 0.08); break;
      case 'die': T(150, 0.18, 'triangle', 0.2, 50); break;
      case 'pass': T(300, 0.5, 'sawtooth', 0.25, 70); break;
      case 'win': [0, 4, 7, 12, 16].forEach((s, i) => T(392 * Math.pow(2, s / 12), 0.35, 'triangle', 0.3, 0, i * 0.1)); break;
      case 'lose': [0, -3, -7, -12].forEach((s, i) => T(330 * Math.pow(2, s / 12), 0.45, 'sine', 0.3, 0, i * 0.18)); break;
    }
  }
};
