// 画面全体の進行
(function () {
  const $ = id => document.getElementById(id), S = G.SlotView, F = G.FieldView, C = DATA.config;
  G.dpr = Math.min(3, window.devicePixelRatio || 1);
  const set = Object.assign({ sound: true, speed: 1, quick: false }, G.Save.read('settings') || {});
  G.Audio.on = set.sound;
  S.quick = set.quick;
  const saveSet = () => G.Save.write('settings', set);
  // 指の位置を、部品の中の位置に直す(画面を90度回しているときも正しくなる)
  G.local = (e, el) => { const r = el.getBoundingClientRect(); return G.rot ? [e.clientY - r.top, r.right - e.clientX, r.height, r.width] : [e.clientX - r.left, e.clientY - r.top, r.width, r.height]; };
  // 画面の大きさに合わせて並べる。縦持ちなら90度回して横画面にする
  function layout() {
    const W = innerWidth, H = innerHeight, w = Math.max(W, H), h = Math.min(W, H), root = $('root'); G.rot = H > W;
    root.style.width = w + 'px'; root.style.height = h + 'px'; root.classList.toggle('rot', G.rot); root.classList.toggle('inbattle', !!F.battle); root.style.transform = G.rot ? 'translateX(' + W + 'px) rotate(90deg)' : 'none';
    const bar = getComputedStyle($('top')); // カメラ部分をよける。準備中は左にスロットがあるので戦場側の余白はいらない
    F.padL = F.battle ? parseFloat(bar.paddingLeft) - 10 : 0; F.padR = parseFloat(bar.paddingRight) - 2; F.padB = parseFloat(getComputedStyle($('prep')).paddingBottom) || 0;
    S.resize(Math.floor(Math.min(270, (h - 38 - 24 - 57 - F.padB) * S.W / S.H, w * 0.4))); F.resize();
  }
  let started = false, acc = 0, prev = 0, ending = 0, warned = false;
  const LOGO = '<div class="logo">' + G.Art.html('crown', 48) + '<b>黄金リールの王国</b></div>';
  const KIND = { normal: '通常', strong: '強敵', boss: 'ボス' };

  // ---- 共通の部品 ----
  function modal(html, acts, cls) {
    // 左に説明、右にボタンを並べる
    if ($('modal').hidden || cls === undefined) $('toast').innerHTML = ''; // 前の通知がボタンに重ならないように消す
    const card = $('card'), body = document.createElement('div'), side = document.createElement('div'); body.className = 'body'; side.className = 'acts'; body.innerHTML = html;
    side.append(...[...body.children].filter(e => e.classList.contains('big'))); card.replaceChildren(body); if (side.children.length) card.append(side);
    card.className = (side.children.length ? '' : 'solo ') + (cls || ''); $('modal').hidden = false;
    $('card').querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { G.Audio.play('tap'); acts[b.dataset.a](b); }));
  }
  const close = () => { $('modal').hidden = true; };
  function note(html, plain, ms) {
    const d = document.createElement('div'); d.className = 'note' + (plain ? ' plain' : ''); d.innerHTML = html;
    const t = $('toast'); while (t.children.length > 2) t.firstChild.remove(); t.append(d); setTimeout(() => d.remove(), ms || 2200);
  }
  const say = m => note(m, true, 2000);
  const rankText = u => '素質' + G.Run.rank(u);

  G.UI = { modal, close, note, say, refresh: () => refresh(), fresh: o => fresh(o) };
  // お試しモードは、本番の記録を消さないように保存しない
  G.quick = () => set.quick;
  const saveRun = () => { if (!G.run.trial) G.Save.write('run', G.run); };

  // ---- 表示の更新 ----
  function refresh() {
    const r = G.run, w = G.Run.wave(r), md = G.Run.mode(r), busy = S.mode !== 'idle';
    if (started) G.Pages.markRun(r);
    $('wave').innerHTML = G.Run.stage(r).name + ' ' + r.wave + '<small>' + (md.last < 99 ? '/' + md.last : '') + ' <span style="color:' + md.color + '">' + md.name + '</span></small>';
    $('lives').innerHTML = Array.from({ length: G.Run.maxLives(r) }, (_, i) => '<span class="' + (i < r.lives ? '' : 'off') + '">' + G.Art.html('life', 16) + '</span>').join('');
    $('gold').innerHTML = r.gold + '<small>G</small>';
    const sum = {}; for (const g of w.groups) sum[g[0]] = (sum[g[0]] || 0) + g[1];
    $('fore').className = w.type;
    $('fore').innerHTML = '<span class="kind">' + (w.type === 'normal' ? '次の敵' : KIND[w.type]) + '</span>' +
      Object.keys(sum).map(k => '<span class="e">' + G.Art.html(k, 28) + sum[k] + '</span>').join('') + '<span class="more">くわしく</span>';
    const sure = G.Run.guaranteed(r), left = r.everHit ? 0 : C.openingGuarantee - r.totalSpins;
    S.options = busy ? [] : G.Run.nudgeOptions(r);
    // 回っている間は結果が先に分からないよう、前の表示のままにする
    if (!busy) $('side').innerHTML = '<span class="' + (S.options.length ? 'hot' : '') + '">' + (S.options.length ? '光る矢印で揃う' : r.nudgeLeft ? 'ナッジ あと' + r.nudgeLeft + '回' : 'ナッジ 使用済み') + '</span>' +
      (sure ? '<span class="hot">次は必ず揃う</span>' : left > 0 ? '<span>' + left + '回以内に必ず揃う</span>' : '<span class="dots">はずれ' + [0, 1, 2].map(i => '<i class="' + (i < r.miss ? 'on' : '') + '"></i>').join('') + '</span>');
    const block = G.Run.spinBlock(r);
    $('spin').innerHTML = busy ? '止める' : '回す ' + G.Run.spinCost(r) + 'G'; $('spin').classList.toggle('dim', !busy && !!block);
    $('go').classList.toggle('dim', busy || !!G.Run.battleBlock(r));
  }

  // ---- スロット ----
  function afterStop(res) {
    for (const u of res.summoned) {
      F.hidden.delete(u.uid); F.welcome(u);
      note(G.Art.html(u.id, 28) + '<b>' + DATA.units[u.id].name + '</b><span class="st">' + rankText(u) + '</span><span class="tr">' + (u.grade ? DATA.grades[u.grade].name + '・' : '') + DATA.traits[u.trait].name + (u.pos === null ? '・控えへ' : '') + '</span>');
    }
    // 続けて揃うほど派手に知らせる
    if (res.hits.length && G.run.streak > 1) { note('<b>' + G.run.streak + '回連続で的中!</b>', true, 1600); G.Audio.play('streak', G.run.streak); }
    if (res.hits.length > 1) note('<b>' + res.hits.length + 'ライン同時!</b>', true, 1600);
    refresh();
    if (res.hits.some(h => h.sym === 'wild')) note('<b>ジョーカーが揃った! 道化師がやって来た</b>', true, 2600);
    if (G.Run.bench(G.run).length > G.Run.maxBench(G.run)) say('控えがあふれています。仲間を押して、吸収か売却をしてください');
  }
  function hideNew(res) { for (const u of res.summoned) F.hidden.add(u.uid); }
  function spin() {
    G.Audio.unlock();
    if (S.mode !== 'idle') { S.skip(); return; }
    const m = G.Run.spinBlock(G.run); if (m) { say(m); return; }
    warned = false;
    const old = G.run.grid, res = G.Run.spin(G.run); hideNew(res);
    // 最初の飾り盤面やナッジ後の空きマスは別の絵で埋めて見せる
    S.spin(old.map(c => c.map(s => s || 'wild')), res.grid, res.hits, () => afterStop(res)); refresh();
  }
  S.onArrow = (reel, dir) => {
    const o = S.options.find(q => q.reel === reel && q.dir === dir);
    if (!o) { say(!G.run.nudgeLeft ? 'ナッジは次のウェーブで戻ります' : G.run.fresh ? '先にスロットを回してください' : 'ここを動かしても揃いません'); return; }
    if (G.Run.bench(G.run).length > G.Run.maxBench(G.run)) { say('控えがいっぱいです。売却してください'); return; }
    const old = G.run.grid, res = G.Run.nudge(G.run, reel, dir); if (!res) return; hideNew(res);
    S.nudge(old, reel, dir, res.grid, res.hits, () => afterStop(res)); refresh();
  };
  // ---- 仲間 ----
  F.onDrop = (u, pos) => { const m = G.Run.move(G.run, u.uid, pos); if (m) say(m); else G.Audio.play('tap'); refresh(); };
  F.onTap = u => { G.Audio.play('tap'); G.Menus.sheet(u); };

  // ---- 演出 ----
  // 画面いっぱいの帯。強敵やステージの切り替わりで出す(操作のじゃまはしない)
  function banner(big, small, cls) {
    const el = $('banner'); clearTimeout(banner.t); el.className = cls || ''; el.innerHTML = '<b>' + big + '</b><span>' + small + '</span>'; el.hidden = false;
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; banner.t = setTimeout(() => { el.hidden = true; }, set.quick ? 700 : 1500);
  }
  let shown = '';
  function stageBanner() {
    const st = G.Run.stage(G.run), md = G.Run.mode(G.run); if (shown === G.run.seed) return; shown = G.run.seed;
    banner(st.name, 'ステージ' + (G.run.stage + 1) + ' ' + md.name, 'st-' + st.id);
  }

  // ---- 戦闘 ----
  function go() {
    G.Audio.unlock(); if (S.mode !== 'idle') return;
    const m = G.Run.battleBlock(G.run); if (m) { say(m); return; }
    if (S.options.length && !warned) { warned = true; say('ナッジで揃えられます。もう一度押すと戦闘開始'); return; }
    warned = false; F.fx = []; F.lunge = {}; F.drag = null; F.focus = null; F.battle = G.Run.startBattle(G.run); acc = 0; ending = 0;
    $('fore').querySelector('.kind').textContent = G.FieldView.battle.type === 'normal' ? '' : KIND[G.FieldView.battle.type]; $('toast').innerHTML = ''; $('prep').hidden = $('gold').hidden = $('shop').hidden = true; $('fight').hidden = false; $('fore').disabled = true; speeds(); layout();
    if (F.battle.type !== 'normal') { const id = G.Run.wave(G.run).groups[0][0]; banner(DATA.enemies[id].name, KIND[F.battle.type] + 'あらわる', 'danger'); G.Audio.play('boss'); }
  }
  function speeds() { document.querySelectorAll('#speeds button').forEach(b => b.classList.toggle('on', +b.dataset.s === set.speed)); }
  function tickBattle(dt) {
    const b = F.battle;
    if (!b.result) {
      acc += dt * set.speed;
      while (acc >= G.Battle.DT && !b.result) { acc -= G.Battle.DT; if (b.list.length !== F.met) { F.met = b.list.length; G.Pages.mark('enemy', b.list.filter(o => o.side === 'e').map(o => o.key)); } for (const o of b.list) { o.px = o.x; o.py = o.y; } G.Battle.step(b); F.absorb(b.events); b.events.length = 0; }
      const left = b.queue.length + b.list.filter(o => o.side === 'e').length;
      if (left !== F.left) { F.left = left; $('fore').querySelector('.more').textContent = '残り ' + left; }
      if (b.result) { ending = 0.7; acc = 0; }
    } else if (ending > 0 && (ending -= dt) <= 0) result();
  }
  // 記録を更新し、5の倍数のウェーブに勝ったらクリスタルを受け取る。お試しモードでは何も残さない
  function award(res) {
    if (G.run.trial || !res.win) return null;
    const m = G.Save.meta(), k = G.Run.key(G.run), was = JSON.stringify(m.best), first = G.run.mode !== 'endless' && res.wave > (m.best[k] || 0), n = G.Run.crystalsFor(G.run, res.wave, first);
    const open = x => DATA.stages.flatMap((_, i) => Object.keys(DATA.modes).filter(d => G.Run.open(x, i, d)).map(d => i + d)), before = open(m);
    m.best[k] = Math.max(m.best[k] || 0, res.wave); m.crystal += n; G.run.crystals += n; G.Save.write('tree', m);
    const news = open(m).filter(x => !before.includes(x));
    return { n, first, total: m.crystal, news: news.length > 2 ? '全ステージのエンドレス' : news.map(x => DATA.stages[x[0]].name + ' ' + DATA.modes[x.slice(1)].name).join('、') };
  }
  function result() {
    const b = F.battle, before = G.run.lives, opt = { stage: G.run.stage, mode: G.run.mode, trial: G.run.trial }, half = Math.round((C.wipeRewardRate + G.Run.perk(G.run, 'wipe')) * 100), res = G.Run.finish(G.run, b); F.left = null;
    const got = award(res);
    if (res.over) { if (!G.run.trial) G.Save.drop('run'); } else saveRun();
    G.Audio.play(res.over === 'lose' || !res.win ? 'lose' : 'win');
    const lost = before - G.run.lives, best = b.list.filter(o => o.side === 'u' && o.uid).sort((x, y) => y.dealt - x.dealt)[0];
    const rows = '<div class="rows"><div><span>倒した敵</span><b>' + b.kills + '/' + b.total + '</b></div>' +
      (b.passed ? '<div><span>城門を抜けた敵</span><b class="down">' + b.passed + '体</b></div>' : '') +
      (!res.over && lost > 0 ? '<div><span>ライフ</span><b class="down">' + before + ' → ' + G.run.lives + '</b></div>' : '') +
      (best && best.dealt ? '<div><span>一番の活躍</span><b>' + (DATA.units[best.key] || DATA.pets[best.key]).name + '</b></div>' : '') +
      (!res.over ? '<div><span>報酬' + (res.win ? '' : '(全滅のため' + half + '%)') + '</span><b class="up">+' + (res.gold + res.bonus) + 'G</b></div>' : '') +
      (got && got.n ? '<div><span>クリスタル' + (got.first ? '(初めてなので2倍)' : '') + '</span><b>' + G.Pages.gem('+' + got.n) + '</b></div>' : '') +
      (res.over ? '<div><span>この出撃のクリスタル</span><b>' + (opt.trial ? 'お試しでは入りません' : G.Pages.gem(G.run.crystals) + '(合計' + G.Save.meta().crystal + ')') + '</b></div>' : '') + '</div>' + (got && got.news ? '<p class="up" style="margin-top:8px">新しく遊べる: ' + got.news + '</p>' : '');
    if (res.over) {
      const clear = res.over === 'clear', type = b.type, name = DATA.stages[opt.stage].name + ' ' + DATA.modes[opt.mode].name;
      modal('<h2>' + (clear ? name + ' クリア!' : '城門が破られた') + '</h2><p>' + (clear ? '全' + res.wave + 'ウェーブを守りきりました。' : name + '、' + (type !== 'normal' && !res.win ? KIND[type] + '戦で全滅したため、' : '') + 'ウェーブ' + res.wave + 'で終了です。') + '</p>' + rows +
        (clear ? '<button class="big main" data-a="s">次のステージを選ぶ</button>' : '<button class="big main" data-a="n">もう一度挑む</button><button class="big" data-a="s">ステージを選ぶ</button>') + (opt.trial ? '' : '<button class="big" data-a="u">スキルツリー</button>') + '<button class="big" data-a="t">タイトルへ</button>', { n: () => fresh(opt), s: () => { title(); G.Pages.stages(title, opt.trial); }, u: () => { title(); G.Pages.tree(title); }, t: title });
    } else modal('<h2>' + (res.win ? (b.passed ? '勝ったが、抜けられた' : '守りきった') : '全滅した') + '</h2>' + rows + '<button class="big main" data-a="n">ウェーブ' + G.run.wave + 'の準備へ</button>', { n: () => { close(); prepare(); if (G.run.corePick) G.Menus.cores(); } });
  }

  // ---- 進行 ----
  function prepare() {
    F.battle = null; F.fx = []; F.hidden.clear(); $('fight').hidden = true; $('prep').hidden = $('gold').hidden = $('shop').hidden = false; $('fore').disabled = false;
    S.mode = 'idle'; S.done = null; S.set(G.run.grid); layout(); refresh(); if (started) stageBanner();
  }
  function fresh(o) {
    G.run = G.Run.create((Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0, Object.assign({}, o, { skills: G.Save.meta().skills }));
    started = true; saveRun(); close(); prepare(); if (G.run.corePick) G.Menus.cores(); else say(G.run.trial ? 'お試しモード:お金たっぷりで試せます' : 'まずは「回す」で仲間を呼びましょう');
  }
  function title() {
    const s = G.Save.run(), m = G.Save.meta(), done = DATA.stages.reduce((a, _, i) => a + ['easy', 'normal', 'hard'].filter(k => G.Run.cleared(m, i, k)).length, 0), info = G.Save.read('tree') || {}; started = false; if (!G.run || G.run.over) { G.run = G.Run.create(1); } prepare();
    modal(LOGO + '<p>魔物の軍勢が迫る。切り札は、城の地下に眠る黄金の巨大スロットマシン。兵士を召喚し、城門を守れ。</p>' +
      (G.rot ? '<p class="up">iPhoneを横に持って遊んでください。</p>' : '') + (info.moved && !Object.keys(m.skills).length ? '<p class="up">前の版の勲章と強化は、クリスタル' + info.moved + '個になりました。スキルツリーで使えます。</p>' : '<p>強敵とボスに勝つとクリスタルがもらえます。スキルツリーを広げて、次のステージへ進みましょう。</p>') + '<p class="st">クリア ' + done + '/18 ' + G.Pages.gem(m.crystal) + '</p>' +
      (s ? '<button class="big main" data-a="c">つづきから<br><small>' + DATA.stages[s.stage].name + ' ' + DATA.modes[s.mode].name + ' ' + s.wave + '</small></button>' : '') + '<button class="big' + (s ? '' : ' main') + '" data-a="n">ステージを選ぶ</button><button class="big" data-a="u">スキルツリー</button><button class="big" data-a="z">図鑑</button><button class="big" data-a="y">お試し(お金たっぷり)</button>', {
        u: () => G.Pages.tree(title), z: () => G.Pages.codex(title),
        c: () => { G.Audio.unlock(); G.run = s; started = true; close(); prepare(); if (G.run.corePick) G.Menus.cores(); },
        y: () => { G.Audio.unlock(); G.Pages.stages(title, true); },
        n: () => { G.Audio.unlock(); G.Pages.stages(title); } });
  }
  function menu() {
    const wasFight = !!F.battle;
    modal('<h2>設定</h2><button class="big" data-a="s">効果音:' + (set.sound ? 'オン' : 'オフ') + '</button><button class="big" data-a="q">演出:' + (set.quick ? '短い' : 'ふつう') + '</button><button class="big" data-a="t">タイトルへ戻る</button><p >ウェーブの始まりで自動保存しています。' + (wasFight ? '今の戦闘は準備からやり直しになります。' : '途中で閉じると、このウェーブの始めに戻ります。') + '</p><p>演出を「短い」にすると、スロットと昇格の演出が早く終わります。回転中に画面を押しても飛ばせます。</p><button class="big main" data-a="x">閉じる</button>', {
      s: b => { set.sound = G.Audio.on = !set.sound; saveSet(); G.Audio.unlock(); b.textContent = '効果音:' + (set.sound ? 'オン' : 'オフ'); }, q: b => { set.quick = S.quick = !set.quick; saveSet(); b.textContent = '演出:' + (set.quick ? '短い' : 'ふつう'); }, t: title, x: close });
  }
  function foes() {
    const w = G.Run.wave(G.run), ids = [...new Set(w.groups.map(g => g[0]))];
    modal('<h2>ウェーブ' + G.run.wave + 'の敵</h2>' + (w.type !== 'normal' ? '<p>' + KIND[w.type] + '戦です。全滅するとその場で終了します。</p>' : '') + ids.map(id => '<div class="foe">' + G.Art.html(id, 48) + '<div>' + DATA.enemies[id].name + ' ×' + w.groups.filter(g => g[0] === id).reduce((a, g) => a + g[1], 0) + '<small>' + '範囲' + DATA.enemies[id].range + ' ' + DATA.enemies[id].text + '</small></div></div>').join('') + '<button class="big main" data-a="x">閉じる</button>', { x: close });
  }

  function frame(now) {
    const dt = Math.min(0.1, (now - prev) / 1000 || 0); prev = now;
    if (F.battle) { if ($('modal').hidden) { tickBattle(dt); F.update(dt * Math.min(2, set.speed)); } } else { S.update(set.quick ? dt * 2.5 : dt); S.draw(); F.update(dt); }
    F.draw(F.battle && !F.battle.result ? acc / G.Battle.DT : 1);
    requestAnimationFrame(frame);
  }

  $('spin').addEventListener('click', spin); $('go').addEventListener('click', go); $('shop').addEventListener('click', () => { G.Audio.unlock(); if (S.mode === 'idle') G.Menus.shop(); });
  $('menu').addEventListener('click', () => { if (S.mode === 'idle' && $('modal').hidden) menu(); }); $('fore').addEventListener('click', foes);
  document.querySelectorAll('#speeds button').forEach(b => b.addEventListener('click', () => { set.speed = +b.dataset.s; saveSet(); speeds(); }));
  $('skip').addEventListener('click', () => { if (F.battle && !F.battle.result) { G.Battle.runToEnd(F.battle); F.fx = []; ending = 0.25; acc = 0; } });
  document.addEventListener('pointerdown', G.Audio.unlock); document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (!e.target.closest('#card')) e.preventDefault(); }, { passive: false });

  G.Art.load(); S.init($('slot')); F.init($('field')); layout(); addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 300));
  if (document.fonts) document.fonts.load('14px DotJP', '王国'); // 戦場の文字にも使うので先に読む
  title(); requestAnimationFrame(frame);
  // 一度開けば、電波がなくても遊べるようにする。番号は index.html の ?v= と同じ
  if ('serviceWorker' in navigator && location.protocol !== 'file:') { const v = (document.querySelector('script[src*="main.js"]').src.split('v=')[1] || '0'); navigator.serviceWorker.register('sw.js?v=' + v).catch(() => {}); }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
