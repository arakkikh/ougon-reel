// 自動戦闘のルール。画面とは切り離してあり、1000回の自動プレイでも同じものを使います。
var G = globalThis.G || (globalThis.G = {});

G.Battle = {
  DT: 1 / 20,
  // x=列の位置(画面では上下)、y=進んだ距離(画面では右から左)。GOAL が城門
  W: 56, GOAL: 130,
  cell(i) { return { x: 8.5 + 13 * (i % 4), y: 82 + 16 * Math.floor(i / 4) }; },

  create(units, wave, seed) {
    const c = DATA.config, w = DATA.waves[wave - 1];
    const b = { t: 0, wave, type: w.type, r: G.rng(seed), list: [], queue: [], passed: 0,
      kills: 0, total: 0, result: null, events: [], nextId: 1, wipedAt: null };
    b.hpK = 1 + c.enemyHpGrowth * (wave - 1);
    b.atkK = 1 + c.enemyAtkGrowth * (wave - 1);
    for (const u of units) {
      const d = DATA.units[u.id], s = G.Run.stats(u), p = G.Battle.cell(u.pos), fx = DATA.traits[u.trait].fx;
      b.list.push({ id: b.nextId++, uid: u.uid, key: u.id, side: 'u', x: p.x, y: p.y, hx: p.x, hy: p.y, size: 9,
        hp: s.hp, max: s.hp, atk: s.atk, def: s.def, rate: s.rate, range: d.range, speed: d.speed,
        skill: d.skill, fx, shield: Math.round(s.hp * (fx.startShield || 0)), cd: 0.4, n: 0, sk: d.skill === 'charge' ? 0 : 3, combo: 0, haste: 0, slow: 0,
        revived: false, dealt: 0 });
    }
    for (const [id, n, at, gap] of w.groups) for (let i = 0; i < n; i++) b.queue.push({ id, at: at + i * gap });
    b.queue.sort((a, z) => a.at - z.at);
    b.total = b.queue.length;
    return b;
  },

  spawn(b, id, x, y) {
    const d = DATA.enemies[id], hp = Math.round(d.hp * b.hpK);
    b.list.push({ id: b.nextId++, key: id, side: 'e', x, y, hx: x, size: d.size, hp, max: hp, atk: d.atk * b.atkK,
      def: d.def, rate: d.rate, range: d.range, speed: d.speed, skill: d.skill, ai: d.ai, fx: {}, shield: 0,
      cd: 0.5, n: 0, sk: 6, haste: 0, slow: 0 });
  },

  hurt(b, from, to, raw, kind) {
    if (to.hp <= 0) return;
    let k = 1, crit = false;
    if (from.side === 'u') {
      if (from.fx.execute && to.hp / to.max <= 0.3) k *= 1 + from.fx.execute;
      if (from.fx.opener && to.hp >= to.max) k *= 1 + from.fx.opener;
      if (from.fx.crit && b.r.next() < from.fx.crit) { k *= 2; crit = true; }
    } else if (b.t > DATA.config.rageStart) k *= 1 + (b.t - DATA.config.rageStart) * 0.05;
    let dmg = Math.max(1, Math.round(raw * k * 100 / (100 + (kind === 'magic' ? 0 : to.def))));
    b.events.push({ k: 'hit', kind, from: from.id, to: to.id, x: to.x, y: to.y, fx: from.x, fy: from.y, n: dmg, crit, side: to.side });
    const block = Math.min(to.shield, dmg);
    to.shield -= block;
    const real = Math.min(to.hp, dmg - block);
    to.hp -= real;
    if (from.side === 'u') {
      from.dealt += real;
      if (from.fx.lifesteal && real) G.Battle.heal(b, from, real * from.fx.lifesteal, true);
      if (from.fx.slow) to.slow = Math.max(to.slow, from.fx.slow);
    }
    if (to.fx.thorns && from.hp > 0 && kind !== 'thorns') G.Battle.hurt(b, to, from, dmg * to.fx.thorns, 'thorns');
    if (to.hp <= 0) {
      if (to.fx.revive && !to.revived) {
        to.revived = true; to.hp = Math.round(to.max * to.fx.revive);
        b.events.push({ k: 'revive', x: to.x, y: to.y });
        return;
      }
      if (to.side === 'e') b.kills++;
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
    const near = list.filter(o => o.y > 38 && o.ai !== 'runner');
    return near.length ? near.reduce((p, o) => o.max > p.max || (o.max === p.max && o.id < p.id) ? o : p) : G.Battle.nearest(from, list);
  },

  nearest(from, list) {
    let best = null, bd = 1e9;
    for (const o of list) {
      let d = Math.hypot(o.x - from.x, o.y - from.y);
      if (o.skill === 'guard') d *= 0.6;     // 盾役は狙われやすい
      if (d < bd) { bd = d; best = o; }
    }
    return best;
  },

  act(b, a, target, foes, friends) {
    a.n++;
    const boost = a.atk;
    if (a.skill === 'heal') {
      const low = friends.filter(o => o.hp > 0 && o.hp < o.max && o !== a || o === a && o.hp < o.max * 0.7)
        .sort((x, z) => x.hp / x.max - z.hp / z.max)[0];
      if (low && low.hp / low.max < 0.92) { G.Battle.heal(b, low, boost * (a.side === 'u' ? 1.25 : 1)); return true; }
    }
    if (!target) return false;
    const area = (r, k, kind) => {
      b.events.push({ k: 'area', x: target.x, y: target.y, r, side: a.side });
      for (const o of foes) if (o.hp > 0 && (o === target || Math.hypot(o.x - target.x, o.y - target.y) <= r))
        G.Battle.hurt(b, a, o, boost * (o === target ? 1 : k), kind);
    };
    if (a.skill === 'pierce') {
      // 槍の届く一直線にいる敵をまとめて突く
      const dx = target.x - a.x, dy = target.y - a.y, d = Math.hypot(dx, dy) || 1, len = Math.max(d, a.range) + 12;
      b.events.push({ k: 'thrust', x: a.x, y: a.y, tx: a.x + dx / d * len, ty: a.y + dy / d * len });
      for (const o of foes) {
        const ox = o.x - a.x, oy = o.y - a.y, along = (ox * dx + oy * dy) / d, off = Math.abs(ox * dy - oy * dx) / d;
        if (o === target || (along > 0 && along <= len && off <= 5 + o.size * 0.25)) G.Battle.hurt(b, a, o, boost * (o === target ? 1 : 0.8), 'melee');
      }
    } else if (a.skill === 'charge' && a.charged) {
      a.charged = false; a.sk = 8;
      b.events.push({ k: 'area', x: target.x, y: target.y, r: 12, side: 'u' });
      G.Battle.hurt(b, a, target, boost * 2.5, 'smash');
      target.y -= target.size > 14 ? 2 : 9; target.cd += 0.5;
    } else if (a.skill === 'duel') {
      a.combo = a.foe === target.id ? Math.min(6, a.combo + 1) : 0; a.foe = target.id;
      G.Battle.hurt(b, a, target, boost * (1 + a.combo * 0.1), 'melee');
    } else if (a.skill === 'magic') G.Battle.hurt(b, a, target, boost, 'magic');
    else if ((a.skill === 'smash' || a.skill === 'summon') && a.n % 3 === 0) area(20, 0.7, 'smash');
    else if (a.skill === 'snipe') G.Battle.hurt(b, a, target, boost * (a.n % 4 === 0 ? 2 : 1), 'arrow');
    else G.Battle.hurt(b, a, target, boost, a.range > 20 ? 'shot' : 'melee');
    return true;
  },

  step(b) {
    if (b.result) return;
    const dt = G.Battle.DT;
    b.t += dt;
    while (b.queue.length && b.queue[0].at <= b.t) {
      const q = b.queue.shift(), big = DATA.enemies[q.id].size > 14;
      G.Battle.spawn(b, q.id, big ? 28 : 6 + b.r.next() * 44, big ? -4 : -2 - b.r.next() * 4);
    }
    const us = b.list.filter(o => o.side === 'u' && o.hp > 0), es = b.list.filter(o => o.side === 'e' && o.hp > 0);

    for (const a of b.list) {
      if (a.hp <= 0) continue;
      const mine = a.side === 'u' ? us : es, foes = (a.side === 'u' ? es : us).filter(o => o.hp > 0);
      a.haste = Math.max(0, a.haste - dt); a.slow = Math.max(0, a.slow - dt);
      const spd = (a.haste > 0 ? 1.35 : 1) * (a.slow > 0 ? 0.6 : 1);
      if (a.fx.regen) { a.rg = (a.rg || 0) + dt; if (a.rg >= 1) { a.rg -= 1; G.Battle.heal(b, a, a.max * a.fx.regen, true); } }

      // 一定時間ごとの技
      a.sk -= dt;
      if (a.sk <= 0) {
        if (a.skill === 'guard') { a.sk = 6; a.shield = Math.max(a.shield, Math.round(a.max * 0.18)); b.events.push({ k: 'shield', x: a.x, y: a.y }); }
        else if (a.skill === 'charge') a.charged = true;
        else if (a.skill === 'summon') {
          a.sk = 9;
          for (const s of [-1, 1]) { G.Battle.spawn(b, DATA.enemies[a.key].summon, a.x + s * 13, a.y); b.total++; }
          b.events.push({ k: 'call', x: a.x, y: a.y });
        } else a.sk = 1e9;
      }

      const runs = a.ai === 'runner' || (a.side === 'e' && !foes.length);
      const target = runs ? null : a.skill === 'duel' && foes.length ? G.Battle.strongest(a, foes) : G.Battle.nearest(a, foes);
      const dist = target ? Math.hypot(target.x - a.x, target.y - a.y) - (target.size + a.size) * 0.3 : 1e9;
      const reach = target && dist <= a.range;

      // 移動
      let mx = 0, my = 0;
      if (a.side === 'e') {
        if (runs) { my = 1; }
        else if (!reach) { const d = Math.hypot(target.x - a.x, target.y - a.y) || 1; mx = (target.x - a.x) / d; my = (target.y - a.y) / d; }
      } else if (a.speed) {
        // 近接の仲間は、近づいた敵へ踏み込み、いなければ持ち場へ戻る
        const go = target && (target.y > 38 || b.t > 25) ? target : null;
        if (go) { if (!reach) { const d = Math.hypot(go.x - a.x, go.y - a.y) || 1; mx = (go.x - a.x) / d; my = (go.y - a.y) / d; } }
        else { const dx = a.hx - a.x, dy = a.hy - a.y, d = Math.hypot(dx, dy); if (d > 1) { mx = dx / d; my = dy / d; } }
      }
      const v = a.speed * spd * (a.charged ? 2.6 : 1) * (a.side === 'e' && !us.length ? 3 : 1);
      a.x += mx * v * dt; a.y += my * v * dt;
      // 重なりすぎを防ぐ
      if (a.speed && (mx || my || a.side === 'e')) for (const o of mine) {
        if (o === a || o.hp <= 0) continue;
        const dx = a.x - o.x, dy = a.y - o.y, d = Math.hypot(dx, dy), min = (a.size + o.size) * 0.62;
        if (d < min) { const s = (min - d) * 0.15; a.x += (d ? dx / d : (a.id > o.id ? 1 : -1)) * s; a.y += (d ? dy / d : 0) * s * 0.4; }
      }
      a.x = Math.max(4, Math.min(52, a.x));

      if (a.side === 'e' && a.y >= G.Battle.GOAL) {
        a.hp = 0; a.gone = true; b.passed++;
        b.events.push({ k: 'pass', x: a.x, y: a.y });
        continue;
      }

      // 行動
      a.cd -= dt * spd;
      if (a.cd <= 0 && a.rate > 0) {
        const done = (reach || a.skill === 'heal') && G.Battle.act(b, a, reach ? target : null, foes, mine);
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
