// 自動戦闘のルール。画面とは切り離してあり、1000回の自動プレイでも同じものを使います。
/* 技(skill)の部品。data の中で自由に組み合わせられる
   taunt 狙われやすい / guard{every,rate,allies} 数秒ごとに盾 / big{every,mul} 何回かに1回強い一撃 / multi 同時に狙う数
   pierce 一直線に貫く太さ / area{every,r,k} 周りも攻撃 / magic 守りを無視 / charge{every,mul,r,stun,again} 突撃
   duel{per,max,resist} 一騎打ち / heal{mul,n} 回復 / juggle 気まぐれ / spawn{id,every,max} 仲間を呼ぶ
   call{id,every} 敵が手下を呼ぶ / song{every,haste,slow,shield} 全体の速さを変える / aura{def} いるだけで効く / fx 特殊効果と同じもの */
var G = globalThis.G || (globalThis.G = {});

G.Battle = {
  DT: 1 / 20,
  // x=列の位置(画面では上下)、y=進んだ距離(画面では右から左)。GOAL が城門、EDGE が画面の右端
  W: 56, GOAL: 130, EDGE: -5,
  cell(i) { return { x: 8.5 + 13 * (i % 4), y: 82 + 16 * Math.floor(i / 4) }; },

  // 出撃中の数から、陣営ボーナスを求める
  factions(units) {
    const n = {}; for (const u of units) { const f = DATA.units[u.id].faction; if (f) n[f] = (n[f] || 0) + 1; }
    return Object.keys(n).map(id => { const st = DATA.factions[id].steps; return { id, n: n[id], step: st.filter(s => n[id] >= s.n).pop() || null, next: st.find(s => n[id] < s.n) || null }; });
  },

  // ウェーブが進んだときの敵の強さの倍率
  growth(g, wave) { return Math.pow(1 + g.step * (wave - 1), g.pow) * Math.pow(DATA.config.endlessGrowth, Math.max(0, wave - 30)); },
  SEEN: 4, // これより左まで来た敵(画面に見えている敵)だけを狙う

  // 攻撃範囲(コアとスキルツリーで伸びるのは遠距離だけ)
  range(u, run) { const d = DATA.units[u.id]; return d.range + (d.range > 29 ? G.Run.bonus(run, 'range') : 0); },

  // 覚醒を反映した技。元のデータは変えない
  skill(u) {
    const d = DATA.units[u.id], S = Object.assign({}, d.skill); S.fx = Object.assign({}, S.fx);
    for (const a of G.Run.awakened(u)) {
      for (const k in a.fx) S.fx[k] = Math.max(S.fx[k] || 0, 0) + a.fx[k];
      Object.assign(S, a.replace);
      if (a.multi) S.multi = (S.multi || 1) + a.multi;
      if (a.scale) for (const k in a.scale) if (S[k]) S[k] *= a.scale[k];
      if (a.wide) { if (S.heal) S.heal = { mul: S.heal.mul, n: S.heal.n + 1 }; else S.area = S.area ? Object.assign({}, S.area, { r: S.area.r + 5 }) : { every: 2, r: 12, k: 0.6 }; }
      if (a.charge && S.charge) { S.charge = Object.assign({}, S.charge); for (const k in a.charge) S.charge[k] += a.charge[k]; }
      if (a.duel && S.duel) S.duel = Object.assign({}, S.duel, { max: S.duel.max + a.duel });
    }
    return S;
  },

  // opt: run=そのランの情報(コアや道具の効果)
  create(units, wave, seed, run) {
    const c = DATA.config, w = G.Run.wave(run), use = run.next || {}, st = G.Run.stage(run), md = G.Run.mode(run), plus = k => G.Run.bonus(run, k), late = Math.min(1, (wave - 1) / 29);
    const b = { t: 0, wave, type: w.type, r: G.rng(seed), list: [], queue: [], passed: 0,
      kills: 0, total: 0, result: null, events: [], nextId: 1, wipedAt: null };
    b.hpK = G.Battle.growth(c.enemyHp, wave) * (use.barrel ? 0.88 : 1) * st.power[0] * md.power * Math.pow(st.power[2] * md.late, late);
    b.atkK = G.Battle.growth(c.enemyAtk, wave) * st.power[1] * md.power * Math.pow(st.power[2] * md.late, late * 0.5);
    b.foeSpeed = use.trap ? 0.85 : 1; b.bossK = 1 + plus('boss'); b.team = {};
    for (const k of ['thorns', 'lifesteal', 'startShield', 'crit', 'execute', 'regen']) if (plus('fx_' + k)) b.team[k] = plus('fx_' + k);
    if (use.ward) b.team.startShield = (b.team.startShield || 0) + 0.2;
    const f = b.fac = { def: 0, atk: 0, rate: 0, heal: 0, regen: 0, area: 0, areaDmg: 0 };
    for (const x of G.Battle.factions(units)) if (x.step) for (const k in x.step.fx) f[k] += x.step.fx[k];
    for (const u of units) f.def += (DATA.units[u.id].skill.aura || {}).def || 0;
    for (const u of units) {
      const d = DATA.units[u.id], s = G.Run.stats(u, run), p = G.Battle.cell(u.pos);
      G.Battle.join(b, { uid: u.uid, key: u.id, x: p.x, y: p.y, size: 9, hp: s.hp, atk: s.atk, def: s.def, rate: s.rate, range: G.Battle.range(u, run), speed: d.speed * (1 + plus('move')), S: G.Battle.skill(u), wake: G.Run.awakened(u).length, trait: DATA.traits[u.trait].fx, haste: use.banner ? 10 : 0 });
    }
    for (const [id, n, at, gap, k] of w.groups) for (let i = 0; i < n; i++) b.queue.push({ id, at: at + i * gap, k: k || 1 });
    // エンドレスの奥では、特殊効果を持つ精鋭が混ざる
    const small = b.queue.filter(q => DATA.enemies[q.id].size <= 14 && q.id !== 'thief'); for (let i = 0; i < Math.min(4, Math.floor((wave - c.eliteFrom) / 20) + 1) && small.length && wave >= c.eliteFrom; i++) { const q = small.splice(b.r.int(small.length), 1)[0]; q.elite = b.r.pick(['lifesteal', 'thorns', 'startShield', 'regen', 'revive', 'slow']); q.k = 2; }
    b.queue.sort((a, z) => a.at - z.at);
    b.total = b.queue.length;
    return b;
  },

  // 味方を戦場に加える
  join(b, o) {
    const S = o.S || {}, f = b.fac, fx = Object.assign({}, o.trait);
    for (const k in b.team) fx[k] = (fx[k] || 0) + b.team[k];
    for (const k in S.fx) fx[k] = (fx[k] || 0) + S.fx[k];
    if (f.regen) fx.regen = (fx.regen || 0) + f.regen;
    b.list.push({ id: b.nextId++, side: 'u', uid: o.uid, owner: o.owner || null, wake: o.wake || 0, key: o.key, x: o.x, y: o.y, hx: o.x, hy: o.y, size: o.size, hp: o.hp, max: o.hp,
      atk: o.atk * (1 + f.atk), def: o.def + f.def, rate: o.rate * (1 + f.rate), range: o.range, speed: o.speed, S, fx, shield: Math.round(o.hp * (fx.startShield || 0)),
      cd: 0.4, n: 0, haste: o.haste || 0, slow: 0, tm: G.Battle.timers(S), charged: !!S.charge, combo: 0, revived: false, dealt: 0 });
  },
  timers(S) { const t = {}; for (const [k, at] of [['guard', 3], ['spawn', 1.5], ['song', 3], ['call', 6]]) if (S[k]) t[k] = at; if (S.charge) t.charge = S.charge.every; return t; },

  spawn(b, id, x, y, k, elite) {
    const d = DATA.enemies[id], hp = Math.round(d.hp * b.hpK * (k || 1)), fx = elite ? Object.assign({}, d.fx, { [elite]: { lifesteal: 0.3, thorns: 0.15, startShield: 0.5, regen: 0.02, revive: 0.5, slow: 2 }[elite] }) : d.fx || {}, S = d.skill || {};
    b.list.push({ id: b.nextId++, key: id, side: 'e', x, y, hx: x, size: d.size, hp, max: hp, atk: d.atk * b.atkK,
      def: d.def, rate: d.rate, range: d.range, speed: d.speed * b.foeSpeed, S, ai: d.ai, fx, elite: !!elite, charged: false, shield: Math.round(hp * (fx.startShield || 0)), cd: 0.5, n: 0, haste: 0, slow: 0, tm: G.Battle.timers(S) });
  },

  hurt(b, from, to, raw, kind, magic) {
    if (to.hp <= 0) return;
    let k = 1, crit = false;
    if (from.side === 'u') {
      if (from.fx.execute && to.hp / to.max <= 0.3) k *= 1 + from.fx.execute;
      if (from.fx.opener && to.hp >= to.max) k *= 1 + from.fx.opener;
      if (to.size > 14) k *= b.bossK;
      if (from.fx.crit && b.r.next() < from.fx.crit) { k *= 2; crit = true; }
    } else {
      if (b.t > DATA.config.rageStart) k *= 1 + (b.t - DATA.config.rageStart) * 0.05;
      if (to.S.duel && to.S.duel.resist && to.foe === from.id) k *= 1 - to.S.duel.resist;
    }
    const dmg = Math.max(1, Math.round(raw * k * 100 / (100 + (magic ? 0 : to.def))));
    b.events.push({ k: 'hit', kind, from: from.id, x: to.x, y: to.y, fx: from.x, fy: from.y, n: dmg, crit, side: to.side });
    const block = Math.min(to.shield, dmg);
    to.shield -= block;
    const real = Math.min(to.hp, dmg - block);
    to.hp -= real;
    if (from.side === 'u') {
      (from.owner || from).dealt += real;
      if (from.fx.lifesteal && real) G.Battle.heal(b, from, real * from.fx.lifesteal, true);
    }
    if (from.fx.slow) to.slow = Math.max(to.slow, from.fx.slow);
    if (to.fx.thorns && from.hp > 0 && kind !== 'thorns') G.Battle.hurt(b, to, from, dmg * to.fx.thorns, 'thorns');
    if (to.hp <= 0) {
      if (to.fx.revive && !to.revived) {
        to.revived = true; to.hp = Math.round(to.max * to.fx.revive);
        b.events.push({ k: 'revive', x: to.x, y: to.y });
        return;
      }
      if (to.side === 'e') { b.kills++; if (from.S.charge && from.S.charge.again) from.charged = true; }
      b.events.push({ k: 'die', id: to.id, key: to.key, side: to.side, x: to.x, y: to.y, size: to.size });
    }
  },

  heal(b, u, n, quiet) {
    // 長引いた戦闘では回復が弱まり、決着がつくようにする
    if (b.t > DATA.config.rageStart) n *= Math.max(0, 1 - (b.t - DATA.config.rageStart) * 0.04);
    const v = Math.min(u.max - u.hp, Math.round(n));
    if (v <= 0 || u.hp <= 0) return;
    u.hp += v;
    if (!quiet) b.events.push({ k: 'heal', x: u.x, y: u.y, n: v });
  },

  // 決闘者は、近くまで来た中で一番強い敵を選ぶ
  strongest(from, list) {
    const near = list.filter(o => o.ai !== 'runner');
    return near.length ? near.reduce((p, o) => o.max > p.max || (o.max === p.max && o.id < p.id) ? o : p) : G.Battle.nearest(from, list);
  },
  // 後ろの仲間を狙う敵(diver)は、一番城門に近い相手を選ぶ
  rearmost(list) { return list.reduce((p, o) => o.y > p.y + 1 || (Math.abs(o.y - p.y) <= 1 && o.id < p.id) ? o : p); },
  nearest(from, list) {
    let best = null, bd = 1e9;
    for (const o of list) {
      let d = Math.hypot(o.x - from.x, o.y - from.y);
      if (o.S.taunt) d *= 0.6;
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  },
  gap(a, o) { return Math.hypot(o.x - a.x, o.y - a.y) - (o.size + a.size) * 0.3; },

  act(b, a, target, foes, friends) {
    const S = a.S, ally = a.side === 'u'; a.n++;
    if (S.heal) {
      const low = friends.filter(o => o.hp > 0 && o.hp / o.max < (o === a ? 0.7 : 0.92) && (!ally || G.Battle.gap(a, o) <= a.range)).sort((x, z) => x.hp / x.max - z.hp / z.max).slice(0, S.heal.n);
      if (low.length) { for (const o of low) G.Battle.heal(b, o, a.atk * S.heal.mul * (ally ? 1 + b.fac.heal : 1)); b.events.push({ k: 'cast', from: a.id }); return true; }
    }
    if (!target) return false;
    let raw = a.atk;
    const kind = S.magic ? 'magic' : S.smash ? 'melee' : a.range > 30 ? 'arrow' : 'melee';
    const hit = (o, m, kd) => G.Battle.hurt(b, a, o, raw * m, kd || kind, S.magic);
    const area = (r, k, kd) => {
      if (ally) { r *= 1 + b.fac.area; raw *= 1 + b.fac.areaDmg; }
      b.events.push({ k: 'area', x: target.x, y: target.y, r, side: a.side, magic: S.magic });
      const all = foes.filter(o => o.hp > 0 && (o === target || Math.hypot(o.x - target.x, o.y - target.y) <= r + o.size * 0.2));
      for (const o of all) hit(o, o === target ? 1 : k, kd);
      return all;
    };
    if (S.juggle) { const near = foes.filter(o => o.hp > 0 && G.Battle.gap(a, o) <= a.range); target = near[b.r.int(near.length)] || target; raw *= 0.5 + 2 * b.r.next(); }
    if (S.big && a.n % S.big.every === 0) raw *= S.big.mul;
    if (S.duel) { a.combo = a.foe === target.id ? Math.min(S.duel.max, a.combo + S.duel.per) : 0; a.foe = target.id; raw *= 1 + a.combo; }
    if (a.charged) {
      a.charged = false; a.tm.charge = S.charge.every;
      raw *= S.charge.mul; const all = S.charge.r ? area(S.charge.r, 0.6, 'smash') : (hit(target, 1, 'smash'), [target]);
      for (const o of all) { o.y = ally ? Math.max(Math.min(o.y, G.Battle.SEEN + 2), o.y - (o.size > 14 ? 2 : 9)) : Math.min(G.Battle.GOAL - 6, o.y + 6); o.cd += S.charge.stun; }
    } else if (S.pierce) {
      // 槍の届く一直線にいる敵をまとめて突く
      const dx = target.x - a.x, dy = target.y - a.y, d = Math.hypot(dx, dy) || 1, len = Math.max(d, a.range) + 12;
      b.events.push({ k: 'thrust', x: a.x, y: a.y, tx: a.x + dx / d * len, ty: a.y + dy / d * len });
      for (const o of foes) {
        const ox = o.x - a.x, oy = o.y - a.y, along = (ox * dx + oy * dy) / d, off = Math.abs(ox * dy - oy * dx) / d;
        if (o === target || (along > 0 && along <= len && off <= S.pierce + o.size * 0.25)) hit(o, o === target ? 1 : 0.8);
      }
    } else if (S.area && a.n % S.area.every === 0) area(S.area.r, S.area.k, S.smash ? 'smash' : null);
    else if (S.multi) foes.filter(o => o.hp > 0 && G.Battle.gap(a, o) <= a.range).sort((x, z) => G.Battle.gap(a, x) - G.Battle.gap(a, z)).slice(0, S.multi).forEach(o => hit(o, 1));
    else hit(target, 1);
    return true;
  },

  // 一定時間ごとの技
  timed(b, a, us, es) {
    const S = a.S, at = { x: a.x, y: a.y };
    if (a.tm.guard <= 0) { a.tm.guard = S.guard.every; a.shield = Math.max(a.shield, Math.round(a.max * S.guard.rate)); if (S.guard.allies) for (const o of us) o.shield = Math.max(o.shield, Math.round(o.max * S.guard.allies)); b.events.push({ k: 'shield', all: !!S.guard.allies, ...at }); }
    if (a.tm.charge <= 0) { a.tm.charge = S.charge.every; a.charged = true; }
    if (a.tm.song <= 0) {
      a.tm.song = S.song.every; for (const o of us) { o.haste = Math.max(o.haste, S.song.haste); if (S.song.shield) o.shield = Math.max(o.shield, Math.round(o.max * S.song.shield)); }
      for (const o of es) o.slow = Math.max(o.slow, S.song.slow); b.events.push({ k: 'song', ...at });
    }
    if (a.tm.spawn <= 0) {
      a.tm.spawn = S.spawn.every;
      if (us.filter(o => o.owner === a && o.hp > 0).length < S.spawn.max) {
        const p = DATA.pets[S.spawn.id]; b.events.push({ k: 'call', x: a.x, y: a.y - 10 });
        G.Battle.join(b, { owner: a, key: S.spawn.id, x: a.x + (b.r.next() - 0.5) * 10, y: a.y - 10, size: p.size, hp: Math.round(a.max * p.hp), atk: a.atk / (1 + b.fac.atk) * p.atk, def: p.def, rate: p.rate, range: p.range, speed: p.speed, S: p.skill || {} });
      }
    }
    if (a.tm.call <= 0) { a.tm.call = S.call.every; for (const s of [-1, 1]) { G.Battle.spawn(b, S.call.id, a.x + s * 13, a.y); b.total++; } b.events.push({ k: 'call', ...at }); }
  },

  step(b) {
    if (b.result) return;
    const dt = G.Battle.DT;
    b.t += dt;
    while (b.queue.length && b.queue[0].at <= b.t) {
      // 画面の右端の外(奥)から出てくる。大きい敵ほど遠くから
      const q = b.queue.shift(), size = DATA.enemies[q.id].size, big = size > 14;
      G.Battle.spawn(b, q.id, big ? 28 : 6 + b.r.next() * 44, G.Battle.EDGE - (big ? size * 0.5 + 5 : 11), q.k, q.elite);
    }
    const us = b.list.filter(o => o.side === 'u' && o.hp > 0), es = b.list.filter(o => o.side === 'e' && o.hp > 0);

    for (const a of b.list.slice()) {
      if (a.hp <= 0) continue;
      const mine = a.side === 'u' ? us : es, foes = (a.side === 'u' ? es : us).filter(o => o.hp > 0 && (a.side === 'e' || o.y > G.Battle.SEEN));
      a.haste = Math.max(0, a.haste - dt); a.slow = Math.max(0, a.slow - dt);
      const spd = (a.haste > 0 ? 1.35 : 1) * (a.slow > 0 ? 0.6 : 1);
      if (a.fx.regen) { a.rg = (a.rg || 0) + dt; if (a.rg >= 1) { a.rg -= 1; G.Battle.heal(b, a, a.max * a.fx.regen, true); } }
      for (const k in a.tm) a.tm[k] -= dt;
      G.Battle.timed(b, a, us, es);

      const runs = a.ai === 'runner' || (a.side === 'e' && !foes.length);
      const hurtAlly = a.side === 'u' && a.S.heal && mine.filter(o => o !== a && o.hp > 0 && o.hp / o.max < 0.92).sort((p, q) => p.hp / p.max - q.hp / q.max)[0];
      const target = runs ? null : a.ai === 'diver' && foes.length ? G.Battle.rearmost(foes) : a.S.duel && foes.length ? G.Battle.strongest(a, foes) : G.Battle.nearest(a, foes);
      const reach = target && G.Battle.gap(a, target) <= a.range;

      // 移動
      let mx = 0, my = 0;
      const toward = o => { const d = Math.hypot(o.x - a.x, o.y - a.y) || 1; mx = (o.x - a.x) / d; my = (o.y - a.y) / d; };
      if (a.side === 'e') { if (runs) my = 1; else if (!reach) toward(target); }
      else if (a.speed) {
        // 敵が見えたら全員が前へ出る。攻撃範囲に入ったら止まって攻撃し、敵がいなければ持ち場へ戻る
        // 回復役は、傷ついた味方が範囲の外にいるときはそちらへ近づく
        if (hurtAlly && G.Battle.gap(a, hurtAlly) > a.range) toward(hurtAlly);
        else if (target) { if (!reach) toward(target); }
        else if (Math.hypot(a.hx - a.x, a.hy - a.y) > 1) toward({ x: a.hx, y: a.hy });
      }
      const v = a.speed * spd * (a.charged ? 2.6 : 1) * (a.side === 'e' && !us.length ? 3 : 1);
      a.x += mx * v * dt; a.y += my * v * dt;
      // 重なりすぎを防ぐ
      if (a.speed && (mx || my || a.side === 'e')) for (const o of mine) {
        if (o === a || o.hp <= 0) continue;
        const dx = a.x - o.x, dy = a.y - o.y, d = Math.hypot(dx, dy), min = (a.size + o.size) * 0.62;
        if (d < min) { const s = (min - d) * 0.15; a.x += (d ? dx / d : (a.id > o.id ? 1 : -1)) * s; a.y += (d ? dy / d : 0) * s * 0.4; }
      }
      a.x = Math.max(4, Math.min(52, a.x)); if (a.side === 'u') a.y = Math.max(14, Math.min(122, a.y));

      if (a.side === 'e' && a.y >= G.Battle.GOAL) {
        a.hp = 0; b.passed++;
        b.events.push({ k: 'pass', x: a.x, y: a.y });
        continue;
      }

      // 行動
      a.cd -= dt * spd;
      if (a.cd <= 0 && a.rate > 0) {
        const done = (reach || a.S.heal) && G.Battle.act(b, a, reach ? target : null, foes, mine);
        a.cd = done ? 1 / a.rate : 0.1;
      }
    }

    b.list = b.list.filter(o => o.hp > 0);
    const liveU = b.list.some(o => o.side === 'u'), liveE = b.list.some(o => o.side === 'e');
    if (!liveU && b.wipedAt === null) { b.wipedAt = b.t; b.events.push({ k: 'wipe' }); }
    if (!liveU) {
      // 全滅後は、残った敵がそのまま城門へ進む(まだ出ていない敵もすぐに出る)
      for (const q of b.queue) q.at = Math.min(q.at, b.t + 0.3);
      if (!liveE && !b.queue.length) b.result = 'lose';
    } else if (!liveE && !b.queue.length) b.result = 'win';
    // 念のための時間切れ
    if (!b.result && b.t > 180) { b.passed += b.list.filter(o => o.side === 'e').length + b.queue.length; b.result = 'lose'; }
  },

  runToEnd(b) { while (!b.result) { G.Battle.step(b); b.events.length = 0; } return b; }
};
