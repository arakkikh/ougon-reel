# 試作5体
from parts import *
U=lambda n: load(os.path.join(ROOT,'images','units',n+'.png'))
def unit(n,fs,kind='atk'): strip(n,kind,fs,104,80,28,26)
W1,W2,W3=hx('f4f4f4'),hx('b3c2dc'),hx('8799b0')
# ---- 騎士: 盾で押してから、剣を振り下ろす ----
def kishi():
    R='7fb0ff'; p=U('kishi'); c=core(p,R); G,GD,GR,LT=p[31,36],p[31,39],p[21,37] if (21,37) in p else W2,p[20,36]
    arm=p[27,38]; dark=p[27,36]
    sword=cut(c,(28,24,35,41)); sleeve=cut(c,(26,36,28,39)); body=rest(c,sword,sleeve)
    shield={k:p[k] for k in p if 18<=k[0]<=25 and 36<=k[1]<=42 and not ink(p[k]) and p[k][:3]!=hx(R)[:3]}
    base=dict(body)
    for k in shield: base[k]=hx('6c8296') if k[1]==39 or k[0]==25 else W3 if k[0]>22 or k[1]>40 else hx('a4b4d2') # 盾の後ろに隠れていた鎧
    def blade(h,a,L=13):
        g=at(h,a,2); o=stroke(at(h,a,3),at(h,a,3+L),3.6,[W1,W2,W3],2.5); hilt=stroke(at(h,a,-2),at(h,a,2),1.6,GD); gd=stroke(at(g,a+90,3),at(g,a-90,3),1.6,G); return {**o,**hilt,**gd}
    def limb(s,h): return {**stroke(s,h,2.6,[hx('a4b4d2'),dark]),**disc(h,1.2,W2)}
    def fr(k,sq,sh,hand,ang,tr=None,front=True,extra=()):
        b=bend(base,43,k,sq,35); sx=round((43-36)*k); s=(25+sx,37+sq); L=[]
        if not front: L+=[blade(hand,ang),limb((22+sx,36+sq),hand)]
        L+=[b]; 
        if front: L+=[blade(hand,ang),limb(s,hand)] if False else [limb(s,hand),blade(hand,ang)]
        L.append(move(shield,*sh)); return compose(L,R,over=[tr] if tr else [],under=extra)
    return [fr(-0.08,0,(1,0),(27,35),100),
            fr(0.16,1,(9,-1),(17,32),140,front=False,extra=[{**line((38,34),(41,33),hx(R)),**line((38,38),(42,38),hx(R)),**line((38,42),(41,43),hx(R))}]),
            fr(0.26,2,(0,2),(33,37),-8,trail((28,35),13,23,125,-4,R)),
            fr(0.3,3,(-1,3),(32,41),-38,trail((28,35),17,23,60,-36,R)),
            fr(0.1,1,(0,1),(30,39),35)]
