// 自動保存。端末の中だけに残る
var G = globalThis.G || (globalThis.G = {});
G.Save = {
  // 勲章・永続強化・最高記録
  meta() { const m = G.Save.read('meta') || {}, up = {}; for (const id in m.up) if (DATA.perks[id]) up[id] = Math.min(m.up[id], DATA.perks[id].cost.length); return { points: m.points || 0, up, best: m.best || 0, clears: m.clears || 0, runs: m.runs || 0 }; },
  read(k) { try { return JSON.parse(localStorage.getItem('ougon.' + k)); } catch (e) { return null; } },
  write(k, v) { try { localStorage.setItem('ougon.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  drop(k) { try { localStorage.removeItem('ougon.' + k); } catch (e) { /* 保存できない環境 */ } },
  run() {
    const r = G.Save.read('run');
    // 壊れた保存や、今の版にない仲間が含まれる保存は使わない
    if (!r || r.v !== 3 || (r.over && r.over !== 'clear') || !Array.isArray(r.units) || !(r.wave >= 1)) return null;
    if (!Array.isArray(r.cores) || !r.shop || !r.next || !r.cores.every(id => DATA.cores[id])) return null;
    if (r.perks && !Object.keys(r.perks).every(id => DATA.perks[id])) return null;
    return r.units.every(u => DATA.units[u.id] && DATA.traits[u.trait]) ? r : null;
  }
};
