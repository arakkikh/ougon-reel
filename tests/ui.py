"""画面の確認。iPhone相当のSafariで実際に押して、撮影する。使い方: python tests/ui.py 幅 高さ 保存先"""
import sys, threading, functools, http.server, os
from playwright.sync_api import sync_playwright
W, H, OUT = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]; PART = sys.argv[4] if len(sys.argv) > 4 else 'abcdef'  # a=基本の操作 b=6ステージの戦闘とオフライン c=ツリーと図鑑 d=刻印・宝具・願い石・爆裂・扉・実績 e=刻印の見せ方 f=コアの一覧と、出撃中の図鑑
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
        ok(fits('#title button') == 0 and g.locator('#title button').count() == 7, 'タイトルのボタンが全部押せる')
        g.locator('[data-a=h]').tap(); g.wait_for_timeout(150); shot('1how'); ok('城の地下に眠る' in g.locator('#card').inner_text() and fits() == 0, 'あそびかたに物語の全文がある'); g.locator('[data-a=x]').tap()
        g.locator('[data-a=o]').tap(); g.wait_for_timeout(150); shot('1set'); ok(fits() == 0 and g.locator('#card [data-a=t]').count() == 0, 'タイトルから設定を開ける'); g.locator('[data-a=x]').tap(); ok(g.locator('#title').is_visible(), '閉じるとタイトルに戻る')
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
        # 好きな場所へ動かす。つかんだ仲間は指の LIFT だけ上に出るので、その分下で離す
        q = g.evaluate("()=>{const F=G.FieldView,v=F.view(),u=G.Run.field(G.run)[0],a=F.place(u),p=G.Run.openSpot(G.run,u,{x:22.4,y:93.6});return{uid:u.uid,p,a:[a[0],a[1]],b:[v.X(p.y),v.Y(p.x)+F.LIFT],c:[v.X(p.y),v.Y(p.x)]}}")
        A, B, now = pt('#field', str(q['a'])), pt('#field', str(q['b'])), "u=>G.run.units.find(x=>x.uid===u).pos"
        def drag(a, b, name=None):
            g.mouse.move(*a); g.mouse.down(); g.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.mouse.move(*b); g.wait_for_timeout(120)
            if name: shot(name)
            g.mouse.up(); g.wait_for_timeout(60)
        drag(A, B, '7drag'); got = g.evaluate(now, q['uid']); ok(abs(got['x'] - q['p']['x']) < 0.6 and abs(got['y'] - q['p']['y']) < 0.6, '好きな場所に置ける')
        B = pt('#field', str(q['c'])); drag(B, pt('#field', "[G.FieldView.w-120,60]"), '7out'); ok(g.evaluate(now, q['uid']) == got, '陣地の外で離すと元に戻る')
        ok(g.evaluate("[...document.querySelectorAll('#ops button:not([hidden])')].every(e=>{const r=e.getBoundingClientRect(),R=document.getElementById('root').getBoundingClientRect();return r.left>=R.left&&r.top>=R.top&&r.right<=R.right&&r.bottom<=R.bottom&&Math.max(r.width,r.height)>=43.9&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e})"), '配置のボタンが画面内にあって押せる')
        g.touchscreen.tap(*B); g.wait_for_timeout(300); shot('8sheet'); ok(g.evaluate("(()=>{const b=document.querySelector('.body');return b.scrollHeight<=b.clientHeight+1})()"), '仲間の詳細が1画面に収まる'); g.locator('[data-a=x]').tap()
        g.locator('#fore').tap(); g.wait_for_timeout(250); shot('9foes'); g.locator('[data-a=x]').tap()
        g.locator('#go').tap(); g.wait_for_timeout(100)
        if not g.locator('#fight').is_visible(): g.locator('#go').tap()
        g.wait_for_timeout(5000); shot('10battle'); g.locator('[data-s="4"]').tap(); g.wait_for_function("G.FieldView.battle.result", timeout=60000); g.wait_for_timeout(1300); shot('11result'); ok('到達ウェーブ' in g.locator('#card').inner_text() and '一番の活躍' in g.locator('#card').inner_text() and g.locator('.endart canvas').count() == 1, '勝敗の画面に、到達ウェーブと活躍した仲間が出る')
        ok(g.evaluate("G.run.wave") == 2, '次のウェーブへ')
        a = g.evaluate("JSON.stringify(G.run)"); g.reload(); g.wait_for_timeout(300); shot('12resume'); g.locator('[data-a=c]').tap()
        ok(g.evaluate("JSON.stringify(G.run)") == a, '再開で同じ状態に戻る')
        # 前の版の途中の記録(位置がマスの番号)も続きから遊べる
        g.evaluate("()=>{const r=G.Run.create(7);['senshi','yumi','yari'].forEach(i=>G.Run.summon(r,i));r.units.forEach((u,i)=>{u.pos=[1,10,null][i]});delete r.forms;G.Save.write('run',r)}"); g.reload(); g.wait_for_timeout(500); g.locator('[data-a=c]').tap(); g.wait_for_timeout(200)
        ok(g.evaluate("JSON.stringify(G.run.units.map(u=>u.pos))") == '[{"x":21.5,"y":82},{"x":34.5,"y":114},null]', '前の版の途中から、同じ場所で再開できる')
        # 後半の混み合った場面を作って撮る
        g.evaluate("()=>{const r=G.Run.create(99);r.wave=9;['senshi','kettou','yari','kihei','yumi','mahou','senshi','yumi'].forEach(i=>G.Run.summon(r,i));G.run=r;Object.assign(r,{fresh:true});}")
        g.locator('#menu').tap(); g.wait_for_timeout(120); shot('12menu'); g.locator('[data-a=e]').tap(); ok(g.evaluate("G.calm===true&&G.Save.read('settings').calm===true") and 'ひかえめ' in g.locator('[data-a=e]').inner_text(), '演出をひかえめにできて、覚えている'); g.locator('[data-a=e]').tap(); g.locator('[data-a=x]').tap()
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
        g.locator('.pick .big').first.tap(); g.wait_for_timeout(1250); shot('21shine'); g.wait_for_timeout(2300); ok(g.evaluate("G.run.units[0].id") == 'crossbow' and not g.locator('#shine').is_visible(), '昇格できる')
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
        g.locator('#skip').tap(); g.wait_for_timeout(700); shot('37clear'); ok(g.evaluate("G.Save.meta().crystal") >= 8 and '実績達成' in g.locator('#card').inner_text() and 'ノーマル' in g.locator('#card').inner_text(), '初クリアでクリスタルと実績、ノーマルが開く')
        g.locator('[data-a=u]').tap(); g.wait_for_timeout(200); shot('38tree'); ok(page_ok(), 'スキルツリーが1画面に収まる'); had = g.evaluate("G.Save.meta().crystal"); g.locator('[data-a=buy]').tap(); g.wait_for_timeout(150); ok(g.evaluate("G.Save.meta().crystal") == had - 2 and g.evaluate("G.Save.meta().skills.a0") == 1, 'クリスタルで解放できる'); shot('38tree2')
        g.evaluate("()=>{const m=G.Save.meta();m.crystal=9000;for(let i=0;i<4;i++)m.best[i+'easy']=10,m.best[i+'normal']=20;for(let q=0;q<4;q++)for(const id in DATA.tree)if(DATA.tree[id].x<4)G.Run.buySkill(m,id);G.Save.write('tree',m);G.Pages.tree(()=>{})}")
        for k in ['army', 'reel', 'shop', 'core', 'supply', 'lore', 'mystic']: g.locator(f'[data-a=b_{k}]').tap(); g.wait_for_timeout(120); shot('39tree-' + k); ok(page_ok(), 'ツリー ' + k)
        # 図鑑
        g.evaluate("G.Pages.codex(()=>G.UI.close())"); g.wait_for_timeout(200); shot('40codex'); ok(g.locator('.book button.far').count() > 25, '出会っていないものは影になる')
        g.evaluate("()=>{G.run=G.Run.create(5);G.Pages.markRun(Object.assign({},G.run,{units:[]}));for(const [k,d] of [['unit','units'],['enemy','enemies'],['item','items'],['core','cores'],['trait','traits'],['mark','marks'],['gear','gear'],['wish','wishes']])G.Pages.mark(k,Object.keys(DATA[d]))}")
        for k in ['unit', 'enemy', 'item', 'core', 'trait', 'mark', 'gear', 'wish', 'faction', 'awaken']:
            g.locator(f'[data-a=k_{k}]').tap(); g.locator('.book button').nth(3).tap(); g.wait_for_timeout(120); shot('41codex-' + k); ok(page_ok() and g.evaluate("(()=>{const r=document.querySelector('#card [data-a=x]').getBoundingClientRect(),c=document.getElementById('card').getBoundingClientRect();return r.right<=c.right&&r.bottom<=c.bottom&&r.left>=c.left&&r.top>=c.top})()"), '図鑑が収まる ' + k)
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
    if 'e' in PART:
        # 刻印の見せ方: 足元の印、長押し、重ねると光る、段階が上がる知らせ、戦闘中の印
        g.evaluate("""()=>{localStorage.clear();G.UI.fresh({stage:0,mode:'normal',trial:true});const r=G.run;r.units=[];const S=(id,pos,o)=>{const u=G.Run.summon(r,DATA.units[id].line==='jester'?'doukeshi':DATA.units[id].line);Object.assign(u,{id,pos,grade:undefined,lv:3},o);return u};
          S('hexer',9,{grade:'adv',marks:[{id:'mahou_adv',lv:4},{id:'yumi_adv',lv:2}]});S('heishi',1,{marks:[{id:'senshi_adv',lv:5}]});S('illusionist',5,{marks:[{id:'jester_normal',lv:3},{id:'kihei_normal',lv:1},{id:'mahou_adv',lv:2}]});S('charger',2,{grade:'adv',marks:[{id:'yari_adv',lv:5}]});S('mahou',null,{grade:'adv',lv:1});S('yumi',null,{});S('ranger',null,{marks:[{id:'yumi_normal',lv:1},]});G.UI.refresh()}""")
        g.wait_for_timeout(2600); shot('90marks'); at = lambda i: pt('#field', str(g.evaluate("i=>G.FieldView.place(G.run.units[i])", i)))
        A = at(0); g.mouse.move(*A); g.mouse.down(); g.wait_for_timeout(600); shot('91hold'); ok(g.locator('#tip').is_visible() and '猛毒 IV' in g.locator('#tip').inner_text() and '盲目 II' in g.locator('#tip').inner_text(), '長押しで刻印の説明'); g.mouse.up(); g.wait_for_timeout(100); ok(not g.locator('#modal').is_visible(), '長押しでは詳細が開かない')
        g.locator('#opEat').tap(); A, B = at(4), at(0); g.mouse.move(*A); g.mouse.down(); g.mouse.move((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); g.wait_for_timeout(150); shot('92glow'); ok(g.evaluate("G.run.units.filter(t=>G.FieldView.canStack(t,G.run.units[4])).length") == 2, '段階が上がる相手だけ光る'); g.mouse.move(*B); g.wait_for_timeout(60); g.mouse.up(); g.wait_for_timeout(200); shot('93diff')
        T = g.locator('.mkinfo').inner_text(); ok('IV→V' in T.replace(' ', '').replace('\n', '') and '毒の時間 4.3秒→5.0秒' in T, '吸収の前に変化が見える'); ok(g.evaluate("(()=>{const b=document.querySelector('.body');return b.scrollHeight<=b.clientHeight+1})()"), '重ねたときの確認が収まる')
        g.locator('[data-a=ok]').tap(); g.wait_for_timeout(450); shot('94pop'); ok(g.evaluate("G.FieldView.fx.some(f=>f.k==='pop'&&f.n==='猛毒 V!'&&f.gold)"), '猛毒 V! が金色で出る'); g.wait_for_timeout(2500)
        if g.locator('#modal').is_visible(): shot('95next'); g.evaluate("G.UI.close()")
        g.evaluate("G.Menus.absorb(G.run.units[1])"); g.wait_for_timeout(120); shot('96list'); g.evaluate("G.Menus.confirmAbsorb(G.run.units[1],G.run.units[3])"); g.wait_for_timeout(120); shot('97full'); ok(g.locator('.swaps button').count() == 2 and '+2' in g.locator('.swaps').inner_text(), '入れ替えとLv変換を選べる'); g.evaluate("G.UI.close()")
        # 控えとの入れ替え、おすすめ配置、編成
        g.locator('#opMove').tap(); g.evaluate("()=>{const r=G.run;while(G.Run.bench(r).length<3)G.Run.enlist(r,Object.assign(G.Run.forge(r,'yumi'),{})),r.units[r.units.length-1].pos=null;G.UI.refresh()}"); g.wait_for_timeout(2300)
        ids = g.evaluate("[G.Run.field(G.run)[0].uid,G.Run.bench(G.run)[1].uid]"); up = lambda u, k: pt('#field', str(g.evaluate("([u,k])=>{const p=G.FieldView.place(G.run.units.find(x=>x.uid===u));return[p[0],p[1]+k]}", [u, k]))); benched = lambda u: g.evaluate("u=>G.run.units.find(x=>x.uid===u).pos===null", u)
        def drag(a, b, name): g.mouse.move(*a); g.mouse.down(); g.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.mouse.move(*b); g.wait_for_timeout(120); shot(name); g.mouse.up(); g.wait_for_timeout(80)
        drag(up(ids[1], 0), up(ids[0], 46), '98swap'); ok(benched(ids[0]) and not benched(ids[1]), '控えを重ねて入れ替え')
        drag(up(ids[1], 0), up(ids[0], 0), '98back'); ok(benched(ids[1]) and not benched(ids[0]), '控えの上へ動かして入れ替え')
        g.locator('#opForm').tap(); g.locator('[data-a=s0]').tap(); g.wait_for_timeout(120); shot('98form'); spots = "JSON.stringify(G.run.units.map(u=>u.pos&&[G.Battle.spot(u.pos).x,G.Battle.spot(u.pos).y]))"; was = g.evaluate(spots); g.locator('[data-a=x]').tap()
        g.locator('#opBest').tap(); g.wait_for_timeout(120); shot('98best'); ok(g.evaluate(spots) != was, 'おすすめ配置で並び替わる')
        g.locator('#opForm').tap(); g.locator('[data-a=l0]').tap(); ok(g.evaluate(spots) == was, '編成を呼び出すと元の並びに戻る'); g.evaluate("G.run.units=G.run.units.slice(0,-(G.Run.bench(G.run).length-1))")
        # 戦闘中の印
        g.evaluate("()=>{G.run.wave=9;G.run.units.forEach(u=>{u.lv=8});G.UI.refresh()}"); g.locator('#go').tap(); g.wait_for_timeout(100)
        if not g.locator('#fight').is_visible(): g.locator('#go').tap()
        g.wait_for_timeout(1500)
        g.evaluate("()=>{const b=G.FieldView.battle;[8,20,34,47].forEach((x,i)=>G.Battle.spawn(b,'orc',x,30+i*4));const E=b.list.filter(o=>o.side==='e').slice(-4),a=G.FieldView.battle.list.find(o=>o.side==='u');E.forEach((o,i)=>{o.hp=o.max=1e5;o.speed=0;if(i%4===0)o.stun=3;if(i%4===1)o.blind=3;if(i%4===2)o.venom={from:a,p:.02,t:4,tick:.1};if(i%4===3){o.tiny=3;o.tinyV=.3}})}"); g.wait_for_timeout(500); shot('98status'); ok(g.evaluate("G.FieldView.fx.some(f=>f.col==='#8bea4a')"), '毒のダメージは緑の数字')
        g.evaluate("()=>{G.UI.fresh({stage:0,mode:'normal'});for(const [k,d] of [['unit','units'],['mark','marks']])G.Pages.mark(k,Object.keys(DATA[d]));G.Pages.codex(()=>G.UI.close());document.querySelector('[data-a=k_mark]').click()}"); g.locator('.book button').nth(9).tap(); g.wait_for_timeout(150); shot('99codex'); ok('5.0秒' in g.locator('.info').inner_text() and '魔法使い系統' in g.locator('.info').inner_text(), '図鑑に刻印の段階と入手先')
    if 'f' in PART:
        # コアの一覧と図鑑: 準備中も戦闘中も開け、戦闘は止まり、閉じると続きから始まる
        g.evaluate("""()=>{localStorage.clear();G.UI.fresh({stage:0,mode:'normal'});const r=G.run;r.corePick=null;r.units=[];[['heishi',1],['kishi',2],['crossbow',5],['bishop',9],['hexer',10]].forEach(([id,pos])=>Object.assign(G.Run.summon(r,DATA.units[id].line),{id,pos,lv:9}));r.cores=[];r.wave=9;G.UI.close();G.UI.refresh()}"""); g.wait_for_timeout(2600)
        ok(not g.locator('#cores').is_visible(), 'コアがなければ何も出ない'); g.evaluate("()=>{G.run.cores=Object.keys(DATA.cores);G.Save.write('run',G.run);G.UI.refresh()}"); shot('a0prep'); ok('+' in g.locator('#cores').inner_text(), '多いコアはまとめる')
        g.locator('#cores').tap(); g.wait_for_timeout(150); shot('a1list'); ok(g.locator('.clist .foe').count() == g.evaluate("G.run.cores.length") and g.evaluate("(()=>{const b=document.querySelector('.clist'),R=document.getElementById('root').getBoundingClientRect(),c=document.querySelector('#card [data-a=x]').getBoundingClientRect();b.scrollTop=9999;return b.scrollHeight-b.clientHeight-b.scrollTop<2&&c.right<=R.right&&c.bottom<=R.bottom&&c.top>=0})()"), 'コアの一覧が最後まで見られる'); g.locator('[data-a=x]').tap()
        keep = "JSON.stringify([G.run,localStorage.getItem('ougon.run'),localStorage.getItem('ougon.tree')])"
        def book(name):
            old = g.evaluate(keep); g.locator('#menu').tap(); g.wait_for_timeout(100); shot('a2menu' + name); ok(g.evaluate("(()=>{const c=document.getElementById('card'),r=c.getBoundingClientRect(),R=document.getElementById('root').getBoundingClientRect();return r.top>=R.top-1&&r.bottom<=R.bottom+1&&r.left>=R.left-1&&r.right<=R.right+1})()"), '設定が収まる ' + name)
            g.locator('[data-a=z]').tap(); g.wait_for_timeout(100); g.locator('[data-a=k_enemy]').tap(); g.wait_for_timeout(100); shot('a3book' + name); g.locator('[data-a=x]').tap(); ok(not g.locator('#modal').is_visible() and g.evaluate(keep) == old, '図鑑を見ても記録が変わらない ' + name)
        book('準備'); g.locator('#go').tap(); g.wait_for_timeout(120)
        if not g.locator('#fight').is_visible(): g.locator('#go').tap()
        g.locator('#speeds [data-s="2"]').tap(); g.wait_for_timeout(2500); shot('a4fight'); time = "G.FieldView.battle.t"
        ok(g.evaluate("(()=>{const e=document.getElementById('cores').getBoundingClientRect(),h=document.elementFromPoint(e.x+e.width/2,e.y+e.height/2);return document.getElementById('cores').contains(h)&&Math.min(e.width,e.height)>=44})()"), '戦闘中もコアを押せる')
        g.locator('#cores').tap(); g.wait_for_timeout(100); t = g.evaluate(time); g.wait_for_timeout(500); ok(g.evaluate(time) == t, 'コアの一覧で戦闘が止まる'); g.locator('[data-a=x]').tap(); g.wait_for_timeout(400); ok(g.evaluate(time) > t, '閉じると続きから')
        g.locator('#menu').tap(); g.wait_for_timeout(60); g.locator('[data-a=z]').tap(); t = g.evaluate(time); g.wait_for_timeout(500); ok(g.evaluate(time) == t, '図鑑で戦闘が止まる'); shot('a5book'); g.locator('[data-a=x]').tap(); g.wait_for_timeout(400); ok(g.evaluate(time) > t and g.locator('#speeds .on').inner_text() == '2x', '閉じると同じ速さで続く'); g.locator('#speeds [data-s="1"]').tap()
    if 'd' in PART:
        inside = lambda: g.evaluate("(()=>{const R=document.getElementById('root').getBoundingClientRect(),b=document.querySelector('.body');return b.scrollHeight<=b.clientHeight+1&&[...document.querySelectorAll('#card button')].every(e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return h&&e.contains(h)&&r.right<=R.right+1&&r.bottom<=R.bottom+1})})()")
        skills = "Object.fromEntries(Object.keys(DATA.tree).map(k=>[k,1]))"
        start = lambda o: g.evaluate("o=>{localStorage.clear();const r=G.Run.create(o.seed||7,Object.assign({skills:%s},o));r.corePick=null;r.next.sure=false;G.run=r;G.Save.write('run',r);G.SlotView.set(r.grid);G.UI.close();G.UI.refresh()}" % skills, o)
        # 爆裂リール
        start({'machine': 'blast'}); g.locator('#spin').tap(); g.wait_for_timeout(200); idle(); g.wait_for_timeout(2400); shot('60blast'); c = g.evaluate("(()=>{const s=G.SlotView.blastSyms;if(!s.length)return null;for(let x=0;x<3;x++)for(let y=0;y<3;y++)if(G.run.grid[x][y+1]===s[0])return [x,y]})()")
        ok(c is not None, '消せる絵柄がある'); old = g.evaluate("JSON.stringify(G.run.grid)"); t = pt('#slot', f"[(46+72*{c[0]})*el.clientWidth/236,(57+50*{c[1]})*el.clientHeight/214]"); g.touchscreen.tap(*t); g.wait_for_timeout(200); shot('61pick'); ok(g.evaluate("JSON.stringify(G.run.grid)") == old, '1回目は選ぶだけ'); g.touchscreen.tap(*t); g.wait_for_timeout(180); shot('62fall'); idle(); g.wait_for_timeout(100); shot('63after'); ok(g.evaluate("JSON.stringify(G.run.grid)") != old, '2回目で絵柄が消えて揃え直す')
        # 店: 宝具と傭兵
        g.evaluate("()=>{const r=G.run;r.gold=2000;r.drops=60;r.gear=['fist','coat','ring','venom','crown'].map(id=>({id,lv:1}));r.gearShop=[{id:'fist',sold:false},{id:'plume',sold:false},{id:'tower',sold:false}];G.UI.refresh()}"); g.wait_for_timeout(2500); shot('64prep'); g.locator('#shop').tap(); g.wait_for_timeout(150); shot('65items'); ok(inside(), '道具の店が収まる'); g.locator('[data-a=t_gear]').tap(); g.wait_for_timeout(150); shot('65gear'); ok(inside(), '宝具の店が収まる')
        g.locator('.ware').first.tap(); g.wait_for_timeout(100); ok(g.evaluate("G.run.gear[0].lv") == 2 and g.evaluate("G.run.drops") == 58, '宝具の段階が上がる'); g.locator('[data-a=g_coat]').tap(); g.wait_for_timeout(100); shot('66gear'); ok(inside(), '宝具の説明が収まる'); g.locator('[data-a=g_coat]').tap(); ok(g.evaluate("G.run.gear.length") == 4, '宝具を手放せる')
        g.locator('[data-a=t_mercs]').tap(); g.wait_for_timeout(150); shot('67merc'); ok(inside(), '傭兵の画面が収まる'); n = g.evaluate("G.run.units.length"); g.locator('.ware').nth(1).tap(); g.wait_for_timeout(200); ok(g.evaluate("G.run.units.length") == n + 1, '傭兵を雇える')
        # 願い石
        start({'mode': 'endless'}); g.evaluate("()=>{const r=G.run;['yumi','senshi'].forEach(k=>G.Run.summon(r,k));r.wish[1].stone='omen';r.wish[1].state='done';r.wish[1].prog=r.wish[1].n;G.UI.refresh()}"); g.wait_for_timeout(100); shot('68wish'); g.locator('#wish').tap(); g.wait_for_timeout(150); shot('69wish'); ok(inside(), '願い石4枚が収まる'); g.locator('.claim').tap(); g.wait_for_timeout(150); shot('70pick'); ok(inside() and g.locator('.ware').count() == 3, '3体の候補から選べる'); g.locator('.ware').first.tap(); ok(g.evaluate("G.run.units.length") == 3, '願いが叶って仲間が来る')
        # 刻印: 枠がいっぱいのときの入れ替え、鍵、まとめて吸収、3つの昇格先
        start({}); g.evaluate("()=>{const r=G.run,S=(k,o)=>Object.assign(G.Run.summon(r,k),o);S('yumi',{lv:5,grade:'rare',marks:[{id:'yumi_normal',lv:2},{id:'yari_adv',lv:1},{id:'mahou_rare',lv:3}]});S('kettou',{grade:'legend'});S('yumi',{grade:undefined});['senshi','yari','kihei','mahou','yumi','senshi'].forEach(k=>S(k,{}));G.UI.refresh();G.Menus.absorb(r.units[0])}"); g.wait_for_timeout(150); shot('71absorb'); ok(inside(), '吸収の一覧が収まる')
        g.evaluate("G.Menus.confirmAbsorb(G.run.units[0],G.run.units[1])"); g.wait_for_timeout(100); shot('72full'); ok(inside(), '刻印がいっぱいのときの確認が収まる'); g.locator('[data-a=s_1]').tap(); g.wait_for_timeout(100); shot('73swap'); want = g.evaluate("[...document.querySelectorAll('.cmp i')].map(e=>+e.textContent)"); g.locator('[data-a=ok]').tap(); g.wait_for_timeout(200)
        ok(g.evaluate("G.run.units[0].marks[1].id") == 'kettou_legend' and g.evaluate("(()=>{const s=G.Run.stats(G.run.units[0],G.run);return [s.hp,s.atk,s.rate,s.def]})()") == want, '刻印を入れ替え、数値も予告どおり'); shot('74promote'); ok(g.locator('.pick').count() == 3 and inside(), '昇格の3択が収まる'); g.locator('.pick .big').nth(2).tap(); g.wait_for_timeout(3400); ok(g.evaluate("G.run.units[0].id") == 'gunner', '新しい陣営へ昇格できる')
        g.evaluate("()=>{G.run.units[0].lv=12;G.Menus.promote(G.run.units[0])}"); g.wait_for_timeout(100); shot('75paths'); ok(g.locator('.pick').count() == 3 and inside(), '特殊効果の3択が収まる'); g.locator('.pick .big').nth(1).tap(); g.wait_for_timeout(3400); g.evaluate("G.Menus.sheet(G.run.units[0])"); g.wait_for_timeout(100); shot('76sheet'); g.locator('[data-a=lock]').tap(); g.wait_for_timeout(100); ok(g.evaluate("G.run.units[0].lock") is True, '鍵をかけられる'); ok(g.evaluate("(()=>{const b=document.querySelector('.body');b.scrollTop=9999;return b.scrollHeight-b.clientHeight-b.scrollTop<2})()"), '詳細は最後まで届く')
        g.evaluate("()=>{for(let i=0;i<4;i++)G.Run.summon(G.run,'yumi');G.UI.refresh();G.Menus.absorb(G.run.units[0])}"); g.locator('[data-a=all]').tap(); g.locator('[data-a=all]').tap(); g.wait_for_timeout(200); ok(g.evaluate("G.Run.bench(G.run).length") == 0, 'まとめて吸収できる')
        # エンドレスの扉 → コア → 引き直し → 点数
        start({'mode': 'endless'}); g.evaluate("()=>{const r=G.run;['deathknight','cannoneer','abysslord','archsage','seraph','hadesrider','archsage','cannoneer'].forEach(k=>Object.assign(G.Run.summon(r,k),{lv:100,grade:'myth',marks:[{id:'mahou_myth',lv:5},{id:'kihei_myth',lv:5},{id:'yumi_myth',lv:5},{id:'mahou_normal',lv:5}]}));r.units.forEach(u=>{u.lv=140});r.wave=40;G.UI.refresh()}"); g.wait_for_timeout(100); shot('77army'); g.locator('#go').tap(); g.wait_for_timeout(100)
        if not g.locator('#fight').is_visible(): g.locator('#go').tap()
        g.wait_for_timeout(700); shot('78boss'); g.wait_for_timeout(3000); shot('79fight'); g.locator('#skip').tap(); g.wait_for_timeout(800); shot('80result'); g.locator('[data-a=n]').tap(); g.wait_for_timeout(200); shot('81doors'); ok(inside() and g.locator('.door').count() == 3, '3つの扉が収まる')
        g.evaluate("()=>{G.run.door[0].reward='gold'}"); g.locator('.door').first.tap(); g.wait_for_timeout(200); shot('82core'); a = g.evaluate("G.run.corePick.join()"); re = g.evaluate("G.run.coreRe"); g.locator('[data-a=re]').tap(); g.wait_for_timeout(150); ok(inside() and g.evaluate("G.run.coreRe") == re - 1, 'コアを引き直せる'); g.locator('.ware').first.tap(); g.wait_for_timeout(100); ok(g.evaluate("!!G.run.host"), '支配者が決まる'); g.locator('#fore').tap(); g.wait_for_timeout(100); shot('83host'); g.locator('[data-a=x]').tap()
        g.evaluate("G.Run.shuffle&&0"); g.locator('#menu').tap(); g.wait_for_timeout(100); shot('84menu'); ok(inside(), '設定が収まる'); g.locator('[data-a=g]').tap(); g.locator('[data-a=g]').tap(); g.wait_for_timeout(200); shot('85giveup'); ok(g.evaluate("G.Save.meta().scores[0].score") == 4000 and g.evaluate("localStorage.getItem('ougon.run')") is None, 'あきらめても点数が残る')
        g.locator('[data-a=t]').tap(); g.wait_for_timeout(100); shot('86title'); g.locator('[data-a=f]').tap(); g.wait_for_timeout(150); shot('87feats'); g.locator('[data-a="c_記録"]').tap(); g.wait_for_timeout(100); shot('88feats2'); g.locator('[data-a="c_成績"]').tap(); g.wait_for_timeout(100); shot('89score'); ok('4000点' in g.locator('#card').inner_text(), '成績に点数が出る')
        # 出撃前に台と狙うコアを選ぶ
        g.evaluate("()=>{const m=G.Save.meta();m.skills=%s;for(let i=0;i<6;i++)for(const k of ['easy','normal','hard'])m.best[i+k]=30;G.Save.write('tree',m);G.Pages.depart(5,'hard',()=>{},false)}" % skills); g.wait_for_timeout(100); shot('90depart'); ok(inside(), '出撃の確認が収まる'); g.locator('[data-a=m]').tap(); g.wait_for_timeout(80); g.locator('[data-a=a]').tap(); g.wait_for_timeout(100); shot('91aim'); g.locator('.book button').nth(2).tap(); g.wait_for_timeout(80); want = g.evaluate("G.Save.read('pref').aim"); g.locator('[data-a=go]').tap(); g.wait_for_timeout(200); ok(g.evaluate("G.run.machine") == 'blast' and g.evaluate("G.run.aim") == want, '選んだ台と狙うコアで出撃する')
        g.reload(); g.wait_for_timeout(300); g.locator('[data-a=c]').tap(); g.wait_for_timeout(100); ok(g.evaluate("!!G.run.corePick") and g.locator('.ware').count() >= 3, '選びかけのコアは再開後も選べる'); g.locator('.ware').first.tap()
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
        srv.shutdown(); srv.server_close(); g.reload(); g.wait_for_timeout(600); shot('50offline'); ok(g.evaluate("typeof G==='object' && !!G.run && document.fonts.check('14px DotJP') && !document.getElementById('title').hidden"), '電波なしで開ける')
    b.close()
print('問題', errs or 'なし'); sys.exit(bool(errs))