# ---- 長弓兵: 弦を顔まで引き、放つ ----
def longbow():
    R='8fe07a'; p=U('longbow'); c=core(p,R); br,bd=p[35,33],p[36,30]; skin=p[21,31]; gr,gd=p[21,34],p[25,36] if not ink(p[25,36]) else hx('3d7a45')
    body=cut(c,(14,24,25,46)); 
    for y in (33,34): 
        for x in (24,25): body[x,y]=gr
    for y in range(30,33): body[25,y]=br if y!=31 else skin
    def bow(g,a,dep,half,nock,arrow=None):
        # g=握り / a=向き / dep=しなり / nock=弦をつまむ所(Noneならまっすぐ)
        o={}; pts=[]
        for i in range(-24,25):
            t=i/24; q=at(at(g,a,-dep*t*t),a+90,half*t); pts.append(q)
            th=1 if abs(t)>0.86 else 2
            for j in range(th): x,y=at(q,a,-j); o[round(x),round(y)]=bd if j==0 else br
        e0,e1=pts[0],pts[-1]; s={}
        if nock: s.update(line(e0,nock,W1)); s.update(line(nock,e1,W1))
        else: s.update(line(e0,e1,W1))
        ar={}
        if arrow: ar=stroke(arrow,at(arrow,a,18),1.2,br); tip=at(arrow,a,19); ar.update(stroke(at(tip,a,-1),at(tip,a,1.6),2.2,W1,1.5)); ar.update({(round(arrow[0]),round(arrow[1])-1):W1,(round(arrow[0]),round(arrow[1])+1):W1})
        return s,o,ar
    def limb(s,e,h): return {**stroke(s,e,2.4,[gr,gd]),**stroke(e,h,2.2,[gr,gd]),**disc(h,1.1,skin)}
    def fr(k,g,a,dep,half,nock,arrow,back,under=(),over=()):
        b=bend(body,43,k,0,33); sx=round((43-35)*k); s,o,ar=bow(g,a,dep,half,nock,arrow)
        L=[limb((23+sx,35),((23+sx+g[0])/2,35.5),g),b,s,o]
        if ar: L.append(ar)
        L.append(limb((19+sx,35),back[0],back[1])); return compose(L,R,under=under,over=over)
    g=hx('ffffff'); lt=hx(R,200)
    return [fr(0,(35,34),0,6,13,None,(28,34),((22,38),(28,35))),
            fr(-0.14,(35,33),0,11,12,(20,33),(20,33),((14,36),(20,33)),over=[spark((40,33),3,hx('d8ffd0'))]),
            fr(0.06,(37,33),0,4,14,None,None,((14,34),(12,31)),over=[{**stroke((40,33),(50,33),3,[lt,hx('ffffff',235),lt]),**ring((41,33),5,hx('ffffff',220),0.6),**line((38,26),(44,22),lt),**line((38,40),(44,44),lt)}]),
            fr(0.14,(37,35),-14,3,14,None,None,((13,37),(10,35)),over=[{**ring((44,33),7,hx(R,130),0.5)}]),
            fr(0.03,(35,36),-6,6,13,None,None,((15,38),(17,35)))]
