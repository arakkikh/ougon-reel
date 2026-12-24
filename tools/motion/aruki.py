# 歩く動き(全員分)。4コマ: 0=右足が前 1=すれ違い 2=左足が前 3=すれ違い。胴と顔は元の絵のまま、足・すそ・腕と武器・マントを動かす
from parts import *
from trial import U,unit
from jester import F
from kyouteki import big
from collections import Counter
GAIT=((1,0),(0,0),(-1,0),(0.2,1)) # 1本の足の動き(前後の位置, 上げる量)。反対の足は2コマずらす
BOB=(0,-1,0,-1); SW=(1,0,-1,0)
def dark(v): return max(v[:3])<0x3a
def core(px,rim=None): # 縁取りと外の黒い線をはがす。少し明るい黒の線も見分ける
    if rim: px={k:v for k,v in px.items() if v[:3]!=hx(rim)[:3]}
    return {k:v for k,v in px.items() if not(dark(v) and any((k[0]+i,k[1]+j) not in px for i,j in N4))}
def rimof(p): # いちばん外の線が黒でなければ、それが縁取りの色
    n=Counter(v[:3] for k,v in p.items() if any((k[0]+i,k[1]+j) not in p for i,j in N4)); col,m=n.most_common(1)[0]
    return None if max(col)<0x3a else '%02x%02x%02x'%col
def warp(px,f): # 各点が元の絵のどこから来るかを f(x,y)=(dx,dy) で決めて描き直す(すき間ができない)
    if not px: return {}
    xs=[x for x,_ in px]; ys=[y for _,y in px]; o={}
    for y in range(min(ys)-8,max(ys)+9):
        for x in range(min(xs)-8,max(xs)+9):
            dx,dy=f(x,y); k=(x-round(dx),y-round(dy))
            if k in px: o[x,y]=px[k]
    return o
def leg(c,box,D,up,top=2): # 元の絵の足を、付け根を止めたまま振る。上は胴に隠れる分だけ伸ばす
    a,y0,b,y1=box; q=cut(c,(a,y0,b,y1)); o={}
    for (x,y),v in q.items():
        o[x+round(D*(y-y0+1)/(y1-y0+1)),y-up]=v
        if y==y0:
            for j in range(1,top+up+1): o.setdefault((x,y-up-j),v)
    return o
def upper(xw,yh,xc,yc,hip,s=1,wing=0,lean_=0.09,ground=False):
    # 胴より上の動き。ground=武器の先が地面に届くので、地面より下へは動かさない。xw から前=腕と武器 / xc から後ろ=マントや翼
    def g(i):
        def f(x,y):
            dx=round(max(0,hip-max(y,hip-10*s))*lean_); dy=BOB[i]
            if xw is not None and x>=xw: q=round((x-xw+3)*0.11*SW[i]); dy+=min(0,q) if ground else q; dx+=round((yh-y)*0.07*SW[i])
            if xc is not None and x<=xc:
                if wing: dy+=round((xc-x)*0.3*(1,0.3,-0.6,0)[i])
                elif y>yc: dx-=round(min(1,(y-yc)/(6*s))*(1,2,1,0)[i]*s)
            return dx,dy
        return f
    return g
