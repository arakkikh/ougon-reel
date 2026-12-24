# 普通の敵。絵は右向きで作り、ゲームが左右を反対にして見せる
from parts import *
from trial import unit
from senshi import slash,sword,arm
from yumi import bowman,shooter
from yari import jab
from mahou import cast,pray,staff
from jester import F,put
W=hx('f4f4f4')
dust=lambda x,y,r,a=190: {**disc((x,y),r,hx('e8dcc0',a)),**disc((x-r,y+1),r*0.7,hx('cdbb98',a))}
def bite(x,y,s=1,col='ffffff',a=230): # かみつきの跡
    o={}
    for d in (-1,1):
        for i in range(-3,4): o[round(x+i*1.3*s),round(y+d*(6-abs(i)*0.9)*s)]=hx(col,a); o[round(x+i*1.3*s),round(y+d*(5-abs(i)*0.9)*s)]=hx(col,a)
        for i in (-2,0,2):
            for j in range(3): o[round(x+i*1.6*s),round(y+d*(4-j)*s)]=hx(col,a)
    return o
def claws(x,y,h=14,n=3,col='ffffff',a=225): # 引っかいた跡
    o={}
    for i in range(n):
        for j in range(round(h)+1):
            q=round(x+i*4-4*j/h); m=2 if 1<j<h-1 else 1
            for d in range(m): o[q+d,int(y-h/2)+j]=hx(col,a)
    return o
def goblin():
    p=F('goblin'); c=core(p); body=cut(c,(14,29,28,36),(15,37,26,46)); a,b=p[31,34],p[34,33]
    def club(h,g): o=stroke(at(h,g,-2),at(h,g,4),2,a); o.update(stroke(at(h,g,3),at(h,g,12),5,[a,a,b],1.5)); o.update({tuple(map(round,at(at(h,g,q),g+90,1.2*s))):W for q,s in ((6,1),(10,-1))}); return o
    return slash(body,club,arm([p[27,40]],p[29,40],2.2),L=9,sh=(25,39),poses=[(-0.05,0,(29,38),75,1),(-0.18,1,(25,29),135,0),(0.26,2,(33,38),-8,1),(0.3,3,(32,41),-34,1),(0.1,1,(31,39),45,1)])
def orc():
    p=F('orc'); c=core(p); s=cut(c,(25,28,36,43)); body=rest(c,s); br=p[22,33]; g,gd=p[14,34],p[17,38]
    for y in range(28,43):
        for x in (25,26,27): body[x,y]=br
    def fr(k,sq,x,y,a,ov=(),un=()):
        b=bend(body,43,k,sq,27); t=round(10*k); q=rot(s,31,36,a) if a else s; return compose([b,stroke((21+t,33+sq),(29+x,36+y),3.4,[g,gd]),move(q,x,y)],over=ov,under=un)
    return [fr(-0.03,0,-1,0,0),fr(-0.14,2,-7,1,8,[{**line((14,24),(11,21),W),**line((13,29),(9,28),W)}]),
        fr(0.24,2,13,0,-6,[{**line((53,26),(58,22),W),**line((54,33),(61,32),W),**line((54,40),(59,43),W)},spark((53,34),5,hx('ffe8b0'))],[{**line((8,30),(18,30),hx('ffffff',160)),**line((5,37),(16,37),hx('ffffff',160))}]),
        fr(0.26,3,15,1,-10,[dust(50,46,2)]),fr(0.06,1,5,0,0)]
def thief(): # 戦わないので、袋を揺らして走る5枚
    p=F('thief'); c=core(p); sack=cut(c,(16,34,23,45)); body=rest(c,sack); body={k:v for k,v in body.items() if k[1]<=42}; g,d=p[25,43],p[29,45]
    for y in range(35,43):
        for x in (22,23): body.setdefault((x,y),p[26,38])
    def fr(y,sa,sy,A,B,ov=()): l=lambda r,k,h,q:{**stroke(r,k,2.4,q),**stroke(k,h,2,q),**stroke(h,(h[0]+1.5,h[1]),1.8,d)}; return compose([l((28,42+y),*A,d),rot(move(sack,1,y+sy),22,36+y,sa),lean(body,43,0.12,y),l((25,42+y),*B,g)],over=ov)
    G=45; du=dust(14,45,2,150)
    return [fr(0,0,0,((31,43),(33,G)),((23,43),(20,44))),fr(-2,-9,0,((29,43),(28,42)),((26,43),(25,42)),[du]),fr(0,6,1,((26,43),(22,44)),((29,43),(32,G))),fr(-2,-7,0,((27,43),(26,42)),((29,43),(29,42)),[du]),fr(1,5,1,((30,43),(31,G)),((24,43),(22,G)))]