# ---- 大司祭 ----
def bishop(heal=False):
    R='ffe48a'; p=U('bishop'); c=core(p,R); wh,wd=p[25,36] if not ink(p[25,36]) else hx('eeeadd'),p[26,41]; wd=hx('b4b0a8'); wood=p[32,30]; skin=hx('f9c298'); Y1,Y2=hx('f6ecc0'),hx('e6d078')
    halo={k:v for k,v in p.items() if 18<=k[0]<=27 and 19<=k[1]<=24 and v[:3]!=hx(R)[:3] and not (k[0]>=27 and k[1]==22)}; halo={k:v for k,v in halo.items() if not ink(v)}
    head={k:p[k] for k in p if 28<=k[0]<=35 and 19<=k[1]<=25 and not ink(p[k]) and p[k][:3]!=hx(R)[:3] and k[0]>=30}
    body=cut(c,(14,25,27,46)); body={k:v for k,v in body.items() if not(k[1]==25 and v[:3]==hx('e6d078')[:3])}
    body[27,37]=wh
    for k in list(body):
        if k[0]>=27 and k[1]<43: body.pop(k)
    def staff(h,a,up=14,dn=9):
        t=at(h,a,up); o=stroke(at(h,a,-dn),t,1.8,wood); q=move(head,-32,-22); q=rot(q,0,0,a-90) if abs(a-90)>8 else q; o.update(move(q,round(t[0]),round(t[1]-0))); return o,at(h,a,up)
    def limb(s,h): 
        o=stroke(s,h,3,[wh,wh,wd]); o.update(disc(h,1.1,skin)); return o
    def fr(k,sq,hand,a,hy,left=None,under=(),over=(),glow=0,up=14,dn=9):
        b=bend(body,44,k,sq,34); sx=round((44-36)*k); sx2=round((44-34)*k); st,t=staff(hand,a,up,dn); L=[]
        if left: L.append(limb((21+sx,37+sq),left))
        L+=[b,move(halo,sx2,hy+sq),st,limb((24+sx,37+sq),hand)]
        if glow: over=[*over,spark(t,glow,Y2)]
        return compose(L,R,under=under,over=over),t
    if not heal:
        f=[]
        f.append(fr(-0.03,0,(29,36),90,0)[0])
        q,t=fr(-0.1,-1,(27,30),98,-2,left=(27,35),glow=5); f.append(q)
        q,t=fr(0.16,1,(33,34),28,0,over=[],up=13); T=t; f.append(compose([],None,under=[trail((27,35),16,24,100,30,R),q],over=[{**disc(T,6,hx('ffe48a',150)),**ring(T,8,hx('ffffff',230),0.7),**spark(T,7,hx('ffd84a'))}]))
        q,t=fr(0.2,2,(33,38),2,1,up=13); f.append(compose([],None,under=[trail((27,35),19,24,50,4,R),q],over=[{**ring(T,11,hx('ffe48a',150),0.6),**spark(t,3,Y2)}]))
        f.append(fr(0.05,0,(30,37),80,0)[0]); return f
    gn=hx('7df0a0'); gl=hx('7df0a0',110); f=[]
    plus=lambda x,y,c: {**{(x+i,y):c for i in (-1,0,1)},**{(x,y+i):c for i in (-1,0,1)}}
    f.append(fr(0,1,(28,38),90,0,left=(26,39))[0])
    f.append(fr(0,2,(27,36),90,0,left=(24,37),over=[{**disc((24,39),3,hx('d8ffe4',230)),**ring((24,39),5,gn,0.6)}])[0])
    f.append(fr(0,-1,(35,30),80,-3,left=(9,30),under=[{**disc((23,30),17,hx('7df0a0',70)),**ring((23,46),15,gn,0.8,0.25)}],over=[{**plus(4,26,gn),**plus(43,24,gn),**plus(7,14,hx('d8ffe4')),**plus(40,8,hx('d8ffe4'))}],glow=6,up=13)[0])
    f.append(fr(0,-1,(35,31),80,-2,left=(9,31),under=[{**disc((23,30),20,hx('7df0a0',40)),**ring((23,46),18,hx('7df0a0',150),0.6,0.25)}],over=[{**plus(3,18,gn),**plus(44,16,gn),**plus(9,4,gn),**plus(38,0,gn)}],glow=3,up=13)[0])
    f.append(fr(0,0,(31,36),88,-1,left=(16,36))[0]); return f