def touch(c,xw): return xw is not None and max(y for x,y in c if x>=xw)>=max(y for _,y in c)-1
def biped(p,A,B,y0,xw=None,xc=None,yh=37,yc=36,S=3,wing=0,up=2,step=False,y1=None,s=1,lean_=0.09):
    R=rimof(p); c=core(p,R); L=[]; low=y1 or max(y for (x,y) in c if A[0]<=x<=B[1]); boxes=[(A[0],y0,A[1],low),(B[0],y0,B[1],low)]
    body=rest(c,*[cut(c,b) for b in boxes]); row={x:c[x,y0] for x in range(A[0],B[1]+1) if (x,y0) in c and not ink(c[x,y0])}; hip={(x,y0-1):row[min(row,key=lambda q:abs(q-x))] for x in range(min(row),max(row)+1)} if row else {}; g=upper(xw,yh,xc,yc,y0,s,wing,lean_,touch(c,xw)); mid=(A[0]+B[1])/2; out=[]
    for i in range(4):
        ls=[]
        for j,b in enumerate(boxes):
            pos,lift=GAIT[(i+2*j)%4]; own=(b[0]+b[2])/2; to=(0 if step else mid-own)+pos*S; ls.append(leg(c,b,to,up*lift))
        if i in(1,2): ls.reverse()
        q=warp(body,g(i)); f=compose([*ls,q],R); y=y0+BOB[i]
        for (x,_),v in hip.items():
            if (x,y) not in q and (x,y-1) in q and any((x,y) in l for l in ls): f[x,y]=v # 胴と足の間の黒い線を消してつなぐ
        out.append(f)
    return out
def robe(p,cx,belt,xw=None,xc=None,yh=36,shoe='6a4630',half=4,G=45,s=1,twin=False):
    # すその長い服。すそを揺らし、下から靴をのぞかせる
    R=rimof(p); c=core(p,R); feet=[]; g=upper(xw,yh,None if twin else xc,38,G,s,0,0.05,touch(c,xw)); sh=[hx(shoe),tuple(int(v*0.75) for v in hx(shoe)[:3])+(255,)]; out=[]
    for i in range(4):
        def f(x,y,i=i):
            dx,dy=g(i)(x,y); inside=(xc is None or x>xc) and (xw is None or x<xw)
            if inside and y>belt: dx+=round((y-belt)/(G-belt)*(1.4,0,-1.4,0)[i]*s)
            if twin and (x<=xc or x>=xw): return (0,(0,1,0,1)[i]-1 if x<=xc else (0,-1)[i%2])
            return dx,dy
        body=warp({k:v for k,v in c.items() if not(k[1]>=G and (xw is None or k[0]<xw) and (xc is None or k[0]>xc))},f); ls=[]
        for j in (0,1):
            pos,lift=GAIT[(i+2*j)%4]; x=cx+pos*half; y=G-lift; ls.append({**line((x-1,y),(x+1,y),sh[j]),**line((x-1,y-1),(x,y-1),sh[j]),**line((x-1,y-2),(x,y-2),sh[j])})
        out.append(compose([*ls,body],R))
    return out
def horse(p,cols,hoof,xo=0,neck=25,seat=32):
    R=rimof(p); c=core(p,R); body={k:v for k,v in c.items() if k[1]<=40}; G=45; out=[]; far,near=[cols[0]]*2,cols[1:]
    def lg(rx,ph,cs,i):
        pos,lift=GAIT[(i+ph)%4]; r=(rx+xo,39+BOB[i]); h=(rx+xo+pos*4.2+(-1.5 if lift else 0),G-2.4*lift); k=((r[0]+h[0])/2+(2 if lift else 0.8),42-lift)
        return {**stroke(r,k,3,cs),**stroke(k,h,2,cs),**stroke((h[0]-0.4,h[1]),(h[0]+0.9,h[1]),1.4,hoof)}
    for i in range(4):
        def f(x,y,i=i):
            dy=BOB[i]; dx=0
            if x>=neck+xo and y<40: dy+=round((x-neck-xo)*0.1*SW[i])
            elif y<seat: dy=(-1,0,-1,0)[i] if y<seat-1 else BOB[i]
            if x<=13+xo and y>34: dx-=(0,1,1,0)[i]
            return dx,dy
        out.append(compose([lg(16,2,far,i),lg(26,0,far,i),warp(body,f),lg(14,0,near,i),lg(28,2,near,i)],R))
    return out