def bandit():
    p=F('bandit'); c=core(p); w=cut(c,(26,30,36,43)); body=rest(c,w); after={k:v for k,v in w.items() if not(k[1]==35 and k[0]!=32)}
    return shooter(body,w,after,muz=(35,35))
def slinger():
    p=F('slinger'); c=core(p); body=cut(c,(13,26,26,36),(16,37,25,46)); return bowman(body,(p[33,38],p[34,38]),(p[18,40],p[25,40]),p[15,31],7,y=37,sh=(23,38),glow='ffd0a0')
def shaman(heal=False):
    p=F('shaman'); c=core(p); leaf={k:v for k,v in c.items() if k[0]>=30 and 31<=k[1]<=35 and v[1]>v[0]}; body=cut(rest(c,leaf),(15,26,30,34),(18,35,28,46)); a=(body,staff(leaf,32,35,p[32,38],6,6),arm([p[22,38]],p[30,40],2.2)); return pray(*a,sh=(26,39)) if heal else cast(*a,col='9fe86a',sh=(26,39),raise_=(33,30))
def skeleton():
    p=F('skeleton'); c=core(p); body=cut(c,(13,26,26,36),(13,37,25,46)); return slash(body,sword([p[31,33],p[33,31]],p[28,38],p[28,38],11,3),arm([p[23,37]],p[23,36],1.8),L=11,sh=(24,37),head=34)