# ---- 重騎兵: 馬が前脚を上げ、突進して槍を振り下ろす ----
def heavycav():
    R='7fb0ff'; p=U('heavycav'); c=core(p,R); st1,st2,st3=hx('b3cbd9'),hx('8a9db8'),hx('6f83a0'); hoof=hx('4f5a76'); b1,b2,b3=hx('5f80c4'),hx('4768a8'),hx('3f5f96'); gold=hx('e2ab2c')
    lance=cut(c,(33,17,46,28)); rider=cut(c,(14,17,22,32)); rider.update(cut(c,(15,33,20,35))); legs=cut(c,(11,41,33,47)); horse=rest(c,lance,rider,legs); horse=cut(horse,(9,26,40,41))
    for k in list(horse):
        if k[1]<33 and k[0]<24: horse.pop(k)
    for k in rider: 
        if k[1]>=33: horse[k]=b2
    H0=(14,40)
    def turn(q,a): 
        t=math.radians(a); x,y=q[0]-H0[0],q[1]-H0[1]; return (H0[0]+x*math.cos(t)+y*math.sin(t),H0[1]-x*math.sin(t)+y*math.cos(t))
    def leg(a,k,h,far=False):
        cs=[st3,st3] if far else [st2,st3]; return {**stroke(a,k,3.2,cs),**stroke(k,h,2.4,cs),**stroke((h[0]-0.6,h[1]),(h[0]+1.6,h[1]),2.4,hoof)}
    def spear(h,a,L=21,back=5):
        o=stroke(at(h,a,1),at(h,a,L),3.6,[b1,b1,b2,b3]); o.update(stroke(at(h,a,L-1),at(h,a,L+4),3.6,[W1,W1,W2,b1],3)); o.update(stroke(at(h,a,-back),at(h,a,2),2.2,gold)); return o
    def fr(a,dx,dy,ra,rdx,hand,la,hind,fore,tr=None,under=(),over=()):
        # a=馬の傾き ra=乗り手の傾き hind/fore=脚(ひざ,ひづめ)を奥・手前の順に
        M=lambda q: (turn(q,a)[0]+dx,turn(q,a)[1]+dy); hs=move(rot(horse,*H0,a),dx,dy) if a else move(horse,dx,dy)
        seat=M((18,35)); rd=rot(rider,18,34,ra) if ra else dict(rider); rd=move(rd,round(seat[0]-18)+rdx,round(seat[1]-35)); sh=(seat[0]+3+rdx,seat[1]-4)
        far=[leg(M((16,40)),*hind[0],True),leg(M((25,39)),*fore[0],True)]; near=[leg(M((13,40)),*hind[1]),leg(M((27,39)),*fore[1])]
        arm={**stroke(sh,hand,2.8,[st1,st2]),**disc(hand,1.3,hx('5b7088'))}
        return compose([*far,hs,rd,*near,spear(hand,la),arm],R,under=under,over=[*([tr] if tr else []),*over])
    dust=lambda x,y,r: {**disc((x,y),r,hx('e8dcc0',190)),**disc((x-r,y+1),r*0.7,hx('cdbb98',170))}
    G=45
    return [fr(6,0,0,4,0,(25,29),58,[((17,43),(18,G)),((12,43),(13,G))],[((28,41),(29,G)),((30,40),(28,43))]),
            fr(33,0,0,14,-1,(14,18),108,[((19,43),(18,G)),((12,43),(14,G))],[((33,25),(31,30)),((36,24),(37,30))],over=[{(41,16):W1,(43,18):W1,(39,13):W1}]),
            fr(-13,8,1,-8,2,(37,30),-2,[((18,43),(13,G)),((14,43),(9,G))],[((41,42),(45,G)),((43,41),(48,43))],trail((33,30),17,31,112,-1,R),under=[{**line((-14,28),(4,28),hx('ffffff',200)),**line((-20,34),(2,34),hx(R,190)),**line((-10,40),(1,40),hx('ffffff',160)),**dust(4,44,3)}]),
            fr(-3,8,1,-12,2,(33,35),-24,[((18,43),(14,G)),((15,43),(11,G))],[((41,42),(42,G)),((43,42),(46,G))],trail((30,34),22,30,44,-22,R),under=[{**dust(0,43,3),**dust(-7,41,2)}],over=[dust(50,45,2)]),
            fr(2,3,0,0,0,(26,30),40,[((18,43),(17,G)),((14,43),(13,G))],[((31,42),(32,G)),((33,41),(35,G))])]
