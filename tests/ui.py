"""画面の確認。iPhone相当のSafariで実際に押して、撮影する。使い方: python tests/ui.py 幅 高さ 保存先"""
import sys, threading, functools, http.server, os
from playwright.sync_api import sync_playwright
W, H, OUT = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]; PART = sys.argv[4] if len(sys.argv) > 4 else 'abc'  # a=基本の操作 b=6ステージの戦闘とオフライン c=ツリーと図鑑
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer.request_queue_size = 128  # 同時に確認しても接続を取りこぼさないように
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
errs = []
def ok(c, m): print(('OK ' if c else 'NG ') + m); errs.extend([] if c else [m])
with sync_playwright() as p:
    b = p.webkit.launch(); cx = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=3, is_mobile=True, has_touch=True)
    cx.set_default_timeout(8000); g = cx.new_page(); g.on('pageerror', lambda e: errs.append('エラー ' + str(e))); g.on('console', lambda m: m.type == 'error' and errs.append('記録 ' + m.text))
    shot = lambda n: g.screenshot(path=f'{OUT}/{W}x{H}-{n}.png')
    idle = lambda: g.wait_for_function("G.SlotView.mode==='idle'")
    # 部品の中の位置を、画面上の位置に直す(90度回した表示にも対応)
    pt = lambda q, xy: g.evaluate("()=>{const el=document.querySelector('%s'),p=%s,r=el.getBoundingClientRect();return G.rot?[r.right-p[1],r.top+p[0]]:[r.left+p[0],r.top+p[1]]}" % (q, xy))
    def wild():
        pass
    g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_timeout(300); shot('1title')
    if 'a' in PART:
        fits = lambda sel='#card button': g.evaluate("q=>{const R=document.getElementById('root').getBoundingClientRect();return [...document.querySelectorAll(q)].filter(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.left<R.left-1||r.top<R.top-1||r.right>R.right+1||r.bottom>R.bottom+1||!h||!(e.contains(h)||h.classList.contains('node'))}).length}", sel)
        ok(fits() == 0, 'タイトルのボタンが全部押せる')
        g.locator('[data-a=n]').tap(); g.wait_for_timeout(200); shot('1stages'); ok(g.locator('.stg button').count() == 24 and fits() == 0, 'ステージ6×4種のボタンが全部押せる')
        g.locator('[data-a="0normal"]').tap(); ok(g.locator('.stg').count() == 6, '鍵のかかった難易度は選べない'); g.locator('[data-a="0easy"]').tap(); g.wait_for_timeout(150); shot('1depart'); ok(fits() == 0, '出撃の確認が収まる'); g.locator('[data-a=go]').tap(); g.wait_for_timeout(200)
        # 出目を固定して同じ流れを試す
        g.evaluate("()=>{const r=G.Run.create(7);Object.assign(G.run,r);G.Save.write('run',G.run);G.SlotView.set(G.run.grid)}")
        g.wait_for_timeout(100); shot('2prep')
        ok(g.evaluate("['#go','#spin','#slot','#menu','#field'].every(q=>{const r=document.querySelector(q).getBoundingClientRect();return r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})"), '全部が画面内に収まる')
        ok(g.evaluate("G.FieldView.view().s*12>=44"), '1マスの高さ ' + str(g.evaluate("Math.round(G.FieldView.view().s*12)")))
        spun = 0
        while g.evaluate("G.Run.spinBlock(G.run)===null"):
            g.locator('#spin').tap(); g.wait_for_timeout(700)
            if spun == 0: shot('3spin')
            idle(); spun += 1; g.wait_for_timeout(250); shot(f'4stop{spun}'); wild()
        ok(spun == 3 and g.evaluate("G.run.gold") == 50, '500Gで3回回せる')
        n = g.evaluate("G.run.units.length"); ok(n >= 1, f'仲間が来た {n}体')
        o = g.evaluate("G.SlotView.options[0]||null")
        if o:
            g.wait_for_timeout(300); shot('5nudge'); t = pt('#slot', f"[(46+72*{o['reel']})*el.clientWidth/236,({o['dir']}<0?12:202)*el.clientHeight/214]")
            g.touchscreen.tap(*t); g.wait_for_timeout(100); idle(); g.wait_for_timeout(80); shot('6nudged'); wild()
            ok(g.evaluate("G.run.units.length") == n + len(o['hits']), 'ナッジで予告どおり召喚')
        ok(g.evaluate("G.run.units.every(u=>G.Save.read('seen').unit[u.id]&&G.Save.read('seen').trait[u.trait])"), '来た仲間が図鑑に載る')
        g.wait_for_timeout(2500)
        # ドラッグで空きマスへ
        q = g.evaluate("()=>{const F=G.FieldView,v=F.view(),u=G.Run.field(G.run)[0],i=[...Array(12).keys()].find(i=>!G.run.units.some(x=>x.pos===i)),a=F.place(u),p=G.Battle.cell(i);return{uid:u.uid,i,a:[a[0],a[1]],b:[v.X(p.y),v.Y(p.x)]}}")
        A, B = pt('#field', str(q['a'])), pt('#field', str(q['b']))
        g.mouse.move(*A); g.mouse.down(); g.mouse.move((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); g.mouse.move(*B); g.wait_for_timeout(80); shot('7drag'); g.mouse.up()
        ok(g.evaluate("u=>G.run.units.find(x=>x.uid===u).pos", q['uid']) == q['i'], 'ドラッグで配置')
        g.touchscreen.tap(*B); g.wait_for_timeout(300); shot('8sheet'); ok(g.evaluate("(()=>{const b=document.querySelector('.body');return b.scrollHeight<=b.clientHeight+1})()"), '仲間の詳細が1画面に収まる'); g.locator('[data-a=x]').tap()
        g.locator('#fore').tap(); g.wait_for_timeout(250); shot('9foes'); g.locator('[data-a=x]').tap()
        g.locator('#go').tap(); g.wait_for_timeout(100)
        if not g.locator('#fight').is_visible(): g.locator('#go').tap()
        g.wait_for_timeout(5000); shot('10battle'); g.locator('[data-s="4"]').tap(); g.wait_for_function("G.FieldView.battle.result", timeout=60000); g.wait_for_timeout(1300); shot('11result')
        ok(g.evaluate("G.run.wave") == 2, '次のウェーブへ')
        a = g.evaluate("JSON.stringify(G.run)"); g.reload(); g.wait_for_timeout(300); shot('12resume'); g.locator('[data-a=c]').tap()
        ok(g.evaluate("JSON.stringify(G.run)") == a, '再開で同じ状態に戻る')
        # 後半の混み合った場面を作って撮る
        g.evaluate("()=>{const r=G.Run.create(99);r.wave=9;['senshi','kettou','yari','kihei','yumi','mahou','senshi','yumi'].forEach(i=>G.Run.summon(r,i));G.run=r;Object.assign(r,{fresh:true});}")
        g.locator('#menu').tap(); g.locator('[data-a=x]').tap(); g.evaluate("G.FieldView.onDrop(G.run.units[0],G.run.units[0].pos)"); g.wait_for_timeout(200); shot('13full')
        g.locator('#go').tap(); g.locator('[data-s="1"]').tap(); g.wait_for_timeout(6500); shot('14late')
        g.locator('#skip').tap(); g.wait_for_timeout(700); shot('15end'); ok(g.locator('.rows').first.is_visible(), '結果へ飛ばせる')
        # 仲間が14体いても、全員のボタンが画面内にあって押せる。もっと多いときはスクロールで届く
        def reach(js):
            g.evaluate("()=>{%s}" % js); g.wait_for_timeout(200)
            return g.evaluate("(()=>{const R=document.getElementById('root').getBoundingClientRect();return [...document.querySelectorAll('#card button')].filter(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.left<R.left-1||r.top<R.top-1||r.right>R.right+1||r.bottom>R.bottom+1||!h||!e.contains(h)}).length})()")
        g.evaluate("()=>{const r=G.Run.create(3,{trial:true});['crossbow','yumi','yari','mahou','senshi','trickster','kettou','yumi','kihei','ferret','yari','mahou','senshi','kihei'].forEach((k,i)=>{G.Run.summon(r,k).lv=i%3?12:1});r.shop.items[0]={id:'power',sold:false};G.run=r;G.UI.refresh()}")
        ok(reach('G.Menus.absorb(G.run.units[0])') == 0, '14体でも吸収の相手を全員選べる'); shot('16many')
        ok(g.evaluate("(()=>{const u=G.run.units,b=[...document.querySelectorAll('.grid button')];return b.length===13&&b.map(e=>e.querySelector('.rank').textContent).sort().join()===u.slice(1).map(x=>G.Run.rank(x)).sort().join()})()"), '吸収の一覧に全員のランクが出る')
        ok(reach('G.Menus.target(0)') == 0, '14体でも道具の相手を全員選べる'); shot('17many')
        g.evaluate("()=>{for(let i=0;i<14;i++)G.Run.summon(G.run,'yumi');G.Menus.absorb(G.run.units[0])}"); g.wait_for_timeout(200)
        ok(g.evaluate("(()=>{const b=document.querySelector('.body');b.scrollTop=9999;return b.scrollTop>0&&b.scrollHeight-b.clientHeight-b.scrollTop<2})()") and g.evaluate("(()=>{const e=[...document.querySelectorAll('.grid button')].pop(),r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()"), '28体でもスクロールで最後まで届く')
        g.evaluate("G.UI.close()")
        # 吸収 → 昇格の比較 → 光の演出 → 詳細
        g.evaluate("()=>{const r=G.Run.create(12);['yumi','yumi','yari','mahou','senshi','kihei','kettou','yumi'].forEach(i=>G.Run.summon(r,i));r.gold=3000;r.units[0].lv=4;r.wave=6;r.cores=['oil','forge'];r.gold=3000;G.run=r;G.Save.write('run',r)}"); g.reload(); g.locator('[data-a=c]').tap()
        g.evaluate("G.FieldView.onTap(G.run.units[0])"); g.locator('[data-a=eat]').tap(); g.wait_for_timeout(250); shot('18eat'); g.locator('.grid button').first.tap(); g.wait_for_timeout(250); shot('19preview')
        want = g.evaluate("[...document.querySelectorAll('.cmp i')].map(e=>+e.textContent)"); g.locator('[data-a=ok]').tap(); g.wait_for_timeout(250); shot('20promote')
        ok(g.evaluate("(()=>{const s=G.Run.stats(G.run.units[0],G.run);return [s.hp,s.atk,s.rate,s.def]})()") == want, '吸収後の数値が予告と同じ')
        ok(g.evaluate("(()=>{const c=document.getElementById('card').getBoundingClientRect(),b=document.querySelector('.body');return document.querySelectorAll('.pick').length===2&&b.scrollHeight<=b.clientHeight+1})()"), '昇格の2択が1画面に収まる')
        g.locator('[data-a=crossbow]').tap(); g.wait_for_timeout(1250); shot('21shine'); g.wait_for_timeout(1400); ok(g.evaluate("G.run.units[0].id") == 'crossbow' and not g.locator('#shine').is_visible(), '昇格できる')
        g.evaluate("()=>{G.run.units[0].lv=12;G.Menus.promote(G.run.units[0])}"); g.wait_for_timeout(250); shot('22tier3'); g.locator('[data-a=later]').tap(); g.wait_for_timeout(200)
        # ショップ
        g.evaluate("()=>{G.run.shop.items=[{id:'power',sold:false},{id:'coin',sold:false},{id:'scroll',sold:false}]}"); g.locator('#shop').tap(); g.wait_for_timeout(250); shot('23shop'); gold = g.evaluate("G.run.gold")
        g.locator('.ware').nth(1).tap(); g.wait_for_timeout(100); g.locator('.ware').nth(0).tap(); g.wait_for_timeout(200); shot('24target'); g.locator('.grid button').first.tap(); g.wait_for_timeout(150); g.locator('.ware').nth(3).tap(); g.wait_for_timeout(200); shot('25bought')
        ok(g.evaluate("G.run.gold") == gold - 180 - 120 - 360 and g.evaluate("G.run.cores.length") == 3, 'ショップで道具とコアを買える'); g.locator('[data-a=x]').tap(); g.wait_for_timeout(100)
        # 全職業がそろった戦闘と、強敵のごほうび
        g.evaluate("()=>{const r=G.Run.create(5,{trial:true});['kishi','ringmaster','archhexer','bishop','outlawcav','kenseitei'].forEach(i=>{G.Run.summon(r,i).lv=9});r.wave=5;G.run=r;G.UI.refresh()}"); g.wait_for_timeout(200); shot('26army'); g.locator('#go').tap(); g.locator('[data-s="1"]').tap(); g.wait_for_timeout(5500); shot('27army'); g.locator('#skip').tap(); g.wait_for_timeout(700); g.locator('[data-a=n]').tap(); g.wait_for_timeout(250); shot('28core')
        g.locator('.ware').first.tap(); g.wait_for_timeout(100); ok(g.evaluate("G.run.cores.length") == 1 and g.evaluate("G.run.wave") == 6, '強敵のごほうびでコアを選べる')
        ok(g.evaluate("JSON.parse(localStorage.getItem('ougon.run')).seed") == 12, 'お試しモードは本番の記録を消さない')
    if PART == 'a': b.close(); print('問題', errs or 'なし'); sys.exit(bool(errs))
    if 'a' not in PART: g.evaluate("G.UI.close()")
    if 'c' in PART:
        # 初めてのクリア → クリスタル2倍 → 次の難易度が開く
        page_ok = lambda: g.evaluate("(()=>{const R=document.getElementById('root').getBoundingClientRect(),c=document.getElementById('card'),b=document.querySelector('.body');return b.scrollHeight<=b.clientHeight+1&&[...document.querySelectorAll('.node,.tabs button,.buy')].every(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return h&&e.contains(h)})})()")
        g.evaluate("()=>{localStorage.clear();const r=G.Run.create(5,{stage:0,mode:'easy'});['kishi','kishi','archhexer','bishop','longbow','kenseitei'].forEach(k=>{G.Run.summon(r,k).lv=60});r.wave=10;G.run=r;G.Save.write('run',r);G.UI.refresh()}"); g.locator('#go').tap(); g.wait_for_timeout(700); shot('35boss'); g.wait_for_timeout(2500); p0 = g.evaluate("(()=>{const o=G.FieldView.battle.list.find(o=>o.key==='longbow'),v=G.FieldView.view();return [v.X(o.y),v.Y(o.x)]})()"); g.touchscreen.tap(*pt('#field', str(p0))); g.wait_for_timeout(120); shot('36range'); ok(g.evaluate("G.FieldView.focus") is not None, '戦闘中に押すと攻撃範囲が見える')
        g.locator('#skip').tap(); g.wait_for_timeout(700); shot('37clear'); ok(g.evaluate("G.Save.meta().crystal") == 8 and 'ノーマル' in g.locator('#card').inner_text(), '初クリアでクリスタル8個、ノーマルが開く')
        g.locator('[data-a=u]').tap(); g.wait_for_timeout(200); shot('38tree'); ok(page_ok(), 'スキルツリーが1画面に収まる'); g.locator('[data-a=buy]').tap(); g.wait_for_timeout(150); ok(g.evaluate("G.Save.meta().crystal") == 6 and g.evaluate("G.Save.meta().skills.a0") == 1, 'クリスタルで解放できる'); shot('38tree2')
        g.evaluate("()=>{const m=G.Save.meta();m.crystal=9000;for(let i=0;i<4;i++)m.best[i+'easy']=10,m.best[i+'normal']=20;for(let q=0;q<4;q++)for(const id in DATA.tree)if(DATA.tree[id].x<4)G.Run.buySkill(m,id);G.Save.write('tree',m);G.Pages.tree(()=>{})}")
        for k in ['army', 'reel', 'shop', 'core', 'supply', 'lore']: g.locator(f'[data-a=b_{k}]').tap(); g.wait_for_timeout(120); shot('39tree-' + k); ok(page_ok(), 'ツリー ' + k)
        # 図鑑
        g.evaluate("G.Pages.codex(()=>G.UI.close())"); g.wait_for_timeout(200); shot('40codex'); ok(g.locator('.book button.far').count() > 25, '出会っていないものは影になる')
        g.evaluate("()=>{G.run=G.Run.create(5);G.Pages.markRun(Object.assign({},G.run,{units:[]}));for(const [k,d] of [['unit','units'],['enemy','enemies'],['item','items'],['core','cores'],['trait','traits']])G.Pages.mark(k,Object.keys(DATA[d]))}")
        for k in ['unit', 'enemy', 'item', 'core', 'trait', 'faction', 'awaken']:
            g.locator(f'[data-a=k_{k}]').tap(); g.locator('.book button').nth(3).tap(); g.wait_for_timeout(120); shot('41codex-' + k)
        ok(g.evaluate("(()=>{G.Pages.codex(()=>{});document.querySelector('[data-a=k_unit]').click();const b=document.querySelector('.book');b.scrollTop=9999;const e=[...b.children].pop(),r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e.contains(h)})()"), '図鑑の最後まで届く')
        # 解放した効果が次の出撃で効く
        g.evaluate("G.UI.fresh({stage:1,mode:'normal'})"); g.wait_for_timeout(200); g.evaluate("G.Menus.shop()"); g.wait_for_timeout(200); shot('41shop6'); ok(g.locator('.ware').count() == 6 and g.evaluate("G.run.gold") == 680 and g.evaluate("G.run.lives") == 6, '解放した項目が次の出撃で効く'); g.locator('[data-a=x]').tap()
        g.evaluate("()=>{const r=G.run;r.units=[];for(const k of ['kishi','longbow','archhexer','bishop','yumi','kenseitei','yari','senshi'])G.Run.summon(r,k).lv=70;r.units[0].grade='legend';r.units[1].grade='rare';r.units[2].grade='adv';r.mode='endless';r.wave=63;G.UI.refresh()}"); g.wait_for_timeout(200); shot('43endless'); g.evaluate("G.FieldView.onTap(G.run.units[0])"); g.wait_for_timeout(150); shot('43sheet'); g.locator('[data-a=x]').tap(); g.locator('#go').tap(); g.wait_for_timeout(100)
        if not g.locator('#fight').is_visible(): g.locator('#go').tap()
        g.wait_for_timeout(3500); shot('44elite'); g.locator('#skip').tap(); g.wait_for_timeout(900); shot('45end'); g.evaluate("G.UI.close()"); g.reload(); g.wait_for_timeout(300); shot('46title')
        if g.locator('[data-a=c]').count(): g.locator('[data-a=c]').tap()
        else: g.evaluate("G.UI.fresh({stage:0,mode:'easy'})")
        g.wait_for_timeout(1800)
        if g.locator('.ware').count() and g.locator('#modal').is_visible(): g.locator('.ware').first.tap()
    if 'b' not in PART: b.close(); print('問題', errs or 'なし'); sys.exit(bool(errs))
    # 6つのステージのふつうの戦闘とボス戦
    for n in range(6):
        for w in (9, 10):
            g.evaluate("([n,w])=>{const r=G.Run.create(5,{trial:true,stage:n,mode:'hard'});['kishi','ringmaster','archhexer','bishop','outlawcav','kenseitei'].forEach((k,i)=>{G.Run.summon(r,k).lv=[20,30,60,29,100,60][i]});r.wave=w;G.run=r;G.UI.refresh()}", [n, w]); g.wait_for_timeout(120); shot(f'30stage{n}'); g.locator('#go').tap(); g.locator('[data-s="1"]').tap(); g.wait_for_timeout(2600); shot(f'31stage{n}-{w}'); g.locator('#skip').tap(); g.wait_for_timeout(600); g.locator('[data-a=n]').tap(); g.wait_for_timeout(100)
            if g.locator('.ware').count() and g.locator('#modal').is_visible(): g.locator('.ware').first.tap()
    # 覚醒の演出
    g.evaluate("()=>{const r=G.Run.create(5,{trial:true}),a=G.Run.summon(r,'kishi'),b=G.Run.summon(r,'yumi');a.lv=28;b.lv=5;G.run=r;G.UI.refresh();G.Menus.confirmAbsorb(a,b)}"); g.wait_for_timeout(200); shot('32wake'); ok('鉄壁' in g.locator('#card').inner_text(), '吸収前に覚醒が分かる'); g.locator('[data-a=ok]').tap(); g.wait_for_timeout(1400); shot('33wake'); ok('鉄壁' in g.locator('#shine').inner_text(), '覚醒の演出が出る'); g.locator('#shine').tap(); g.wait_for_timeout(200)
    g.evaluate("G.FieldView.onTap(G.run.units[0])"); g.wait_for_timeout(200); shot('34sheet'); g.locator('[data-a=x]').tap()
    # 短い演出
    g.locator('#menu').tap(); g.wait_for_timeout(100); shot('42menu'); g.locator('[data-a=q]').tap(); g.locator('[data-a=x]').tap(); ok(g.evaluate("G.SlotView.quick && G.Save.read('settings').quick"), '演出を短くできる')
    # ボス全滅で終了する
    g.evaluate("()=>{const r=G.Run.create(3);r.wave=10;G.Run.summon(r,'kihei');G.run=r;G.Save.write('run',r);}"); g.reload(); g.locator('[data-a=c]').tap(); g.wait_for_timeout(100); g.locator('#go').tap(); g.wait_for_timeout(3000); shot('16boss'); g.locator('#skip').tap(); g.wait_for_timeout(700); shot('17over')
    ok(g.evaluate("localStorage.getItem('ougon.run')") is None and g.evaluate("G.run.over") == 'lose', 'ボスに全滅で終了し、保存も消える')
    # 電波がなくても開ける
    try: g.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller", timeout=8000); ready = True
    except Exception: ready = False
    ok(ready, '保存係が動いている')
    if ready:
        n = g.evaluate("(async()=>{const k=(await caches.keys()).filter(x=>x.startsWith('ougon-'));return [k.length,(await (await caches.open(k[0])).keys()).length]})()"); print('保存した一式', n)
        srv.shutdown(); srv.server_close(); g.reload(); g.wait_for_timeout(600); shot('50offline'); ok(g.evaluate("typeof G==='object' && !!G.run && document.fonts.check('14px DotJP') && document.querySelector('.logo')!==null"), '電波なしで開ける')
    b.close()
print('問題', errs or 'なし'); sys.exit(bool(errs))
