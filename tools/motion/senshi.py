# 戦士系(騎士は trial.py)。剣を振りかぶって、振り下ろす
from parts import *
from trial import U,unit
def sword(cols,guard,hilt,L=11,w=3.4,curve=0,wide=0,notch=None,gl=2.4):
    # 剣。curve=反り / wide=先の方が太い / notch=刃のギザギザの色
    def f(h,a):
        o=stroke(at(h,a,-2),at(h,a,2),1.6,hilt); g=at(h,a,2.4); m=at(h,a,2.5+L*0.5)
        o.update(stroke(at(h,a,3),m,w,cols)); o.update(stroke(m,at(m,a+curve,L*0.55),w+wide,cols,2.5))
        if notch:
            for i in range(4): x,y=at(at(h,a,4.5+i*L*0.24),a-90,w/2+0.9); o[round(x),round(y)]=notch
        o.update(stroke(at(g,a+90,gl),at(g,a-90,gl),1.6,guard)); return o
    return f
def arm(cols,skin,w=2.6):
    def f(s,h):
        d=math.hypot(h[0]-s[0],h[1]-s[1]) or 1; q=(h[0]-(h[0]-s[0])/d,h[1]-(h[1]-s[1])/d); return {**stroke(s,q,w,cols),**disc(h,1.2,skin)}
    return f
def slash(body,wp,limb,R=None,col='ffffff',sh=(25,37),base=43,head=35,L=11,big=0,hold=None,far=None,poses=None,fx=()):
    # hold=体の前に持つ物(盾など) / far=奥の手 / big=軌跡の大きさ(星が多いほど大きい)
    c=(28,35); r=L+9; P=poses or [(-0.08,0,(28,35),88,1),(-0.16,1,(27,27),142,0),(0.26,2,(33,37),-8,1),(0.3,3,(32,40),-34,1),(0.1,1,(31,38),42,1)]
    T={2:trail(c,r-4-big*2,r+big,60+big*22,-5,col),3:trail(c,r-1-big*2,r+big,20+big*14,-32,col)}; out=[]
    for i,(k,sq,h,a,front) in enumerate(P):
        b=bend(body,base,k,sq,head); s=(sh[0]+round((base-sh[1])*k),sh[1]+sq); l=[]
        if far: l+=far(i,k,sq)
        l+=[b,limb(s,h),wp(h,a)] if front else [wp(h,a),limb(s,h),b]
        if hold: l+=hold(i,k,sq)
        out.append(compose(l,R,over=[T[i]] if i in T else [],under=fx[i] if fx else ()))
    return out
def pick(p,*boxes): return cut(p,*boxes)
def senshi():
    p=U('senshi'); c=core(p); w=cut(c,(28,24,34,41),(27,34,27,40),(26,36,26,38)); s=cut(c,(17,38,21,43)); body=rest(c,w,s)
    for y in range(38,43): body[21,y]=p[22,39]
    wp=sword([p[29,32],p[30,31] if not ink(p[30,31]) else hx('a3b5d6')],p[26,36],p[27,38],9,3,8); return slash(body,wp,arm([p[22,39],p[25,39]],p[23,35]),L=9,hold=lambda i,k,q:[move(s,(0,-1,2,2,1)[i],(0,1,1,2,1)[i])])
def heishi():
    p=U('heishi'); c=core(p); s=cut(c,(26,34,34,45)); body=cut(c,(17,27,25,46)); g=p[27,32]
    wp=sword([p[30,32],p[30,33]],g,g,11,2.6); return slash(body,wp,arm([p[20,37],p[25,37]],p[22,34]),col='bcd0ff',L=11,big=0.5,sh=(24,37),hold=lambda i,k,q:[move(s,(0,2,-5,-6,-2)[i],(0,-1,2,2,1)[i])])
def kaizoku():
    p=U('kaizoku'); c=core(p); w=cut(c,(28,22,36,36),(27,34,27,36)); body=rest(c,w)
    wp=sword([p[31,26],p[32,27],p[33,28]],p[29,31],p[29,32],10,3.2,14,1); return slash(body,wp,arm([p[23,37]],p[28,33],2.4),col='ffd0b0',L=11,big=0.5,sh=(25,37))
