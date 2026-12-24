# 道化師系と、呼び出される動物。玉・カード・鞭など、持っている道具で攻撃する
from parts import *
from trial import U,unit
from senshi import arm
from yari import jab
from mahou import RIM
F=lambda n: load(os.path.join(ROOT,'images','foes',n+'.png'))
def put(px,cx,cy,x,y,a=0): return move(rot(px,cx,cy,a) if a else px,x-cx,y-cy)
def doukeshi():
    p=U('doukeshi'); c=core(p); b1=cut(c,(28,21,30,23)); b2=cut(c,(32,25,34,27)); b3=cut(c,(30,31,32,33)); body=cut(c,(16,24,27,30),(16,31,26,46)); red=p[21,37]; bl=p[24,37]; A=arm([bl,p[25,38]],hx('f2c9a4'),2.4); B=arm([red],p[16,36],2.4)
    def fr(k,sq,l,r,P,ov=(),un=()): b=bend(body,43,k,sq,34); x=round(7*k); a=A((25+x,36+sq),r); return compose([B((21+x,36+sq),l),*([a,b] if r[0]<20 else [b,a]),*[put(q,*o,*z) for q,o,z in zip((b1,b2,b3),((29,22),(33,26),(31,32)),P)]],None,under=un,over=ov)
    return [fr(-0.04,0,(16,34),(30,34),[(17,29),(24,17),(32,30)]),fr(-0.2,1,(15,33),(17,26),[(14,29),(34,16),(16,22)]),
        fr(0.28,2,(16,38),(36,33),[(14,34),(28,14),(41,32)],[{**line((26,28),(36,31),hx('ff8a80',200)),**line((24,32),(35,33),hx('ffffff',170)),**ring((41,32),5,hx('ffffff',200),0.6)}]),
        fr(0.32,3,(17,40),(35,38),[(16,36),(22,17),(54,33)],[line((42,33),(50,33),hx('ff8a80',140))]),fr(0.06,1,(17,36),(31,36),[(18,32),(20,20),(32,33)])]
def ferret():
    p=U('ferret'); c=core(p); f=cut(c,(31,31,34,38)); body=rest(c,cut(c,(30,30,36,40))); gr,gd=p[25,36],p[24,36]; big=cut(c,(13,27,17,36),(18,28,19,30),(18,34,19,36)); limb=arm([gr,gd],hx('efc9a3'),2.4)
    def fr(k,sq,h,z,ov=(),hop=0):
        b=bend(body,43,k,sq,35); x=round(6*k); return compose([b,limb((28+x,37+sq),h),put(f,33,35,*z)],over=ov)
    return [fr(-0.03,0,(31,38),(33,33)),fr(-0.16,2,(27,38),(29,36,12)),
        fr(0.24,1,(36,34),(46,31,-62),[{**line((36,28),(42,29),hx('ffffff',190)),**line((35,34),(41,34),hx('ffffff',150))},jab((51,31),6,'ffffff',2)]),
        fr(0.26,2,(36,37),(52,35,-84),[{**line((41,36),(47,36),hx('ffffff',110)),**line((57,31),(60,28),hx('ffffff',180)),**line((58,38),(61,41),hx('ffffff',180))}]),fr(0.05,1,(32,37),(36,33,-15))]
def ringmaster():
    p=U('ringmaster'); R=RIM(p,(20,20)); c=core(p,R); body=cut(c,(13,20,25,46)); w=p[30,28]; limb=arm([p[25,36],p[16,38]],hx('f9c298'),2.8); wd=hx('b87a4a')
    def whip(pts): # なめらかな線にする
        o={}; n=len(pts)-1
        for i in range(n):
            a,b,c2,d=pts[max(0,i-1)],pts[i],pts[i+1],pts[min(n,i+2)]
            for j in range(24):
                t=j/24; q=[0.5*(2*b[m]+(c2[m]-a[m])*t+(2*a[m]-5*b[m]+4*c2[m]-d[m])*t*t+(3*b[m]-a[m]-3*c2[m]+d[m])*t**3) for m in (0,1)]; o[round(q[0]),round(q[1])]=w if i<n-1 else wd
                if i<1: o[round(q[0]),round(q[1])+1]=w
        return o
    def fr(k,sq,h,pts,ov=(),front=True): b=bend(body,43,k,sq,34); W=[whip([h]+pts),limb((23+round(6*k),37+sq),h)]; return compose([b]+W if front else W+[b],R,over=ov)
    g=hx('ffe27a')
    return [fr(-0.03,0,(28,33),[(32,27),(37,26),(39,31),(34,33),(33,37)]),fr(-0.18,1,(25,25),[(19,15),(8,12),(-2,17),(-5,26),(1,31),(6,27)],front=False),
        fr(0.26,2,(35,34),[(43,29),(52,31),(60,35),(68,33)],[{**spark((69,33),6,g),**line((64,26),(67,29),g),**line((64,40),(67,37),g)},ring((69,33),5,hx('ffffff',200),0.6)]),
        fr(0.3,3,(35,38),[(43,42),(51,38),(58,41),(64,37),(67,41)],[ring((66,35),8,hx('ffe27a',120),0.6)]),fr(0.06,1,(30,36),[(36,38),(41,34),(38,29),(33,31)])]
