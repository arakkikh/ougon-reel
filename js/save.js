// 自動保存。端末の中だけに残る
var G = globalThis.G || (globalThis.G = {});
G.Save = {
  // クリスタル・解放した項目・ステージごとの最高記録
  meta() {
    const m = G.Save.read('tree') || G.Save.moved(), skills = {}; for (const id in m.skills) if (DATA.tree[id]) skills[id] = 1;
    return Object.assign({}, m, { crystal: m.crystal || 0, skills, best: m.best || {}, stat: m.stat || {}, feats: m.feats || {}, scores: m.scores || [], team: m.team || {} });
  },
  // 前の版の勲章・強化・途中のランを、クリスタルに換えて引き継ぐ(前の版の勲章の記録は残しておく)
  moved() {
    const o = G.Save.read('meta'), r = G.Save.read('run'); if (!o && !r) return {};
    const COST = { purse: [6, 10, 16, 24, 34], gate: [60], body: [8, 14, 20, 28, 38], edge: [8, 14, 20, 28, 38], gear: [45], talent: [12, 24, 40], trade: [10, 20, 34], tax: [8, 14, 20, 28, 38], stall: [45], veteran: [10, 22, 36] };
    let n = (o && o.points) || 0; for (const id in (o && o.up) || {}) n += (COST[id] || []).slice(0, o.up[id]).reduce((a, b) => a + b, 0);
    if (r && r.v === 3 && !r.trial && !r.over) { const d = r.wave - 1; n += Math.max(0, d + Math.floor(d / 5) * 2 - (r.paid || 0)); }
    const m = { crystal: n, skills: {}, best: {}, moved: n }; G.Save.write('tree', m); return m;
  },
  read(k) { try { return JSON.parse(localStorage.getItem('ougon.' + k)); } catch (e) { return null; } },
  write(k, v) { try { localStorage.setItem('ougon.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  drop(k) { try { localStorage.removeItem('ougon.' + k); } catch (e) { /* 保存できない環境 */ } },
  run() {
    const r = G.Save.read('run');
    // 壊れた保存や、今の版にない仲間が含まれる保存は使わない
    if (!r || r.v !== 4 || r.over || !DATA.stages[r.stage] || !DATA.modes[r.mode] || !Array.isArray(r.units) || !(r.wave >= 1)) return null;
    if (!Array.isArray(r.cores) || !r.shop || !r.next || !r.cores.every(id => DATA.cores[id])) return null;
    if (!r.units.every(u => DATA.units[u.id] && DATA.traits[u.trait] && (u.more || []).every(t => DATA.traits[t]) && (u.marks || []).every(q => DATA.marks[q.id]))) return null;
    if (!(r.gear || []).every(g => DATA.gear[g.id]) || !(r.wish || []).every(w => DATA.wishes[w.stone] && DATA.quests[w.q])) return null;
    return G.Run.fix(r); // 前の版の途中の記録には、新しい項目を足す
  }
};
