# 魔法使い系(大司祭は trial.py)。杖や呪具を掲げて先を光らせ、振り下ろす。回復は両手を広げる
from parts import *
from trial import U,unit
from senshi import arm
RIM=lambda p,k: '%02x%02x%02x'%p[k][:3]
def staff(head,ax,ay,wood,up,dn): # head=杖の先の絵 / ax,ay=その根元
    hd=move(head,-ax,-ay)
    def f(h,a):
        t=at(h,a,up); q=rot(hd,0,0,a-90) if abs(a-90)>6 else hd; return {**stroke(at(h,a,-dn),t,1.8,wood),**move(q,*t)},at(h,a,up+3)
    return f
def cast(body,st,limb,R=None,col='ffffff',sh=(24,37),head=34,big=0,raise_=(30,30),orbs=None,base=44):
    P=[(-0.03,0,(29,36),90),(-0.1,-1,raise_,97),(0.16,1,(33,34),30),(0.2,2,(33,38),3),(0.05,0,(30,37),80)]; out=[]; hi=hx('ffffff',230)
    for i,(k,sq,h,a) in enumerate(P):
        b=bend(body,base,k,sq,head); w,t=st(h,a); s=(sh[0]+round((base-sh[1])*k),sh[1]+sq); L=[b,w,limb(s,h)]; un=[]; ov=[]
        if i==1: L.insert(0,limb((s[0]-3,s[1]),(17-big*2,33))); ov=[spark(t,4+big,hx(col))]; un=[disc(t,5+big,hx(col,110))]
        r=math.hypot(t[0]-27,t[1]-35)
        if i==2: un=[trail((27,35),r-5-big,r+2,96,32,col)]; ov=[{**disc(t,4+big,hx(col,150)),**ring(t,6+big,hi,0.7),**spark(t,5+big,hx(col))}]
        if i==3: un=[trail((27,35),r-2-big,r+2,46,6,col)]; ov=[{**ring(t,8+big*1.5,hx(col,140),0.6),**spark(t,2,hx(col))}]
        if orbs: L+=orbs(i)
        out.append(compose(L,R,under=un,over=ov))
    return out
def pray(body,st,limb,R=None,sh=(24,37),head=34):
    gn=hx('7df0a0'); out=[]; plus=lambda x,y,c: {**line((x-1,y),(x+1,y),c),**line((x,y-1),(x,y+1),c)}
    def fr(sq,h,a,left=None,front=False,un=(),ov=(),glow=0):
        b=bend(body,44,0,sq,head); w,t=st(h,a); L=[b,w,limb((sh[0],sh[1]+sq),h)]
        if left: l=limb((sh[0]-3,sh[1]+sq),left); L=L+[l] if front else [l]+L
        return compose(L,R,under=un,over=[*ov,*([spark(t,glow,gn)] if glow else [])])
    return [fr(1,(28,38),90,(26,39),True),fr(2,(27,37),90,(24,38),True,ov=[{**disc((24,40),3,hx('d8ffe4',230)),**ring((24,40),5,gn,0.6)}]),
        fr(-1,(35,31),80,(10,31),un=[{**disc((23,31),14,hx('7df0a0',70)),**ring((23,46),13,gn,0.8,0.25)}],ov=[plus(5,26,gn),plus(42,20,gn),plus(8,16,hx('d8ffe4'))],glow=5),
        fr(-1,(35,32),80,(10,32),un=[{**disc((23,31),17,hx('7df0a0',40)),**ring((23,46),16,hx('7df0a0',150),0.6,0.25)}],ov=[plus(4,19,gn),plus(43,13,gn),plus(9,8,gn)],glow=2),
        fr(0,(31,37),88,(17,37))]
def mahou():
    p=U('mahou'); c=core(p); body=cut(c,(16,23,29,35),(16,36,25,46),(26,42,28,46)); return cast(body,staff(cut(c,(30,27,33,30)),31,30,p[31,35],8,7),arm([p[27,38],p[27,39]],p[30,39]),col='ffe27a',raise_=(31,31),head=35)
def hexer():
    p=U('hexer'); c=core(p); body=cut(c,(16,23,25,46),(26,43,27,46)); return cast(body,staff(cut(c,(28,23,33,28)),30,28,p[30,35],8,9),arm([p[27,36],p[24,38]],p[29,36]),col='c77bff',big=0.6)
def healer(heal=False):
    p=U('healer'); c=core(p); body=cut(c,(16,25,27,35),(16,36,26,46),(27,42,28,46)); a=(body,staff(cut(c,(29,24,33,27)),31,27,p[31,35],9,8),arm([p[28,36],hx('c4bfb6')],p[30,36])); return pray(*a) if heal else cast(*a,col='8dffa0',big=0.4)