# ---- 森喰いの大樹 ----
def treant():
    p=load(os.path.join(ROOT,'images','foes','treant.png')); c=core(p); green=lambda v: v[1]>v[0]+15 and v[1]>v[2]; pk,bl,bm,bk,wine=hx('c0785c'),hx('a9713f'),hx('744a2a'),hx('5c3524'),hx('5c2a34'); g1,g2,g3=hx('a9d780'),hx('62ad5f'),hx('3f784a')
    leaf={k:v for k,v in c.items() if green(v) and k[1]<39}
    for y in range(13,37): # 葉の中の黒い線も葉に含める
        for x in range(10,56):
            if (x,y) in c and ink(c[x,y]) and (x,y) not in leaf and 26<=x<=40 and y<34: leaf[x,y]=g3
    trunk={k:v for k,v in c.items() if k not in leaf and k[1]>=38 and (25<=k[0]<=40 or k[1]>=45) and not (ink(v) and k[1]<46)}
    for y in range(38,46): trunk[24,y]=bm; trunk[41,y]=bm
    eyes=[k for k in trunk if 40<=k[1]<=42 and (27<=k[0]<=30 or 33<=k[0]<=36) and trunk[k][0]>0xe0]; fill=lambda t: t.update({(x,y):INK for x in range(28,37) for y in range(47,51) if (x,y) not in t or ink(t[x,y])})
    fill(trunk)
    def face(t,eye=None,mouth=0):
        t=dict(t)
        if eye: 
            for k in eyes: t[k]=hx('ffe0c0') if t[k][2]>0x60 else hx('ff3a2a')
        for i in range(mouth):
            for x in range(28,37): t[x,51+i]=INK
        if mouth:
            for x in (30,33): t.pop((x,50),None); t[x,50]=INK; t[x,50+mouth]=hx('f4f4f4')
        return t
    def arm(s,e,h,tuft=False,claw=True):
        cs=[pk,bl,bm,bm,bk]; cs=cs if h[0]<s[0] or True else cs[::-1]
        o={**stroke(s,e,7,cs),**disc(e,3.2,bm),**stroke(e,h,5.6,cs[1:])}; a=math.degrees(math.atan2(e[1]-h[1],h[0]-e[0]))
        if claw:
            for d in (-42,0,42): o.update(stroke(h,at(h,a+d,5),2.4,[bl,bm],2))
        L=[o]
        if tuft:
            q=at(e,a,2); L.append({**disc(q,3.4,g3),**disc((q[0]-0.6,q[1]-1),2.6,g2),**disc((q[0]-1,q[1]-2),1,g1)})
        return L
    def fr(k,ck,cdy,back,front,eye=None,mouth=0,squash=1,under=(),over=(),shake=0,frontlast=True):
        t=bend(face(trunk,eye,mouth),58,k); tx=lambda y: round((58-y)*k); lf=lean(leaf,38,ck); 
        if squash!=1: lf={(x,round(38-(38-y)*squash)):v for (x,y),v in lf.items()} if squash<1 else lf
        lf=move(lf,tx(38)+shake,cdy); s1,s2=(24+tx(42),42),(41+tx(42),42)
        A=arm(s1,*back) ; B=arm(s2,*front)
        L=[*A,*([] if frontlast else B),t,lf,*(B if frontlast else [])]
        return compose(L,None,under=under,over=over)
    dust=lambda x,y,r,a=210: {**disc((x,y),r,hx('d8c8a0',a)),**disc((x-r,y+1),r*0.7,hx('b8a47c',a)),**disc((x+r,y+1),r*0.7,hx('b8a47c',a))}
    leaves=lambda *q: {(x+i,y+j):(g1 if i else g2) for x,y in q for i,j in ((0,0),(1,0),(1,-1),(2,-1))}
    rest1,rest2=((15,40),(12,33)),((50,40),(53,33))
    atk=[fr(-0.06,-0.08,2,rest1,((53,38),(57,28)),mouth=1),
         fr(-0.16,-0.16,2,((14,42),(9,38)),((54,28),(48,12)),mouth=2,over=[leaves((60,16),(8,22))]),
         fr(0.18,0.1,3,((14,38),(8,30)),((60,46),(71,55)),mouth=3,over=[trail((46,40),26,40,96,-28,'e8c88a'),dust(76,60,4),{**line((66,62),(60,60),wine),**line((80,62),(88,60),wine)}]),
         fr(0.2,0.26,3,((14,39),(8,33)),((60,48),(71,57)),mouth=2,over=[dust(78,58,6,170),dust(64,60,4,170),leaves((70,30),(62,38),(80,44),(56,20),(74,20))]),
         fr(0.05,0.04,2,rest1,((55,44),(61,40)),mouth=1)]
    def root(x,h,d): # 地面から突き出す根
        o={}; q=(x,62); n=5
        for i in range(n):
            r=(x+d*(i+1)**1.5*0.55,62-h*(i+1)/n); o.update(stroke(q,r,5-i*0.85,[pk,bl,bm,bk])); q=r
        return o
    red=lambda r,a: ring((32,61),r,hx('ff4a3c',a),0.8,0.13)
    swp=[fr(0,0,4,((17,46),(20,53)),((48,46),(45,53)),eye=1,squash=0.94),
         fr(0,0,6,((16,47),(21,55)),((49,47),(44,55)),eye=1,mouth=1,squash=0.86,shake=1,under=[{**red(34,220),**red(26,130)}],over=[dust(6,61,2),dust(59,61,2),{**spark((29,41),3,hx('ff5a3a')),**spark((35,41),3,hx('ff5a3a'))}]),
         None,None,
         fr(0,0,3,((14,42),(10,37)),((51,42),(55,37)),mouth=1,over=[leaves((2,50),(66,46),(10,56))])]
    R1=[root(3,24,-3),root(-10,18,-3.4),root(-20,10,-2.5),root(61,24,3),root(74,18,3.4),root(84,10,2.5)]
    b=fr(0,0,0,((13,38),(3,40)),((52,38),(62,40)),eye=1,mouth=3)
    swp[2]=compose([*R1],None,under=[b],over=[{**dust(0,61,4),**dust(66,61,4),**dust(-16,61,3),**dust(82,61,3)},leaves((-4,30),(70,28),(12,8),(54,6))])
    b=fr(0,0,1,((13,40),(3,46)),((52,40),(62,46)),eye=1,mouth=2)
    swp[3]=compose([root(1,17,-5),root(-13,12,-5),root(63,17,5),root(77,12,5)],None,under=[b],over=[{**dust(-6,60,5,170),**dust(72,60,5,170),**dust(-22,60,4,150),**dust(88,60,4,150)},leaves((-10,42),(76,40),(4,20),(60,22))])
    seed=lambda x,y,r=2: {**disc((x,y),r+1.6,hx('b8ff9a',120)),**disc((x,y),r,hx('8fe06a')),(x,y):hx('ffffff')}
    def sprout(x,h): return {**stroke((x,61),(x,61-h),1.8,[bl,bm]),**disc((x-2,60-h),1.8,g2),**disc((x+2,59-h),2,g1)}
    call=[fr(-0.05,-0.14,2,((14,36),(12,26)),((51,36),(53,26)),over=[leaves((6,30),(58,34))]),
          fr(0.04,0.14,-1,((13,34),(14,22)),((52,34),(51,22)),mouth=1,squash=1,shake=1,over=[seed(24,24),seed(40,20),seed(34,29),leaves((4,40),(62,36),(8,20))]),
          fr(0.12,0.12,2,((14,40),(8,34)),((56,38),(66,34)),mouth=4,over=[seed(56,20),seed(68,28),seed(78,42),{**line((48,18),(53,19),g1),**line((58,24),(64,26),g1),**line((70,34),(75,38),g1)}]),
          None,
          fr(0,0,2,rest1,rest2,mouth=0)]
    b=fr(0.08,0.06,2,((14,40),(9,34)),((55,42),(64,42)),mouth=2)
    call[3]=compose([sprout(70,7),sprout(83,9)],None,under=[{**ring((70,61),7,hx('b8ff9a',200),0.7,0.3),**ring((83,61),8,hx('b8ff9a',200),0.7,0.3)},b],over=[spark((70,48),2,hx('b8ff9a')),spark((83,46),2,hx('b8ff9a'))])
    return atk,swp,call
def make():
    unit('kishi',kishi()); unit('longbow',longbow()); unit('bishop',bishop()); unit('bishop',bishop(True),'heal'); unit('heavycav',heavycav())
    for n,f in zip(('atk','big','call'),treant()): strip('treant',n,f,176,92,56,26)