def quad(p,box,roots,hip,cols,paw,lw,far=None,G=45,D=3,up=2,neck=26,tail=None):
    c=core(p); body=cut(c,*box); far=far or cols; out=[]
    for i in range(4):
        A=[];B=[]
        for j,rx in enumerate(roots):
            pos,lift=GAIT[(i+(0,2,2,0)[j])%4]; h=(rx+pos*D,G-up*lift); l=stroke((rx,hip-1+BOB[i]),h,lw,far if j%2 else cols); l.update(stroke((h[0]-lw/2+0.5,h[1]),(h[0]+lw/2+0.6,h[1]),1.6,paw)); (B if j%2 else A).append(l)
        def f(x,y,i=i):
            dy=BOB[i]
            if x>=neck: dy+=(0,1,1,0)[i]
            if tail and x<=tail: dy+=round((tail-x+1)*0.3*SW[i])
            return 0,dy
        out.append(compose([*B,warp(body,f),*A]))
    return out
def crawl(p,legs,D=1.5,up=1,neck=None,tail=None,bob=1,claw=None): # 足がたくさんある者。1本おきに動かす
    c=core(p); body=rest(c,*[cut(c,b) for b in legs]); out=[]
    for i in range(4):
        ls=[]
        for j,b in enumerate(legs): pos,lift=GAIT[(i+2*(j%2))%4]; ls.append(leg(c,b,pos*D,up*lift,3))
        def f(x,y,i=i):
            dx,dy=0,BOB[i]*bob
            if neck and x>=neck: dy+=(0,1,1,0)[i]*bob
            if claw and x>=claw[0] and y<=claw[1]: dy+=SW[i]*bob
            if tail and x<=tail[0] and y<=tail[1]: dx+=round((tail[1]-y)*0.16*SW[i])
            return dx,dy
        out.append(compose([*ls,warp(body,f)]))
    return out
def flow(p,y0,amp,wave,xw=None,xc=None,keep=None,bob=1,s=1): # 浮いて進む者。下のほうほど大きく波打つ
    c=core(p); top=max(y for _,y in c); out=[]
    for i in range(4):
        def f(x,y,i=i):
            dy=(0,-1,-1,0)[i]*bob; dx=0
            if y>y0: dx=round(math.sin((y-y0)/wave+i*math.pi/2)*amp*min(1,(y-y0)/(top-y0)*1.5))-round((y-y0)/(top-y0)*1.4*s)
            if xw and x>=xw and y<=y0+4*s: dx=0; dy+=round(SW[i]*s*min(1,(x-xw+2)/(4*s)))
            if xc and x<=xc and y<=y0+4*s: dx=0; dy-=round(SW[i]*s*min(1,(xc-x+2)/(4*s)))
            return dx,dy
        out.append(compose([warp(c,f)]))
    return out
def root(p,y0,cx,G,s=1,leaf=None): # 根で歩く者。左右の根を交互に持ち上げ、体を揺らす
    c=core(p); out=[]
    for i in range(4):
        def f(x,y,i=i):
            side=1 if x>cx else -1; k=(1,0,-1,0)[i]; dx=round((G-y)*0.1*k/s**0.5) if y<y0 else 0; dy=BOB[i] if y<y0 else 0
            if y>=y0-2*s and abs(x-cx)>4*s and side==k: dy=-round(min(2,abs(x-cx)/(6*s)+0.6)*s**0.6); dx=side*round(s**0.6)
            if leaf and y<leaf: dy+=round(abs(x-cx)*0.12/s*(-1,1,-1,1)[i])
            return dx,dy
        out.append(compose([warp(c,f)]))
    return out
