// 仲間の詳細・吸収・昇格・ショップ・コアの画面。G.UI(js/main.js)の部品を使う
var G = globalThis.G || (globalThis.G = {});
(function () {
  const C = DATA.config, R = G.Run, A = G.Art, U = u => DATA.units[u.id], stars = d => '★'.repeat(d.tier);
  const fac = d => d.faction ? '<span style="color:' + DATA.factions[d.faction].color + '">' + DATA.factions[d.faction].name + '陣営</span>' : '<span>陣営なし</span>';
  const STATS = [['hp', '体力'], ['atk', '攻撃'], ['rate', '速さ'], ['def', '守り']];
  // 強化前 → 強化後 の表
  const compare = (a, b) => '<div class="rows cmp">' + STATS.map(([k, n]) => '<div><span>' + n + '</span><b>' + a[k] + ' → <i class="' + (b[k] > a[k] ? 'up' : b[k] < a[k] ? 'down' : '') + '">' + b[k] + '</i></b></div>').join('') + '</div>';
  // 素質ランク(S〜D)。色は戦場の表示と同じ
  const rank = u => '<b class="rank" style="color:' + G.FieldView.RANK[R.rank(u)] + '">' + R.rank(u) + '</b>';
  // 覚醒の一覧。目覚めたものは色付き
  const awake = u => { const got = R.awakened(u), all = DATA.awaken[U(u).line], nx = all[got.length]; return (got.length ? '<i class="up">' + got.map(a => a.name).join('・') + '</i>' : '') + (nx ? (got.length ? ' / ' : '') + 'Lv' + DATA.awakenLevels[got.length] + 'で「' + nx.name + '」' : ''); };
  const unitButton = (u, tag, i) => '<button data-a="' + i + '">' + rank(u) + A.html(u.id, 32) + U(u).name + '<small>Lv' + u.lv + ' ' + stars(U(u)) + '</small><small class="tag">' + tag + '</small></button>';

  const M = G.Menus = {
    sheet(u) {
      const d = U(u), s = R.stats(u, G.run), t = DATA.traits[u.trait], need = R.promoteLevel(u), can = R.canPromote(u);
      const pc = k => { const v = Math.round(u.roll[k] * 100 - 100); return ' <small class="' + (v >= 0 ? 'up' : 'down') + '">' + (v >= 0 ? '+' : '') + v + '%</small>'; };
      let sure = false;
      G.UI.modal('<div class="head">' + A.html(u.id, 64) + '<div><h2>' + d.name + ' <span class="st">' + stars(d) + '</span> Lv' + u.lv + '</h2><small>' + DATA.rows[d.row] + '・' + d.role + ' / ' + fac(d) + ' / <span class="st">素質' + R.rank(u) + '</span></small></div></div>' +
        '<p>' + d.text + '</p><div class="rows two"><div><span>体力</span><b>' + s.hp + pc('hp') + '</b></div><div><span>攻撃</span><b>' + s.atk + pc('atk') + '</b></div><div><span>速さ</span><b>' + s.rate + '回/秒' + pc('rate') + '</b></div><div><span>守り</span><b>' + s.def + '</b></div></div>' +
        '<div class="rows"><div><span>' + t.name + '</span><b>' + t.text + '</b></div><div><span>昇格</span><b>' + (need === null ? '最高位です' : can ? '<i class="up">昇格できます</i>' : 'Lv' + need + 'で昇格(あと' + (need - u.lv) + ')') + '</b></div><div><span>覚醒</span><b>' + awake(u) + '</b></div></div>' +
        (can ? '<button class="big main" data-a="up">昇格する</button>' : '') + '<button class="big" data-a="eat">吸収して強化</button><button class="big warn" data-a="sell">売却 +' + C.sellPrice + 'G</button><button class="big" data-a="x">閉じる</button>', {
          x: G.UI.close, up: () => M.promote(u), eat: () => M.absorb(u),
          sell: b => { if (!sure) { sure = true; b.textContent = 'もう一度押すと売却'; return; } const m = R.sell(G.run, u.uid); G.UI.close(); if (m) G.UI.say(m); G.UI.refresh(); }
        });
    },

    // 吸収: 相手を選ぶ → 強化後の数値を見て決める
    absorb(u) {
      const list = G.run.units.filter(x => x !== u).sort((a, b) => (a.pos !== null) - (b.pos !== null) || a.lv - b.lv);
      const gain = f => R.absorbGain(G.run, u, f);
      G.UI.modal('<div class="title"><h2>' + U(u).name + ' Lv' + u.lv + ' に吸収させる</h2><button data-a="x">戻る</button></div><p>' + (list.length ? '選んだ仲間は消えて、Lvが上がります。同じ系統なら2倍です。' : '他の仲間がいません。スロットで呼びましょう。') + '</p><div class="grid">' +
        list.map((f, i) => unitButton(f, 'Lv+' + gain(f) + (f.pos !== null ? ' 出撃中' : ''), i)).join('') + '</div>',
        Object.assign({ x: () => M.sheet(u) }, Object.fromEntries(list.map((f, i) => [i, () => M.confirmAbsorb(u, f)]))), 'wide list');
    },
    confirmAbsorb(u, f) {
      const n = R.absorbGain(G.run, u, f), next = Object.assign({}, u, { lv: u.lv + n }), will = !R.canPromote(u) && R.canPromote(next), wake = R.awakened(next).slice(R.awakened(u).length);
      if (n <= 0) { G.UI.say('これ以上Lvは上がりません'); return; }
      G.UI.modal('<div class="head">' + A.html(u.id, 64) + '<div><h2>' + U(u).name + ' Lv' + u.lv + ' → Lv' + next.lv + '</h2><small>素質' + rank(u) + ' / ' + (will ? '<span class="up">昇格できるようになります</span>' : wake.length ? '' : '強化後の数値') + wake.map(a => ' <span class="st">覚醒「' + a.name + '」</span>').join('') + '</small></div></div>' + compare(R.stats(u, G.run), R.stats(next, G.run)) +
        '<p style="margin-top:8px" class="down">' + U(f).name + ' Lv' + f.lv + ' 素質' + rank(f) + (f.pos !== null ? '(出撃中)' : '') + 'は消えます。</p><button class="big main" data-a="ok">吸収する</button><button class="big" data-a="back">選び直す</button><button class="big" data-a="x">やめる</button>', {
          back: () => M.absorb(u), x: G.UI.close,
          ok: () => { const lv = u.lv; R.absorb(G.run, u.uid, f.uid); G.Audio.play('line', 1); G.FieldView.welcome(u); G.UI.refresh(); if (M.grown(u, lv)) return; if (R.canPromote(u)) M.promote(u); else { G.UI.close(); G.UI.note(A.html(u.id, 28) + '<b>' + U(u).name + '</b><span class="st">Lv' + u.lv + 'になった</span>'); } }
        });
    },

    // 昇格: 2択を並べて比べる(2星からは1つだけ)
    promote(u) {
      const now = R.stats(u, G.run), opts = U(u).next, n0 = G.Battle.factions(R.field(G.run));
      const card = id => {
        const d = DATA.units[id], f = d.faction && DATA.factions[d.faction], have = f ? ((n0.find(x => x.id === d.faction) || {}).n || 0) : 0;
        return '<div class="pick"><div class="head">' + A.html(id, 64) + '<div><h2>' + d.name + '</h2><small><span class="st">' + stars(d) + '</span> ' + DATA.rows[d.row] + '・' + d.role + '</small></div></div>' + compare(now, R.stats(Object.assign({}, u, { id }), G.run)) +
          '<p>' + d.text + '</p><p class="fac">' + (f ? fac(d) + ' ' + f.steps.map(s => s.n + '体:' + s.text).join(' / ') + '(今 出撃中' + have + '体)' : fac(d)) + '</p><button class="big main" data-a="' + id + '">' + d.name + 'に昇格</button></div>';
      };
      G.UI.modal('<div class="title"><h2>' + U(u).name + ' Lv' + u.lv + ' の昇格' + (opts.length > 1 ? '先を選ぶ' : '') + '</h2><button data-a="later">あとで決める</button></div><div class="picks n' + opts.length + '">' + opts.map(card).join('') + '</div>',
        Object.assign({ later: () => { G.UI.close(); G.UI.refresh(); } }, Object.fromEntries(opts.map(id => [id, () => { const old = u.id; if (!R.promote(G.run, u.uid, id)) return; G.UI.close(); M.shine(old, u); }]))), 'wide');
    },
    // 覚醒したら光の演出を出す。覚醒していなければ false
    grown(u, lv) {
      const n = DATA.awakenLevels.filter(x => x <= lv).length, got = R.awakened(u).slice(n); if (!got.length) return false;
      G.UI.close(); M.shine(u.id, u, '<span class="st">覚醒</span> ' + got.map(a => a.name).join('・') + '<small>' + got.map(a => a.text).join(' / ') + '</small>'); return true;
    },
    // 昇格の光。押すと飛ばせる
    shine(old, u, label) {
      const el = document.getElementById('shine'), d = U(u); let done = false;
      el.innerHTML = '<div class="rays"></div><div class="who">' + A.html(old, 128) + A.html(u.id, 128) + '</div><div class="flash"></div><div class="name">' + (label || '<span class="st">' + stars(d) + '</span> ' + d.name) + '</div>'; el.hidden = false; G.Audio.play('promote');
      const end = () => { if (done) return; done = true; el.hidden = true; el.innerHTML = ''; G.FieldView.welcome(u); G.UI.refresh(); if (R.canPromote(u)) M.promote(u); };
      el.onclick = end; setTimeout(end, G.quick() ? 900 : label ? 3000 : 2300); el.classList.toggle('quick', G.quick());
    },

    // ショップ
    shop() {
      const r = G.run, s = r.shop, sold = '<b class="off">売り切れ</b>';
      const cell = (i, icon, name, text, price, gone, why) => '<button class="ware' + (gone || why ? ' dim' : '') + '" data-a="' + i + '">' + A.html(icon, 32) + '<span>' + name + '</span><small>' + text + '</small>' + (gone ? sold : '<b>' + price + 'G</b>') + '</button>';
      G.UI.modal('<div class="title"><h2>ショップ</h2><span class="st">所持金 ' + r.gold + 'G</span></div><div class="wares' + (s.items.length > 3 ? ' n5' : '') + '">' + s.items.map((x, i) => { const d = DATA.items[x.id]; return cell(i, d.icon, d.name, d.text, R.price(r, d.price), x.sold, R.itemBlock(r, i)); }).join('') +
        (s.core ? cell('core', 'core_' + s.core.id, DATA.cores[s.core.id].name, 'コア:' + DATA.cores[s.core.id].text, R.price(r, C.corePrice), s.core.sold, r.gold < R.price(r, C.corePrice)) : '') + '</div><p class="own">' +
        (r.cores.length ? '持っているコア' + r.cores.map(id => '<span>' + A.html('core_' + id, 16) + DATA.cores[id].name + '</span>').join('') : 'コアは持っているだけでずっと効きます。強敵とボスに勝っても手に入ります。') + '</p>' +
        '<button class="big" data-a="re">並べ替え ' + R.rerollCost(r) + 'G</button><button class="big main" data-a="x">閉じる</button>',
        Object.assign({ x: () => { G.UI.close(); G.UI.refresh(); }, re: () => { const m = R.rerollShop(r); if (m) G.UI.say(m); else { G.UI.refresh(); M.shop(); } }, core: () => M.bought(R.buyCore(r)) },
          Object.fromEntries(s.items.map((x, i) => [i, () => { const m = R.itemBlock(r, i); if (m) G.UI.say(m); else if (DATA.items[x.id].on === 'unit') M.target(i); else M.bought(R.buyItem(r, i)); }]))), 'wide');
    },
    bought(m) { if (m) { G.UI.say(m); return; } G.Audio.play('buy'); G.UI.refresh(); M.shop(); },
    // 道具を使う仲間を選ぶ
    target(i) {
      const r = G.run, d = DATA.items[r.shop.items[i].id], list = r.units.slice().sort((a, b) => (a.pos === null) - (b.pos === null) || b.lv - a.lv);
      const tag = u => d.level ? 'Lv+' + d.level : d.trait ? DATA.traits[u.trait].name : d.reroll ? '素質' + R.rank(u) : (() => { const k = Object.keys(d.add)[0], add = Object.assign({}, u.add); add[k] = (add[k] || 0) + d.add[k]; return R.stats(u, r)[k] + '→' + R.stats(Object.assign({}, u, { add }), r)[k]; })();
      G.UI.modal('<div class="title"><h2>' + d.name + 'を誰に使う?</h2><button data-a="x">戻る</button></div><p>' + d.text + '(' + R.price(r, d.price) + 'G)</p><div class="grid">' + list.map((u, k) => unitButton(u, tag(u), k)).join('') + '</div>',
        Object.assign({ x: M.shop }, Object.fromEntries(list.map((u, k) => [k, () => {
          const lv = u.lv, m = R.buyItem(r, i, u.uid); if (m) { G.UI.say(m); return; } G.UI.refresh(); G.Audio.play('buy');
          if (d.trait) G.UI.say(U(u).name + 'の特殊効果が「' + DATA.traits[u.trait].name + '」に変わった'); else if (d.reroll) G.UI.say(U(u).name + 'の素質は' + R.rank(u) + 'になった');
          if (M.grown(u, lv)) return; if (d.level && R.canPromote(u)) M.promote(u); else M.shop(); }]))), 'wide list');
    },
    // ランが終わっても残る強化
    upgrade(back) {
      const m = G.Save.meta();
      G.UI.modal('<div class="title"><h2>王国の強化</h2><span class="st">王家の勲章 ' + m.points + '</span><button data-a="x">戻る</button></div><p>勲章は、守ったウェーブの数だけもらえます。強化は次に「はじめから」遊ぶときから効きます。</p><div class="perks">' + Object.keys(DATA.perks).map(id => {
        const p = DATA.perks[id], n = m.up[id] || 0, c = R.perkCost(m, id);
        return '<button class="perk' + (c === null || m.points < c ? ' dim' : '') + '" data-a="' + id + '">' + A.html(p.icon, 32) + '<span>' + p.name + ' <small class="st">' + '●'.repeat(n) + '○'.repeat(p.cost.length - n) + '</small><small>' + p.text + '</small></span><b>' + (c === null ? '最大' : c + '個') + '</b></button>';
      }).join('') + '</div>', Object.assign({ x: back }, Object.fromEntries(Object.keys(DATA.perks).map(id => [id, () => { const k = G.Save.meta(), e = R.buyPerk(k, id); if (e) { G.UI.say(e); return; } G.Save.write('meta', k); G.Audio.play('buy'); M.upgrade(back); }]))), 'wide list');
    },
    // 強敵・ボスのごほうび
    cores() {
      G.UI.modal('<h2>戦利品のコアを1つ選ぶ</h2><p>このランの間、ずっと効きます。</p><div class="wares n3">' + G.run.corePick.map(id => '<button class="ware" data-a="' + id + '">' + A.html('core_' + id, 48) + '<span>' + DATA.cores[id].name + '</span><small>' + DATA.cores[id].text + '</small></button>').join('') + '</div>',
        Object.fromEntries(G.run.corePick.map(id => [id, () => { if (!R.takeCore(G.run, id)) return; G.UI.close(); G.Audio.play('buy'); G.UI.note(A.html('core_' + id, 32) + '<b>' + DATA.cores[id].name + '</b><span class="tr">' + DATA.cores[id].text + '</span>'); G.UI.refresh(); }])), 'wide');
    }
  };
})();
