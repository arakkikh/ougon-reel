// 画面全体の進行
(function () {
  const $ = id => document.getElementById(id), S = G.SlotView, F = G.FieldView, C = DATA.config;
  G.dpr = Math.min(3, window.devicePixelRatio || 1);
  const set = Object.assign({ sound: true, speed: 1 }, G.Save.read('settings') || {});
  G.Audio.on = set.sound;
  const saveSet = () => G.Save.write('settings', set);
  // 指の位置を、部品の中の位置に直す(画面を90度回しているときも正しくなる)
  G.local = (e, el) => { const r = el.getBoundingClientRect(); return G.rot ? [e.clientY - r.top, r.right - e.clientX, r.height, r.width] : [e.clientX - r.left, e.clientY - r.top, r.width, r.height]; };
  // 画面の大きさに合わせて並べる。縦持ちなら90度回して横画面にする
  function layout() {
    const W = innerWidth, H = innerHeight, w = Math.max(W, H), h = Math.min(W, H), root = $('root'); G.rot = H > W;
    root.style.width = w + 'px'; root.style.height = h + 'px'; root.classList.toggle('rot', G.rot); root.style.transform = G.rot ? 'translateX(' + W + 'px) rotate(90deg)' : 'none';
    const bar = getComputedStyle($('top')); // カメラ部分をよける。準備中は左にスロットがあるので戦場側の余白はいらない
    F.padL = F.battle ? parseFloat(bar.paddingLeft) - 10 : 0; F.padR = parseFloat(bar.paddingRight) - 2; F.padB = parseFloat(getComputedStyle($('prep')).paddingBottom) || 0;
    S.resize(Math.floor(Math.min(270, (h - 38 - 24 - 57 - F.padB) * S.W / S.H, w * 0.4))); F.resize();
  }
  let acc = 0, prev = 0, ending = 0, warned = false;
  const LOGO = '<div class="logo">' + G.Art.html('crown', 48) + '<b>黄金リールの王国</b></div>';
  const KIND = { normal: '通常', strong: '強敵', boss: 'ボス' };

  // ---- 共通の部品 ----
  function modal(html, acts) {
    // 左に説明、右にボタンを並べる
    const card = $('card'), body = document.createElement('div'), side = document.createElement('div'); body.className = 'body'; side.className = 'acts'; body.innerHTML = html;
    side.append(...[...body.children].filter(e => e.classList.contains('big'))); card.replaceChildren(body); if (side.children.length) card.append(side);
    card.classList.toggle('solo', !side.children.length); $('modal').hidden = false;
    $('card').querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { G.Audio.play('tap'); acts[b.dataset.a](b); }));
  }
  const close = () => { $('modal').hidden = true; };
  function note(html, plain, ms) {
    const d = document.createElement('div'); d.className = 'note' + (plain ? ' plain' : ''); d.innerHTML = html;
    const t = $('toast'); while (t.children.length > 2) t.firstChild.remove(); t.append(d); setTimeout(() => d.remove(), ms || 2200);
  }
  const say = m => note(m, true, 2000);
  const rankText = u => '素質' + G.Run.rank(u);

  // ---- 表示の更新 ----
  function refresh() {
    const r = G.run, w = DATA.waves[r.wave - 1], busy = S.mode !== 'idle';
    $('wave').innerHTML = 'ウェーブ ' + r.wave + '<small>/' + C.lastWave + '</small>';
    $('lives').innerHTML = Array.from({ length: C.startLives }, (_, i) => '<span class="' + (i < r.lives ? '' : 'off') + '">' + G.Art.html('life', 16) + '</span>').join('');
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
      note(G.Art.html(u.id, 28) + '<b>' + DATA.units[u.id].name + '</b><span class="st">' + rankText(u) + '</span><span class="tr">' + DATA.traits[u.trait].name + (u.pos === null ? '・控えへ' : '') + '</span>');
    }
    if (res.hits.length > 1) note('<b>' + res.hits.length + 'ライン同時!</b>', true, 1600);
    refresh();
    if (G.run.wildChoices) chooseWild();
    else if (G.Run.bench(G.run).length > C.maxBench) say('控えがあふれています。仲間を押して売却できます');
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
    if (G.Run.bench(G.run).length > C.maxBench) { say('控えがいっぱいです。売却してください'); return; }
    const old = G.run.grid, res = G.Run.nudge(G.run, reel, dir); if (!res) return; hideNew(res);
    S.nudge(old, reel, dir, res.grid, res.hits, () => afterStop(res)); refresh();
  };
  function chooseWild() {
    modal('<h2>ジョーカーが揃った</h2><p>好きな仲間を1体呼べます。</p><div class="grid">' + Object.keys(DATA.units).map(id =>
      '<button data-a="' + id + '">' + G.Art.html(id, 48) + DATA.units[id].name + '<small>' + DATA.rows[DATA.units[id].row] + '・' + DATA.units[id].role + '</small></button>').join('') + '</div>',
      Object.fromEntries(Object.keys(DATA.units).map(id => [id, () => { close(); const u = G.Run.chooseWild(G.run, id); if (u) afterStop({ summoned: [u], hits: [] }); }])));
  }

  // ---- 仲間 ----
  F.onDrop = (u, pos) => { const m = G.Run.move(G.run, u.uid, pos); if (m) say(m); else G.Audio.play('tap'); refresh(); };
  F.onTap = u => {
    G.Audio.play('tap');
    const d = DATA.units[u.id], s = G.Run.stats(u), t = DATA.traits[u.trait];
    const pc = k => { const v = Math.round(u.roll[k] * 100 - 100); return ' <small class="' + (v >= 0 ? 'up' : 'down') + '">' + (v >= 0 ? '+' : '') + v + '%</small>'; };
    let sure = false;
    modal('<div class="head">' + G.Art.html(u.id, 64) + '<div><h2>' + d.name + '</h2><small>' + '<span class="st">' + '★'.repeat(d.tier) + '</span> ' + DATA.rows[d.row] + '・' + d.role + ' <span class="st">' + rankText(u) + '</span></small></div></div>' +
      '<p>' + d.text + '</p><div class="rows"><div><span>体力</span><b>' + s.hp + pc('hp') + '</b></div><div><span>攻撃</span><b>' + s.atk + pc('atk') + '</b></div><div><span>行動の速さ</span><b>' + s.rate + '回/秒' + pc('rate') + '</b></div><div><span>守り</span><b>' + s.def + '</b></div><div><span>' + t.name + '</span><b>' + t.text + '</b></div></div>' +
      '<button class="big warn" data-a="sell">売却 +' + C.sellPrice + 'G</button><button class="big main" data-a="x">閉じる</button>', {
        x: close, sell: b => { if (!sure) { sure = true; b.textContent = 'もう一度押すと売却します'; return; } const m = G.Run.sell(G.run, u.uid); close(); if (m) say(m); refresh(); } });
  };

  // ---- 戦闘 ----
  function go() {
    G.Audio.unlock(); if (S.mode !== 'idle') return;
    const m = G.Run.battleBlock(G.run); if (m) { say(m); return; }
    if (S.options.length && !warned) { warned = true; say('ナッジで揃えられます。もう一度押すと戦闘開始'); return; }
    warned = false; F.fx = []; F.lunge = {}; F.drag = null; F.battle = G.Run.startBattle(G.run); acc = 0; ending = 0;
    $('fore').querySelector('.kind').textContent = G.FieldView.battle.type === 'normal' ? '' : KIND[G.FieldView.battle.type]; $('toast').innerHTML = ''; $('prep').hidden = $('gold').hidden = true; $('fight').hidden = false; $('fore').disabled = true; speeds(); layout();
  }
  function speeds() { document.querySelectorAll('#speeds button').forEach(b => b.classList.toggle('on', +b.dataset.s === set.speed)); }
  function tickBattle(dt) {
    const b = F.battle;
    if (!b.result) {
      acc += dt * set.speed;
      while (acc >= G.Battle.DT && !b.result) { acc -= G.Battle.DT; for (const o of b.list) { o.px = o.x; o.py = o.y; } G.Battle.step(b); F.absorb(b.events); b.events.length = 0; }
      const left = b.queue.length + b.list.filter(o => o.side === 'e').length;
      if (left !== F.left) { F.left = left; $('fore').querySelector('.more').textContent = '残り ' + left; }
      if (b.result) { ending = 0.7; acc = 0; }
    } else if (ending > 0 && (ending -= dt) <= 0) result();
  }
  function result() {
    const b = F.battle, before = G.run.lives, res = G.Run.finish(G.run, b); F.left = null;
    if (G.run.over) G.Save.drop('run'); else G.Save.write('run', G.run);
    G.Audio.play(res.over === 'lose' || !res.win ? 'lose' : 'win');
    const lost = before - G.run.lives, best = b.list.filter(o => o.side === 'u').sort((x, y) => y.dealt - x.dealt)[0];
    const rows = '<div class="rows"><div><span>倒した敵</span><b>' + b.kills + '/' + b.total + '</b></div>' +
      (b.passed ? '<div><span>城門を抜けた敵</span><b class="down">' + b.passed + '体</b></div>' : '') +
      (!res.over && lost ? '<div><span>ライフ</span><b class="down">' + before + ' → ' + G.run.lives + '</b></div>' : '') +
      (best && best.dealt ? '<div><span>一番の活躍</span><b>' + DATA.units[best.key].name + '</b></div>' : '') +
      (!res.over ? '<div><span>報酬' + (res.win ? '' : '(全滅のため半分)') + '</span><b class="up">+' + (res.gold + res.bonus) + 'G</b></div>' : '') + '</div>';
    if (res.over) {
      const clear = res.over === 'clear', type = DATA.waves[res.wave - 1].type;
      modal('<h2>' + (clear ? '森を守りきった' : '城門が破られた') + '</h2><p>' + (clear ? '森の全' + C.lastWave + 'ウェーブをクリアしました。' : type !== 'normal' && !res.win ? KIND[type] + '戦で全滅したため、ウェーブ' + res.wave + 'で終了です。' : 'ウェーブ' + res.wave + 'でライフがなくなりました。') + '</p>' + rows +
        '<button class="big main" data-a="n">もう一度はじめる</button><button class="big" data-a="t">タイトルへ</button>', { n: fresh, t: title });
    } else modal('<h2>' + (res.win ? (lost ? '勝ったが、抜けられた' : '守りきった') : '全滅した') + '</h2>' + rows + '<button class="big main" data-a="n">ウェーブ' + G.run.wave + 'の準備へ</button>', { n: () => { close(); prepare(); } });
  }

  // ---- 進行 ----
  function prepare() {
    F.battle = null; F.fx = []; F.hidden.clear(); $('fight').hidden = true; $('prep').hidden = $('gold').hidden = false; $('fore').disabled = false;
    S.mode = 'idle'; S.done = null; S.set(G.run.grid); layout(); refresh();
  }
  function fresh() {
    G.run = G.Run.create((Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0);
    G.Save.write('run', G.run); close(); prepare(); say('まずは「回す」で仲間を呼びましょう');
  }
  function title() {
    const s = G.Save.run(); if (!G.run || G.run.over) { G.run = G.Run.create(1); } prepare();
    modal(LOGO + '<p>森の奥から魔物の軍勢が迫る。王国に残された切り札は、城の地下に眠る黄金の巨大スロットマシン。リールを回して兵士を召喚し、城門を守れ。</p>' +
      (G.rot ? '<p class="up">iPhoneを横に持って遊んでください。</p>' : '') + '<p>同じ絵柄を3つ揃えると兵士が来ます。ドラッグで並べ替えられます。城門を抜けた敵の数だけライフが減ります。</p>' +
      (s ? '<button class="big main" data-a="c">つづきから(ウェーブ' + s.wave + ')</button><button class="big" data-a="n">はじめから</button>' : '<button class="big main" data-a="n">はじめる</button>'), {
        c: () => { G.Audio.unlock(); G.run = s; close(); prepare(); },
        n: b => { G.Audio.unlock(); if (s && b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = '今の記録を消してはじめる'; return; } fresh(); } });
  }
  function menu() {
    const wasFight = !!F.battle;
    modal('<h2>設定</h2><button class="big" data-a="s">効果音:' + (set.sound ? 'オン' : 'オフ') + '</button><button class="big" data-a="t">タイトルへ戻る</button><p >ウェーブの始まりで自動保存しています。' + (wasFight ? '今の戦闘は準備からやり直しになります。' : '途中で閉じると、このウェーブの始めに戻ります。') + '</p><button class="big main" data-a="x">閉じる</button>', {
      s: b => { set.sound = G.Audio.on = !set.sound; saveSet(); G.Audio.unlock(); b.textContent = '効果音:' + (set.sound ? 'オン' : 'オフ'); }, t: title, x: close });
  }
  function foes() {
    const w = DATA.waves[G.run.wave - 1], ids = [...new Set(w.groups.map(g => g[0]))];
    modal('<h2>ウェーブ' + G.run.wave + 'の敵</h2>' + (w.type !== 'normal' ? '<p>' + KIND[w.type] + '戦です。全滅するとその場で終了します。</p>' : '') + ids.map(id => '<div class="foe">' + G.Art.html(id, 48) + '<div>' + DATA.enemies[id].name + ' ×' + w.groups.filter(g => g[0] === id).reduce((a, g) => a + g[1], 0) + '<small>' + DATA.enemies[id].text + '</small></div></div>').join('') + '<button class="big main" data-a="x">閉じる</button>', { x: close });
  }

  function frame(now) {
    const dt = Math.min(0.1, (now - prev) / 1000 || 0); prev = now;
    if (F.battle) { if ($('modal').hidden) { tickBattle(dt); F.update(dt * Math.min(2, set.speed)); } } else { S.update(dt); S.draw(); F.update(dt); }
    F.draw(F.battle && !F.battle.result ? acc / G.Battle.DT : 1);
    requestAnimationFrame(frame);
  }

  $('spin').addEventListener('click', spin); $('go').addEventListener('click', go);
  $('menu').addEventListener('click', () => { if (S.mode === 'idle' && $('modal').hidden) menu(); }); $('fore').addEventListener('click', foes);
  document.querySelectorAll('#speeds button').forEach(b => b.addEventListener('click', () => { set.speed = +b.dataset.s; saveSet(); speeds(); }));
  $('skip').addEventListener('click', () => { if (F.battle && !F.battle.result) { G.Battle.runToEnd(F.battle); F.fx = []; ending = 0.25; acc = 0; } });
  document.addEventListener('pointerdown', G.Audio.unlock); document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (!e.target.closest('#card')) e.preventDefault(); }, { passive: false });

  G.Art.load(); S.init($('slot')); F.init($('field')); layout(); addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 300));
  if (document.fonts) document.fonts.load('14px DotJP', '王国'); // 戦場の文字にも使うので先に読む
  title(); requestAnimationFrame(frame);
})();
