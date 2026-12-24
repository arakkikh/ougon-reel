// ステージ選択・スキルツリー・図鑑の画面
var G = globalThis.G || (globalThis.G = {});
(function () {
  const R = G.Run, A = G.Art, P = G.Pages = {}, MODES = ['easy', 'normal', 'hard', 'endless'];
  // 作り直しても、左の一覧のスクロール位置を保つ
  function page(html, acts, keep) {
    const old = document.querySelector('#card .left'), top = keep && old ? old.scrollTop : 0;
    G.UI.modal(html, acts, 'wide page'); const el = document.querySelector('#card .left'); if (el) el.scrollTop = top;
  }
  const row = (a, b) => '<div><span>' + a + '</span><b>' + b + '</b></div>';
  const gem = n => '<span class="gem">' + A.html('gem', 16) + n + '</span>';
  P.gem = gem;
  const KEY = '<img class="keyed" alt="鍵" src="' + G.Title.lock() + '">';

  // ---- ステージ選択 ----
  P.lockText = (st, mode) => mode === 'endless' ? '「異空間」のイージーをクリアすると、全ステージのエンドレスが開きます' : mode === 'easy' ? '「' + DATA.stages[st - 1].name + '」のノーマルをクリアすると開きます' : '「' + DATA.stages[st].name + '」の' + DATA.modes[mode === 'normal' ? 'easy' : 'normal'].name + 'をクリアすると開きます';
  P.stages = (back, trial) => {
    const m = G.Save.meta(), acts = { x: back }, free = i => trial || MODES.some(k => R.open(m, i, k));
    page('<div class="title"><h2>' + (trial ? 'お試し:' : '') + 'ステージを選ぶ</h2>' + (trial ? '<span class="st">お金たっぷり・記録なし</span>' : gem(m.crystal)) + '<button data-a="x">戻る</button></div><div class="stages">' + DATA.stages.map((s, i) => '<div class="stg' + (free(i) ? '' : ' shut') + '"><div class="view" style="background-image:url(' + G.Title.scene(s.id) + ')"><b>' + s.name + '</b>' + A.html(s.boss, 48) + (free(i) ? '' : KEY) + '</div>' + MODES.map(k => {
      const open = trial || R.open(m, i, k), best = m.best[i + k] || 0, id = i + k; acts[id] = () => { if (open) P.depart(i, k, back, trial); else G.UI.say(P.lockText(i, k)); };
      const state = !open ? KEY : k === 'endless' ? (best ? '最高' + best : '') : R.cleared(m, i, k) ? '済' : '';
      return '<button data-a="' + id + '" class="' + (open ? '' : 'lock') + '" style="color:' + DATA.modes[k].color + '">' + DATA.modes[k].name + '<small>' + state + '</small></button>';
    }).join('') + '</div>').join('') + '</div>', acts);
  };
  // 出撃前に選ぶもの(台と、狙うコア)。次の出撃でも同じものが選ばれている
  const pref = () => Object.assign({ machine: 'nudge', aim: null }, G.Save.read('pref') || {}), setPref = o => G.Save.write('pref', Object.assign(pref(), o)), total = (m, k) => Object.keys(m.skills).reduce((a, id) => a + (DATA.tree[id].fx[k] || 0), 0);
  P.aim = done => {
    const m = G.Save.meta(), ids = DATA.baseCores.concat(Object.keys(DATA.cores).filter(id => total(m, 'core_' + id))), acts = { x: done, none: () => { setPref({ aim: null }); done(); } }; for (const id of ids) acts[id] = () => { setPref({ aim: id }); done(); };
    page('<div class="title"><h2>狙うコアを選ぶ</h2><span class="st">戦利品に2回に1回は出ます</span><button data-a="none">選ばない</button><button data-a="x">戻る</button></div><div class="left book wideb">' + ids.map(id => '<button data-a="' + id + '" class="' + (pref().aim === id ? 'sel' : '') + '">' + A.html('core_' + id, 32) + '<small class="nm">' + DATA.cores[id].name + '</small><small class="tx">' + DATA.cores[id].text + '</small></button>').join('') + '</div>', acts);
  };
  P.depart = (st, mode, back, trial) => {
    const s = DATA.stages[st], d = DATA.modes[mode], m = G.Save.meta(), old = !trial && G.Save.run(), best = m.best[st + mode] || 0, run = { stage: st, mode, px: {} }, end = Math.min(30, d.last);
    const ids = [...new Set(s.mix.flat())]; let sum = 0; for (let w = 5; w <= end; w += 5) sum += R.crystalsFor(run, w, false);
    let sure = false; const w = pref(), again = () => P.depart(st, mode, back, trial), canB = total(m, 'blast'), canA = total(m, 'aim');
    G.UI.modal('<h2>' + s.name + ' <span style="color:' + d.color + '">' + d.name + '</span></h2><div class="rows">' + row('長さ', mode === 'endless' ? '終わりなし(負けるまで)' : '全' + d.last + 'ウェーブ') + row('強敵 / ボス', DATA.enemies[s.strong].name + ' / ' + DATA.enemies[s.boss].name) +
      row('クリスタル', trial ? 'お試しではもらえません' : mode === 'endless' ? '30まで合計' + sum + '、その先も5つごと' : '全部勝つと' + sum + '(初めて勝つウェーブは2倍)') + row('自分の記録', best ? 'ウェーブ' + best + 'まで突破' : 'まだありません') + '</div>' + (canB || canA ? '<div class="choice">' + (canB ? '<button data-a="m">台: ' + (w.machine === 'blast' ? '爆裂リール' : 'ナッジ') + '</button>' : '') + (canA ? '<button data-a="a">狙うコア: ' + (w.aim && DATA.cores[w.aim] ? DATA.cores[w.aim].name : 'なし') + '</button>' : '') + '</div>' : '') + '<p class="foes">' + ids.map(id => A.html(id, 32)).join('') + '</p>' +
      (old ? '<p class="down">途中の記録(' + DATA.stages[old.stage].name + ' ' + DATA.modes[old.mode].name + ' ウェーブ' + old.wave + ')は消えます。もらったクリスタルは残ります。</p>' : '') +
      '<button class="big main" data-a="go">出撃する</button><button class="big" data-a="x">選び直す</button>', {
        m: () => { setPref({ machine: w.machine === 'blast' ? 'nudge' : 'blast' }); again(); }, a: () => P.aim(again), x: () => P.stages(back, trial), go: b => { if (old && !sure) { sure = true; b.textContent = '記録を消して出撃'; return; } G.UI.fresh({ stage: st, mode, trial: !!trial, machine: w.machine, aim: w.aim }); } });
  };

  // ---- あそびかた ----
  P.how = back => {
    const c = DATA.config, one = (k, t, x) => '<div>' + A.html(k, 32) + '<span><b>' + t + '</b>' + x + '</span></div>';
    page('<div class="title"><h2>あそびかた</h2><button data-a="x">戻る</button></div><div class="left how"><p class="tale">魔物の軍勢が迫る。切り札は、城の地下に眠る黄金の巨大スロットマシン。兵士を召喚し、城門を守れ。</p>' +
      one('crown', '回して仲間を呼ぶ', '「回す」でリールを回し、絵柄が揃うと仲間が来ます。あと少しのときは、リールの上下を押して1つずらせることがあります(ナッジ)。') +
      one('senshi', '好きな場所に置く', '仲間を指でつかんで、陣地の中へ動かします。守りの強い仲間を前に、弓や魔法の仲間を後ろに置きましょう。「おすすめ配置」で自動でも並びます。') +
      one('i_book', '吸収して育てる', '「吸収」を押してから仲間を仲間に重ねると、Lvが上がります。Lvが上がると、上の職に昇格できます。') +
      one('i_banner', '戦闘は自動', '「戦闘開始」を押すと自動で戦います。敵に左のかがり火を抜けられるとライフが減り、なくなると出撃は終わりです。強敵とボスの戦いは、全滅するとその場で終わります。') +
      one('gem', 'クリスタルで強くなる', '強敵とボスに勝つとクリスタルがもらえます。スキルツリーを広げて、次のステージへ進みましょう。') +
      one('i_scroll', '途中でやめても大丈夫', 'ウェーブの始まりで自動保存します。タイトルの「つづきから」で再開できます。') + '</div>', { x: back });
  };

  // ---- スキルツリー ----
  let tab = 'army', pick = {};
  P.tree = (back, keep) => {
    const m = G.Save.meta(), T = Object.values(DATA.tree), mine = T.filter(t => t.branch === tab), sel = DATA.tree[pick[tab]] || mine.find(t => !m.skills[t.id] && (!t.from || m.skills[t.from])) || mine[0], acts = { x: back };
    const shown = t => !t.from || m.skills[t.from] || m.skills[t.id], met = t => !t.need || R.cleared(m, +t.need[0], t.need[1]);
    const ready = b => T.some(t => t.branch === b && !R.skillBlock(m, t.id));
    const lines = mine.filter(t => t.from).map(t => { const p = DATA.tree[t.from], x = t.x * 100 + 50, y = t.y * 100 + 50, a = p.x * 100 + 50, b = p.y * 100 + 50, c = a + 50; return '<polyline class="' + (m.skills[t.id] ? 'got' : shown(t) ? 'can' : '') + '" points="' + [[a, b], [c, b], [c, y], [x, y]].join(' ') + '"/>'; });
    for (const b in DATA.branches) acts['b_' + b] = () => { tab = b; P.tree(back); };
    for (const t of mine) acts[t.id] = () => { if (!shown(t)) { G.UI.say('前の項目を解放すると見えるようになります'); return; } pick[tab] = t.id; P.tree(back, true); };
    const why = R.skillBlock(m, sel.id), own = m.skills[sel.id];
    acts.buy = () => { const k = G.Save.meta(), e = R.buySkill(k, sel.id); if (e) { G.UI.say(e); return; } G.Save.write('tree', k); G.Audio.play('buy'); P.tree(back, true); };
    page('<div class="title tabs">' + Object.keys(DATA.branches).map(b => { const d = DATA.branches[b], l = T.filter(t => t.branch === b); return '<button data-a="b_' + b + '" class="' + (b === tab ? 'on' : '') + (ready(b) ? ' hot' : '') + '">' + d.name + '<small>' + l.filter(t => m.skills[t.id]).length + '/' + l.length + '</small></button>'; }).join('') + gem(m.crystal) + '<button data-a="x">戻る</button></div><div class="pane"><div class="left tree"><svg viewBox="0 0 700 400" preserveAspectRatio="none">' + lines.join('') + '</svg>' +
      mine.map(t => { const s = shown(t), o = m.skills[t.id]; return '<button data-a="' + t.id + '" class="node ' + (o ? 'got' : !s ? 'far' : !R.skillBlock(m, t.id) ? 'can' : 'no') + (t === sel ? ' sel' : '') + '" style="left:' + (t.x + 0.5) / 7 * 100 + '%;top:' + (t.y + 0.5) / 4 * 100 + '%">' + (s ? A.html(t.icon, 28) + '<small>' + (o ? '済' : met(t) ? t.cost : KEY) + '</small>' : '?') + '</button>'; }).join('') + '</div><div class="info"><div class="head">' + A.html(sel.icon, 32) + '<b>' + sel.name + '</b></div><p>' + sel.text + '</p>' +
      (sel.need ? '<p class="' + (met(sel) ? 'up' : 'down') + '">条件: ' + DATA.stages[sel.need[0]].name + 'の' + DATA.modes[sel.need[1]].name + 'クリア' + (met(sel) ? '(達成)' : '') + '</p>' : '') + '<p class="foot">' + (own ? '解放済み。次の出撃から効きます。' : '全体の解放 ' + Object.keys(m.skills).length + '/' + T.length) + '</p>' +
      (own ? '' : '<button class="buy' + (why ? ' dim' : '') + '" data-a="buy">解放する ' + gem(sel.cost) + '</button>') + '</div></div>', acts, keep);
  };

  // ---- 図鑑 ----
  // 出会ったものだけ開く。お試しモードでは記録しない
  let seen = null;
  const load = () => seen || (seen = Object.assign({ unit: {}, enemy: {}, item: {}, core: {}, trait: {}, mark: {}, gear: {}, wish: {} }, G.Save.read('seen') || {}));
  P.mark = (kind, ids) => { if (!G.run || G.run.trial) return; const s = load(); let add = false; for (const id of ids) if (!s[kind][id]) { s[kind][id] = 1; add = true; } if (add) G.Save.write('seen', s); };
  P.markRun = r => { P.mark('unit', r.units.map(u => u.id)); P.mark('trait', r.units.flatMap(R.traitsOf)); P.mark('mark', r.units.flatMap(u => (u.marks || []).map(q => q.id))); P.mark('gear', r.gear.map(g => g.id)); P.mark('core', r.cores.concat(r.corePick || [])); };
  P.count = m => { const s = load(), t = m.stat = m.stat || {}, n = (k, d) => Object.keys(s[k]).filter(id => DATA[d][id]).length; t.units = n('unit', 'units'); t.foes = n('enemy', 'enemies'); t.cores = n('core', 'cores'); t.gears = n('gear', 'gear'); };
  const foeRange = r => r > 25 ? '離れた所から攻撃' : r ? '近くだけを攻撃' : '攻撃しない', lineOpen = l => Object.keys(load().unit).some(id => DATA.units[id] && DATA.units[id].line === l), facOpen = f => Object.keys(load().unit).some(id => DATA.units[id] && DATA.units[id].faction === f);
  const stats = d => '<div class="rows two">' + row('体力', d.hp) + row('攻撃', d.atk) + row('速さ', d.rate) + row('守り', d.def || 0) + row('攻撃範囲', d.range) + row('移動', d.speed) + '</div>';
  const from = id => { const t = Object.values(DATA.tree).find(x => x.fx[id]); return t ? '<p class="foot">スキルツリー「' + DATA.branches[t.branch].name + '」で解放</p>' : ''; };
  const KINDS = {
    unit: { name: '仲間', ids: () => Object.keys(DATA.units), icon: id => id, title: id => DATA.units[id].name, body: id => { const d = DATA.units[id]; return '<p><span class="st">' + '★'.repeat(d.tier) + '</span> ' + DATA.rows[d.row] + '・' + d.role + (d.faction ? ' <span style="color:' + DATA.factions[d.faction].color + '">' + DATA.factions[d.faction].name + '</span>' : '') + '</p>' + stats(d) + '<p>' + d.text + '</p>' + (d.next.length ? '<p class="foot">昇格先 ' + d.next.map(n => load().unit[n] ? DATA.units[n].name : '???').join(' / ') + '</p>' : ''); } },
    enemy: { name: '敵', ids: () => Object.keys(DATA.enemies), icon: id => id, title: id => DATA.enemies[id].name, body: id => { const d = DATA.enemies[id], at = DATA.stages.filter(s => s.mix.flat().includes(id) || s.strong === id || s.boss === id).map(s => s.name); return stats(d) + '<p>' + d.text + '</p><p class="foot">' + foeRange(d.range) + (at.length ? ' / 出る場所 ' + at.join('・') : ' / ボスに呼ばれて来る') + '</p>'; } },
    item: { name: '道具', ids: () => Object.keys(DATA.items), icon: id => DATA.items[id].icon, title: id => DATA.items[id].name, body: id => '<p>' + DATA.items[id].text + '</p><p class="st">値段 ' + DATA.items[id].price + 'G</p>' + from('item_' + id) },
    core: { name: 'コア', ids: () => Object.keys(DATA.cores), icon: id => 'core_' + id, title: id => DATA.cores[id].name, body: id => '<p>' + DATA.cores[id].text + '</p>' + from('core_' + id) },
    trait: { name: '効果', ids: () => Object.keys(DATA.traits), icon: () => 'i_scroll', title: id => DATA.traits[id].name, body: id => '<p>' + DATA.traits[id].text + '</p><p class="foot">召喚された仲間が必ず1つ持ち、昇格のたびに1つ増えます。</p>' },
    mark: { name: '刻印', ids: () => Object.keys(DATA.marks), icon: id => 'mk_' + id, title: id => DATA.marks[id].name, body: id => { const d = DATA.marks[id]; return '<p class="foot">' + (d.line === 'jester' ? '道化師の系統(等級はどれでも)' : '<span style="color:' + DATA.grades[d.grade].color + '">' + DATA.grades[d.grade].name + '</span>の' + DATA.lines[d.line].name + '系統') + 'を吸収すると受け継ぐ</p><p class="foes">' + Object.keys(DATA.units).filter(u => DATA.units[u].line === d.line).map(u => load().unit[u] ? A.html(u, 24) : '').join('') + '</p>' + '<div class="rows lvs">' + [1, 2, 3, 4, 5].map(lv => row('<i class="' + (lv === 5 ? 'v5' : '') + '">' + DATA.roman[lv] + '</i>', R.markText({ id, lv }))).join('') + '</div>'; } },
    gear: { name: '宝具', ids: () => Object.keys(DATA.gear), icon: id => 'gr_' + id, title: id => DATA.gear[id].name, body: id => { const d = DATA.gear[id], q = DATA.rarity[d.rar]; return '<p>' + d.text + '</p><div class="rows">' + row('珍しさ', '<i style="color:' + q.color + '">' + q.name + '</i>') + row('値段', '雫' + d.cost) + row('最大の段階', q.max) + '</div>'; } },
    wish: { name: '願い石', ids: () => Object.keys(DATA.wishes), icon: id => 'w_' + id, title: id => DATA.wishes[id].name, body: id => '<p>ランク' + DATA.wishes[id].rank + '</p><p>' + DATA.wishes[id].text + '</p>' },
    faction: { name: '陣営', ids: () => Object.keys(DATA.factions), icon: id => Object.keys(DATA.units).find(u => DATA.units[u].faction === id && DATA.units[u].tier === 3), open: facOpen, title: id => DATA.factions[id].name + '陣営', body: id => '<div class="rows">' + DATA.factions[id].steps.map(s => row(s.n + '体', s.text)).join('') + '</div><p class="foot">' + Object.keys(DATA.units).filter(u => DATA.units[u].faction === id).map(u => load().unit[u] ? DATA.units[u].name : '???').join(' / ') + '</p>' },
    awaken: { name: '覚醒', ids: () => Object.keys(DATA.awaken), icon: id => id === 'jester' ? 'doukeshi' : id, open: lineOpen, title: id => DATA.lines[id].name + 'の覚醒', body: id => '<div class="rows">' + DATA.awaken[id].map((a, i) => row('Lv' + DATA.awakenLevels[i], '<i class="st">' + a.name + '</i><br>' + a.text)).join('') + '</div>' }
  };
  // ---- 実績と記録 ----
  let cat = '進軍';
  P.feats = (back, keep) => {
    const m = G.Save.meta(); P.count(m); if (R.newFeats(m).length) G.Save.write('tree', m); const st = m.stat, F = Object.keys(DATA.feats), cats = [...new Set(F.map(id => DATA.feats[id].cat))], acts = { x: back }, got = F.filter(id => m.feats[id]).length;
    for (const c of cats.concat('成績')) acts['c_' + c] = () => { cat = c; P.feats(back); };
    const medal = w => (DATA.medals.filter(q => w >= q[0]).pop() || [])[1];
    const body = cat === '成績' ? '<div class="left score"><b class="st">エンドレスの点数(上位10回)</b>' + ((m.scores || []).map((s, i) => '<div><span>' + (i + 1) + '位 ' + DATA.stages[s.stage].name + '</span><span>ウェーブ' + s.wave + (medal(s.wave) ? ' ' + medal(s.wave) + 'メダル' : '') + '</span><b>' + s.score + '点</b><small>' + s.day + '</small></div>').join('') || '<p>まだ記録がありません。</p>') +
      '<b class="st">クリアした編成</b>' + (Object.keys(m.team || {}).map(k => '<div><span>' + DATA.stages[k[0]].name + ' ' + DATA.modes[k.slice(1)].name + '</span><span class="team">' + m.team[k].ids.map(id => A.html(id, 24)).join('') + '</span><b>' + m.team[k].spins + '回転</b></div>').join('') || '<p>まだ記録がありません。</p>') + '</div>'
      : '<div class="left score">' + F.filter(id => DATA.feats[id].cat === cat).map(id => { const f = DATA.feats[id], n = Math.min(f.n, st[f.key] || 0), ok = m.feats[id]; return '<div class="' + (ok ? 'ok' : '') + '"><span class="ft"><i>' + f.name + '</i><small>' + f.text + '</small></span><b>' + (ok ? '達成' : n + '/' + f.n) + '</b>' + gem(f.crystal) + '</div>'; }).join('') + '</div>';
    page('<div class="title tabs">' + cats.concat('成績').map(c => '<button data-a="c_' + c + '" class="' + (c === cat ? 'on' : '') + '">' + c + (c === '成績' ? '' : '<small>' + F.filter(id => DATA.feats[id].cat === c && m.feats[id]).length + '/' + F.filter(id => DATA.feats[id].cat === c).length + '</small>') + '</button>').join('') + '<span class="st">達成 ' + got + '/' + F.length + '</span><button data-a="x">戻る</button></div>' + body, acts, keep);
  };

  let kind = 'unit', look = {};
  P.codex = (back, keep) => {
    const K = KINDS[kind], ids = K.ids(), open = id => K.open ? K.open(id) : !!load()[kind][id], sel = look[kind] || ids.find(open) || ids[0], acts = { x: back }, got = k => { const q = KINDS[k]; return q.ids().filter(id => q.open ? q.open(id) : load()[k][id]).length; };
    for (const k in KINDS) acts['k_' + k] = () => { kind = k; P.codex(back); };
    ids.forEach((id, i) => { acts[i] = () => { look[kind] = id; P.codex(back, true); }; });
    page('<div class="title tabs many">' + Object.keys(KINDS).map(k => '<button data-a="k_' + k + '" class="' + (k === kind ? 'on' : '') + '">' + KINDS[k].name + '<small>' + got(k) + '/' + KINDS[k].ids().length + '</small></button>').join('') + '<button data-a="x">戻る</button></div><div class="pane"><div class="left book">' +
      ids.map((id, i) => '<button data-a="' + i + '" class="' + (open(id) ? '' : 'far') + (id === sel ? ' sel' : '') + '">' + A.html(K.icon(id), 32) + '<small>' + (open(id) ? K.title(id) : '???') + '</small></button>').join('') + '</div><div class="info">' + (open(sel) ? '<div class="head">' + A.html(K.icon(sel), 48) + '<b>' + K.title(sel) + '</b></div>' + K.body(sel) : '<div class="head"><b>???</b></div><p>まだ出会っていません。</p>' + (kind === 'item' || kind === 'core' ? from(kind + '_' + sel) : '')) + '</div></div>', acts, keep);
  };
})();
