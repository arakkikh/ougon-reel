# 槍兵系。腰を落として、槍を引いてから突く。略奪者は槍を投げる
from parts import *
from trial import U,unit
from senshi import arm
def pole(cols,head,front=11,back=9,w=1.8):
    def f(h,a,fr=front,bk=back): t=at(h,a,fr); return {**stroke(at(h,a,-bk),t,w,cols),**head(t,a)}
    return f
def point(cols,n=5,w=3.4,neck=None): # 槍の穂先
    return lambda t,a: {**(stroke(at(t,a,-2),t,2.4,neck) if neck else {}),**stroke(t,at(t,a,n),w,cols,n*0.6)}
def axe(cols): # 槍と斧が一緒になった穂先
    return lambda t,a: {**stroke(at(t,a-90,1),at(t,a-90,4.4),5,cols[::-1],0),**stroke(at(t,a,-2),at(t,a,5),2.4,cols,3)}
def hook(cols,neck): # 三日月の形の刃
    def f(t,a):
        m=at(t,a,3); hole=disc(at(at(m,a-90,1.6),a,0.6),1.5,INK); o=disc(m,3.7,cols[0]); lo=disc(at(at(m,a,-1.6),a-90,1.4),2.8,cols[1]); o.update({k:v for k,v in lo.items() if k in o}); o.update(hole)
        for d in (2.8,3.8): o.pop(tuple(map(round,at(at(m,a-90,d),a,0.8))),None)
        o.update(stroke(at(t,a,-2),t,2.4,neck)); return o
    return f
def fork(cols,neck,s=1): # 三つ又
    def f(t,a):
        o=stroke(at(t,a+90,3.4*s),at(t,a-90,3.4*s),1.8,cols[1]); o.update(stroke(t,at(t,a,6*s),1.8,cols,2))
        for d in (1,-1): q=at(t,a+90*d,3.4*s); o.update(stroke(q,at(q,a+14*d,4.6*s),1.7,cols[0],2))
        o.update(stroke(at(t,a,-2),t,2.4,neck)); return o
    return f
def jab(p,n,col,h=3): # 突きの光。先がとがった形
    o={}
    n=int(n)
    for i in range(n):
        q=round(h*(1-i/n)*min(1,(i+2)/4))
        for y in range(-q,q+1): o[round(p[0])+i,round(p[1])+y]=hx('ffffff',235) if abs(y)<=q//2 and i>n*0.35 else hx(col,200 if i>n*0.3 else 120)
    return o
def thrust(body,wp,limb,R=None,col='ffffff',sh=(23,37),base=43,head=34,big=0,tip=16,fx=()):
    P=[(-0.05,0,(28,37),28),(-0.18,2,(19,39),5),(0.32,2,(34,37),0),(0.36,3,(35,38),-3),(0.1,1,(29,37),22)]; out=[]
    for i,(k,sq,h,a) in enumerate(P):
        b=bend(body,base,k,sq,head); s=(sh[0]+round((base-sh[1])*k),sh[1]+sq); h2=at(h,a,-6); e=at(h,a,tip); ov=[]
        if i==2: ov=[jab((e[0]+2,e[1]),7+big*4,col,1.5+big)]+([{**line((e[0]-12,e[1]-6),(e[0]+3,e[1]-6),hx(col,180)),**line((e[0]-10,e[1]+6),(e[0]+5,e[1]+6),hx(col,180))}] if big else [])
        if i==3: ov=[{**line((e[0]-10,e[1]-6),(e[0]-1,e[1]-6),hx(col,130)),**line((e[0]-8,e[1]+6),(e[0]+1,e[1]+6),hx(col,130))}]
        out.append(compose([b,limb((s[0]-4,s[1]),h2),wp(h,a),limb(s,h)],R,under=fx[i] if fx else (),over=ov))
    return out
def yari():
    p=U('yari'); c=core(p); body=cut(c,(16,27,24,46)); W,B=p[35,29],p[35,31]
    return thrust(body,pole(p[31,34],point([W,B],4.5),10,8,2.2),arm([p[20,36]],p[22,34],2.4),tip=14)
def halberd():
    p=U('halberd'); c=core(p); body=cut(c,(16,27,27,34),(16,35,26,46)); W,B=p[31,22],p[32,22]
    return thrust(body,pole(p[32,30],axe([W,B]),12,10,1.8),arm([p[24,36]],p[29,36],2.4),col='ffd8a8',big=0.5,tip=17)
def konoe():
    p=U('konoe'); R='%02x%02x%02x'%p[20,23][:3]; c=core(p,R); body=cut(c,(12,23,26,46)); W,B=p[37,23],p[38,24]
    return thrust(body,pole([p[31,33],p[32,31]],point([W,B],6,4,p[36,26]),13,10),arm([p[21,37],p[24,38]],p[22,34],2.8),R,'8fb8ff',big=2,tip=19)
def muhou():
    p=U('muhou'); R='%02x%02x%02x'%p[21,26][:3]; c=core(p,R); body=cut(c,(13,26,26,46)); W,B=p[35,23],p[37,26]
    return thrust(body,pole([p[30,32],p[31,33]] if not ink(p[31,33]) else p[30,32],hook([W,B],p[34,27]),12,10),arm([p[21,36],p[21,38]],p[27,35],2.8),R,'ff8a70',big=2,tip=20)
def abysspear():
    p=U('abysspear'); c=core(p); body=cut(c,(14,24,25,46),(26,30,26,31)); W,B=p[35,22],p[34,24]
    return thrust(body,pole([p[31,31],p[32,31]],fork([W,B],p[35,26],0.8),12,10),arm([p[21,36],p[24,38]],p[26,36],2.6),col='7fe8dc',big=0.5,tip=18,head=33)
def abysslord():
    p=U('abysslord'); R='%02x%02x%02x'%p[13,38][:3]; c=core(p,R); body=cut(c,(13,24,28,46)); W,B=p[31,18],p[32,19]; r=lambda n,al:{**ring((23,46),n,hx(R,al),0.6,0.3)}
    return thrust(body,pole(p[31,30],fork([W,B],B,1.1),13,11,2),arm([p[21,37],p[24,40]],p[20,36],2.8),R,R,big=2,tip=20,base=44,fx=[(),[r(12,200)],[r(17,150)],[r(21,90)],()])
def raider():
    p=U('raider'); c=core(p); body=cut(c,(13,26,26,46)); W,B=p[34,26],p[36,28]; wp=pole(p[33,29],point([W,B],5,3.8),9,9,2); limb=arm([p[20,38]],p[24,33],2.6)
    def fr(k,sq,h,a=None,fly=None,over=(),front=True):
        b=bend(body,43,k,sq,34); s=(25+round(6*k),36+sq); L=[limb(s,h)]; 
        if a is not None: L=[wp(h,a)]+L
        L=[b]+L if front else L+[b]
        if fly: L.append(wp(*fly))
        return compose(L,over=over)
    return [fr(-0.05,0,(28,31),18),fr(-0.24,1,(17,26),12,front=False),
            fr(0.3,2,(35,33),None,((49,33),-2),[{**line((27,31),(39,31),hx('ffffff',190)),**line((24,35),(37,35),hx('ffffff',130))}]),
            fr(0.34,3,(34,40),None,((61,35),-6),[{**line((38,32),(51,33),hx('ffffff',130)),**line((40,36),(52,37),hx('ffffff',80))}]),
            fr(0.04,1,(28,33),36)]
def make():
    for f in (yari,halberd,konoe,raider,muhou,abysspear,abysslord): unit(f.__name__,f())