def trickster():
    p=U('trickster'); c=core(p); K=[(cut(c,(27,25,30,29)),(28.5,27)),(cut(c,(31,27,34,31)),(32.5,29)),(cut(c,(33,32,36,36)),(34.5,34))]; body=cut(c,(15,25,26,30),(15,31,25,46)); limb=arm([p[24,37],p[25,38]],hx('ececec'),2.4); st=lambda x,y,n,a: line((x-n,y),(x-5,y),hx('ffffff',a))
    for q in list(body):
        if q[0]>=25 and q[1]<28: body.pop(q)
    def fr(k,sq,h,Z,ov=(),un=()): b=bend(body,43,k,sq,34); a=limb((23+round(6*k),37+sq),h); C=[put(q,*o,*z) for (q,o),z in zip(K,Z)]; return compose([a,b,*C] if h[0]<20 else [b,*C,a],under=un,over=ov)
    return [fr(-0.03,0,(29,35),[(28,28,22),(32,29,0),(35,32,-24)]),fr(-0.2,1,(16,28),[(9,24,50),(13,20,20),(19,20,-10)],[spark((14,15),3,hx('ff9aa0'))]),
        fr(0.28,2,(35,35),[(46,26,-70),(52,34,-90),(46,42,-110)],un=[st(46,26,20,200),st(52,34,18,200),st(46,42,20,200)]),
        fr(0.32,3,(35,38),[(58,21,-160),(66,33,-190),(58,46,-220)],un=[st(58,21,16,120),st(66,33,16,120),st(58,46,16,120)]),fr(0.06,1,(30,36),[(29,29,18),(33,29,0),(36,32,-20)])]
def illusionist():
    p=U('illusionist'); R=RIM(p,(24,22)); c=core(p,R); s1=cut(c,(12,28,19,45)); s2=cut(c,(29,31,37,45),(33,28,36,30)); body=cut(c,(20,24,28,46),(19,29,19,29)); orb=cut(c,(29,27,32,30)); gy=p[15,38]; limb=arm([p[22,41],p[27,43]],hx('f6ecdc'),2.6)
    s1={k:v for k,v in s1.items() if k[0]<=18}
    for q in ((15,34),(17,34)): s1[q]=hx('ffffff')
    def sh(px,cx,x,y,k=0,sy=1,eye=None): # 影。k=前へ傾ける / sy=縦に伸ばす
        o={}
        for y2 in range(int(46-22*sy),47):
            for x2 in range(cx-14,cx+15):
                q=(x2,round(46-(46-y2)/sy))
                if q in px: v=px[q]; o[x2+x+round((46-y2)*k),y2+y]=eye if eye and v[:3]==(255,255,255) or eye and min(v[:3])>225 else v
        return o
    rd=hx('ff5a6a')
    def claw(x,y,a): return {**stroke((x-8,y+3),(x,y),3,gy),**{k:v for d in (-4,0,4) for k,v in stroke((x,y+d*0.5),(x+5,y+d),1.3,gy).items()}}
    def fr(k,A,B,l,r,o,ex=(),ov=(),un=(),front=False):
        b=bend(body,44,k,0,34); x=round(7*k); H=[limb((22+x,38),l),limb((26+x,38),r)]; S=[sh(s1,15,*A),sh(s2,33,*B)]; return compose([*([] if front else S),b,*H,*(S if front else []),*ex,move(orb,o[0]-30,o[1]-28)],R,under=un,over=ov)
    pu=lambda a: hx('8a5ac8',a)
    return [fr(0,(-1,0,-0.05,1.05),(1,0,0.05,1.05),(19,36),(30,36),(31,25)),
        fr(0,(-5,0,-0.12,1.4,rd),(5,0,0.12,1.4,rd),(16,29),(32,29),(24,14),ov=[spark((24,14),6,hx('ffe27a'))],un=[disc((24,14),8,pu(110))]),
        fr(0.18,(18,0,0.3,1.1,rd),(16,0,0.32,1.2,rd),(33,36),(36,33),(40,18),[claw(65,33,0)],[{**line((56,22),(70,34),hx('ffffff',220)),**line((61,20),(74,31),hx('ffffff',220)),**line((52,26),(65,38),hx('ffffff',220))}],[{**line((4,34),(20,34),pu(170)),**line((0,40),(18,40),pu(130))}],True),
        fr(0.2,(20,0,0.18,1,rd),(20,0,0.2,1,rd),(33,39),(36,37),(42,22),[claw(66,40,0)],[{**line((60,28),(72,42),pu(150)),**line((65,26),(75,38),pu(150))}],front=True),
        fr(0.04,(4,0,0.05,0.95),(5,0,0.05,0.95),(20,38),(31,37),(33,25))]