def archsage():
    p=U('archsage'); R=RIM(p,(22,23)); c=core(p,R); body=cut(c,(14,23,26,46)); body.update(cut(c,(27,43,27,46)));
    for k in [k for k in body if k[0]<17 and k[1]<34]: body.pop(k)
    o1=cut(c,(14,27,16,30)); o2=cut(c,(34,31,37,34)); A=[(0,0,0,0),(8,-13,2,-14),(26,2,12,-6),(33,6,16,4),(4,0,2,0)]
    return cast(body,staff(cut(c,(28,22,32,27)),30,27,p[30,30],7,10),arm([p[26,36],p[26,38]] if not ink(p[26,38]) else [p[26,36]],p[29,34]),R,'a8c8ff',big=2,raise_=(30,30),orbs=lambda i:[move(o1,*A[i][:2]),move(o2,*A[i][2:])])
def archhexer():
    p=U('archhexer'); R=RIM(p,(28,19)); c=core(p,R); t1=cut(c,(12,28,15,31)); rd=cut(c,(32,24,35,27)); t2=cut(c,(35,32,38,35)); sk=cut(c,(26,21,30,24)); body=cut(c,(17,24,27,46),(14,36,16,46))
    for k in [k for k in body if k[0]<=17 and 33<=k[1]<=35]: body.pop(k)
    limb=arm([p[21,36],p[21,38]] if not ink(p[21,38]) else [p[21,36]],p[29,34],2.8); hc=hx('c77bff'); m=lambda q,x,y,cx,cy: move(q,x-cx,y-cy)
    def fr(k,sq,l,r,o,un=(),ov=(),front=False):
        b=bend(body,44,k,sq,34); x=round(7*k); A,B=limb((20+x,37+sq),l),limb((26+x,37+sq),r); return compose([*([b,A,B] if front else [A,b,B]),m(t1,*o[0],13,29),m(rd,*o[1],33,25),m(t2,*o[2],36,33),m(sk,*o[3],28,22)],R,under=un,over=ov)
    T=(47,33)
    return [fr(0,0,(14,32),(32,32),[(12,26),(34,22),(38,31),(28,19)]),
            fr(-0.08,-1,(16,26),(30,26),[(14,17),(32,15),(38,22),(23,12)],un=[disc((23,17),13,hx('c77bff',70)),ring((23,17),13,hc,0.7)],ov=[spark((23,19),4,hc)]),
            fr(0.18,2,(31,38),(35,34),[(43,26),(48,32),(43,39),(40,32)],un=[trail((26,36),16,27,118,0,'c77bff')],ov=[{**ring(T,9,hx('ffffff',220),0.7),**spark(T,6,hc)}],front=True),
            fr(0.22,3,(32,40),(35,38),[(50,22),(55,33),(49,43),(42,33)],un=[disc(T,10,hx('c77bff',60))],ov=[ring(T,14,hx('c77bff',150),0.6)],front=True),
            fr(0.04,0,(15,35),(32,35),[(16,27),(36,25),(39,34),(29,20)])]
def arcanist():
    p=U('arcanist'); c=core(p); body=cut(c,(16,26,26,46),(27,43,27,46)); book=cut(c,(28,34,34,38)); cr=cut(c,(29,26,34,31)); limb=arm([p[25,36],p[25,38]],p[23,33]); hc=hx('8fd8ff'); wh=hx('f4f4f4')
    def fr(k,sq,bx,by,cx,cy,un=(),ov=(),turn=0,left=None):
        b=bend(body,44,k,sq,34); x=round(7*k); q=rot(book,31,36,turn) if turn else book; L=[b,move(q,bx,by),limb((24+x,37+sq),(28+bx,38+by)),move(cr,cx,cy)]
        if left: L.insert(1 if left[0]>22 else 0,limb((21+x,37+sq),left))
        return compose(L,None,under=un,over=ov)
    pages=lambda x,y:{**line((x,y),(x+3,y-3),wh),**line((x+5,y-1),(x+7,y-5),wh)}
    return [fr(0,0,0,0,0,-2),fr(-0.08,1,-2,0,-6,-12,un=[disc((26,16),7,hx('8fd8ff',110))],ov=[spark((26,16),5,hc),pages(28,31)],left=(17,30)),
            fr(0.16,1,2,0,13,4,un=[{(x,y):hx('8fd8ff',120) for x in range(30,43) for y in range(31,35)}],ov=[{**ring((45,32),7,hx('ffffff',220),0.7),**spark((45,32),6,hc)}],left=(38,33)),
            fr(0.2,2,2,1,20,5,ov=[ring((51,33),10,hx('8fd8ff',140),0.6)],left=(37,36)),fr(0.04,0,1,0,4,-3)]
def make():
    for f in (mahou,hexer,archhexer,healer,arcanist,archsage): unit(f.__name__,f())
    unit('healer',healer(True),'heal')
