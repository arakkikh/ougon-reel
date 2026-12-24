"""飛び道具の見た目の約束を、いろいろな組み合わせの戦闘で確かめる。使い方: python tests/shots.py"""
import threading, functools, http.server, os, sys
from playwright.sync_api import sync_playwright
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
bad = []
def ok(c, m): print(('OK ' if c else 'NG ') + m); bad.extend([] if c else [m])
with sync_playwright() as p:
    g = p.webkit.launch().new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=1).new_page(); g.on('pageerror', lambda e: ok(False, 'エラー ' + str(e)))
    g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_timeout(900)
    r = g.evaluate("""()=>{
      G.Audio.on=false; window.requestAnimationFrame=()=>0; const F=G.FieldView,M=G.Shots,ids=Object.keys(DATA.units),marks=Object.keys(DATA.marks),R={hits:0,early:0,left:0,linger:0,far:0,shots:0,neg:0,die:0,dieShown:0,max:0,nan:0,diff:0,peakFx:0,ms:0,frames:0,worst:0};
      for(let s=1;s<=36;s++){const q=G.rng(s*13),run=G.Run.create(s,{stage:s%6,mode:'normal'});run.px.field=2;run.wave=[3,9,10,15,20,28][s%6];G.run=run;
        for(let i=0;i<8;i++){const id=ids[(s*7+i*5)%ids.length],l=DATA.units[id].line,u=G.Run.summon(run,l==='jester'?'doukeshi':l);Object.assign(u,{id,lv:30,marks:[0,1,2].map(k=>({id:marks[q.int(marks.length)],lv:1+q.int(5)}))})}
        // 見た目を動かしても、戦闘の結果は同じか
        const plain=G.Battle.runToEnd(G.Run.startBattle(run)); G.calm=s%3===0; F.speed=[1,2,4][s%3]; M.reset(); F.fx=[]; F.lunge={}; F.hurt={}; const b=F.battle=G.Run.startBattle(run); F.resize(); let end=0;
        const show=F.show; F.show=(e,sh)=>{ if(e.k==='die')R.dieShown++; if(sh&&e.k==='hit'){R.hits++; if(sh.t<sh.life-1e-9&&M.list.length<M.MAX-1)R.early++; const at=M.body(e.to); if(at&&!sh.blast&&e.to===sh.to&&sh.x1!==undefined&&Math.hypot(sh.x1-at[0],sh.y1-at[1])>1)R.far++;} show(e,sh)};
        let acc=0; for(let n=0;n<20000&&end<60;n++){ acc+=F.speed/60; while(acc>=G.Battle.DT&&!b.result){acc-=G.Battle.DT; for(const o of b.list){o.px=o.x;o.py=o.y} G.Battle.step(b); R.die+=b.events.filter(e=>e.k==='die').length; F.absorb(b.events); b.events.length=0;}
          F.update(Math.min(2,F.speed)/60); const t0=performance.now(); F.draw(Math.min(1,acc/G.Battle.DT)); const t=performance.now()-t0; R.ms+=t; R.worst=Math.max(R.worst,t); R.frames++; R.max=Math.max(R.max,M.list.length); R.peakFx=Math.max(R.peakFx,F.fx.length); for(const o of b.list){const h=M.hp(o); if(h<0||h>o.max+1e-6)R.neg++; if(!isFinite(h))R.nan++} if(b.result)end++; }
        F.show=show; R.left+=M.list.length; R.linger+=M.linger.size; R.diff+=(b.result!==plain.result||Math.abs(b.t-plain.t)>1e-9||b.kills!==plain.kills); for(const k in M.pend)if(Math.abs(M.pend[k])>1e-6)R.neg++; }
      F.battle=null; return R }""")
    print(r)
    ok(r['hits'] > 1000, f"弾で当たった回数 {r['hits']}"); ok(r['early'] == 0, '数字は、弾が着いてから出る'); ok(r['far'] == 0, '弾は必ず相手の所で消える')
    ok(r['left'] == 0 and r['linger'] == 0, '終わったあとに弾や倒れた敵が残らない'); ok(r['neg'] == 0 and r['nan'] == 0, '体力の棒がおかしな値にならない'); ok(r['die'] == r['dieShown'], f"倒れる動きの取りこぼしがない {r['die']}体")
    ok(r['diff'] == 0, '見た目があっても、戦闘の結果は同じ'); print('同時に飛ぶ弾 最大', r['max'], '/ 1コマの描画 平均', round(r['ms'] / r['frames'], 2), 'ミリ秒 最大', round(r['worst'], 1))
sys.exit(1 if bad else 0)
