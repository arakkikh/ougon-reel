// 自動保存。端末の中だけに残る
var G = globalThis.G || (globalThis.G = {});
G.Save = {
  read(k) { try { return JSON.parse(localStorage.getItem('tomoshibi.' + k)); } catch (e) { return null; } },
  write(k, v) { try { localStorage.setItem('tomoshibi.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  drop(k) { try { localStorage.removeItem('tomoshibi.' + k); } catch (e) { /* 保存できない環境 */ } },
  run() {
    const r = G.Save.read('run');
    // 壊れた保存や、今の版にない仲間が含まれる保存は使わない
    if (!r || r.v !== 1 || r.over || !Array.isArray(r.units) || !(r.wave >= 1 && r.wave <= DATA.config.lastWave)) return null;
    return r.units.every(u => DATA.units[u.id] && DATA.traits[u.trait]) ? r : null;
  }
};
