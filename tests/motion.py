"""攻撃と歩きの動きの約束を、1・2・4倍速の戦闘で確かめる。使い方: python tests/motion.py(4つの条件を同時に確かめる) / python tests/motion.py 1 のように 0〜3 で1つだけ"""
import threading, functools, http.server, os, sys, json, subprocess
if len(sys.argv) < 2:
    ps = [subprocess.Popen([sys.executable, '-B', __file__, str(i)], stdout=subprocess.PIPE, text=True) for i in range(4)]; out = [q.communicate()[0] for q in ps]; print(''.join(out)); sys.exit(1 if any(q.returncode for q in ps) else 0)
from playwright.sync_api import sync_playwright
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
bad = []
def ok(c, m): print(('OK ' if c else 'NG ') + m); bad.extend([] if c else [m])
RUN = """([sp,calm])=>{
  G.Audio.on=false; window.requestAnimationFrame=()=>0; const F=G.FieldView,M=G.Motion,U=Object.keys(DATA.motion).filter(k=>DATA.units[k]),R={hits:0,late:0,wind:0,cold:0,diff:0,ms:0,frames:0,worst:0,shake:0,big:0,warned:0,who:{},timed:{},in:{},out:{},hid:0,walk:{},still:0,slide:0,steps:0}; const W0=M.walk,seen={}; M.walk=o=>{const w=W0(o),z=seen[o.id]||(seen[o.id]={y:o.y,x:o.x,q:0}),mv=Math.hypot(o.y-z.y,o.x-z.x); z.y=o.y;z.x=o.x; z.q=mv>0.02?0:z.q+1; if(w){(R.walk[o.key]=R.walk[o.key]||{})[w.i]=1;R.steps++; if(z.q>20)R.still++} else if(mv>0.1&&mv<6&&!(o.stun>0)&&M.has(o,'walk'))R.slide++; return w};
  const E=Object.keys(DATA.motion).filter(k=>DATA.enemies[k]),L=E.filter(k=>DATA.enemies[k].size>14),Z=E.filter(k=>DATA.enemies[k].size<=14),cfg=[0,0,0,0,0,0,0,0,...L.map(k=>[[k,1,5]]),...L.map(k=>[[k,1,0.05]])]; for(let i=0;i<Z.length;i+=4)cfg.push(Z.slice(i,i+4).map(k=>[k,4,5]));
  const mk=(run,q)=>{const b=G.Run.startBattle(run); if(q){b.queue=[];for(const [id,n,k] of q)for(let i=0;i<n;i++)b.queue.push({id,at:0.5+i*1.2,k});b.queue.sort((x,y)=>x.at-y.at);b.total=b.queue.length} return b};
  for(let s=1;s<=cfg.length;s++){ const Q=cfg[s-1];const q=G.rng(s*31),run=G.Run.create(s,{stage:s%6,mode:'normal'});run.px.field=2;run.wave=[10,20,30,10,15,30,20,10][s-1]||(Q[0][2]<1?2:20);G.run=run;
    for(let i=0;i<8;i++){const id=U[(s*3+i)%U.length],l=DATA.units[id].line,u=G.Run.summon(run,l==='jester'?'doukeshi':l);if(u)Object.assign(u,{id,lv:30})}
    const plain=G.Battle.runToEnd(mk(run,Q)); G.calm=calm; F.speed=sp; G.Shots.reset(); F.fx=[];F.lunge={};F.hurt={};F.shake=0; const b=F.battle=mk(run,Q); F.resize(); let acc=0,last={};
    const hit=M.hit; let now=[]; M.hit=(o,l)=>{hit(o,l); if(M.on[o.id]&&M.on[o.id].t===0)now.push([o,last[o.id],l.some(e=>e.k==='area')&&o.side==='e'&&o.size>14])}; const play=M.play; M.play=(o,n,g)=>{play(o,n,g); if(['call','song','guard'].includes(n)){const w=R.timed[o.key+' '+n]=R.timed[o.key+' '+n]||[0,0]; w[0]++; if(last[o.id]&&last[o.id].n===n)w[1]++}};
    for(let n=0;n<20000&&!b.result;n++){ acc+=sp/60; now=[]; while(acc>=G.Battle.DT&&!b.result){acc-=G.Battle.DT;for(const o of b.list){o.px=o.x;o.py=o.y}G.Battle.step(b);F.absorb(b.events);b.events.length=0}
      F.update(Math.min(2,sp)/60); const t0=performance.now(); F.draw(Math.min(1,acc/G.Battle.DT)); const t=performance.now()-t0; R.ms+=t;R.worst=Math.max(R.worst,t);R.frames++; if(calm&&F.shake)R.shake++;
      for(const [o,was,big] of now){ if(o.hp<=0||b.result)continue; const p=M.pose(o,b),w=R.who[o.key]=R.who[o.key]||[0,0]; R.hits++;w[0]++; if(!p||p.i!==2)R.late++; if(was&&was.i<2){R.wind++;w[1]++} if(big){R.big++; if(was&&was.big)R.warned++} }
      last={}; for(const o of b.list){const p=M.pose(o,b); if(p){last[o.id]=p; if(p.n==='in')(R.in[o.key]=R.in[o.key]||{})[p.i]=1} } for(const f of F.fx)if(f.k==='gone'&&f.life>1)(R.out[f.key]=R.out[f.key]||{})[M.step5(f.t/f.life,M.OUT)]=1 }
    for(let i=0;i<100;i++){F.update(1/60);F.draw(1);for(const f of F.fx)if(f.k==='gone'&&f.life>1)(R.out[f.key]=R.out[f.key]||{})[M.step5(f.t/f.life,M.OUT)]=1}
    M.hit=hit; M.play=play; R.diff+=(b.result!==plain.result||Math.abs(b.t-plain.t)>1e-9||b.kills!==plain.kills); }
  F.battle=null; M.walk=W0; R.nowalk=E.concat(U).filter(k=>Object.keys(R.walk[k]||{}).length<4); R.none=E.filter(k=>DATA.enemies[k].rate>0&&!R.who[k]); R.noin=L.filter(k=>DATA.motion[k].in&&Object.keys(R.in[k]||{}).length<5); R.noout=L.filter(k=>DATA.motion[k].out&&Object.keys(R.out[k]||{}).length<5); return R }"""
