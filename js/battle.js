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
  ADVANCE: 15, // 仲間が持ち場から前へ出てよい距離(ほぼ1マス)。離れた所から攻撃してくる敵には、これを越えて近づく
  // 自動で置くときの目安の場所。0〜3 が前、4〜7 が中、8〜11 が後ろ
  cell(i) { return { x: 8.5 + 13 * (i % 4), y: 82 + 16 * Math.floor(i / 4) }; },
  // 味方の陣地。x0〜y1 が仲間の中心を置ける範囲、AREA が画面で見せる広さ、GAP が仲間どうしの間隔
  ZONE: { x0: 8.5, x1: 47.5, y0: 82, y1: 114 }, AREA: { x0: 2.5, x1: 53.5, y0: 74.6, y1: 121.4 }, GAP: 11.2,
  STEP: 5, LINE: 3, // 置いた場所の前後の差がこれより大きければ、戦闘中もその順番を守る
  // 前の版の記録では、位置がマスの番号で入っている
  spot(p) { return typeof p === 'number' ? G.Battle.cell(p) : p; },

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
    const c = DATA.config, w = G.Run.wave(run), use = run.next || {}, st = G.Run.stage(run), md = G.Run.mode(run), plus = k => G.Run.bonus(run, k), late = Math.min(1, (wave - 1) / 29), grow = st.power[2] * md.late * ((st.tune || {})[run.mode] || 1);
    const b = { t: 0, wave, type: w.type, r: G.rng(seed), list: [], queue: [], passed: 0,
      kills: 0, falls: 0, deaths: 0, fallen: [], total: 0, result: null, events: [], nextId: 1, wipedAt: null };
    b.hpK = G.Battle.growth(c.enemyHp, wave) * (use.barrel ? 0.88 : 1) * st.power[0] * md.power * Math.pow(grow, late);
    b.atkK = G.Battle.growth(c.enemyAtk, wave) * st.power[1] * md.power * Math.pow(grow, late * 0.5);
    const h = b.host = DATA.hosts[run.host] || {}; b.hpK *= h.hp || 1; b.atkK *= h.atk || 1; b.foeRate = h.rate || 1;
    b.foeSpeed = use.trap ? 0.85 : 1; b.bossK = 1 + plus('boss'); b.team = {};
    for (const k of ['thorns', 'lifesteal', 'startShield', 'crit', 'execute', 'regen', 'poison', 'stun', 'sunder', 'chain', 'tough', 'volley', 'revive', 'meteor']) if (plus('fx_' + k)) b.team[k] = plus('fx_' + k);
    if (use.ward) b.team.startShield = (b.team.startShield || 0) + 0.2;
    const f = b.fac = { def: 0, atk: 0, rate: 0, heal: 0, regen: 0, area: 0, areaDmg: 0, death: 0, gear: 0, proc: 0, magic: 0, grudge: 0, miracle: 0 };
    for (const x of G.Battle.factions(units)) if (x.step) for (const k in x.step.fx) f[k] += x.step.fx[k];
    for (const u of units) f.def += (DATA.units[u.id].skill.aura || {}).def || 0;
    b.procK = (1 + f.proc) * (h.proc || 1); b.awe = 0;
    for (const u of units) {
      const tr = G.Run.traitFx(u), mk = G.Run.markFx(u); for (const k in mk) tr[k] = (tr[k] || 0) + mk[k]; b.awe = Math.min(0.5, b.awe + (tr.awe || 0));
      const d = DATA.units[u.id], s = G.Run.stats(u, run), p = G.Battle.spot(u.pos);
      G.Battle.join(b, { uid: u.uid, key: u.id, x: p.x, y: p.y, size: 9, hp: s.hp, atk: s.atk * (w.type === 'normal' ? 1 : 1 + (tr.bigAtk || 0)), def: s.def, rate: s.rate, range: G.Battle.range(u, run), speed: d.speed * (1 + plus('move') + (tr.movePct || 0)), S: G.Battle.skill(u), wake: G.Run.awakened(u).length, trait: tr, haste: Math.max(use.banner ? 10 : 0, tr.startHaste || 0) });
    }
    for (const [id, n, at, gap, k] of w.groups) for (let i = 0; i < n; i++) b.queue.push({ id, at: at + i * gap, k: k || 1 });
    // エンドレスの奥では、特殊効果を持つ精鋭が混ざる
    const small = b.queue.filter(q => DATA.enemies[q.id].size <= 14 && q.id !== 'thief'); for (let i = 0; i < Math.min(4, Math.floor((wave - c.eliteFrom) / 20) + 1) && small.length && wave >= c.eliteFrom; i++) { const q = small.splice(b.r.int(small.length), 1)[0]; q.elite = G.Battle.pickTraits(b, 1 + (wave > 80) + (wave > 120)); q.k = 2; }
    // エンドレスのボスは特性を持つ。100からは50ごとに門番
    if (run.mode === 'endless' && w.type === 'boss' && wave >= 40) { const n = 1 + (wave >= 70) + (wave >= 100), q = b.queue[0]; q.elite = G.Battle.pickTraits(b, n); q.k *= (1 + 0.25 * n) * (wave >= 100 && wave % 50 === 0 ? 1.5 : 1); }
    b.queue.sort((a, z) => a.at - z.at);
    b.total = b.queue.length;
    return b;
  },

  pickTraits(b, n) { const all = Object.keys(DATA.foeTraits), out = []; while (out.length < n) out.push(all.splice(b.r.int(all.length), 1)[0]); return out; },
  // 味方を戦場に加える
  join(b, o) {
    const S = o.S || {}, f = b.fac, fx = Object.assign({}, o.trait);
    for (const k in b.team) fx[k] = (fx[k] || 0) + b.team[k];
    for (const k in S.fx) fx[k] = (fx[k] || 0) + S.fx[k];
    if (f.regen) fx.regen = (fx.regen || 0) + f.regen;
    b.list.push({ id: b.nextId++, side: 'u', uid: o.uid, owner: o.owner || null, wake: o.wake || 0, key: o.key, x: o.x, y: o.y, hx: o.x, hy: o.y, size: o.size, hp: o.hp, max: o.hp,
      atk: o.atk * (1 + f.atk), def: o.def + f.def, rate: o.rate * (1 + f.rate), range: o.range, speed: o.speed, S, fx, shield: Math.round(o.hp * (fx.startShield || 0)),
      cd: 0.4, n: 0, haste: o.haste || 0, slow: 0, tm: G.Battle.timers(S), charged: !!S.charge, hits: 0, combo: 0, revived: false, dealt: 0 });
  },
  timers(S) { const t = {}; for (const [k, at] of [['guard', 3], ['spawn', 1.5], ['song', 3], ['call', 6]]) if (S[k]) t[k] = at; if (S.charge) t.charge = S.charge.every; return t; },

  spawn(b, id, x, y, k, elite) {
    const d = DATA.enemies[id], hp = Math.round(d.hp * b.hpK * (k || 1)), fx = Object.assign({}, d.fx), S = d.skill || {}; for (const t of elite || []) fx[t] = (fx[t] || 0) + DATA.foeTraits[t].v;
    b.list.push({ id: b.nextId++, key: id, side: 'e', x, y, hx: x, size: d.size, hp, max: hp, atk: d.atk * b.atkK,
      def: d.def, rate: d.rate * b.foeRate, range: d.range, speed: d.speed * b.foeSpeed, S, ai: d.ai, fx, hits: 0, elite: elite ? elite.map(t => DATA.foeTraits[t].name).join('・') : null, charged: false, shield: Math.round(hp * (fx.startShield || 0)), cd: 0.5, n: 0, haste: 0, slow: 0, tm: G.Battle.timers(S) });
  },

  // kind が proc(刻印などの追加) dot(毒) thorns(反射) のときは、さらに効果を呼ばない
  hurt(b, from, to, raw, kind, magic) {
    if (to.hp <= 0) return;
    let k = 1, crit = false; const extra = kind === 'proc' || kind === 'dot' || kind === 'venom' || kind === 'thorns', fx = from.fx, ally = from.side === 'u', half = from.hp / from.max >= 0.5;
    if (fx.execute && to.hp / to.max <= 0.3) k *= 1 + fx.execute;
    if (fx.opener && to.hp >= to.max) k *= 1 + fx.opener;
    if (fx.fury) k *= 1 + fx.fury * Math.min(10, from.hits);
    if (fx.adapt && half) k *= 1 + fx.adapt;
    if (from.weak > 0) k *= 1 - from.weakV;
    if (to.sunder > 0) k *= 1 + to.sunderV;
    if (to.fx.tough) k *= 1 - Math.min(0.6, to.fx.tough);
    if (to.fx.adapt && to.hp / to.max < 0.5) k *= 1 - to.fx.adapt;
    if (fx.crit && b.r.next() < fx.crit) { k *= 2; crit = true; }
    if (ally) {
      if (to.size > 14) k *= b.bossK + (fx.bane || 0);
      k *= 1 + b.fac.death * Math.min(10, b.falls); if (magic) k *= 1 + b.fac.magic; if (extra && kind !== 'thorns') k *= b.procK; k *= from.range > 25 ? b.host.far || 1 : b.host.near || 1;
    } else {
      if (b.t > DATA.config.rageStart) k *= 1 + (b.t - DATA.config.rageStart) * 0.05;
      if (to.S.duel && to.S.duel.resist && to.foe === from.id) k *= 1 - to.S.duel.resist;
      k *= 1 - b.awe; if (b.fac.grudge && !extra) { from.sunder = 4; from.sunderV = Math.max(from.sunderV || 0, b.fac.grudge); }
    }
    if (kind === 'venom') { k = 1; crit = false; } // 最大体力から決まる毒は、ほかの強化を受けない
    if (from.tiny > 0) k *= 1 - from.tinyV;
    // 刻印「防御」: 攻撃を完全に防ぐ
    if (to.fx.ward && !extra && b.r.next() < Math.min(0.6, to.fx.ward)) { b.events.push({ k: 'block', to: to.id, extra, tag: b.tag, x: to.x, y: to.y }); from.proc = false; return; }
    const dmg = Math.max(1, Math.round(raw * k * 100 / (100 + (magic ? 0 : to.def))));
    const ev = { k: 'hit', kind, from: from.id, to: to.id, tag: b.tag, x: to.x, y: to.y, fx: from.x, fy: from.y, n: dmg, crit, side: to.side }; b.events.push(ev);
    const block = Math.min(to.shield, dmg);
    to.shield -= block;
    const real = ev.real = Math.min(to.hp, dmg - block);
    to.hp -= real;
    if (ally) (from.owner || from).dealt += real;
    if (fx.lifesteal && real && from.hp > 0 && kind !== 'venom') G.Battle.heal(b, from, real * fx.lifesteal, true);
    if (!extra) {
      if (fx.slow) to.slow = Math.max(to.slow, fx.slow);
      if (fx.sunder) { to.sunderV = to.sunder > 0 ? Math.max(to.sunderV, fx.sunder) : fx.sunder; to.sunder = 4; }
      if (fx.weaken) { to.weakV = to.weak > 0 ? Math.max(to.weakV, fx.weaken) : fx.weaken; to.weak = 4; }
      if (fx.poison && (!to.dot || to.dot.n <= from.atk * fx.poison)) to.dot = { from, n: from.atk * fx.poison, t: 3, tick: to.dot ? to.dot.tick : 1 };
      if (to.fx.thorns && from.hp > 0) G.Battle.hurt(b, to, from, dmg * to.fx.thorns, 'thorns');
    }
    if (to.hp <= 0) {
      if (to.fx.revive && !to.revived) {
        to.revived = true; to.hp = Math.round(to.max * Math.min(1, to.fx.revive));
        b.events.push({ k: 'revive', id: to.id, x: to.x, y: to.y });
      } else {
        b.falls++;
        if (to.side === 'e') { b.kills++; if (from.S.charge && from.S.charge.again) from.charged = true; } else if (to.uid) { b.deaths++; b.fallen.push(to); }
        if (from.hp > 0) { if (fx.killheal) G.Battle.heal(b, from, from.max * fx.killheal, true); if (fx.overload && !from.over) { from.over = true; b.events.push({ k: 'power', x: from.x, y: from.y }); } if (fx.killhaste) from.haste = Math.max(from.haste, fx.killhaste); }
        b.events.push({ k: 'die', id: to.id, key: to.key, side: to.side, x: to.x, y: to.y, size: to.size });
      }
    }
    // 1回の攻撃につき、最初に当たった敵からだけ追加の効果が出る
    if (!extra && from.proc) { from.proc = false; if (from.hp > 0) G.Battle.procs(b, from, to, dmg); }
  },
  stun(b, o, t) { if (o.hp <= 0) return; o.stun = Math.max(o.stun || 0, t * G.Battle.big(o, 'stun')); b.events.push({ k: 'stun', x: o.x, y: o.y }); },
  // 刻印・宝具・特殊効果の、確率で起きる追加の効果
  // 体の大きい敵には、時間や距離を短くする
  big(o, k) { return o.size > 14 ? DATA.markBig[k] : 1; },
  // 1.5体なら、1体と、半分の確率でもう1体
  count(b, n) { const w = Math.floor(n + 1e-9); return w + (n - w > 0.01 && b.r.next() < n - w ? 1 : 0); },
  procs(b, a, t, dmg) {
    const fx = a.fx, luck = p => b.r.next() < p, foes = () => b.list.filter(o => o.side !== a.side && o.hp > 0 && o.y > G.Battle.EDGE), far = o => Math.hypot(o.x - t.x, o.y - t.y), hit = (o, m) => G.Battle.hurt(b, a, o, a.atk * m, 'proc', a.S.magic);
    const ring = (r, col) => b.events.push({ k: 'burst', x: t.x, y: t.y, r, col });
    const live = t.hp > 0;
    if (fx.skewer) {
      // 攻撃した向きの、さらに奥にいる敵に当てる
      const dx = t.x - a.x, dy = t.y - a.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, on = o => (o.x - t.x) * ux + (o.y - t.y) * uy, list = foes().filter(o => o !== t && on(o) > 0 && on(o) <= 34 && Math.abs((o.x - t.x) * uy - (o.y - t.y) * ux) <= 9 + o.size * 0.25).sort((p, q) => on(p) - on(q)).slice(0, G.Battle.count(b, fx.skewN));
      if (list.length) { const e = list[list.length - 1]; b.events.push({ k: 'thrust', pass: 1, x: t.x, y: t.y, tx: e.x + ux * 9, ty: e.y + uy * 9 }); for (const o of list) G.Battle.hurt(b, a, o, dmg * fx.skewer, 'proc', true); }
    }
    if (fx.spread) for (const o of foes().filter(q => q !== t && far(q) <= 24).sort((p, q) => far(p) - far(q)).slice(0, G.Battle.count(b, fx.spreadN))) { b.events.push({ k: 'bolt', at: t.id, to: o.id, x: t.x, y: t.y, tx: o.x, ty: o.y, soft: 1 }); G.Battle.hurt(b, a, o, dmg * fx.spread, 'proc', true); }
    if (live) {
      if (fx.bash && luck(fx.bash)) G.Battle.stun(b, t, fx.bashT);
      if (fx.blind && luck(fx.blind)) t.blind = Math.max(t.blind || 0, fx.blindT * G.Battle.big(t, 'blind'));
      if (fx.knock && luck(fx.knock)) { const n = fx.knockD * G.Battle.big(t, 'knock'); t.y = Math.max(Math.min(t.y, G.Battle.SEEN + 2), t.y - n); t.cd += DATA.markStagger * (0.5 + fx.knockD / 24) * (t.size > 14 ? 0.5 : 1); b.events.push({ k: 'push', x: t.x, y: t.y }); }
      if (fx.venom && luck(fx.venom)) { const v = t.venom, p = fx.venomP * G.Battle.big(t, 'venom'); t.venom = { from: a, p: Math.max(p, v ? v.p : 0), t: Math.max(fx.venomT, v ? v.t : 0), tick: v ? v.tick : 0.5 }; }
      if (fx.shrink && luck(fx.shrink)) { const v = fx.shrinkV * G.Battle.big(t, 'shrink'); t.tinyV = t.tiny > 0 ? Math.max(t.tinyV, v) : v; t.tiny = 3; }
    }
    if (fx.stun && luck(fx.stun)) G.Battle.stun(b, t, 0.8);
    if (fx.splash) for (const o of foes()) if (o !== t && far(o) <= 11) hit(o, fx.splash);
    if (fx.chain && luck(0.3)) { const o = foes().filter(q => q !== t && far(q) <= 30).sort((p, q) => far(p) - far(q))[0]; if (o) { b.events.push({ k: 'bolt', at: t.id, to: o.id, x: t.x, y: t.y, tx: o.x, ty: o.y }); hit(o, fx.chain); } }
    if (fx.burst && luck(0.2)) { ring(14, '#ff8a2e'); for (const o of foes()) if (far(o) <= 14) hit(o, fx.burst); }
    if (fx.meteor && luck(0.1)) for (const o of foes().sort((p, q) => far(p) - far(q)).slice(0, 3)) { b.events.push({ k: 'meteor', x: o.x, y: o.y }); hit(o, fx.meteor); }
    if (fx.quake && luck(0.08)) { ring(36, '#e8b45a'); for (const o of foes()) if (far(o) <= 36) { hit(o, fx.quake); G.Battle.stun(b, o, 0.6); } }
  },

  heal(b, u, n, quiet) {
    if (u.side === 'u') n *= b.host.heal || 1;
    // 長引いた戦闘では回復が弱まり、決着がつくようにする
    if (b.t > DATA.config.rageStart) n *= Math.max(0, 1 - (b.t - DATA.config.rageStart) * 0.04);
    const v = Math.min(u.max - u.hp, Math.round(n));
    if (v <= 0 || u.hp <= 0) return;
    u.hp += v;
    if (!quiet) b.events.push({ k: 'heal', to: u.id, x: u.x, y: u.y, n: v });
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
  // 仲間が狙う相手。攻撃の届く敵、前にいる敵の順に選び、抜けた敵は後ろの仲間に任せる
  choose(b, a, foes, us) {
    if (!foes.length) return null;
    const pick = l => a.S.duel ? G.Battle.strongest(a, l) : G.Battle.nearest(a, l), near = foes.filter(o => G.Battle.gap(a, o) <= a.range);
    if (near.length) return pick(near);
    const past = o => o.y > a.y + 5, mine = foes.filter(o => past(o) && G.Battle.guard(b, o, us) === a), list = mine.length ? mine : foes.filter(o => !past(o));
    if (!list.length) return null;
    // 行ったり来たりしないよう、向かう相手は変えない
    const t = list.find(o => o.id === a.aim) || pick(list); a.aim = t.id; return t;
  },
  // 抜けた敵 o を止めに戻る1体。後ろにいるか攻撃の届く仲間だけで、城門までに倒せるなら誰も戻らない(null)
  guard(b, o, us) {
    if (o.guardAt === b.t) return o.guard; o.guardAt = b.t;
    const can = us.filter(u => u.hp > 0 && u.rate > 0 && (u.y >= o.y - 5 || G.Battle.gap(u, o) <= u.range));
    // 城門へ走る敵でなければ、後ろの仲間と戦って足が止まる分だけ長くかかる
    const time = Math.max(0, G.Battle.GOAL - o.y) / Math.max(1, o.speed) + (can.length && o.ai !== 'runner' ? 6 : 0), dps = can.reduce((n, u) => n + u.atk * u.rate, 0) * 100 / (100 + o.def);
    if (dps * time >= o.hp + o.shield) return o.guard = null;
    const rest = us.filter(u => u.hp > 0 && u.speed && u.rate > 0 && !can.includes(u));
    return o.guard = rest.includes(o.guard) ? o.guard : rest.length ? G.Battle.nearest(o, rest) : null;
  },
  // 置いたときの前後の順番を守る。前に置いた仲間を追い越さず、後ろに置いた仲間より下がらない(from=動く前の位置)
  // ただし敵が目の前にいるときは、武器が届くよう、前の仲間の横から STEP だけ踏み込める
  inOrder(b, a, us, from, target) {
    const step = target && G.Battle.gap(a, target) <= a.range + G.Battle.STEP * 2 ? G.Battle.STEP : 0; let y = a.y;
    for (const o of us) {
      if (!o.uid || o === a || o.hp <= 0) continue;
      if (o.hy < a.hy - G.Battle.LINE && y < o.y - step) { y = Math.max(y, Math.min(from, o.y - step)); if (o.S.heal) o.urged = b.t; } // 前にいる回復役は、後ろの仲間に押されて前へ出る
      else if (o.hy > a.hy + G.Battle.LINE && y > o.y) y = Math.min(y, Math.max(from, o.y));
    }
    return y;
  },
  gap(a, o) { return Math.hypot(o.x - a.x, o.y - a.y) - (o.size + a.size) * 0.3; },

  act(b, a, target, foes, friends) {
    const S = a.S, ally = a.side === 'u', fx = a.fx; a.n++; a.proc = true;
    if (S.heal) {
      const low = friends.filter(o => o.hp > 0 && o.hp / o.max < (o === a ? 0.7 : 0.92) && (!ally || G.Battle.gap(a, o) <= a.range)).sort((x, z) => x.hp / x.max - z.hp / z.max).slice(0, S.heal.n);
      if (low.length) { for (const o of low) G.Battle.heal(b, o, a.atk * S.heal.mul * (ally ? 1 + b.fac.heal : 1)); b.events.push({ k: 'cast', from: a.id }); return true; }
    }
    if (!target) return false;
    // 刻印「盲目」を受けている間は、攻撃が外れる
    if (a.blind > 0) { b.events.push({ k: 'miss', to: target.id, x: target.x, y: target.y, from: a.id }); return true; }
    let raw = a.atk;
    if (a.over) { a.over = false; raw *= 1 + fx.overload; }
    // 蓄勢: 1回おきに、ためた力で強く攻撃する(突撃では使わずに残す)
    if (fx.windup && !a.charged) { if (a.wound) { raw *= 1 + fx.windup; a.wound = false; } else a.wound = true; }
    const kind = S.magic ? 'magic' : S.smash ? 'melee' : a.range > 30 ? 'arrow' : 'melee';
    const hit = (o, m, kd) => G.Battle.hurt(b, a, o, raw * m, kd || kind, S.magic);
    const area = (r, k, kd) => {
      if (ally) { r *= 1 + b.fac.area; raw *= 1 + b.fac.areaDmg; }
      b.events.push({ k: 'area', to: target.id, key: a.key, x: target.x, y: target.y, r, side: a.side, magic: S.magic });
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
    if (fx.flurry) { a.flow = Math.min(fx.flurryN, (a.flow || 0) + 1); a.flowAt = b.t; }
    a.hits++; if (a.fx.volley && a.n % 3 === 0) { b.tag = 'volley'; G.Battle.hurt(b, a, target, a.atk * a.fx.volley, 'proc', S.magic); b.tag = undefined; }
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
      if (a.fx.barrier) { a.br = (a.br || 0) + dt; if (a.br >= 6) { a.br -= 6; a.shield = Math.max(a.shield, Math.round(a.max * a.fx.barrier)); b.events.push({ k: 'shield', x: a.x, y: a.y }); } }
      if (a.weak > 0) a.weak -= dt; if (a.sunder > 0) a.sunder -= dt;
      if (a.dot) { const q = a.dot; q.t -= dt; q.tick -= dt; if (q.tick <= 0) { q.tick += 1; G.Battle.hurt(b, q.from, a, q.n, 'dot', true); } if (q.t <= 0) a.dot = null; if (a.hp <= 0) continue; }
      // 猛毒: 0.5秒ごとに最大体力の割合で減る
      if (a.venom) { const q = a.venom; q.t -= dt; q.tick -= dt; if (q.tick <= 1e-9) { q.tick += 0.5; G.Battle.hurt(b, q.from, a, a.max * q.p, 'venom', true); } if (q.t <= 1e-9) a.venom = null; if (a.hp <= 0) continue; }
      if (a.blind > 0) a.blind -= dt; if (a.tiny > 0) a.tiny -= dt; if (a.flow && b.t - a.flowAt > 2) a.flow = 0;
      if (a.stun > 0) { a.stun -= dt; continue; }
      for (const k in a.tm) a.tm[k] -= dt;
      G.Battle.timed(b, a, us, es);

      const runs = a.ai === 'runner' || (a.side === 'e' && !foes.length);
      const hurtAlly = a.side === 'u' && a.S.heal && mine.filter(o => o !== a && o.hp > 0 && o.hp / o.max < 0.92).sort((p, q) => p.hp / p.max - q.hp / q.max)[0];
      const target = runs ? null : a.side === 'u' ? G.Battle.choose(b, a, foes, us) : a.ai === 'diver' && foes.length ? G.Battle.rearmost(foes) : G.Battle.nearest(a, foes);
      const reach = target && G.Battle.gap(a, target) <= a.range;

      // 移動
      let mx = 0, my = 0;
      const toward = o => { const d = Math.hypot(o.x - a.x, o.y - a.y) || 1; mx = (o.x - a.x) / d; my = (o.y - a.y) / d; };
      if (a.side === 'e') { if (runs) my = 1; else if (!reach) toward(target); }
      else if (a.speed) {
        // 敵が見えたら ADVANCE まで前へ出て迎え撃つ。攻撃範囲に入ったら止まって攻撃する
        // 回復役は、傷ついた味方が範囲の外にいるときはそちらへ近づく
        if (hurtAlly && G.Battle.gap(a, hurtAlly) > a.range) toward(hurtAlly);
        else if (target) {
          if (!reach) toward(target); const line = a.hy - G.Battle.ADVANCE;
          if (my < 0 && a.y <= line && target.y <= line && !us.some(u => G.Battle.gap(target, u) <= target.range + 1)) mx = my = 0;
        } else {
          // 次の敵を待つ間は、いちばん前へ出た仲間に合わせて、隊列ごと前へ寄せる(持ち場までは下がらない)
          const gain = Math.min(G.Battle.ADVANCE, us.reduce((m, o) => o.uid ? Math.max(m, o.hy - o.y) : m, 0)), to = { x: a.hx, y: a.hy - gain };
          if (Math.hypot(to.x - a.x, to.y - a.y) > 1) toward(to);
        }
      }
      if (a.urged > b.t - 0.15 && !mx && !my) my = -1;
      const from = a.y, v = a.speed * spd * (a.charged ? 2.6 : 1) * (a.side === 'e' && !us.length ? 3 : 1);
      a.x += mx * v * dt; a.y += my * v * dt;
      // 重なりすぎを防ぐ
      if (a.speed && (mx || my || a.side === 'e')) for (const o of mine) {
        if (o === a || o.hp <= 0) continue;
        const dx = a.x - o.x, dy = a.y - o.y, d = Math.hypot(dx, dy), min = (a.size + o.size) * 0.62;
        if (d < min) { const s = (min - d) * 0.15; a.x += (d ? dx / d : (a.id > o.id ? 1 : -1)) * s; a.y += (d ? dy / d : 0) * s * 0.4; }
      }
      a.x = Math.max(4, Math.min(52, a.x)); if (a.side === 'u') a.y = Math.max(14, Math.min(122, a.y));
      if (a.uid && (mx || my)) a.y = G.Battle.inOrder(b, a, us, from, target);

      if (a.side === 'e' && a.y >= G.Battle.GOAL) {
        a.hp = 0; b.passed++;
        b.events.push({ k: 'pass', x: a.x, y: a.y });
        continue;
      }

      // 行動
      a.cd -= dt * spd;
      if (a.cd <= 0 && a.rate > 0) {
        const n0 = b.events.length, done = (reach || a.S.heal) && G.Battle.act(b, a, reach ? target : null, foes, mine);
        for (let i = n0; i < b.events.length; i++) b.events[i].act = a.id; // 誰の行動で起きたか(見た目の順番に使う)
        a.cd = done ? 1 / (a.rate * (1 + (a.flow ? a.fx.flurry * a.flow : 0))) : 0.1;
      }
    }

    b.list = b.list.filter(o => o.hp > 0);
    // 天界の奇跡: 残り1体になったら、一度だけ倒れた全員が戻る
    if (b.fac.miracle && !b.miracled && b.fallen.length && b.list.filter(o => o.side === 'u' && o.uid).length === 1) { b.miracled = true; for (const o of b.fallen.splice(0)) { o.hp = Math.round(o.max * b.fac.miracle); o.x = o.hx; o.y = o.hy; o.dot = null; o.stun = 0; b.list.push(o); b.events.push({ k: 'revive', id: o.id, x: o.x, y: o.y }); } }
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