def pet_ferret():
    p=F('pet_ferret'); c=core(p); b=cut(c,(15,36,33,43)); o,d=p[22,41],p[19,45]; w=hx('f8f4ec')
    def fr(a,x,y,legs,st=1,ov=()): # legs=足先のずれ
        q={}
        for (i,j),v in b.items():
            for z in ((0,) if st<=1 else (0,1)): q[round(24+(i-24)*st)+z*(st>1),j]=v
        q=move(rot(q,18,42,a) if a else q,x,y); t=math.radians(a); L=[]
        for bx,lx in zip((19,22,25,28),legs): X=24+(bx-24)*st; r=(18+(X-18)*math.cos(t)+x,42-(X-18)*math.sin(t)+y+1); L.append({**stroke(r,(bx+x+lx[0],lx[1]),1.3,o),(round(bx+x+lx[0]),lx[1]):d,(round(bx+x+lx[0])+1,lx[1]):d})
        return compose(L+[q],over=ov)
    G=45
    return [fr(0,-1,0,[(0,G)]*4),fr(-4,-5,2,[(-1,G),(0,G),(2,G),(3,G)],0.9),fr(14,9,-4,[(-6,44),(-5,45),(6,36),(8,38)],1.12,[{**line((36,26),(43,30),w),**line((35,38),(42,35),w),**line((-2,40),(8,40),hx('ffffff',160))},jab((45,32),6,'ffffff',2)]),
        fr(-6,13,0,[(-4,43),(-3,44),(3,G),(5,G)],1.05,[{**line((50,38),(54,36),hx('ffffff',150)),**line((50,45),(54,46),hx('ffffff',150))}]),fr(0,4,0,[(-1,G),(1,G),(-1,G),(1,G)])]
def pet_lion():
    p=F('pet_lion'); c=core(p); hd={k:v for k,v in c.items() if k[0]>=27 and k[1]<40 or k[0]>=23 and k[1]<31 or k[0]>=24 and k[1]<37}; body=cut(rest(c,hd),(11,26,30,39)); l1,l2,l3=p[14,42],p[15,42],hx('6e4530'); bd=p[20,37]
    for y in range(32,40):
        for x in range(23,31): body.setdefault((x,y),bd)
    def leg(r,h): return {**stroke(r,h,3,[l1,l2,l3]),**stroke((h[0]-1,h[1]),(h[0]+2,h[1]),2,l3)}
    def head(x,y,a,mouth):
        h=dict(hd)
        if mouth:
            for i in range(31,38):
                for j in range(33,34+mouth): h[i,j]=hx('6a1f2a')
            for i in (32,36): h[i,33]=hx('f8f4ec'); h[i,33+mouth]=hx('f8f4ec')
        return move(rot(h,27,35,a) if a else h,x,y)
    def fr(a,x,y,H,L,ov=(),un=()):
        M=lambda q: (14+(q[0]-14)*math.cos(math.radians(a))+(q[1]-38)*math.sin(math.radians(a))+x,38-(q[0]-14)*math.sin(math.radians(a))+(q[1]-38)*math.cos(math.radians(a))+y)
        b=move(rot(body,14,38,a) if a else body,x,y); q=M((27,35)); r=[M((15,38)),M((19,38)),M((24,38)),M((28,38))]; return compose([leg(r[1],L[1]),leg(r[3],L[3]),b,leg(r[0],L[0]),leg(r[2],L[2]),head(q[0]-27+H[0],q[1]-35+H[1],H[2],H[3])],over=ov,under=un)
    G=45; w=hx('ffffff',225)
    return [fr(0,-1,1,(0,1,4,0),[(14,G),(19,G),(24,G),(29,G)]),fr(12,-3,1,(-2,0,14,3),[(11,G),(16,G),(23,G),(29,G)]),
        fr(16,7,-1,(3,2,-12,4),[(12,G),(17,G),(46,35),(38,42)],[{**line((50,18),(56,38),w),**line((55,18),(61,38),w),**line((60,19),(65,37),w),**line((51,18),(57,38),w),**line((56,18),(62,38),w)}],[{**disc((4,45),2,hx('e8dcc0',190)),**line((-6,34),(4,34),hx('ffffff',150))}]),
        fr(2,9,1,(3,3,-8,2),[(16,G),(21,G),(40,G),(36,G)],[{**line((56,30),(60,42),hx('ffffff',130)),**line((61,30),(65,42),hx('ffffff',130)),**disc((46,46),2,hx('e8dcc0',180))}]),fr(0,3,0,(0,0,0,0),[(17,G),(21,G),(28,G),(32,G)])]
def make():
    for f in (doukeshi,ferret,ringmaster,trickster,illusionist,pet_ferret,pet_lion): unit(f.__name__,f())