B1=dict( # 左右の足の横の範囲、足の付け根の高さ、武器の始まり、マントの終わり
 abysspear=((17,20),(21,24),42,26),cannoneer=((18,22),(23,26),43,28),crossbow=((18,21),(22,25),42,27),deathknight=((18,22),(23,27),42,28,17),doukeshi=((19,22),(23,27),42,28),ferret=((22,24),(25,28),42,30,20),
 gravekeep=((21,24),(25,28),42,29,19),gunner=((19,22),(23,26),42,28,18),halberd=((20,23),(24,27),43,29),heishi=((18,22),(23,26),42,27),kaizoku=((20,23),(24,27),42,28,18),kaizokuou=((19,22),(23,26),43,29,18),kenseitei=((20,23),(24,27),42,28,18),
 kettou=((18,21),(22,25),42,26,17),kishi=((18,22),(23,27),42,28,17),konoe=((18,22),(23,27),43,28,17),koutei=((20,22),(23,27),42,28,18),longbow=((19,21),(22,25),40,26,17),marksman=((19,22),(23,25),42,27,18),muhou=((18,21),(22,26),43,28,17),
 raider=((20,23),(24,27),42,28,18),ranger=((19,22),(23,26),42,27,18),ringmaster=((18,21),(22,25),42,26,17),senshi=((21,23),(24,27),43,27),shogun=((20,22),(23,27),43,29),trickster=((19,22),(23,26),42,28,17),veteran=((20,23),(24,27),42,28,19),
 yari=((18,20),(21,25),42,26),yumi=((20,23),(24,27),42,28,19))
