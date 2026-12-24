# 強敵6体(64ドット)。いつもの攻撃と、まわりを巻き込む大技を分けて作る
from parts import *
from jester import F
from zako import beast,claws,dust,bite
from yari import jab
def K(c,x,y): # その場所にいちばん近い、黒くない色
    return min(((abs(a-x)+abs(b-y),v) for (a,b),v in c.items() if not ink(v)),key=lambda q:q[0])[1]
def big(n,f,kind='atk'): strip(n,kind,f,176,92,56,26)
def shock(x,r,col='ffffff',a=220,y=61): return {k:v for k,v in {**ring((x,y),r,hx(col,a),1,0.15),**ring((x,y),r*0.65,hx(col,a//2),0.8,0.15)}.items() if k[1]<=65 and -56<=k[0]<=119}
def rocks(pts,cols=('8a7a68','5e5248')): # 飛び散る石
    o={}
    for i,(x,y,r) in enumerate(pts): o.update(disc((x,y),r+0.9,INK)); o.update(disc((x,y),r,hx(cols[1]))); o.update(disc((x-0.5,y-0.6),r*0.55,hx(cols[0])))
    return o
def crack(x,w,col='2a2426'): # 地面のひび
    o={}
    for s in (-1,1):
        q=(x,61)
        for i in range(1,5): r=(x+s*w*i/4,61+(2 if i%2 else -1)); o.update(line(q,r,hx(col,230))); q=r
    return o
def eyes(pts,col='ff3a2a',r=3): o={}; [o.update(spark(q,r,hx(col))) for q in pts]; return o
def brute(c,w,grip,sh,cols,base,head,poses,over={},under={},lw=5,hold=None,body=None):
    body=body or rest(c,w); out=[]
    for i,(k,sq,h,da,front,dx,dy) in enumerate(poses):
        b=bend(body,base,k,sq,head); s=(sh[0]+round((base-sh[1])*k),sh[1]+sq); q=move(w,h[0]-grip[0],h[1]-grip[1]); q=rot(q,*h,da) if da else q
        a=stroke(s,h,lw,cols); L=[b,a,q] if front else [q,a,b]
        if hold: L+=hold(i,k,sq)
        out.append(compose([move(l,dx,dy) for l in L],over=over.get(i,()),under=under.get(i,())))
    return out
def troll():
    p=F('troll'); c=core(p); w=cut(c,(43,17,55,49),(42,17,42,36)); a=(c,w,(46,44),(37,40),[K(c,12,44),K(c,14,50)],56,37)
    atk=brute(*a,[(-0.03,0,(45,43),10,1,0,0),(-0.14,2,(42,27),58,0,0,0),(0.2,3,(56,43),-86,1,0,0),(0.22,4,(54,46),-108,1,0,0),(0.06,1,(48,43),-24,1,0,0)],
        {2:[trail((50,42),26,36,100,0,'e8d8b0'),jab((87,42),6,'ffffff',2)],3:[trail((50,46),30,36,20,-26,'e8d8b0'),dust(76,61,3)]})
    b=brute(*a,[(-0.05,2,(44,40),24,1,0,0),(-0.12,4,(38,16),34,0,0,0),(0.24,6,(54,50),-100,1,2,0),(0.24,7,(54,51),-98,1,2,0),(0.08,2,(48,44),-30,1,0,0)],
        {1:[eyes([(27,32),(34,32)])],2:[trail((48,40),28,40,120,-10,'ffe0a0'),shock(76,24),rocks([(62,40,2),(92,36,2.4),(100,48,1.6),(74,30,1.6)]),dust(66,60,4),dust(90,60,4)],3:[shock(76,34,a=130),rocks([(56,50,1.6),(102,52,1.8),(88,46,1.4)]),dust(58,60,5,150),dust(98,60,5,150)]},{2:[crack(76,20)],3:[crack(76,24)]})
    return atk,b
def ogre():
    p=F('ogre'); c=core(p); w=cut(c,(42,16,58,27),(48,28,53,57),(43,38,53,47)); a=(c,w,(49,43),(36,38),[K(c,9,40),K(c,9,48)],55,37)
    atk=brute(*a,[(0.02,1,(47,43),-12,1,0,0),(-0.12,2,(24,46),76,1,0,0),(0.18,3,(56,45),-88,1,2,0),(0.2,3,(56,41),-60,1,2,0),(0.05,1,(51,43),-14,1,0,0)],
        {2:[{**{(x,y):hx('ffffff',200) for x in range(28,72) for y in (56,57) if x%9<7},**{(x,53):hx('e8d8b0',170) for x in range(20,62)}},jab((86,45),7,'ffffff',2)],3:[trail((52,46),28,34,-40,20,'e8d8b0')]})
    b=brute(*a,[(-0.05,2,(44,36),20,1,0,0),(-0.16,3,(36,14),44,0,0,0),(0.26,6,(55,50),-98,1,3,0),(0.26,7,(55,51),-97,1,3,0),(0.08,2,(50,44),-26,1,0,0)],
        {1:[eyes([(25,29),(32,29)])],2:[trail((48,38),30,42,130,-14,'ffcf6a'),shock(80,26,'ffe8b0'),rocks([(64,38,2.4),(94,32,2.8),(104,46,1.8),(78,26,1.8),(70,48,1.6)],('d8a868','8a6038')),dust(68,60,5),dust(94,60,5)],3:[shock(80,36,'ffe8b0',130),rocks([(58,50,1.8),(106,54,1.8),(92,44,1.6)],('d8a868','8a6038')),dust(58,60,5,150),dust(102,60,5,150)]},{2:[crack(80,24)],3:[crack(80,30)]})
    return atk,b
def minotaur():
    p=F('minotaur'); c=core(p); w=cut(c,(43,15,59,23),(48,21,53,60),(44,36,53,46)); a=(c,w,(50,41),(35,37),[K(c,10,36),K(c,9,44)],55,36)
    fl=lambda pts:{k:v for x,y,r in pts for k,v in {**disc((x,y),r,hx('ff7a2a',210)),**disc((x+0.5,y),r*0.5,hx('ffd860',230))}.items()}
    atk=brute(*a,[(-0.03,0,(48,40),10,1,0,0),(-0.15,2,(38,22),56,0,0,0),(0.2,3,(57,43),-88,1,1,0),(0.24,4,(55,45),-108,1,1,0),(0.06,1,(50,42),-22,1,0,0)],
        {2:[trail((50,40),28,38,110,0,'ff9a4a'),jab((88,43),6,'ffd860',2)],3:[trail((50,46),32,38,16,-28,'ff9a4a'),fl([(80,58,2.4),(86,54,1.6)])]})
    hd=cut(c,(14,12,43,35)); low=dict(rest(c,w,cut(hd,(14,12,43,30)))); low.update(rot(hd,30,36,-24)); b=brute(*a,[(0.1,2,(50,44),6,1,-2,0),(0.2,5,(36,46),70,1,-8,0),(0.42,5,(30,42),84,0,22,0),(0.36,5,(34,42),70,0,24,0),(0.08,1,(51,42),-10,1,6,0)],
        {1:[eyes([(30,31)]),dust(4,60,3),{**line((44,40),(50,38),hx('ffffff',200)),**line((44,43),(51,44),hx('ffffff',200))}],2:[jab((78,38),12,'ffd860',4),spark((78,38),8,hx('ffb040')),shock(84,18,'ff9a4a')],3:[shock(88,28,'ff9a4a',130),fl([(76,56,3),(100,56,3),(92,48,2)]),dust(66,60,4,150)]},
        {2:[fl([(6,54,4),(-4,56,3),(14,48,3),(-14,57,2)]),{**{(x,40):hx('ffb060',190) for x in range(-20,24)},**{(x,30):hx('ffffff',150) for x in range(-10,22)},**{(x,50):hx('ffffff',150) for x in range(-24,10)}}],3:[fl([(14,57,3),(2,58,2)])]},body=low)
    return atk,b
def riftlord():
    p=F('riftlord'); c=core(p); w=cut(c,(46,17,56,48),(45,17,45,42)); s=cut(c,(9,38,21,50)); a=(c,w,(48,45),(41,38),[K(c,40,40),K(c,42,46)],52,34); vi='9a7aff'
    atk=brute(*a,[(-0.04,0,(47,43),14,1,0,0),(-0.14,2,(42,26),64,0,0,0),(0.22,3,(57,41),-78,1,2,0),(0.26,4,(55,47),-112,1,2,0),(0.08,1,(50,43),-20,1,0,0)],
        {2:[trail((50,40),26,37,115,8,vi)],3:[trail((50,44),30,37,30,-26,vi)]},lw=4)
    tear=lambda x,h,al:{**{k:v for t in range(-h,h+1) for r in [max(0,(h-abs(t))/h*3.2)] for d in range(-round(r)-1,round(r)+2) for k,v in [((x+d+(t%5==0),40+t),hx('d8c8ff',al) if abs(d)>r else hx('2a1450',al))]}}
    b=brute(*a,[(0.02,2,(44,42),-20,1,-3,0),(-0.1,5,(26,42),-70,1,-8,0),(0.36,4,(60,41),-88,1,18,0),(0.32,5,(58,43),-92,1,20,0),(0.08,2,(50,44),-24,1,6,0)],
        {1:[eyes([(23,33),(27,33)],'7affea',2),ring((18,47),9,hx(vi,200))],2:[tear(100,20,240),spark((104,41),8,hx('b8a0ff'))],3:[tear(100,24,150),tear(88,12,110)]},
        {2:[{**{(x,y):hx(vi,200) for x in range(-24,40) for y in (34,44)},**{(x,39):hx('ffffff',200) for x in range(-10,60)}},tear(-16,14,170)],3:[{(x,40):hx(vi,120) for x in range(-14,40)}]},lw=4)
    G=[]; body=rest(c,w,s)
    for sq,x,y,r,al in ((0,3,-1,0,0),(3,8,2,0,0),(2,24,-3,24,240),(1,24,-3,28,130),(0,4,0,0,0)): # 盾を前に出して闇の守りを張る
        t=move(s,x,y+sq); G.append(compose([move(w,-1,sq),stroke((40,40+sq),(47,45+sq),4,a[4]),bend(body,52,0,sq,34),t],over=[{**ring((33,36),r,hx(vi,al),1),**ring((33,36),r-4,hx('d8c8ff',al//2),0.6)}] if r else []))
    return atk,b,G
def gargoyle():
    p=F('gargoyle'); c=core(p); l=cut(c,(10,21,23,45)); r=cut(c,(46,21,55,46)); body=rest(c,l,r); st=K(c,30,46)
    def fr(x,y,a,wl,wr,ov=(),un=()):
        L=[rot(l,24,40,wl),rot(r,45,40,wr),body]; return compose([move(rot(q,32,42,a) if a else q,x,y) for q in L],over=ov,under=un)
    sp=lambda *q:[{k:v for m,n in q for k,v in line(m,n,hx('ffffff',170)).items()}]
    atk=[fr(-1,-2,3,-10,10),fr(-7,-12,12,-34,34),fr(20,0,-26,30,-30,[claws(76,46,20,4)],sp(((-8,14),(12,26)),((-12,24),(8,36)),((-6,36),(8,44)))),fr(22,0,-14,16,-16,[claws(79,48,16,3,a=110)]),fr(6,-5,4,-14,14)]
    b=[fr(0,-4,0,-20,20),fr(-2,-20,6,-40,40,[eyes([(32,10),(37,9)])],[{**ring((32,61),14,hx('2a2426',130),2,0.2)}]),
       fr(16,0,-8,38,-38,[shock(50,30),rocks([(16,42,2),(84,40,2.4),(92,50,1.6),(8,50,1.6)],('a8b0c0','687080')),dust(22,60,4),dust(78,60,4)],[crack(50,26),*sp(((36,-14),(36,8)),((48,-18),(48,6)),((60,-14),(60,10)))]),
       fr(16,0,-4,26,-26,[shock(50,42,a=130),dust(8,60,5,150),dust(92,60,5,150)],[crack(50,30)]),fr(5,-4,0,-12,12)]
    return atk,b
def boar():
    p=F('boar'); K1=lambda **o: beast(p,[(10,31,55,54)],(20,26,38,43),[K(core(p),20,56),K(core(p),24,54)],K(core(p),44,59),4.5,51,(51,46),G=60,big=0.6,piv=(24,50),**o)
    atk=K1(style='ram',P=[(-3,-1,1,(0,0,0,0),60),(-11,-6,3,(-1,-1,3,4),60),(8,14,0,(-6,-5,5,8),60),(11,15,0,(-6,-5,5,7),60),(2,4,0,(-1,1,-1,1),60)])
    b=K1(style='none',P=[(5,-2,0,(0,0,1,2),60),(24,-6,-2,(-2,-1,8,10),0),(-7,14,1,(-4,-3,4,6),60),(-4,14,2,(-4,-3,4,5),60),(0,4,0,(-1,1,-1,1),60)])
    for i,ov in ((1,[eyes([(42,31)])]),(2,[shock(62,30),rocks([(40,34,2),(86,34,2.6),(96,46,1.8),(72,26,1.8)]),dust(36,60,4),dust(86,60,5)]),(3,[shock(62,42,a=130),dust(22,60,5,150),dust(100,60,5,150)])):
        for o in ov: b[i].update(o)
    return atk,b
def make():
    for f in (boar,troll,ogre,gargoyle,minotaur,riftlord):
        for n,q in zip(('atk','big','guard'),f()): big(f.__name__,q,n)
