"""画面の確認。iPhone相当のSafariで実際に押して、撮影する。使い方: python tests/ui.py 幅 高さ 保存先"""
import sys, threading, functools, http.server, os
from playwright.sync_api import sync_playwright
W, H, OUT = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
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
    g.locator('[data-a=n]').tap(); g.wait_for_timeout(200)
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
    g.wait_for_timeout(2500)
    # ドラッグで空きマスへ
    q = g.evaluate("()=>{const F=G.FieldView,v=F.view(),u=G.Run.field(G.run)[0],i=[...Array(12).keys()].find(i=>!G.run.units.some(x=>x.pos===i)),a=F.place(u),p=G.Battle.cell(i);return{uid:u.uid,i,a:[a[0],a[1]],b:[v.X(p.y),v.Y(p.x)]}}")
    A, B = pt('#field', str(q['a'])), pt('#field', str(q['b']))
    g.mouse.move(*A); g.mouse.down(); g.mouse.move((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); g.mouse.move(*B); g.wait_for_timeout(80); shot('7drag'); g.mouse.up()
    ok(g.evaluate("u=>G.run.units.find(x=>x.uid===u).pos", q['uid']) == q['i'], 'ドラッグで配置')
    g.touchscreen.tap(*B); g.wait_for_timeout(300); shot('8sheet'); ok(g.locator('.rows').first.is_visible(), '押すと詳細'); g.locator('[data-a=x]').tap()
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
    g.evaluate("()=>{const r=G.Run.create(3,true);['crossbow','yumi','yari','mahou','senshi','trickster','kettou','yumi','kihei','ferret','yari','mahou','senshi','kihei'].forEach((k,i)=>{G.Run.summon(r,k).lv=i%3?12:1});r.shop.items[0]={id:'power',sold:false};G.run=r;G.UI.refresh()}")
    ok(reach('G.Menus.absorb(G.run.units[0])') == 0, '14体でも吸収の相手を全員選べる'); shot('16many')
    ok(g.evaluate("(()=>{const u=G.run.units,b=[...document.querySelectorAll('.grid button')];return b.length===13&&b.map(e=>e.querySelector('.rank').textContent).sort().join()===u.slice(1).map(x=>G.Run.rank(x)).sort().join()})()"), '吸収の一覧に全員のランクが出る')
    ok(reach('G.Menus.target(0)') == 0, '14体でも道具の相手を全員選べる'); shot('17many')
    g.evaluate("()=>{for(let i=0;i<14;i++)G.Run.summon(G.run,'yumi');G.Menus.absorb(G.run.units[0])}"); g.wait_for_timeout(200)
    ok(g.evaluate("(()=>{const b=document.querySelector('.body');b.scrollTop=9999;return b.scrollTop>0&&b.scrollHeight-b.clientHeight-b.scrollTop<2})()") and g.evaluate("(()=>{const e=[...document.querySelectorAll('.grid button')].pop(),r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()"), '28体でもスクロールで最後まで届く')
    g.evaluate("G.UI.close()")
    # 吸収 → 昇格の比較 → 光の演出 → 詳細
    g.evaluate("()=>{const r=G.Run.create(12);['yumi','yumi','yari','mahou','senshi','kihei','kettou','yumi'].forEach(i=>G.Run.summon(r,i));r.gold=3000;r.units[0].lv=4;r.wave=6;r.cores=['oil','forge'];G.run=r;G.Save.write('run',r)}"); g.reload(); g.locator('[data-a=c]').tap()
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
    g.evaluate("()=>{const r=G.Run.create(5,true);['kishi','ringmaster','archhexer','bishop','outlawcav','kenseitei'].forEach(i=>{G.Run.summon(r,i).lv=9});r.wave=5;G.run=r;G.UI.refresh()}"); g.wait_for_timeout(200); shot('26army'); g.locator('#go').tap(); g.locator('[data-s="1"]').tap(); g.wait_for_timeout(5500); shot('27army'); g.locator('#skip').tap(); g.wait_for_timeout(700); g.locator('[data-a=n]').tap(); g.wait_for_timeout(250); shot('28core')
    g.locator('.ware').first.tap(); g.wait_for_timeout(100); ok(g.evaluate("G.run.cores.length") == 1 and g.evaluate("G.run.wave") == 6, '強敵のごほうびでコアを選べる')
    ok(g.evaluate("JSON.parse(localStorage.getItem('ougon.run')).seed") == 12, 'お試しモードは本番の記録を消さない')
    # ボス全滅で終了する
    g.evaluate("()=>{const r=G.Run.create(3);r.wave=10;G.Run.summon(r,'kihei');G.run=r;G.Save.write('run',r);}"); g.reload(); g.locator('[data-a=c]').tap(); g.locator('#go').tap(); g.wait_for_timeout(3000); shot('16boss'); g.locator('#skip').tap(); g.wait_for_timeout(700); shot('17over')
    ok(g.evaluate("localStorage.getItem('ougon.run')") is None and g.evaluate("G.run.over") == 'lose', 'ボスに全滅で終了し、保存も消える')
    b.close()
print('問題', errs or 'なし'); sys.exit(bool(errs))