R1=dict(abysslord=(23,39,29,18),arcanist=(22,40,28),archhexer=(24,40,30,17),archsage=(22,40,28,17),bishop=(22,40,29,18),healer=(23,40,29),hexer=(22,40,28),mahou=(21,41,27))
def make():
    for k,v in B1.items(): unit(k,biped(U(k),*v),'walk')
    for k,v in (('seraph',((21,23),(24,28),42,29,19)),('wingblade',((21,24),(25,28),42,29,19))): unit(k,biped(U(k),*v,wing=1),'walk')
    for k,v in R1.items(): unit(k,robe(U(k),*v),'walk')
    unit('illusionist',robe(U('illusionist'),24,40,29,20,twin=True),'walk')
    H=lambda k,far,h,d,hoof,xo: unit(k,horse(U(k),[far,h,d],hoof,xo),'walk')
    p=U('kihei'); H('kihei',p[24,43],p[20,38],p[30,38],p[17,45],2); p=U('charger'); H('charger',p[21,43],p[24,38],p[28,38],p[15,45],0); p=U('axecav'); H('axecav',hx('6e472a'),p[18,38],hx('6e472a'),p[17,45],2)
    p=U('outlawcav'); H('outlawcav',hx('342e40'),p[20,39],hx('5b6270'),hx('5b6270'),1); p=U('ghostcav'); H('ghostcav',p[13,39],p[25,37],p[28,39],p[13,39],0); p=U('hadesrider'); H('hadesrider',hx('beb795'),p[28,34],hx('beb795'),hx('453f50'),1)
    H('heavycav',hx('6f83a0'),hx('8a9db8'),hx('6f83a0'),hx('4f5a76'),0)
    # 動物と敵
    p=F('pet_ferret'); unit('pet_ferret',quad(p,[(15,36,33,43)],(19,21,26,28),42,[p[22,41]],p[19,45],1.6,D=2,up=1,neck=27,tail=17),'walk')
    p=F('pet_lion'); unit('pet_lion',quad(p,[(11,23,39,39)],(15,19,24,28),39,[p[14,42],p[15,42],hx('6e4530')],hx('6e4530'),3,neck=24,tail=14),'walk')
    for k,v in dict(bandit=((18,20),(21,25),42,26),cursed=((22,24),(25,28),42,30,21),goblin=((21,23),(24,27),42,28),imp=((21,23),(24,27),42,28,20),skeleton=((20,22),(23,25),42,27),slinger=((20,22),(23,25),41,27),thief=((25,27),(28,31),43)).items(): unit(k,biped(F(k),*v),'walk')
    for k,v in dict(orc=((16,21),(22,26),43,28),magma=((17,23),(24,31),42,33,17),statue=((18,24),(25,31),40,32,18)).items(): unit(k,biped(F(k),*v,S=2,step=True,lean_=0.04),'walk')
    unit('shaman',robe(F('shaman'),24,41,29,shoe='b9b0a4',half=3),'walk')
    p=F('wolf'); unit('wolf',quad(p,[(12,30,37,40)],(16,20,26,29),40,[p[16,41]],p[20,45],2.4,[p[20,42]],neck=27,tail=15),'walk')
    p=F('hound'); unit('hound',quad(p,[(11,28,37,40)],(16,20,26,29),40,[p[16,41]],p[17,45],2.4,[hx('3a2428')],neck=30),'walk')
    p=F('rift'); unit('rift',quad(p,[(9,23,39,41)],(14,19,26,31),40,[p[13,42]],p[15,45],4,[hx('35246a')],D=2.5,neck=28),'walk')
    p=F('beetle'); unit('beetle',quad(p,[(12,26,37,42)],(18,22,26,28),42,[p[18,42]],p[18,42],2,D=2,up=1,neck=31),'walk')
    p=F('spiderling'); unit('spiderling',quad(p,[(14,30,34,41)],(17,21,26,31),41,[p[17,43]],hx('3d2968'),1.8,D=2,neck=27),'walk')
    unit('scorpion',crawl(F('scorpion'),[(15,43,18,46),(19,43,21,46),(22,43,24,46),(25,43,29,46)],claw=(30,38),tail=(20,37)),'walk')
    unit('ghost',flow(F('ghost'),35,1.6,2,28),'walk'); unit('shade',flow(F('shade'),34,1.5,2,30),'walk'); unit('watcher',flow(F('watcher'),35,1.7,2),'walk')
    unit('sapling',root(F('sapling'),42,24,45,leaf=33),'walk')
    c=core(F('bat')); unit('bat',[compose([warp(c,lambda x,y:(0,b+round(max(0,abs(x-25)-4)*s)))]) for b,s in ((1,-0.55),(-1,0.1),(-2,0.6),(0,0.15))],'walk')
    c=core(F('vulture')); w={k:v for k,v in c.items() if k[1]<=31 and k[0]<=24}; body=rest(c,w)
    for x in range(19,26): body.setdefault((x,31),F('vulture')[20,32])
    unit('vulture',[compose([move(body,0,b),move(rot(w,22,32,a),0,b)]) for b,a in ((1,-8),(-1,20),(-2,52),(0,18))],'walk')
    for k,v in dict(troll=((18,27),(28,38),56,40,16),ogre=((15,25),(26,37),55,40,14),minotaur=((14,23),(25,35),55,38,12),gargoyle=((24,31),(32,40),54,44,20),riftlord=((21,29),(30,40),50,43,20),dragon=((17,28),(29,41),55,43),colossus=((18,31),(32,46),51,47,17)).items():
        big(k,biped(F(k),*v,yh=42,yc=46,S=3,up=3,step=True,s=2,wing=0.5 if k=='gargoyle' else 0,lean_=0.03),'walk')
    big('boar',crawl(F('boar'),[(17,55,22,61),(41,55,46,61),(23,55,29,61),(35,55,40,61)],3,3,neck=40),'walk')
    big('sandking',crawl(F('sandking'),[(13,53,18,61),(19,53,24,61),(26,53,31,61),(33,52,38,61)],3,3,neck=47,tail=(18,40)),'walk')
    big('spider',crawl(F('spider'),[(6,46,11,61),(13,48,19,61),(32,49,37,61),(38,49,43,61),(52,49,55,61),(56,46,60,61)],3,3,neck=38),'walk')
    big('voidking',flow(F('voidking'),44,2.2,3.2,44,16,s=2),'walk'); big('treant',root(F('treant'),55,31,61,2.4,34),'walk')