def cursed(guard=False):
    p=F('cursed'); c=core(p); s=cut(c,(28,34,35,42)); body=rest(c,s,cut(c,(13,27,19,33),(18,31,20,34),(20,33,22,35))); d,l=p[24,37],p[30,38]
    for y in range(35,42): body[28,y]=body[27,y]=d
    wp=sword([p[18,32] if (18,32) in p else W,p[19,31]],p[16,29],p[16,29],12,2.8); limb=arm([d],l,2.6); pu=hx('b88cff')
    if not guard: return slash(body,wp,limb,col='b88cff',L=12,big=0.5,sh=(25,37),hold=lambda i,k,q:[move(s,(0,2,-7,-8,-2)[i],(0,-1,2,2,1)[i])])
    def fr(sq,x,y,r,a): b=bend(body,43,0,sq,33); return compose([wp((19,38),130),b,move(s,x,y)],over=[*([{**ring((25+x*0.6,35),r,hx('b88cff',a),0.8),**ring((25+x*0.6,35),r-3,hx('e2ccff',a//2),0.5)}] if r else [])])
    return [fr(0,0,0,0,0),fr(2,-5,2,8,120),fr(2,3,-2,15,240),fr(1,4,-2,17,130),fr(0,1,0,0,0)]
def watcher():
    p=F('watcher'); c=core(p); eye=cut(c,(13,17,35,36)); t=(17,21.5,25,30); tc=[p[16,41],hx('5a3a8c')]; red=hx('ff5a7a')
    def fr(x,y,a,sq,ts,ov=()):
        e={(k[0],round(27+(k[1]-27)*sq)):v for k,v in eye.items()}
        if sq>1:
            for k,v in eye.items(): e.setdefault((k[0],round(27+(k[1]-27)*sq)-1),v)
        return compose([*[{**stroke((q+x+z*0.2,33+y),(q+x+z*0.5,37+y),2.4,tc),**stroke((q+x+z*0.5,37+y),(q+x+z,41+y),1.8,tc)} for q,z in zip(t,ts)],move(rot(e,24,27,a) if a else e,x,y)],over=ov)
    return [fr(-1,0,4,1,(0,0,0,0)),fr(-3,1,8,0.86,(1,1,-1,-1),[{**disc((28,27),5,hx('ff5a7a',150)),**ring((28,27),9,red,0.6),**spark((28,27),4,red)}]),
        fr(-5,-1,14,1.05,(-3,-3,-3,-3),[{**{(x,y):hx('ffffff',240) if abs(y-26)<1 else hx('ff5a7a',220) for x in range(30,52) for y in range(24,29)},**spark((31,26),7,red)}]),
        fr(-6,-1,10,1,(-4,-3,-2,-2),[{(x,26):hx('ff9ab0',150) for x in range(33,56)}]),fr(-2,0,3,1,(-1,-1,0,0))]
def throwbody(body,ball,bc,hand,limb,col,sh,head=34,big=0):
    def fr(k,sq,h,b,s=1,ov=(),un=()): bd=bend(body,43,k,sq,head); L=[limb((sh[0]+round(6*k),sh[1]+sq),h)]; L=[bd]+L if h[0]>22 else L+[bd]; return compose(L+([put(ball,*bc,*b)] if b else []),over=ov,under=un)
    hi=hx('ffffff',220); c=hx(col)
    return [fr(-0.04,0,(29,37),(31,33)),fr(-0.2,1,(17,28),(16,21),ov=[ring((16,21),8,hx(col,190),0.7)]),
        fr(0.26,2,(35,34),(42,32),ov=[{**ring((42,32),8,hi,0.7),**spark((42,32),6,c)}],un=[{**line((22,24),(36,30),hx(col,190)),**line((24,29),(35,34),hx(col,150))}]),
        fr(0.3,3,(35,38),None,ov=[ring((48,33),7,hx(col,120),0.6)]),fr(0.05,1,(30,38),(32,35))]
def imp():
    p=F('imp'); c=core(p); b=cut(c,(29,31,36,38)); body=cut(c,(13,26,28,36),(13,37,26,46)); return throwbody(body,b,(32.5,35.5),None,arm([p[23,37]],p[28,38],2.2),'ff9a3a',(25,38))
def ghost():
    p=F('ghost'); c=core(p); b=cut(c,(29,31,34,39)); body=cut(c,(15,26,27,43)); return throwbody(body,b,(31.5,36),None,arm([p[27,37]],p[27,37],2.2),'8fc8ff',(25,37))
def bat():
    p=F('bat'); c=core(p); body=cut(c,(21,26,28,37)); l=cut(c,(12,25,20,35)); r=cut(c,(29,25,37,35))
    def fr(x,y,a,w,ov=(),un=()): L=[rot(l,21,31,-w),rot(r,28,31,w),body]; L=[move(rot(q,24,31,a) if a else q,x,y) for q in L]; return compose(L,over=ov,under=un)
    return [fr(-1,-1,0,14),fr(-5,-7,10,34),fr(13,3,-16,-34,[bite(44,38)],[{**line((8,22),(20,27),hx('ffffff',170)),**line((6,28),(18,32),hx('ffffff',170))}]),fr(16,2,-6,-14,[bite(48,37,0.8,a=110)]),fr(5,-3,4,20)]
def beast(p,box,roots,cols,paw,lw,hip,mouth,big=0,col='ffffff',far=None,piv=None,style='bite',extra=None,G=45,P=None):
    c=core(p); body=cut(c,*box); px,py=piv or (roots[0]+2,hip-2); far=far or cols
    P=P or [(0,-1,0,(0,0,0,0),G),(-5,-5,2,(-1,-1,2,3),G),(13,10,-5,(-7,-6,7,9),0),(-5,13,1,(-5,-4,4,5),G),(0,4,0,(-1,1,-1,1),G)]; out=[]
    for i,(a,x,y,f,g) in enumerate(P):
        t=math.radians(a); T=lambda q:(px+(q[0]-px)*math.cos(t)+(q[1]-py)*math.sin(t)+x,py-(q[0]-px)*math.sin(t)+(q[1]-py)*math.cos(t)+y); A=[]; B=[]
        for j,(rx,dx) in enumerate(zip(roots,f)):
            r=T((rx,hip)); h=(rx+x+dx,g) if g else (r[0]+dx,min(G,r[1]+(6 if j<2 else 3))); l=stroke(r,h,lw,far if j%2 else cols); l.update(stroke((h[0]-lw/2+0.5,h[1]),(h[0]+lw/2+0.6,h[1]),1.6,paw)); (B if j%2 else A).append(l)
        b=move(rot(body,px,py,a) if a else body,x,y); m=T(mouth); ov=[]; un=[]
        if i==2: un=[{**line((-4,G-9),(8,G-9),hx(col,170)),**line((-1,G-3),(9,G-3),hx(col,150))}]; ov=[bite(m[0]+3,m[1],1+big*0.3)] if style=='bite' else [jab((m[0]+1,m[1]),8,'ffffff',3),spark((m[0]+2,m[1]),4,hx('ffe8b0'))]
        if i==3: ov=[bite(m[0]+4,m[1],0.8+big*0.3,a=110)] if style=='bite' else []; un=[dust(roots[0]+4,G,1.8)]
        if extra: e=extra(i,T); un+=e
        out.append(compose([*B,b,*A],under=un,over=ov))
    return out
def wolf(): p=F('wolf'); return beast(p,[(12,30,37,40)],(16,20,26,29),[p[16,41]],p[20,45],2.4,40,(36,37),far=[p[20,42]])
def hound():
    p=F('hound'); fl=lambda i,T:[disc(T((8-j*4-i,33+j)),2.6-j*0.6,hx(q,170)) for j,q in enumerate(('ffd050','ff9a3a','ff6a2a'))] if i in (2,3) else []
    return beast(p,[(11,28,37,40)],(16,20,26,29),[p[16,41]],p[17,45],2.4,40,(36,38),col='ff9a3a',far=[hx('3a2428')],extra=fl)
def beetle(): p=F('beetle'); return beast(p,[(12,26,37,42)],(18,22,26,28),[p[18,42]],p[18,42],2,42,(37,32),style='ram')
def spiderling(): p=F('spiderling'); return beast(p,[(14,30,34,41)],(18,22,26,30),[p[17,43]],hx('3d2968'),1.8,40,(33,39))
def rift():
    p=F('rift'); return beast(p,[(9,23,39,41)],(14,19,26,31),[p[13,42]],p[15,45],4,40,(38,35),big=1,col='72c4bc',far=[hx('35246a')],extra=lambda i,T:[spark(T((19,20)),3+i,hx('72c4bc'))] if i in (1,2) else [])
def vulture():
    p=F('vulture'); c=core(p); w={k:v for k,v in c.items() if k[1]<=31 and k[0]<=24}; body=rest(c,w); br=p[20,32]
    for x in range(19,26): body.setdefault((x,31),br)
    def fr(x,y,a,wa,ov=(),un=()): L=[rot(body,22,34,a) if a else body,rot(rot(w,22,32,wa),22,34,a)]; return compose([move(q,x,y) for q in L],over=ov,under=un)
    return [fr(-1,-1,0,-8),fr(-5,-10,14,-34),fr(13,5,-24,42,[claws(48,40,12),jab((49,42),6,'ffffff',2)],[{**line((4,18),(16,26),hx('ffffff',170)),**line((0,25),(13,33),hx('ffffff',170))}]),fr(15,2,-8,18,[claws(51,40,9,2,a=110)]),fr(4,-4,4,-14)]
def scorpion():
    p=F('scorpion'); c=core(p); body=cut(c,(17,37,35,43),(30,33,35,37)); r,d,y1=p[17,37],p[18,38],p[18,30]; legs=cut(c,(15,43,30,46)); claw=cut(c,(31,33,35,37)); body=rest(body,claw)
    def tail(pts,a): # 節をつないだ尾
        o={}
        for i,q in enumerate(pts): o.update(disc(q,2.3-i*0.15,r)); o.update(disc((q[0]+0.9,q[1]+0.9),1,d))
        for m,n in zip(pts,pts[1:]): o.update({k:v for k,v in stroke(m,n,2.6,[r,d]).items() if k not in o})
        e=pts[-1]; o.update(stroke(e,at(e,a,5),2.6,y1,3)); return o
    def fr(k,x,y,pts,a,cx,cy,ov=()): b=move(body,x,y); return compose([move(legs,x*0.4,0),b,move(claw,x+cx,y+cy),tail([(18+x,38+y)]+pts,a)],over=ov)
    return [fr(0,-1,0,[(15,35),(15,31)],60,0,0),fr(0,-3,1,[(9,34),(6,28),(8,22)],70,-1,-2,[spark((10,16),3,hx('d8ff7a'))]),
        fr(0,4,1,[(19,29),(26,24),(35,26),(41,31)],-50,1,1,[{**ring((45,37),5,hx('d8ff7a',220),0.6),**spark((45,36),4,hx('d8ff7a'))},trail((24,38),20,24,120,20,'d8ff7a')]),
        fr(0,5,1,[(20,30),(27,26),(35,29),(40,35)],-60,1,1,[{(45,43):hx('b8e85a'),(48,40):hx('b8e85a'),(42,44):hx('b8e85a')}]),fr(0,1,0,[(15,33),(17,28)],40,0,0)]
def sapling():
    p=F('sapling'); c=core(p); lf=cut(c,(16,27,33,33)); body=rest(c,lf); l=cut(lf,(16,27,23,32)); r=cut(lf,(24,27,33,32)); st=rest(lf,l,r)
    def fr(k,x,sq,la,ra,ov=()): b=bend(body,43,k,sq,33); t=round(10*k); L=[move(rot(l,23,32,la),t,sq),move(rot(r,25,32,ra),t,sq),b,move(st,t,sq)]; return compose([move(q,x,0) for q in L],over=ov)
    return [fr(-0.05,0,0,-6,6),fr(-0.26,-3,2,-28,44),fr(0.42,7,1,-30,-52,[{**trail((33,36),12,15,80,-20,'a8f07a')},spark((47,37),4,hx('d8ffb0'))]),fr(0.36,8,2,-20,-66,[{(50,34):hx('a8f07a'),(52,40):hx('62ad5f'),(47,43):hx('a8f07a')}]),fr(0.08,3,0,6,-6)]
def golem(p,armb,upper,cols,legy,sh,head,col='ffffff',big=0):
    c=core(p); a=cut(c,armb); body=rest(c,a); q=cols
    for y in range(armb[1]+1,armb[3]-1): body.setdefault((armb[0],y),q[-1]); body.setdefault((armb[0]-1,y),q[-1])
    def fr(k,sq,ang,x,y,ov=(),un=()):
        b=bend(body,legy,k,sq,head); t=round((legy-sh[1])*k); ar=move(rot(a,*sh,ang) if ang else a,t+x,sq+y); L=[b]
        if abs(x)>3: L.append(stroke((sh[0]+t-2,sh[1]+sq+1),(sh[0]+t+x,sh[1]+sq+y+1),5,q))
        return compose(L+[ar],over=ov,under=un)
    X=sh[0]+22
    return [fr(-0.03,0,-8,-1,0),fr(-0.18,2,-50,-3,-3),fr(0.24,2,82,5,1,[{**ring((X+3,sh[1]+2),6,hx(col,230),0.8),**spark((X+3,sh[1]+2),7,hx(col))}],[{**line((sh[0]-4,sh[1]-8),(X-2,sh[1]-8),hx(col,150))}]),fr(0.27,3,64,6,3,[dust(X-6,46,2.4),dust(X+4,45,1.8)]),fr(0.08,1,18,1,0)]
def statue(): p=F('statue'); return golem(p,(32,29,37,42),None,[p[22,37],p[22,43]],41,(33,31),28)
def magma(): p=F('magma'); return golem(p,(31,28,39,41),None,[p[33,36],hx('ecab42'),hx('3a2428')],42,(33,31),28,'ffb040')
def shade():
    p=F('shade'); c=core(p); body=cut(c,(16,24,29,44)); d,l=p[24,34],p[19,30]
    def hand(s,h,n=1): return {**stroke(s,h,2.6,[l,d]),**{k:v for z in (-3,0,3) for k,v in stroke(h,(h[0]+4*n,h[1]+z),1.3,l).items()}}
    def fr(k,sy,x,y,A,B,ov=(),un=()):
        b={}
        for y2 in range(int(44-21*sy)-1,46):
            for x2 in range(14,31):
                q=(x2,round(44-(44-y2)/sy))
                if q in body: b[round(x2+x+(44-y2)*k),y2+y]=body[q]
        t=x+9*k; return compose([hand((21+t,36+y),A),b,hand((26+t,36+y),B)],over=ov,under=un)
    return [fr(-0.05,1,0,0,(15,37),(31,36)),fr(-0.2,0.88,-3,0,(9,30),(34,27),un=[{(x,y):hx('3a2468',120) for x in range(8,36) for y in range(43,48) if math.hypot((x-21)/13,(y-45)/2.6)<=1}]),
        fr(0.4,1.15,7,-1,(38,38),(43,31),[claws(50,32,16,3,'d8b8ff')],[{**line((0,34),(14,34),hx('8a5ac8',170)),**line((-3,40),(12,40),hx('8a5ac8',130))}]),fr(0.34,1,9,0,(38,42),(43,40),[claws(53,34,12,2,'d8b8ff',110)]),fr(0.06,0.95,3,0,(18,38),(33,37))]
def make():
    for f in (goblin,wolf,orc,thief,slinger,shaman,sapling,bat,beetle,skeleton,scorpion,vulture,bandit,statue,ghost,cursed,hound,imp,magma,shade,watcher,rift,spiderling): unit(f.__name__,f())
    unit('shaman',shaman(True),'heal'); unit('cursed',cursed(True),'guard')