with sync_playwright() as p:
    c = p.webkit.launch().new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=1)
    for sp, calm in [((1, False), (2, False), (4, False), (1, True))[int(sys.argv[1])]]:
        g = c.new_page(); g.on('pageerror', lambda e: ok(False, 'エラー ' + str(e))); g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_timeout(1200)
        if sp == 1 and not calm:
            r = g.evaluate("""()=>{const out=[];for(const k in DATA.motion)for(const n of G.Motion.KINDS)if(DATA.motion[k][n]){const im=G.Motion.sheets[k+n],m=DATA.motion[k];if(!im||im.width!==m.w*(n==='walk'?4:5)||im.height!==m.h)out.push(k+n)}return out}"""); ok(not r, '動きの絵が全部読める ' + ' '.join(r))
        r = g.evaluate(RUN, [sp, calm]); n = max(1, r['hits']); name = f"{sp}倍速" + ('・ひかえめ' if calm else '')
        print(name, json.dumps({k: (v if not isinstance(v, float) else round(v, 1)) for k, v in r.items()}, ensure_ascii=False))
        ok(r['hits'] > 100 and r['late'] == 0, f"{name}: ダメージの瞬間は必ず「攻撃」の絵 {r['hits']}回"); ok(r['wind'] / n > 0.9, f"{name}: 直前に構えが見えた割合 {r['wind'] * 100 // n}%")
        ok(r['diff'] == 0, f'{name}: 戦闘の結果は同じ'); ok(r['big'] > 20 and r['warned'] / r['big'] > 0.85, f"{name}: 大技の前に赤い範囲 {r['warned']}/{r['big']}"); ok(r['shake'] == 0, f'{name}: ひかえめでは揺れない') if calm else None
        ok(not r['none'], f"{name}: 敵全員が攻撃の動きを見せる " + ' '.join(r['none'])); ok(len(r['timed']) >= 8, f"{name}: 呼ぶ・時をゆがめる・守る {len(r['timed'])}種類"); ok(not r['noin'] and not r['noout'], f"{name}: ボスの登場と撃破が5枚とも出る {r['noin']}{r['noout']}")
        ok(not r['nowalk'], f"{name}: 仲間と敵の全員が4枚の歩きを見せる " + ' '.join(r['nowalk'])); ok(r['still'] == 0 and r['slide'] < r['steps'] * 0.01, f"{name}: 止まれば足も止まる {r['still']}、動いているのに足が止まる {r['slide']}/{r['steps']}")
        print('  1コマの描画 平均', round(r['ms'] / r['frames'], 2), 'ミリ秒 最大', round(r['worst'], 1)); g.close()
sys.exit(1 if bad else 0)
