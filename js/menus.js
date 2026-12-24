// 仲間の詳細・吸収・昇格・ショップ・コアの画面。G.UI(js/main.js)の部品を使う
var G = globalThis.G || (globalThis.G = {});
(function () {
  const R = G.Run, A = G.Art, U = u => DATA.units[u.id], stars = d => '★'.repeat(d.tier);
  const fac = d => d.faction ? '<span style="color:' + DATA.factions[d.faction].color + '">' + DATA.factions[d.faction].name + '陣営</span>' : '<span>陣営なし</span>';
  const STATS = [['hp', '体力'], ['atk', '攻撃'], ['rate', '速さ'], ['def', '守り']];
  // 強化前 → 強化後 の表
  const compare = (a, b) => '<div class="rows cmp">' + STATS.map(([k, n]) => '<div><span>' + n + '</span><b>' + a[k] + ' → <i class="' + (b[k] > a[k] ? 'up' : b[k] < a[k] ? 'down' : '') + '">' + b[k] + '</i></b></div>').join('') + '</div>';
  // 3択のときは幅が狭いので、整数に丸めて出す
  const compare2 = (a, b) => { const r = o => Object.assign({}, o, { hp: Math.round(o.hp), atk: Math.round(o.atk) }); return compare(r(a), r(b)); };
  // 素質ランク(S〜D)。色は戦場の表示と同じ
  const rank = u => '<b class="rank" style="color:' + G.FieldView.RANK[R.rank(u)] + '">' + R.rank(u) + '</b>';
  // 覚醒の一覧。目覚めたものは色付き
  const awake = u => { const got = R.awakened(u), all = DATA.awaken[U(u).line], nx = all[got.length]; return (got.length ? '<i class="up">' + got.map(a => a.name).join('・') + '</i>' : '') + (nx ? (got.length ? ' / ' : '') + 'Lv' + (DATA.awakenLevels[got.length] - R.early(u)) + 'で「' + nx.name + '」' : ''); };
  // 等級(上級・希少・伝説)。通常は何も出さない
  const grade = u => u.grade ? '<span style="color:' + DATA.grades[u.grade].color + '">' + DATA.grades[u.grade].name + '</span> ' : '';
  const markIcon = (id, n) => A.html('mk_' + id, n || 16), markName = m => '<i class="mn' + (m.lv === 5 ? ' v5' : '') + '">' + R.markName(m) + '</i>', RO = DATA.roman;
  // 吸収のあと: 段階が上がった刻印を大きく知らせ、見えるだけの間をあけてから次へ進む
  const copy = u => (u.marks || []).map(m => Object.assign({}, m));
  const cheer = (u, was, next) => {
    const up = (u.marks || []).filter(m => { const o = was.find(x => x.id === m.id); return o && o.lv < m.lv; }); for (const m of up) G.FieldView.pop(u, R.markName(m) + '!', m.lv === 5);
    if (!up.length) { next(); return; } G.UI.close(); G.Audio.play('promote'); setTimeout(() => { if (document.getElementById('modal').hidden && !G.FieldView.battle && G.SlotView.mode === 'idle' && G.run.units.includes(u)) next(); }, G.quick() ? 500 : 1200);
  };
  const mrow = m => '<div><span class="mk">' + markIcon(m.id) + markName(m) + '</span><b>' + R.markText(m) + '</b></div>';
  const trow = id => '<div><span>' + DATA.traits[id].name + '</span><b>' + DATA.traits[id].text + '</b></div>';
  const drop = n => '<span class="gem drop">' + A.html('drop', 16) + n + '</span>';
  const unitButton = (u, tag, i, mark) => '<button data-a="' + i + '"' + (u.grade ? ' style="border-color:' + DATA.grades[u.grade].color + '"' : '') + '>' + (mark || '') + rank(u) + A.html(u.id, 32) + '<span' + (u.grade ? ' style="color:' + DATA.grades[u.grade].color + '"' : '') + '>' + U(u).name + '</span><small>Lv' + u.lv + ' ' + stars(U(u)) + '</small><small class="tag">' + tag + '</small></button>';

  const M = G.Menus = {
    sheet(u) {
      const d = U(u), s = R.stats(u, G.run), marks = u.marks || [], need = R.promoteLevel(u), can = R.canPromote(u);
      const pc = k => { const v = Math.round(u.roll[k] * 100 - 100); return ' <small class="' + (v >= 0 ? 'up' : 'down') + '">' + (v >= 0 ? '+' : '') + v + '%</small>'; };
      let sure = false;
      G.UI.modal('<div class="head">' + A.html(u.id, 64) + '<div><h2>' + grade(u) + d.name + ' <span class="st">' + stars(d) + '</span> Lv' + u.lv + '</h2><small>' + DATA.rows[d.row] + '・' + d.role + ' / ' + fac(d) + ' / <span class="st">素質' + R.rank(u) + '</span></small></div><button class="lock' + (u.lock ? ' on' : '') + '" data-a="lock">鍵 ' + (u.lock ? 'オン' : 'オフ') + '</button></div>' +
        '<p>' + d.text + '</p><div class="rows three"><div><span>体力</span><b>' + s.hp + pc('hp') + '</b></div><div><span>攻撃</span><b>' + s.atk + pc('atk') + '</b></div><div><span>速さ</span><b>' + s.rate + pc('rate') + '</b></div><div><span>守り</span><b>' + s.def + '</b></div><div><span>範囲</span><b>' + G.Battle.range(u, G.run) + (d.range > 29 ? '(遠)' : '(近)') + '</b></div><div><span>移動</span><b>' + d.speed + '</b></div></div>' +
        '<div class="rows">' + R.traitsOf(u).map(trow).join('') + marks.map(mrow).join('') + (marks.length < R.markSlots(u) ? '<div><span>刻印の空き ' + (R.markSlots(u) - marks.length) + '</span><b>吸収で受け継ぐ</b></div>' : '') + '<div><span>昇格</span><b>' + (need === null ? '最高位です' : can ? '<i class="up">昇格できます</i>' : 'Lv' + need + 'で昇格(あと' + (need - u.lv) + ')') + '</b></div><div><span>覚醒</span><b>' + awake(u) + '</b></div></div>' +
        (can ? '<button class="big main" data-a="up">昇格する</button>' : '') + '<button class="big" data-a="eat">吸収して強化</button><button class="big warn" data-a="sell">売却 +' + R.sellPrice(G.run) + 'G</button><button class="big" data-a="x">閉じる</button>', {
          lock: () => { u.lock = !u.lock; G.UI.refresh(); M.sheet(u); }, x: G.UI.close, up: () => M.promote(u), eat: () => M.absorb(u),
          sell: b => { if (!sure) { sure = true; b.textContent = 'もう一度押すと売却'; return; } const m = R.sell(G.run, u.uid); G.UI.close(); if (m) G.UI.say(m); G.UI.refresh(); }
        }, 'sheet');
    },

    // 吸収: 相手を選ぶ → 強化後の数値を見て決める
    absorb(u) {
      const list = G.run.units.filter(x => x !== u && !x.lock).sort((a, b) => (a.pos !== null) - (b.pos !== null) || a.lv - b.lv);
      const gain = f => R.absorbGain(G.run, u, f), bench = list.filter(f => f.pos === null), mark = f => { const p = R.markPlan(u, f); return '<span class="mkc' + (p.kind === 'full' || p.kind === 'max' ? ' no' : '') + '">' + markIcon(p.id) + (p.kind === 'up' ? '<b>' + RO[p.lv] + '↑</b>' : '') + '</span>'; }; let sure = false;
      G.UI.modal('<div class="title"><h2>' + U(u).name + ' Lv' + u.lv + ' に吸収させる</h2>' + (bench.length > 1 ? '<button data-a="all">控えをまとめて吸収</button>' : '') + '<button data-a="x">戻る</button></div><p>' + (list.length ? '選んだ仲間は消え、Lvが上がり、丸い印の刻印を受け継ぎます。同じ系統はLvが2倍。' : '他の仲間がいません。スロットで呼びましょう。') + '</p><div class="grid">' +
        list.map((f, i) => unitButton(f, 'Lv+' + gain(f) + (f.pos !== null ? ' 出撃中' : ''), i, mark(f))).join('') + '</div>',
        Object.assign({ x: () => M.sheet(u), all: b => {
          if (!sure) { sure = true; b.textContent = bench.length + '体を吸収(もう一度押す)'; return; }
          const lv = u.lv, was = copy(u), n = R.absorbAll(G.run, u.uid); G.Audio.play('line', 2); G.FieldView.welcome(u); G.UI.refresh(); cheer(u, was, () => { if (M.grown(u, lv)) return; if (R.canPromote(u)) M.promote(u); else { G.UI.close(); G.UI.say(n + '体を吸収してLv' + u.lv + 'になった'); } });
        } }, Object.fromEntries(list.map((f, i) => [i, () => M.confirmAbsorb(u, f)]))), 'wide list');
    },
    // 編成: 誰をどこに置くかを3つまで覚える
    forms() {
      const r = G.run, names = ['一', '二', '三'];
      G.UI.modal('<div class="title"><h2>編成</h2><button data-a="x">閉じる</button></div><div class="body">' + r.forms.map((f, i) => {
        const who = (f || []).map(q => r.units.find(u => u.uid === q.uid)).filter(Boolean);
        return '<div class="form"><b>' + names[i] + '</b><span>' + (who.length ? who.map(u => A.html(u.id, 32)).join('') : '<small>' + (f ? '覚えた仲間がもういません' : 'まだ覚えていません') + '</small>') + '</span><button data-a="s' + i + '">' + (f ? '上書き' : '覚える') + '</button><button data-a="l' + i + '" class="main' + (who.length ? '' : ' dim') + '">呼び出す</button></div>'; }).join('') +
        '<p class="foot">今の並びを、この出撃の間だけ覚えます。いなくなった仲間は飛ばします。</p></div>', Object.assign({ x: G.UI.close }, Object.fromEntries(names.flatMap((n, i) => [
          ['s' + i, () => { if (!R.field(r).length) { G.UI.say('先に仲間を置いてください'); return; } R.saveForm(r, i); G.UI.saveForms(); M.forms(); G.UI.say('編成' + n + 'に覚えました'); }],
          ['l' + i, () => { const k = R.loadForm(r, i); if (k < 0) { G.UI.say('呼び出せる仲間がいません'); return; } G.UI.close(); G.UI.refresh(); G.UI.say('編成' + n + 'を呼び出しました' + (k ? '(' + k + '体は不在)' : '')); }]]))), 'wide');
    },
    // swap=刻印がいっぱいのとき、入れ替える刻印の番号
    // place=重ねて選んだときの「場所だけ替える」
    confirmAbsorb(u, f, swap, place) {
      const plan = R.markPlan(u, f), dm = { id: plan.id, lv: plan.lv }, keep = R.absorbGain(G.run, u, f), n = Math.max(0, R.absorbGain(G.run, u, f, swap)), marks = u.marks || [], gets = swap !== undefined || plan.kind === 'new' || plan.kind === 'up',
        info = '<div class="mkinfo' + (plan.kind === 'up' ? ' lvup' : '') + '"><span class="mk">' + markIcon(plan.id) + '<b>' + (plan.kind === 'up' ? DATA.marks[plan.id].name + ' ' + RO[plan.lv - 1] + '→<i class="' + (plan.lv === 5 ? 'v5' : 'up') + '">' + RO[plan.lv] + '</i>' : markName(dm)) + '</b></span><span>' + (plan.kind === 'up' ? R.markDiff(plan.id, plan.lv - 1, plan.lv) : R.markText(dm)) + '</span><small>' + (plan.kind === 'new' ? '新しく受け継ぎます' : plan.kind === 'up' ? '同じ刻印なので、枠を増やさずに段階が上がります' : plan.kind === 'max' ? 'もう最大のVなので、Lv+' + DATA.markBonus[f.grade || 'normal'] + 'に変わります' : swap === undefined ? '枠がいっぱいです。Lvに変えるか、今の刻印と入れ替えるかを選べます' : marks[swap] && DATA.marks[marks[swap].id].name + 'と入れ替えます') + '</small></div>' +
          (plan.kind === 'full' ? '<div class="swaps"><button data-a="s_" class="' + (swap === undefined ? 'on' : '') + '">吸収Lvに変換(+' + DATA.markBonus[f.grade || 'normal'] + ')</button>' + marks.map((m, i) => '<button data-a="s_' + i + '" class="' + (swap === i ? 'on' : '') + '">' + markIcon(m.id) + markName(m) + 'と入れ替え</button>').join('') + '</div>' : ''), next = Object.assign({}, u, { lv: u.lv + n }), will = !R.canPromote(u) && R.canPromote(next), wake = R.awakened(next).slice(R.awakened(u).length);
      if (n <= 0 && !gets) { G.UI.say('これ以上Lvは上がりません'); return; }
      G.UI.modal('<div class="head">' + A.html(u.id, 64) + '<div><h2>' + U(u).name + ' Lv' + u.lv + ' → Lv' + next.lv + '</h2><small>素質' + rank(u) + ' / ' + (will ? '<span class="up">昇格できるようになります</span>' : wake.length ? '' : '強化後の数値') + wake.map(a => ' <span class="st">覚醒「' + a.name + '」</span>').join('') + '</small></div></div>' + compare(R.stats(u, G.run), R.stats(next, G.run)) + info +
        '<p style="margin-top:6px" class="down">' + U(f).name + ' Lv' + f.lv + ' 素質' + rank(f) + (f.pos !== null ? '(出撃中)' : '') + 'は消えます。</p><button class="big main" data-a="ok">吸収する</button>' + (place ? '<button class="big" data-a="place">' + (u.pos === null ? '控えへ移すだけ' : '場所を替えるだけ') + '</button>' : '<button class="big" data-a="back">選び直す</button>') + '<button class="big" data-a="x">やめる</button>', Object.assign(Object.fromEntries(marks.map((m, i) => ['s_' + i, () => M.confirmAbsorb(u, f, i, place)])), {
          s_: () => M.confirmAbsorb(u, f, undefined, place), place: () => { G.UI.close(); place(); }, back: () => M.absorb(u), x: G.UI.close,
          ok: () => { const lv = u.lv, was = copy(u); R.absorb(G.run, u.uid, f.uid, swap); G.Audio.play('line', 1); G.FieldView.welcome(u); G.UI.refresh(); cheer(u, was, () => { if (M.grown(u, lv)) return; if (R.canPromote(u)) M.promote(u); else { G.UI.close(); G.UI.note(A.html(u.id, 28) + '<b>' + U(u).name + '</b><span class="st">Lv' + u.lv + 'になった</span>' + (gets ? '<span class="tr">' + markName(dm) + '</span>' : '')); } }); }
        }), 'sheet');
    },

    // 昇格: 2〜3択を並べて比べる(2星からは1つ。ツリーで、特殊効果の3択になる)
    promote(u) {
      const now = R.stats(u, G.run), opts = R.promoteOptions(G.run, u), n0 = G.Battle.factions(R.field(G.run));
      const card = (o, i) => {
        const id = o.id, d = DATA.units[id], f = d.faction && DATA.factions[d.faction], have = f ? ((n0.find(x => x.id === d.faction) || {}).n || 0) : 0;
        return '<div class="pick"><div class="head">' + A.html(id, 48) + '<div><h2>' + d.name + '</h2><small><span class="st">' + stars(d) + '</span> ' + (opts.length > 2 ? '' : DATA.rows[d.row] + '・') + d.role + ' 範囲' + d.range + '</small></div></div>' + (opts.length > 2 ? compare2 : compare)(now, R.stats(Object.assign({}, u, { id }), G.run)) +
          '<p>' + d.text + '</p><p class="new"><span class="st">特殊効果「' + DATA.traits[o.trait].name + '」</span>' + DATA.traits[o.trait].text + '</p><p class="fac">' + (f ? fac(d) + ' ' + (opts.length > 2 ? f.steps.slice(0, 1) : f.steps).map(s => s.n + '体:' + s.text).join(' / ') + '(今' + have + '体)' : fac(d)) + '</p><button class="big main" data-a="' + i + '">' + (opts.length > 1 && opts[0].id === opts[1].id ? 'これで昇格' : d.name + 'に昇格') + '</button></div>';
      };
      G.UI.modal('<div class="title"><h2>' + U(u).name + ' Lv' + u.lv + ' の昇格' + (opts.length > 1 ? '先を選ぶ' : '') + '</h2><button data-a="later">あとで決める</button></div><div class="picks n' + opts.length + '">' + opts.map(card).join('') + '</div>',
        Object.assign({ later: () => { G.UI.close(); G.UI.refresh(); } }, Object.fromEntries(opts.map((o, i) => [i, () => { const old = u.id; if (!R.promote(G.run, u.uid, o.id, o.trait)) return; G.UI.close(); M.shine(old, u); }]))), 'wide' + (opts.length > 2 ? ' full' : ''));
    },
    // 覚醒したら光の演出を出す。覚醒していなければ false
    grown(u, lv) {
      const n = R.awakened(Object.assign({}, u, { lv })).length, got = R.awakened(u).slice(n); if (!got.length) return false;
      G.UI.close(); M.shine(u.id, u, '<span class="st">覚醒</span> ' + got.map(a => a.name).join('・') + '<small>' + got.map(a => a.text).join(' / ') + '</small>'); return true;
    },
    // 昇格の光。押すと飛ばせる
    shine(old, u, label) {
      const el = document.getElementById('shine'), d = U(u); let done = false;
      el.innerHTML = '<div class="rays"></div><div class="pillar"></div><div class="who">' + A.html(old, 160) + A.html(u.id, 160) + '</div><div class="flash"></div><div class="name' + (label ? '' : ' job') + '">' + (label || '<span class="st">' + stars(d) + '</span> ' + d.name) + '</div>'; el.hidden = false; G.Audio.play('promote');
      const end = () => { if (done) return; done = true; el.hidden = true; el.innerHTML = ''; G.FieldView.welcome(u); G.UI.refresh(); if (R.canPromote(u)) M.promote(u); };
      el.onclick = end; setTimeout(end, G.quick() ? 900 : 3000); el.classList.toggle('quick', G.quick());
    },

    // ショップ
    shop() {
      const r = G.run, s = r.shop, n = s.items.length + (s.core ? 1 : 0); G.Pages.mark('item', s.items.map(x => x.id)); if (s.core) G.Pages.mark('core', [s.core.id]); const sold = '<b class="off">売り切れ</b>';
      const cell = (i, icon, name, text, price, gone, why) => '<button class="ware' + (gone || why ? ' dim' : '') + '" data-a="' + i + '">' + A.html(icon, 32) + '<span>' + name + '</span><small>' + text + '</small>' + (gone ? sold : '<b>' + price + 'G</b>') + '</button>';
      G.UI.modal(M.shopTabs('shop') + '<div class="wares' + (n > 4 ? ' n' + n : '') + '">' + s.items.map((x, i) => { const d = DATA.items[x.id]; return cell(i, d.icon, d.name, d.text, R.price(r, d.price), x.sold, R.itemBlock(r, i)); }).join('') +
        (s.core ? cell('core', 'core_' + s.core.id, DATA.cores[s.core.id].name, 'コア:' + DATA.cores[s.core.id].text, R.corePrice(r), s.core.sold, r.gold < R.corePrice(r)) : '') + '</div><p class="own">' +
        (r.cores.length ? '持っているコア' + r.cores.map(id => '<span>' + A.html('core_' + id, 16) + DATA.cores[id].name + '</span>').join('') : 'コアは持っているだけで、ずっと効きます。') + '</p>' +
        '<button class="big" data-a="re">並べ替え ' + R.rerollCost(r) + 'G</button><button class="big main" data-a="x">閉じる</button>',
        Object.assign(M.shopActs(), { re: () => { const m = R.rerollShop(r); if (m) G.UI.say(m); else { G.UI.refresh(); M.shop(); } }, core: () => M.bought(R.buyCore(r)) },
          Object.fromEntries(s.items.map((x, i) => [i, () => { const m = R.itemBlock(r, i); if (m) G.UI.say(m); else if (DATA.items[x.id].on === 'unit') M.target(i); else M.bought(R.buyItem(r, i)); }]))), 'wide');
    },
    // 店の見出し。道具(お金)・宝具(星の雫)・傭兵(お金)を切り替える
    shopTabs(on) {
      const r = G.run, T = [['shop', '道具'], ['gear', '宝具']].concat(R.perk(r, 'merc') ? [['mercs', '傭兵']] : []);
      return '<div class="title tabs shops">' + T.map(([k, n]) => '<button data-a="t_' + k + '" class="' + (k === on ? 'on' : '') + '">' + n + '</button>').join('') + '<span class="st">' + r.gold + 'G</span>' + drop(r.drops) + '</div>';
    },
    shopActs: () => ({ x: () => { G.UI.close(); G.UI.refresh(); }, t_shop: M.shop, t_gear: M.gear, t_mercs: M.mercs }),
    gear() {
      const r = G.run, cap = R.gearSlots(r); let sure = null; G.Pages.mark('gear', r.gearShop.map(s => s.id));
      const have = id => (r.gear.find(g => g.id === id) || { lv: 0 }).lv, max = id => DATA.rarity[DATA.gear[id].rar].max;
      G.UI.modal(M.shopTabs('gear') + '<div class="wares n3 low">' + r.gearShop.map((s, i) => { const d = DATA.gear[s.id], q = DATA.rarity[d.rar], lv = have(s.id); return '<button class="ware' + (R.gearBlock(r, i) ? ' dim' : '') + '" data-a="' + i + '">' + A.html('gr_' + s.id, 32) + '<span style="color:' + q.color + '">' + d.name + (lv && !s.sold ? ' 段階' + lv + '→' + (lv + 1) : '') + '</span><small>' + d.text + '</small>' + (s.sold ? '<b class="off">売り切れ</b>' : '<b>' + drop(d.cost) + '</b>') + '</button>'; }).join('') + '</div>' +
        '<div class="slots">' + Array.from({ length: Math.max(cap, r.gear.length) }, (_, i) => { const g = r.gear[i]; return g ? '<button data-a="g_' + g.id + '">' + A.html('gr_' + g.id, 32) + '<small>' + g.lv + '/' + max(g.id) + '</small></button>' : '<span></span>'; }).join('') + '</div><p class="own" id="gearText">持っているだけで味方全員に効きます。同じ物を買うと段階が上がります。押すと説明が出ます。</p>' +
        '<button class="big" data-a="re">並べ替え 雫' + R.gearRerollCost(r) + '</button><button class="big main" data-a="x">閉じる</button>',
        Object.assign(M.shopActs(), { re: () => { const m = R.rerollGear(r); if (m) G.UI.say(m); else { G.UI.refresh(); M.gear(); } } }, Object.fromEntries(r.gearShop.map((s, i) => [i, () => { const m = R.buyGear(r, i); if (m) { G.UI.say(m); return; } G.Audio.play('buy'); G.UI.refresh(); M.gear(); }])),
          Object.fromEntries(r.gear.map(g => ['g_' + g.id, () => { if (sure === g.id) { R.sellGear(r, g.id); G.Audio.play('buy'); G.UI.refresh(); M.gear(); return; } sure = g.id; document.getElementById('gearText').innerHTML = '<b class="st">' + DATA.gear[g.id].name + ' 段階' + g.lv + '</b> ' + DATA.gear[g.id].text + (g.lv > 1 ? '(×' + g.lv + ')' : '') + '。もう一度押すと手放して、雫+' + R.gearValue(g); }]))), 'wide');
    },
    mercs() {
      const r = G.run, list = r.merc ? R.mercs(r) : [];
      G.UI.modal(M.shopTabs('mercs') + '<p>' + (r.merc ? '1体を' + DATA.config.mercPrice + 'Gで雇えます。この出撃では、あと' + r.merc + '回。' : 'このランでは、もう雇えません。') + '</p><div class="wares n3">' + M.cards(list) + '</div><button class="big main" data-a="x">閉じる</button>',
        Object.assign(M.shopActs(), Object.fromEntries(list.map((u, i) => [i, () => { const m = R.hire(r, i); if (m) { G.UI.say(m); return; } G.Audio.play('buy'); G.UI.close(); G.UI.arrived([u]); }]))), 'wide');
    },
    cards: list => list.map((u, i) => '<button class="ware" data-a="' + i + '">' + A.html(u.id, 48) + '<span>' + grade(u) + U(u).name + ' Lv' + u.lv + ' <i class="st">' + stars(U(u)) + '</i> 素質' + rank(u) + '</span><small>' + U(u).role + '<br>' + R.traitsOf(u).map(t => '「' + DATA.traits[t].name + '」' + DATA.traits[t].text).join('<br>') + '</small></button>').join(''),

    // 願い石: 課題を達成すると、特別な召喚ができる
    wishes() {
      const r = G.run, open = R.wishRanks(r), ranks = ['C', 'B', 'A'].concat(r.mode === 'endless' ? ['S'] : []), acts = { x: () => { G.UI.close(); G.UI.refresh(); } }; G.Pages.mark('wish', r.wish.map(w => w.stone));
      const html = ranks.map(k => {
        const i = r.wish.findIndex(w => w.rank === k), w = r.wish[i]; if (!open.includes(k) || !w) return '<div class="ware dim"><b>ランク' + k + '</b><small>スキルツリー「神秘」で解放すると現れます</small></div>';
        const d = DATA.wishes[w.stone], done = w.state === 'done'; acts['c' + i] = () => { const n = r.units.length, m = R.claimWish(r, i); if (m) { G.UI.say(m); return; } G.Audio.play('promote'); if (r.wishPick) { M.wishPick(); return; } G.UI.close(); G.UI.arrived(r.units.slice(n)); };
        acts['r' + i] = () => { const m = R.rerollWish(r, i); if (m) G.UI.say(m); else M.wishes(); };
        return '<div class="ware wish' + (done ? ' done' : '') + '">' + A.html('w_' + w.stone, 32) + '<span style="color:' + d.color + '">' + k + ' ' + d.name + '</span><small>' + d.text + '</small><em>' + R.questText(w) + '</em>' + (w.state === 'used' ? '<b class="off">次のボスのあと入れ替わる</b>' : '<div class="bar2"><i style="width:' + Math.round(w.prog / w.n * 100) + '%"></i><u>' + w.prog + '/' + w.n + '</u></div>' + (done ? '<button class="claim" data-a="c' + i + '">願いを叶える</button>' : '<button data-a="r' + i + '"' + (r.wishRe ? '' : ' class="dim"') + '>引き直す</button>')) + '</div>';
      }).join('');
      G.UI.modal('<div class="title"><h2>願い石</h2><span class="st">引き直し あと' + r.wishRe + '回</span><button data-a="x">閉じる</button></div><div class="wares n' + ranks.length + '">' + html + '</div><p class="own">課題を達成すると、無料の特別な召喚ができます。叶えた石はボスに勝つと入れ替わり、引き直しも1回増えます。</p>', acts, 'wide');
    },
    wishPick() { G.UI.modal('<h2>来てもらう仲間を1体選ぶ</h2><div class="wares n3">' + M.cards(G.run.wishPick) + '</div>', Object.fromEntries(G.run.wishPick.map((_, i) => [i, () => { const u = R.takeWish(G.run, i); if (!u) return; G.UI.close(); G.UI.arrived([u]); }])), 'wide'); },
    // エンドレスの扉
    doors(next) {
      const r = G.run; G.UI.modal('<h2>3つの扉から1つを選ぶ</h2><p>報酬がすぐ手に入り、扉の支配者の力が次の10ウェーブ続きます。</p><div class="wares n3">' + r.door.map((d, i) => { const h = DATA.hosts[d.host]; return '<button class="ware door" data-a="' + i + '" style="border-color:' + h.color + '"><b>' + R.doorText(r, d) + '</b><span style="color:' + h.color + '">' + h.name + '</span><small>' + h.text + '</small></button>'; }).join('') + '</div>',
        Object.fromEntries(r.door.map((d, i) => [i, () => { if (!R.takeDoor(r, i)) return; G.Audio.play('buy'); G.UI.close(); G.UI.refresh(); next(); }])), 'wide');
    },
    bought(m) { if (m) { G.UI.say(m); return; } G.Audio.play('buy'); G.UI.refresh(); M.shop(); },
    // 道具を使う仲間を選ぶ
    target(i) {
      const r = G.run, d = DATA.items[r.shop.items[i].id], list = r.units.slice().sort((a, b) => (a.pos === null) - (b.pos === null) || b.lv - a.lv);
      const tag = u => d.grade ? DATA.grades[u.grade || 'normal'].name : d.copy ? '同じ系統が来る' : d.level ? 'Lv+' + d.level : d.trait ? DATA.traits[u.trait].name : d.reroll ? '素質' + R.rank(u) : (() => { const k = Object.keys(d.add)[0], add = Object.assign({}, u.add); add[k] = (add[k] || 0) + d.add[k]; return R.stats(u, r)[k] + '→' + R.stats(Object.assign({}, u, { add }), r)[k]; })();
      G.UI.modal('<div class="title"><h2>' + d.name + 'を誰に使う?</h2><button data-a="x">戻る</button></div><p>' + d.text + '(' + R.price(r, d.price) + 'G)</p><div class="grid">' + list.map((u, k) => unitButton(u, tag(u), k)).join('') + '</div>',
        Object.assign({ x: M.shop }, Object.fromEntries(list.map((u, k) => [k, () => {
          const lv = u.lv, m = R.buyItem(r, i, u.uid); if (m) { G.UI.say(m); return; } G.UI.refresh(); G.Audio.play('buy');
          if (d.grade) G.UI.say(U(u).name + 'の等級が「' + DATA.grades[u.grade].name + '」になった'); else if (d.trait) G.UI.say(U(u).name + 'の特殊効果が「' + DATA.traits[u.trait].name + '」に変わった'); else if (d.reroll) G.UI.say(U(u).name + 'の素質は' + R.rank(u) + 'になった');
          if (M.grown(u, lv)) return; if (d.level && R.canPromote(u)) M.promote(u); else M.shop(); }]))), 'wide list');
    },
    // 強敵・ボスのごほうび
    cores() {
      G.Pages.mark('core', G.run.corePick); G.UI.modal('<h2>戦利品のコアを1つ選ぶ</h2><p>このランの間、ずっと効きます。</p><div class="wares n' + Math.max(3, G.run.corePick.length) + '">' + G.run.corePick.map(id => '<button class="ware" data-a="' + id + '">' + A.html('core_' + id, 48) + '<span>' + DATA.cores[id].name + '</span><small>' + DATA.cores[id].text + '</small></button>').join('') + '</div>' + '<button class="big" data-a="re">引き直す ' + (R.coreRerollCost(G.run) ? '雫' + R.coreRerollCost(G.run) : '無料(あと' + G.run.coreRe + '回)') + '</button>',
        Object.assign({ re: () => { const m = R.rerollCores(G.run); if (m) G.UI.say(m); else M.cores(); } }, Object.fromEntries(G.run.corePick.map(id => [id, () => { if (!R.takeCore(G.run, id)) return; G.UI.close(); G.Audio.play('buy'); G.UI.note(A.html('core_' + id, 32) + '<b>' + DATA.cores[id].name + '</b><span class="tr">' + DATA.cores[id].text + '</span>'); G.UI.refresh(); }]))), 'wide');
    }
  };
})();
