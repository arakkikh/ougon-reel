// 画面全体の進行
(function () {
  const $ = id => document.getElementById(id), S = G.SlotView, F = G.FieldView, C = DATA.config;
  G.dpr = Math.min(3, window.devicePixelRatio || 1);
  const set = Object.assign({ sound: true, speed: 1, quick: false, calm: false }, G.Save.read('settings') || {});
  G.Audio.on = set.sound;
  S.quick = set.quick; G.calm = set.calm;
  const saveSet = () => G.Save.write('settings', set);
  // 指の位置を、部品の中の位置に直す(画面を90度回しているときも正しくなる)
  G.local = (e, el) => { const r = el.getBoundingClientRect(); return G.rot ? [e.clientY - r.top, r.right - e.clientX, r.height, r.width] : [e.clientX - r.left, e.clientY - r.top, r.width, r.height]; };
  // 画面の大きさに合わせて並べる。縦持ちなら90度回して横画面にする
  function layout() {
    const W = innerWidth, H = innerHeight, w = Math.max(W, H), h = Math.min(W, H), root = $('root'); G.rot = H > W;
    root.style.width = w + 'px'; root.style.height = h + 'px'; root.classList.toggle('rot', G.rot); root.classList.toggle('slim', w < 740); root.classList.toggle('inbattle', !!F.battle); root.style.transform = G.rot ? 'translateX(' + W + 'px) rotate(90deg)' : 'none';
    const bar = getComputedStyle($('top')); // カメラ部分をよける。準備中は左にスロットがあるので戦場側の余白はいらない
    F.padL = F.battle ? parseFloat(bar.paddingLeft) - 10 : 0; F.padR = parseFloat(bar.paddingRight) - 2; F.padB = parseFloat(getComputedStyle($('prep')).paddingBottom) || 0;
    G.Title.pad = Math.max(0, parseFloat(bar.paddingLeft) - 10, parseFloat(bar.paddingRight) - 2); root.classList.toggle('notch', G.Title.pad > 20);
    $('cores').style.left = F.padL + 4 + 'px';
    S.resize(Math.floor(Math.min(270, (h - 38 - 24 - 57 - F.padB) * S.W / S.H, w * 0.4))); F.resize();
    // 陣地の右の空いた所に、配置のボタンを並べる
    if (!F.battle) { const v = F.view(), room = F.w - F.padR - 14 - v.X(G.Battle.AREA.y0); $('ops').classList.toggle('narrow', room < 156); $('ops').style.width = Math.max(72, Math.min(156, Math.floor(room))) + 'px'; }
  }
  let started = false, idleT = 1, acc = 0, prev = 0, ending = 0, warned = false;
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
  const close = () => { $('modal').hidden = true; $('title').hidden = true; $('title').replaceChildren(); };
  function note(html, plain, ms) {
    const d = document.createElement('div'); d.className = 'note' + (plain ? ' plain' : ''); d.innerHTML = html;
    const t = $('toast'); while (t.children.length > 2) t.firstChild.remove(); t.append(d); setTimeout(() => d.remove(), ms || 2200);
  }
  const say = m => note(m, true, 2000);
  const rankText = u => '素質' + G.Run.rank(u);

  // 新しく来た仲間を知らせる
  const tell = u => { F.hidden.delete(u.uid); F.welcome(u); note(G.Art.html(u.id, 28) + '<b>' + DATA.units[u.id].name + '</b><span class="st">' + rankText(u) + '</span><span class="tr">' + (u.grade ? '<i style="color:' + DATA.grades[u.grade].color + '">' + DATA.grades[u.grade].name + '</i>・' : '') + DATA.traits[u.trait].name + (u.pos === null ? '・控えへ' : '') + '</span>'); };
  G.UI = { arrived: list => { refresh(); list.forEach(tell); }, modal, close, note, say, refresh: () => refresh(), fresh: o => fresh(o) };
  // お試しモードは、本番の記録を消さないように保存しない
  G.quick = () => set.quick;
  const saveRun = () => { if (!G.run.trial) G.Save.write('run', G.run); };
  // 覚えた編成だけを、自動保存の記録に書き足す
  G.UI.saveForms = () => { const r = G.Save.read('run'); if (!G.run.trial && r && r.seed === G.run.seed) { r.forms = G.run.forms; G.Save.write('run', r); } };

  // ---- 表示の更新 ----
  function refresh() {
    const r = G.run, w = G.Run.wave(r), md = G.Run.mode(r), busy = S.mode !== 'idle';
    if (started) G.Pages.markRun(r);
    $('wave').innerHTML = G.Run.stage(r).name + ' ' + r.wave + '<small>' + (md.last < 99 ? '/' + md.last : '') + ' <span style="color:' + md.color + '">' + md.name + '</span></small>';
    $('lives').innerHTML = Array.from({ length: G.Run.maxLives(r) }, (_, i) => '<span class="' + (i < r.lives ? '' : 'off') + '">' + G.Art.html('life', 16) + '</span>').join('');
    $('gold').innerHTML = r.gold + '<small>G</small><span class="gem drop">' + G.Art.html('drop', 16) + r.drops + '</span>';
    const done = r.wish.filter(q => q.state === 'done').length; $('wish').hidden = !!F.battle || !r.wish.length; $('wish').className = done ? 'hot' : ''; $('wish').textContent = done ? '願い石 ' + done : '願い石';
    // 持っているコアは、誰も通らない城壁の上に並べる(戦闘中も同じ場所)
    const cn = r.cores.length > 9 ? 8 : 9; $('cores').hidden = !r.cores.length; $('cores').innerHTML = r.cores.slice(0, cn).map(id => G.Art.html('core_' + id, 18)).join('') + (r.cores.length > cn ? '<small>+' + (r.cores.length - cn) + '</small>' : '');
    const sum = {}; for (const g of w.groups) sum[g[0]] = (sum[g[0]] || 0) + g[1];
    $('fore').className = w.type;
    $('fore').innerHTML = '<span class="kind">' + (w.type === 'normal' ? '次の敵' : KIND[w.type]) + '</span>' +
      Object.keys(sum).map(k => '<span class="e">' + G.Art.html(k, 28) + sum[k] + '</span>').join('') + '<span class="more">くわしく</span>';
    const sure = G.Run.guaranteed(r), left = r.everHit ? 0 : C.openingGuarantee - r.totalSpins;
    S.options = busy ? [] : G.Run.nudgeOptions(r); const blast = r.machine === 'blast', pops = busy ? [] : G.Run.blastOptions(r); S.blastSyms = blast ? pops : null; if (!pops.includes(S.pickSym)) S.pickSym = null;
    // 回っている間は結果が先に分からないよう、前の表示のままにする
    if (!busy) $('side').innerHTML = '<span class="' + (S.options.length ? 'hot' : '') + '">' + (blast ? (pops.length ? '枠の絵柄を押すと爆裂' : r.nudgeLeft ? '爆裂 あと' + r.nudgeLeft + '回' : '爆裂 使用済み') : S.options.length ? '光る矢印で揃う' : r.nudgeLeft ? 'ナッジ あと' + r.nudgeLeft + '回' : 'ナッジ 使用済み') + '</span>' +
      (sure ? '<span class="hot">次は必ず揃う</span>' : left > 0 ? '<span>' + left + '回以内に必ず揃う</span>' : '<span class="dots">はずれ' + [0, 1, 2].map(i => '<i class="' + (i < r.miss ? 'on' : '') + '"></i>').join('') + '</span>');
    const block = G.Run.spinBlock(r);
    $('spin').innerHTML = busy ? '止める' : '回す ' + G.Run.spinCost(r) + 'G'; $('spin').classList.toggle('dim', !busy && !!block);
    $('go').classList.toggle('dim', busy || !!G.Run.battleBlock(r));
  }

  // ---- スロット ----
  function afterStop(res) {
    res.summoned.forEach(tell);
    if (res.hits.length && G.Run.jackpot(G.run)) banner('大当たり!', '神話の仲間がやって来た', '');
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
  // 爆裂: 1回目で絵柄を選び、もう一度押すと消える
  S.onCell = sym => {
    if (!S.blastSyms.length) { say(!G.run.nudgeLeft ? '爆裂は次のウェーブで戻ります' : '先にスロットを回してください'); return; }
    if (!S.blastSyms.includes(sym)) { say('2つ以上ある絵柄だけ消せます'); return; }
    if (S.pickSym !== sym) { S.pickSym = sym; G.Audio.play('tap'); say('もう一度押すと全部消します'); return; }
    if (G.Run.bench(G.run).length > G.Run.maxBench(G.run)) { say('控えがいっぱいです。売却してください'); return; }
    const old = G.run.grid.map(c => c.slice()), res = G.Run.blast(G.run, sym); if (!res) return; S.pickSym = null; hideNew(res);
    S.blast(old, res.grid, sym, res.cells, res.hits, () => { afterStop(res); if (!res.hits.length) say(G.Run.perk(G.run, 'blastGold') ? '揃わなかった。+' + G.Run.perk(G.run, 'blastGold') + 'G' : '揃わなかった'); }); refresh();
  };
  // ---- 仲間 ----
  F.onDrop = (u, pos) => { const m = G.Run.move(G.run, u.uid, pos); if (m) say(m); else G.Audio.play('tap'); refresh(); };
  // 指を離したとき。to は F.aim の結果
  F.onAim = (u, to) => {
    if (to.k === 'spot') F.onDrop(u, to.p); else if (to.k === 'bench') F.onDrop(u, null); else if (to.k === 'full') say('出撃は' + G.Run.maxField(G.run) + '体までです。仲間の上に重ねると入れ替わります');
    else if (to.k === 'swap') { G.Run.swap(G.run, u, to.t); G.Audio.play('tap'); refresh(); } else if (to.k === 'eat') { G.Audio.play('tap'); G.Menus.confirmAbsorb(to.t, u); }
  };
  function dragMode(m) { F.mode = m; $('opMove').classList.toggle('on', m === 'move'); $('opEat').classList.toggle('on', m === 'absorb'); }
  $('opMove').addEventListener('click', () => { G.Audio.play('tap'); dragMode('move'); say('動かして場所を替えます'); });
  $('opEat').addEventListener('click', () => { G.Audio.play('tap'); dragMode('absorb'); say('仲間を重ねると、下の仲間が吸収します'); });
  $('opBest').addEventListener('click', () => { G.Audio.play('tap'); G.Run.recommend(G.run); say('盾を右、遠距離を左に並べました'); refresh(); });
  $('opForm').addEventListener('click', () => { G.Audio.play('tap'); if (S.mode === 'idle') G.Menus.forms(); });
  // 長押しの間と、離して少しの間、刻印の説明を出す
  F.onHold = u => { const el = $('tip'), m = u.marks || [], left = G.Run.markSlots(u) - m.length; clearTimeout(F.tipOff); el.innerHTML = '<b>' + (u.grade ? '<span style="color:' + DATA.grades[u.grade].color + '">' + DATA.grades[u.grade].name + '</span> ' : '') + DATA.units[u.id].name + ' の刻印</b>' + m.map(q => '<div>' + G.Art.html('mk_' + q.id, 16) + '<i class="' + (q.lv === 5 ? 'v5' : '') + '">' + G.Run.markName(q) + '</i><span>' + G.Run.markText(q) + '</span></div>').join('') + (left > 0 ? '<small>空き ' + left + '(仲間を吸収すると受け継ぐ)</small>' : ''); el.className = !F.battle && u.pos !== null && u.pos % 4 < 2 ? 'low' : ''; el.hidden = false; G.Audio.play('tap'); F.tipOff = setTimeout(() => { el.hidden = true; }, 6000); };
  F.onRelease = () => { clearTimeout(F.tipOff); F.tipOff = setTimeout(() => { $('tip').hidden = true; }, 2500); };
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
    warned = false; F.fx = []; F.lunge = {}; F.drag = null; F.focus = null; G.Shots.reset(); F.battle = G.Run.startBattle(G.run); F.crew = F.battle.list.filter(o => o.side === 'u' && o.uid); acc = 0; ending = 0;
    $('fore').querySelector('.kind').textContent = G.FieldView.battle.type === 'normal' ? '' : KIND[G.FieldView.battle.type]; $('toast').innerHTML = ''; $('prep').hidden = $('gold').hidden = $('shop').hidden = $('ops').hidden = $('wish').hidden = true; $('fight').hidden = false; $('fore').disabled = true; speeds(); layout();
    if (F.battle.type !== 'normal') { const id = G.Run.wave(G.run).groups[0][0]; const q = F.battle.queue.find(x => x.id === id && x.elite); banner(DATA.enemies[id].name, q ? '特性 ' + q.elite.map(t => DATA.foeTraits[t].name).join('・') : KIND[F.battle.type] + 'あらわる', 'danger'); G.Audio.play('boss'); }
  }
  function speeds() { document.querySelectorAll('#speeds button').forEach(b => b.classList.toggle('on', +b.dataset.s === set.speed)); }
  function tickBattle(dt) {
    const b = F.battle; F.speed = set.speed;
    if (!b.result) {
      acc += dt * set.speed;
      while (acc >= G.Battle.DT && !b.result) { acc -= G.Battle.DT; if (b.list.length !== F.met) { F.met = b.list.length; G.Pages.mark('enemy', b.list.filter(o => o.side === 'e').map(o => o.key)); } for (const o of b.list) { o.px = o.x; o.py = o.y; } G.Battle.step(b); F.absorb(b.events); b.events.length = 0; }
      const left = b.queue.length + b.list.filter(o => o.side === 'e').length;
      if (left !== F.left) { F.left = left; $('fore').querySelector('.more').textContent = '残り ' + left; }
      if (b.result) { ending = 0.7; acc = 0; }
    } else if (ending > 0 && (ending -= dt) <= 0) result();
  }
  // 実績と記録を数える。エンドレスが終わったら点数を残す
  function settle(m, res) {
    G.Pages.count(m); const got = G.Run.settle(m, G.run);
    if (res.over && G.run.mode === 'endless') { m.scores = (m.scores || []).concat({ stage: G.run.stage, wave: res.wave, score: res.score, day: new Date().toLocaleDateString('ja-JP') }).sort((a, b) => b.score - a.score).slice(0, 10); }
    if (res.over === 'clear') { m.team = m.team || {}; const k = G.Run.key(G.run); if (!m.team[k] || m.team[k].spins > G.run.totalSpins) m.team[k] = { spins: G.run.totalSpins, ids: G.Run.field(G.run).map(u => u.id) }; }
    return got;
  }
  // 勝敗の画面の上に置く絵と見出し。ids=並べる仲間(先頭が一番の活躍)
  const endArt = (win, text, ids, best) => { G.Title.ending = { win, ids: ids || [], best, t: 0 }; return '<div class="endart"><canvas></canvas><h2>' + text + '</h2></div>'; };
  const featText = f => f && f.length ? '<p class="st feat">実績達成: ' + f.map(id => DATA.feats[id].name + ' ' + G.Pages.gem('+' + DATA.feats[id].crystal)).join(' ') + '</p>' : '';
  // 記録を更新し、5の倍数のウェーブに勝ったらクリスタルを受け取る。お試しモードでは何も残さない
  function award(res) {
    if (G.run.trial) return null;
    if (!res.win) { const m = G.Save.meta(), feats = settle(m, res); G.Save.write('tree', m); return { n: 0, feats, total: m.crystal }; }
    const m = G.Save.meta(), k = G.Run.key(G.run), was = JSON.stringify(m.best), first = G.run.mode !== 'endless' && res.wave > (m.best[k] || 0), n = G.Run.crystalsFor(G.run, res.wave, first);
    const open = x => DATA.stages.flatMap((_, i) => Object.keys(DATA.modes).filter(d => G.Run.open(x, i, d)).map(d => i + d)), before = open(m);
    m.best[k] = Math.max(m.best[k] || 0, res.wave); m.crystal += n; G.run.crystals += n; const feats = settle(m, res); G.Save.write('tree', m);
    const news = open(m).filter(x => !before.includes(x));
    return { n, first, feats, total: m.crystal, news: news.length > 2 ? '全ステージのエンドレス' : news.map(x => DATA.stages[x[0]].name + ' ' + DATA.modes[x.slice(1)].name).join('、') };
  }
  function result() {
    const b = F.battle, before = G.run.lives, opt = { stage: G.run.stage, mode: G.run.mode, trial: G.run.trial }, half = Math.round((C.wipeRewardRate + G.Run.perk(G.run, 'wipe')) * 100), res = G.Run.finish(G.run, b); F.left = null; if (res.over) res.score = (res.wave - 1) * 100 + (res.win ? 100 : Math.floor(b.kills / Math.max(1, b.total) * 99)); const wishes = G.run.wish.filter(w => w.state === 'done').length;
    const got = award(res);
    if (res.over) { if (!G.run.trial) G.Save.drop('run'); } else saveRun();
    G.Audio.play(res.over === 'lose' || !res.win ? 'lose' : 'win');
    const lost = before - G.run.lives, crew = F.crew.concat(b.list.filter(o => o.side === 'u' && o.uid && !F.crew.includes(o))).sort((x, y) => y.dealt - x.dealt), best = crew[0]; // 倒れた仲間も数える
    const ids = crew.filter(o => DATA.units[o.key]).map(o => o.key); if (best && best.dealt && ids[0] !== best.key) ids.unshift(best.key); const team = ids.slice(0, 7), last = G.Run.last(G.run);
    const rows = '<div class="rows"><div><span>到達ウェーブ</span><b>' + res.wave + (last > 0 && last < 1000 ? '/' + last : '') + '</b></div><div><span>倒した敵</span><b>' + b.kills + '/' + b.total + '</b></div>' +
      (b.passed ? '<div><span>城門を抜けた敵</span><b class="down">' + b.passed + '体</b></div>' : '') +
      (!res.over && lost > 0 ? '<div><span>ライフ</span><b class="down">' + before + ' → ' + G.run.lives + '</b></div>' : '') +
      (best && best.dealt ? '<div class="hero"><span>一番の活躍</span><b>' + G.Art.html(best.key, 24) + (DATA.units[best.key] || DATA.pets[best.key]).name + '</b></div>' : '') +
      (!res.over ? '<div><span>報酬' + (res.win ? '' : '(全滅のため' + half + '%)') + '</span><b class="up">+' + (res.gold + res.bonus) + 'G</b></div>' : '') +
      (res.drops && !res.over ? '<div><span>星の雫</span><b class="up">+' + res.drops + '</b></div>' : '') + (res.saved ? '<div><span>新兵の守り</span><b class="up">ライフを1回防いだ</b></div>' : '') + (res.over && opt.mode === 'endless' ? '<div><span>点数</span><b class="st">' + res.score + '</b></div>' : '') +
      (got && got.n ? '<div class="' + (got.first ? 'all' : '') + '"><span>クリスタル' + (got.first ? '(初めてなので2倍)' : '') + '</span><b>' + G.Pages.gem('+' + got.n) + '</b></div>' : '') +
      (res.over ? '<div class="all"><span>この出撃のクリスタル</span><b>' + (opt.trial ? 'お試しでは入りません' : G.Pages.gem(G.run.crystals) + '(合計' + G.Save.meta().crystal + ')') + '</b></div>' : '') + '</div>' + featText(got && got.feats) + (wishes && !res.over ? '<p class="up">願い石の課題を達成しています(' + wishes + '個)</p>' : '') + (got && got.news ? '<p class="up" style="margin-top:8px">新しく遊べる: ' + got.news + '</p>' : '');
    if (res.over) {
      const clear = res.over === 'clear', type = b.type, name = DATA.stages[opt.stage].name + ' ' + DATA.modes[opt.mode].name;
      modal(endArt(clear, clear ? name + ' クリア!' : '城門が破られた', team, best && best.dealt) + '<p>' + (clear ? '全' + res.wave + 'ウェーブを守りきりました。' : name + '、' + (type !== 'normal' && !res.win ? KIND[type] + '戦で全滅したため、' : '') + 'ウェーブ' + res.wave + 'で終了です。') + '</p>' + rows +
        (clear ? '<button class="big main" data-a="s">次のステージを選ぶ</button>' : '<button class="big main" data-a="n">もう一度挑む</button><button class="big" data-a="s">ステージを選ぶ</button>') + (opt.trial ? '' : '<button class="big" data-a="u">スキルツリー</button>') + '<button class="big" data-a="t">タイトルへ</button>', { n: () => fresh(opt), s: () => { title(); G.Pages.stages(title, opt.trial); }, u: () => { title(); G.Pages.tree(title); }, t: title }, clear ? 'end' : 'end lose');
    } else modal(endArt(res.win, res.win ? (b.passed ? '勝ったが、抜けられた' : '守りきった') : '全滅した', team, best && best.dealt) + rows + '<button class="big main" data-a="n">ウェーブ' + G.run.wave + 'の準備へ</button>', { n: () => { close(); prepare(); choices(); } }, res.win ? 'end' : 'end lose');
  }
  // 選びかけのもの(扉・願い石の候補・コア)があれば出す
  function choices() { const r = G.run; if (r.door) G.Menus.doors(choices); else if (r.wishPick) G.Menus.wishPick(); else if (r.corePick) G.Menus.cores(); }
  // あきらめる: 記録を残して、このランを終える
  function giveUp() {
    const r = G.run, res = { win: false, over: 'lose', wave: r.wave, score: (r.wave - 1) * 100 }, m = G.Save.meta(); let feats = null; r.over = 'lose';
    if (!r.trial) { feats = settle(m, res); G.Save.write('tree', m); G.Save.drop('run'); }
    modal(endArt(false, '出撃を終えた') + '<p>' + G.Run.stage(r).name + ' ' + G.Run.mode(r).name + '、ウェーブ' + r.wave + 'まで進みました。もらったクリスタルはそのまま残ります。</p>' + featText(feats) + '<button class="big main" data-a="s">ステージを選ぶ</button><button class="big" data-a="t">タイトルへ</button>', { s: () => { title(); G.Pages.stages(title, r.trial); }, t: title }, 'end lose');
  }

  // ---- 進行 ----
  function prepare() {
    F.battle = null; F.fx = []; F.hidden.clear(); $('fight').hidden = true; $('prep').hidden = $('gold').hidden = $('shop').hidden = $('ops').hidden = false; $('fore').disabled = false; dragMode('move');
    S.mode = 'idle'; S.done = null; S.set(G.run.grid); layout(); refresh(); if (started) stageBanner();
  }
  function fresh(o) {
    G.run = G.Run.create((Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0, Object.assign({}, o, { skills: G.Save.meta().skills }));
    started = true; saveRun(); close(); prepare(); if (G.run.corePick) choices(); else say(G.run.trial ? 'お試しモード:お金たっぷりで試せます' : 'まずは「回す」で仲間を呼びましょう');
  }
  function title() {
    const s = G.Save.run(), m = G.Save.meta(), done = DATA.stages.reduce((a, _, i) => a + ['easy', 'normal', 'hard'].filter(k => G.Run.cleared(m, i, k)).length, 0), info = G.Save.read('tree') || {}; close(); started = false; if (!G.run || G.run.over) { G.run = G.Run.create(1); } prepare();
    const b = (a, icon, name) => '<button data-a="' + a + '">' + G.Art.html(icon, 20) + name + '</button>', moved = info.moved && !Object.keys(m.skills).length, el = $('title');
    el.innerHTML = '<canvas></canvas><div class="word' + (moved ? ' long' : '') + '"><span class="turn">iPhoneを横に持って遊んでください</span><span>' + (moved ? '前の版の勲章と強化は、クリスタル' + info.moved + '個になりました' : '回して集めて、城門を守れ。') + '</span></div><div class="own">クリア ' + done + '/18<br>' + G.Pages.gem(m.crystal) + '</div>' +
      (s ? '<button class="play" data-a="c">つづきから<small>' + DATA.stages[s.stage].name + ' ' + DATA.modes[s.mode].name + ' ウェーブ' + s.wave + '</small></button>' : '<button class="play" data-a="n">ステージを選ぶ</button>') +
      '<div class="row">' + (s ? b('n', 'i_banner', 'ステージ') : '') + b('u', 'core_leaf', 'スキルツリー') + b('z', 'i_tome', '図鑑') + b('f', 'gr_crown', '実績') + b('y', 'i_coin', 'お試し') + b('h', 'i_scroll', 'あそびかた') + b('o', 'i_gear', '設定') + '</div>';
    const acts = { u: () => G.Pages.tree(title), z: () => G.Pages.codex(title), f: () => G.Pages.feats(title), h: () => G.Pages.how(title), o: menu, y: () => G.Pages.stages(title, true), n: () => G.Pages.stages(title), c: () => { G.run = s; started = true; close(); prepare(); choices(); } };
    el.querySelectorAll('[data-a]').forEach(q => q.addEventListener('click', () => { G.Audio.unlock(); G.Audio.play('tap'); acts[q.dataset.a](); })); el.hidden = false; idleT = 1;
  }
  function menu() {
    const wasFight = !!F.battle, top = !$('title').hidden, two = (a, b) => a + '<br><small>' + b + '</small>'; let sure = false;
    modal('<h2>設定</h2><button class="big" data-a="s">効果音:' + (set.sound ? 'オン' : 'オフ') + '</button><div class="big duo"><button data-a="q">' + two('リール', set.quick ? '短い' : 'ふつう') + '</button><button data-a="e">' + two('演出', set.calm ? 'ひかえめ' : 'ふつう') + '</button></div>' + (top ? '' : '<button class="big" data-a="z">図鑑</button><button class="big" data-a="t">タイトルへ戻る</button>') + (wasFight || top ? '' : '<button class="big warn" data-a="g">この出撃をあきらめる</button>') + '<p>ウェーブの始まりで自動保存しています。' + (wasFight ? '今の戦闘は準備からやり直しになります。' : '途中で閉じると、このウェーブの始めに戻ります。') + '</p><p>リールを「短い」にすると、スロットと昇格が早く終わります。回転中に画面を押しても飛ばせます。演出を「ひかえめ」にすると、戦闘の光やゆれが減ります。</p><button class="big main" data-a="x">閉じる</button>', {
      s: b => { set.sound = G.Audio.on = !set.sound; saveSet(); G.Audio.unlock(); b.textContent = '効果音:' + (set.sound ? 'オン' : 'オフ'); }, q: b => { set.quick = S.quick = !set.quick; saveSet(); b.innerHTML = two('リール', set.quick ? '短い' : 'ふつう'); }, e: b => { set.calm = G.calm = !set.calm; saveSet(); b.innerHTML = two('演出', set.calm ? 'ひかえめ' : 'ふつう'); }, g: b => { if (!sure) { sure = true; b.textContent = 'もう一度押すと終了'; return; } giveUp(); }, z: () => G.Pages.codex(close), t: title, x: top ? title : close });
  }
  // 持っているコアの一覧。開いている間、戦闘は止まる
  const calm = () => (F.battle || S.mode === 'idle') && $('modal').hidden;
  function cores() { modal('<div class="title"><h2>持っているコア</h2><button data-a="x">閉じる</button></div><div class="body clist">' + G.run.cores.map(id => '<div class="foe">' + G.Art.html('core_' + id, 32) + '<div>' + DATA.cores[id].name + '<small>' + DATA.cores[id].text + '</small></div></div>').join('') + '</div>', { x: close }, 'wide'); }
  function foes() {
    const w = G.Run.wave(G.run), ids = [...new Set(w.groups.map(g => g[0]))];
    modal('<h2>ウェーブ' + G.run.wave + 'の敵</h2>' + (w.type !== 'normal' ? '<p>' + KIND[w.type] + '戦です。全滅するとその場で終了します。</p>' : '') + (G.run.host ? '<p style="color:' + DATA.hosts[G.run.host].color + '">' + DATA.hosts[G.run.host].name + ': ' + DATA.hosts[G.run.host].text + '</p>' : '') + ids.map(id => '<div class="foe">' + G.Art.html(id, 48) + '<div>' + DATA.enemies[id].name + ' ×' + w.groups.filter(g => g[0] === id).reduce((a, g) => a + g[1], 0) + '<small>' + '範囲' + DATA.enemies[id].range + ' ' + DATA.enemies[id].text + '</small></div></div>').join('') + '<button class="big main" data-a="x">閉じる</button>', { x: close });
  }

  function frame(now) {
    const dt = Math.min(0.1, (now - prev) / 1000 || 0); prev = now;
    // タイトルの間は、裏のゲーム画面を描かない
    if (!$('title').hidden) { idleT += dt; if ($('modal').hidden && idleT >= 0.032) { G.Title.draw($('title').firstChild, parseFloat($('root').style.width), parseFloat($('root').style.height), idleT); idleT = 0; } idleT = Math.min(idleT, 0.1); requestAnimationFrame(frame); return; }
    const art = $('modal').hidden ? null : $('card').querySelector('.endart canvas'); if (art) G.Title.end(art, dt);
    if (F.battle) { if ($('modal').hidden) { tickBattle(dt); F.update(dt * Math.min(2, set.speed)); } } else { S.update(set.quick ? dt * 2.5 : dt); S.draw(); F.update(dt); }
    F.draw(F.battle && !F.battle.result ? acc / G.Battle.DT : 1);
    requestAnimationFrame(frame);
  }

  $('spin').addEventListener('click', spin); $('go').addEventListener('click', go); $('shop').addEventListener('click', () => { G.Audio.unlock(); if (S.mode === 'idle') G.Menus.shop(); });
  $('wish').addEventListener('click', () => { G.Audio.unlock(); if (S.mode === 'idle') G.Menus.wishes(); });
  $('cores').addEventListener('click', () => { if (calm()) cores(); });
  $('menu').addEventListener('click', () => { if (S.mode === 'idle' && $('modal').hidden) menu(); }); $('fore').addEventListener('click', foes);
  document.querySelectorAll('#speeds button').forEach(b => b.addEventListener('click', () => { set.speed = +b.dataset.s; saveSet(); speeds(); }));
  $('skip').addEventListener('click', () => { if (F.battle && !F.battle.result) { G.Battle.runToEnd(F.battle); G.Shots.reset(); F.fx = []; ending = 0.25; acc = 0; } });
  document.addEventListener('pointerdown', G.Audio.unlock); document.addEventListener('pointerdown', () => { clearTimeout(F.tipOff); $('tip').hidden = true; }, true); // 次の操作をしたら、刻印の説明はすぐ消す
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (!e.target.closest('#card')) e.preventDefault(); }, { passive: false });

  G.Art.load(); S.init($('slot')); F.init($('field')); layout(); addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 300));
  if (document.fonts) document.fonts.load('14px DotJP', '王国'); // 戦場の文字にも使うので先に読む。題名は、文字が届いてから描き直す
  if (document.fonts) document.fonts.load('16px DotJP', '黄金リールの王国').then(() => { G.Title.fontReady = true; }).catch(() => {});
  title(); requestAnimationFrame(frame);
  // 一度開けば、電波がなくても遊べるようにする。番号は index.html の ?v= と同じ
  if ('serviceWorker' in navigator && location.protocol !== 'file:') { const v = (document.querySelector('script[src*="main.js"]').src.split('v=')[1] || '0'); navigator.serviceWorker.register('sw.js?v=' + v).catch(() => {}); }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