def kaizokuou():
    R='ff8a70'; p=U('kaizokuou'); R='%02x%02x%02x'%p[21,25][:3]; c=core(p,R); w=cut(c,(29,23,38,38),(28,32,28,37)); w2=cut(c,(11,34,17,44),(18,35,18,38)); body=rest(c,w,w2); red,rd=p[20,36],p[20,38]; skin=p[23,34]
    mk=lambda: sword([p[32,28],p[33,28],p[34,28]],p[30,32],p[25,40] if (25,40) in p else p[30,32],12,3.4,14,1); wp=mk(); limb=arm([red,rd],skin,2.8); out=[]
    def fr(k,sq,h1,a1,h2,a2,first,tr=(),un=()): # 1=手前の右手 2=奥の左手
        b=bend(body,43,k,sq,34); x=lambda y: round((43-y)*k); s1=(26+x(36),36+sq); s2=(20+x(37),37+sq)
        A=[limb(s1,h1),wp(h1,a1)]; B=[wp(h2,a2),limb(s2,h2)]
        return compose(B+[b]+A if first else [wp(h1,a1),limb(s1,h1),b]+B[::-1],R,over=list(tr),under=un)
    return [fr(-0.06,0,(30,32),80,(15,33),110,1),
            fr(0.12,1,(27,26),140,(33,38),-6,0,[trail((26,36),17,23,70,-4,R)]), # 1回目: 左手の剣
            fr(0.28,2,(34,37),-8,(14,38),200,1,[trail((28,35),15,25,130,-5,R)]),  # 2回目: 右手の剣
            fr(0.32,3,(33,41),-38,(13,36),190,1,[trail((28,35),19,25,66,-36,R)]),
            fr(0.1,1,(31,37),42,(15,38),150,1)]
def gravekeep():
    p=U('gravekeep'); c=core(p); body=cut(c,(15,27,28,46)); body={k:v for k,v in body.items() if not(k[0]>=28 and 35<=k[1]<=38)}; wd=p[32,35]; m1,m2,m3=p[31,42],p[32,42],p[34,42]
    def wp(h,a,back=3): # 円匙。a の向きに、すくう所がある
        o=stroke(at(h,a,-back),at(h,a,8),1.7,wd); e=at(h,a,-back); o.update(stroke(at(e,a+90,2.2),at(e,a-90,2.2),1.6,wd)); o.update(stroke(at(h,a,8),at(h,a,14),4.4,[m1,m2,m3],1.6)); return o
    return slash(body,wp,arm([p[24,37],p[21,38]],p[31,36]),col='d8c8ff',L=12,big=0.5,poses=[(-0.05,0,(32,34),62,1),(-0.14,1,(27,28),138,0),(0.26,2,(33,37),-10,1),(0.3,3,(32,40),-34,1),(0.08,1,(32,37),30,1)])
def deathknight():
    p=U('deathknight'); R='%02x%02x%02x'%p[13,38][:3]; c=core(p,R); w=cut(c,(28,22,36,39)); body=rest(c,w); d=p[24,37]; g=p[29,29]
    wp=sword([g,p[31,30],p[32,30]],d if not ink(d) else hx('4a4656'),p[30,36],13,3.6,0,0.6,p[32,30]); f=lambda *q:{**disc(q[:2],q[2],hx('b4e680',150))}
    return slash(body,wp,arm([p[20,36],d],p[29,37],2.8),R,'b4e680',L=13,big=2,sh=(25,37),fx=[(),[{**ring((22,45),11,hx('b4e680',170),0.6,0.3)}],[f(40,29,1),f(45,34,1)],[f(47,38,1),f(43,30,0.5)],()])
def make():
    for f in (senshi,heishi,kaizoku,kaizokuou,gravekeep,deathknight): unit(f.__name__,f())
