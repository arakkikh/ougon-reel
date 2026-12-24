# ボス。攻撃・大技・呼び出しなどのほかに、登場(in)と撃破(out)も作る。通常の絵の足元は y=61
from parts import *
from jester import F
from zako import dust,claws
from yari import jab
from kyouteki import K,big,shock,rocks,crack,eyes
W=hx('ffffff')
def flat(x,y,rx,ry,col): return {(a,b):col for a in range(int(x-rx),int(x+rx)+2) for b in range(int(y-ry),int(y+ry)+2) if math.hypot((a-x)/rx,(b-y)/ry)<=1}
def sink(l,n): return {(x,y+n):v for (x,y),v in l.items() if y+n<=61} # 地面に n だけ埋まった形
def fade(f,t,up=0): # 粒になって消えていく
    o={}
    for (x,y),v in f.items():
        h=(x*73+y*151+x*y*7)%100/100
        if h>=t: o[x,y]=v
        elif up and h>t-0.16 and y-up*(1+h)>-25: o[round(x+(h-0.5)*6),round(y-up*(1+h*1.5))]=v
    return o
def scale(l,cx,cy,s,sy=None):
    sy=sy or s; o={}; R=60
    for y in range(int(cy-50*sy),int(cy+50*sy)+1):
        for x in range(int(cx-R*s),int(cx+R*s)+1):
            k=(round(cx+(x-cx)/s),round(cy+(y-cy)/sy))
            if k in l: o[x,y]=l[k]
    return o
def merge(*q): o={}; [o.update(a) for a in q]; return o
def solid(l): # 切り分けで残った、離れた小さな点を消す
    o=dict(l); seen=set()
    for k in l:
        if k in seen: continue
        g=[k]; seen.add(k)
        for x,y in g:
            for i,j in N4:
                n=(x+i,y+j)
                if n in l and n not in seen: seen.add(n); g.append(n)
        if len(g)<6:
            for n in g: del o[n]
    return o
# ---- 洞窟の大蜘蛛 ----
def spider():
    p=F('spider'); c=core(p); body=cut(c,(10,21,42,49),(37,32,56,49)); body={k:v for k,v in body.items() if k[1]<=46 or 20<=k[0]<=48}; q=[K(c,9,55),K(c,34,56)]; R=((13,44),(19,46),(32,46),(38,46),(47,44),(51,42)); FT=[(8,60),(16,60),(34,60),(41,60),(54,60),(58,60)]; web='e8e4f4'
    def fr(a,dx,dy,feet=None,up=None,ov=(),un=(),kn=5):
        t=math.radians(a); T=lambda r:(30+(r[0]-30)*math.cos(t)+(r[1]-46)*math.sin(t)+dx,46-(r[0]-30)*math.sin(t)+(r[1]-46)*math.cos(t)+dy); f=list(feet or FT)
        for i,v in (up or {}).items(): f[i]=v
        A=[];B=[]
        for i,(r,h) in enumerate(zip(R,f)):
            s=T(r); k=((s[0]+h[0])/2+(-3 if i<3 else 3),min(s[1],h[1])-kn+ (4 if h[1]<s[1] else 2)); l={**stroke(s,k,3.4,q),**stroke(k,h,2.6,q,3)}; (B if i in(1,3,5) else A).append(l)
        b=move(rot(body,30,46,a) if a else body,dx,dy); return compose([*B,b,*A],over=ov,under=un)
    def net(x,y,r,al=230): return merge(*[line((x,y),(x+math.cos(i*0.785)*r,y+math.sin(i*0.785)*r*0.8),hx(web,al)) for i in range(8)],ring((x,y),r*0.5,hx(web,al),0.5,0.8),ring((x,y),r*0.9,hx(web,al),0.5,0.8))
    atk=[fr(2,-1,0),fr(12,-5,1,up={4:(56,34),5:(63,38)},ov=[merge(disc((47,38),4,hx(web,170)),spark((47,38),3,hx(web)))]),
         fr(-6,8,2,up={4:(66,58),5:(72,60)},ov=[merge(*[line((62,46),(84,46+d),hx(web,230)) for d in (-7,0,7)]),net(90,45,9)]),fr(-5,9,3,up={4:(66,60),5:(73,60)},ov=[net(98,46,12,130)]),fr(0,2,1)]
    bg=[fr(4,-3,2),fr(24,-8,-3,up={4:(52,10),5:(62,16),3:(44,60)},ov=[eyes([(34,20),(29,23)])]),
        fr(-10,14,4,up={4:(78,60),5:(88,59),3:(56,60)},ov=[shock(80,34),net(82,57,16),rocks([(60,36,2),(98,34,2.4),(106,46,1.6),(84,26,1.6)]),dust(66,60,4),dust(100,60,4)],un=[merge(line((58,8),(76,40),hx('ffffff',200)),line((68,8),(86,40),hx('ffffff',200)))]),
        fr(-10,14,5,up={4:(78,60),5:(88,60),3:(56,60)},ov=[shock(82,36,a=130),net(82,57,20,110),dust(58,60,5,150),dust(106,60,5,150)]),fr(0,4,1)]
    egg=lambda x,y,r=3:merge(disc((x,y),r+1,INK),disc((x,y),r,hx('d9c4f4')),disc((x+0.8,y+0.8),r*0.5,hx('8a5cc0')))
    def kid(x,y): return merge(*[line((x,y),(x+d,y+3),INK) for d in (-4,-2,2,4)],disc((x,y),2.9,INK),disc((x,y),2,hx('9a62d0')),{(round(x)+1,round(y)):hx('ffdf5a')})
    call=[fr(-4,0,1),fr(-16,2,0,ov=[merge(ring((14,28),8,hx('c79aff',220)),spark((10,22),3,hx('c79aff')))]),fr(-20,3,1,ov=[egg(-8,30),egg(-18,42,2.6),egg(4,14),egg(64,24),egg(78,38,2.6)]),fr(-10,2,1,ov=[kid(-14,58),kid(76,58),merge(ring((-14,59),7,hx('c79aff',180),0.6,0.4),ring((76,59),7,hx('c79aff',180),0.6,0.4))]),fr(0,0,0)]
    th=lambda y:{**{(26,j):hx(web,230) for j in range(-26,y)}}; curl=[(14,56),(20,58),(34,60),(40,60),(50,56),(54,54)]
    air=lambda dy:[(x,y+dy) for x,y in curl]
    I=[merge(th(8),flat(30,61,12,2.4,hx('2a2426',110))),fr(-6,0,-38,feet=air(-38),un=[th(-12),flat(30,61,18,3,hx('2a2426',130))]),fr(0,0,5,feet=[(2,60),(12,60),(32,60),(44,60),(60,60),(66,60)],ov=[shock(30,42),dust(-4,60,5),dust(68,60,5)],un=[th(24),crack(30,36)]),
       fr(16,-3,-1,up={4:(56,18),5:(64,24)},ov=[eyes([(42,28)]),merge(line((62,8),(70,2),W),line((66,14),(76,11),W),line((68,20),(77,21),W))]),fr(0,0,0)]
    O=[fr(14,-6,-2,up={4:(58,30),5:(64,34)},ov=[spark((34,34),9,hx('ffe27a'))]),fr(-6,-4,9,feet=[(-2,60),(10,60),(28,60),(46,60),(62,60),(68,60)],ov=[dust(0,60,4),dust(60,60,4)])]
    fl={k:v for k,v in rot(body,30,40,180).items()}; fl=move(fl,0,60-max(y for _,y in fl)); legs=[merge(stroke((18+i*5,38),(12+i*7,28),3,q),stroke((12+i*7,28),(18+i*5,20+i%2*2),2.4,q)) for i in range(6)]
    dead=compose([*legs[::2],fl,*legs[1::2]]); O+=[merge(dead,dust(4,60,5),dust(56,60,5)),fade(dead,0.35,5),fade(dead,0.78,12)]
    return dict(atk=atk,big=bg,call=call,**{'in':I,'out':O})
# ---- 砂丘の蠍王 ----
def sandking():
    p=F('sandking'); c=core(p); claw=cut(c,(47,38,61,52)); tl=cut(c,(5,20,19,37)); legs=cut(c,(14,54,39,61)); body=rest(c,claw,tl,legs); r,d,y1=K(c,9,32),K(c,14,40),hx('ffd860'); sand=('e2c078','a87c40')
    def tail(pts,a): # 節のある太い尾と毒針
        o={}
        for m,n in zip(pts,pts[1:]): o.update(stroke(m,n,4,[r,d]))
        for i,q in enumerate(pts): o.update(disc(q,3.6-i*0.2,r)); o.update(disc((q[0]+1.2,q[1]+1.2),1.6,d))
        e=pts[-1]; o.update(stroke(at(e,a,2),at(e,a,9),3.6,[y1,hx('d8a030')],5)); return o
    def fr(x,y,pts,a,ca,cx,cy,ov=(),un=(),sk=0):
        cl=move(rot(claw,47,46,ca) if ca else claw,x+cx,y+cy); L=[move(legs,x*0.3,0),tail([(13+x,41+y)]+pts,a),stroke((42+x,45+y),(49+x+cx,46+y+cy),5,[r,d]),move(body,x,y),cl]
        if sk: L=[sink(l,sk) for l in L]
        return compose([l for l in L if l],over=ov,under=un)
    v=hx('c8ff6a'); home=[(8,34),(8,27),(13,22)]
    atk=[fr(-1,0,[(7,34),(6,26),(11,20)],10,6,0,-1),fr(-5,2,[(2,34),(-6,25),(-6,14),(1,6)],50,24,-2,-3,[spark((8,-1),5,v)]),
         fr(7,2,[(16,28),(26,14),(42,6),(60,12),(70,26)],-55,-10,3,2,[merge(ring((78,38),8,hx('c8ff6a',230)),spark((78,37),7,v)),trail((40,36),40,46,110,12,'c8ff6a')]),
         fr(8,3,[(18,30),(28,18),(43,12),(58,20),(67,33)],-62,-6,3,2,[merge(disc((76,54),1.4,v),disc((70,50),1,v),disc((84,50),1.2,v),ring((78,46),11,hx('c8ff6a',120)))]),fr(2,1,[(8,33),(12,24),(20,19)],0,0,0,0)]
    bg=[fr(-2,2,home,10,14,0,-2),fr(-5,5,[(4,40),(-6,34),(-12,24),(-8,14)],70,46,-2,-8,[eyes([(38,46),(43,46)]),dust(-8,60,3),dust(56,60,3)]),
        fr(9,2,[(8,32),(2,20),(8,8),(20,2)],0,-34,5,6,[shock(72,38,'ffe8b0'),rocks([(50,30,2),(88,28,2.6),(102,40,2),(74,18,1.8)],sand),merge(dust(60,60,5),dust(88,60,6),dust(104,60,4)),merge(*[stroke((70+i*9,60),(66+i*12,40-i%2*8),3,hx('e2c078',200),12) for i in range(4)])],[crack(72,26)]),
        fr(9,3,[(8,34),(4,22),(10,12),(22,8)],-6,-30,5,6,[shock(74,40,'ffe8b0',130),rocks([(48,48,1.6),(106,50,1.8),(90,42,1.4)],sand),dust(54,60,6,150),dust(98,60,7,150)],[crack(74,30)]),fr(3,1,home,8,0,0,0)]
    def mini(x,h): return merge(flat(x,61,8,2.4,hx('c89a58')),*( [stroke((x,60),(x-3,60-h),2.4,hx('c8452e')),stroke((x-3,60-h),(x+2,57-h),2.4,y1,2)] if h else []))
    call=[fr(-1,0,[(8,33),(7,25),(9,17)],50,10,0,-1),fr(-2,1,[(10,32),(8,22),(9,12),(9,3)],90,34,0,-5,[spark((9,-7),8,hx('ff7a4a')),ring((9,-7),11,hx('ff7a4a',190))]),
          fr(0,0,[(10,32),(9,22),(12,12),(18,4)],50,50,1,-9,[mini(-16,0),mini(76,0),ring((24,-3),14,hx('ff7a4a',150)),dust(-16,58,4),dust(76,58,4)]),fr(0,0,[(9,33),(8,24),(14,16)],20,20,0,-3,[mini(-16,9),mini(76,9),rocks([(-24,48,1.4),(84,46,1.4)],sand)]),fr(0,0,home,10,0,0,0)]
    mound=lambda w,h:merge(flat(30,62,w,h,hx('a87c40')),flat(28,62,w*0.85,h*0.75,hx('d8b068')),flat(24,61,w*0.4,h*0.4,hx('efd294'))); clip=lambda f:{k:v for k,v in f.items() if k[1]<=64}
    I=[clip(merge(crack(30,20),mound(16,5),dust(10,60,2),dust(50,60,2))),merge(fr(0,0,[(12,30),(10,16),(16,8)],20,30,0,0,sk=26),clip(mound(30,9)),dust(-2,58,4),dust(62,58,4)),
       fr(0,0,[(8,32),(2,20),(8,10),(18,4)],20,40,1,-8,[clip(mound(34,6)),rocks([(-6,20,2.4),(64,14,2.6),(76,32,2),(-16,38,2),(40,2,1.8)],sand),dust(-8,58,6),dust(68,58,6),shock(30,46,'ffe8b0')],sk=6),
       fr(0,1,[(10,33),(8,24),(12,14),(22,8)],0,44,1,-7,[eyes([(38,42),(43,42)]),dust(-10,60,5,150),dust(70,60,5,150)]),fr(0,0,home,10,0,0,0)]
    D=lambda n,ov=():fr(-3,5,[(6,44),(-4,48),(-14,55)],-120,-40,0,5,ov,sk=n)
    O=[fr(-6,-1,[(4,30),(-4,20),(-12,18)],160,30,-1,-5,[spark((34,40),10,hx('ffe27a'))]),D(0,[dust(-10,60,5),dust(56,60,5)]),merge(D(9),clip(mound(30,4))),merge(fade(D(18),0.25,3),clip(mound(28,4))),fade(merge(D(24),clip(mound(22,3))),0.6,6)]
    return dict(atk=atk,big=bg,call=call,**{'in':I,'out':O})
# ---- 遺跡の巨像 ----
def colossus():
    p=F('colossus'); c=core(p); la=cut(c,(9,31,18,53)); ra=cut(c,(47,31,56,53)); hd=cut(c,(24,15,41,32)); lg=solid(cut(c,(33,51,46,61))); ll=cut(c,(19,51,32,61)); tr=solid({k:v for k,v in rest(c,la,ra,hd,lg,ll).items() if k[0]<=45}); st=[K(c,12,40),K(c,16,48)]; gl='6affea'; stone=('a8a890','6a6a5c')
    def fr(dy,A,B,ov=(),un=(),leg=(0,0),h=(0,0),x=0,lead=False):
        # A,B=奥と手前の腕(角度,横,縦)
        l=move(rot(la,16,34,A[0]) if A[0] else la,A[1]+x,A[2]+dy); r=move(rot(ra,49,34,B[0]) if B[0] else ra,B[1]+x,B[2]+dy); br=stroke((44+x,36+dy),(49+x+B[1],36+dy+B[2]),6,st)
        L=[ll,move(lg,*leg),l,move(tr,x,dy),move(hd,x+h[0],dy+h[1])]; L+= [br,r] if abs(B[1])>2 else [r]
        return compose(L,over=ov,under=un)
    z=(0,0,0)
    atk=[fr(0,(-6,0,0),(20,0,-1)),fr(2,(-14,0,0),(152,1,-1),[spark((58,14),4,hx(gl))]),fr(4,(-24,0,0),(52,10,1),[trail((58,38),20,27,110,-20,'b8fff4'),dust(80,60,4),rocks([(86,46,1.8),(72,50,1.4)],stone),shock(76,16)],x=4),fr(5,(-22,0,0),(40,9,3),[dust(70,60,4,160),dust(86,60,5,160)],x=4),fr(1,z,(12,1,0))]
    bg=[fr(-1,(-30,0,0),(30,0,0),leg=(1,-3)),fr(-3,(-110,0,0),(112,0,0),[eyes([(30,22),(37,22)]),spark((32,38),5,hx(gl))],leg=(5,-13),x=-3),
        fr(4,(-44,0,2),(44,0,2),[shock(42,48),rocks([(2,34,2.4),(-14,44,2),(80,30,2.8),(96,42,2.2),(62,22,1.8),(16,24,1.6)],stone),merge(dust(6,60,5),dust(74,60,5),dust(92,60,4),dust(-12,60,4))],[crack(42,44)],leg=(3,0)),
        fr(5,(-34,0,2),(34,0,2),[shock(42,62,a=130),rocks([(-8,52,1.6),(94,50,1.8),(70,46,1.4)],stone),dust(-14,60,6,150),dust(98,60,6,150)],[crack(42,50)],leg=(3,0)),fr(1,(-8,0,0),(8,0,0))]
    dome=lambda r,a:merge(ring((33,38),r,hx(gl,a),1.1),ring((33,38),r-4,hx('d8fffa',a//2),0.6))
    gd=[fr(1,(14,0,0),(-14,0,0)),fr(4,(58,3,3),(-58,-3,3),[spark((32,46),6,hx(gl))]),fr(3,(70,4,2),(-70,-4,2),[{k:v for k,v in dome(27,240).items() if k[1]<=62},spark((32,42),10,hx(gl))]),fr(2,(60,3,2),(-60,-3,2),[{k:v for k,v in dome(32,130).items() if k[1]<=62}]),fr(0,(10,0,0),(-10,0,0))]
    pile=lambda k:compose([move(rot(hd,32,24,24),-6-k,31),move(rot(la,14,42,86),8,16),move(rot(ra,50,42,-84),2,15),move(rot(ll,26,56,70),-14,1),move(rot(lg,40,56,-60),16,1)])
    I=[merge(fade(pile(0),0.1),crack(32,30)),compose([move(ll,-3,0),move(lg,3,0),move(rot(la,14,42,30),-12,4),move(tr,0,6),move(rot(ra,50,42,-30),12,-6),move(rot(hd,32,24,14),6,-14)],over=[spark((32,48),7,hx(gl)),ring((32,40),30,hx(gl,130))]),
       fr(0,(-20,0,0),(20,0,0),[spark((32,40),14,hx(gl)),ring((32,40),24,hx(gl,220),1),rocks([(-4,20,2),(70,16,2),(78,36,1.6)],stone)]),fr(-1,(-130,0,0),(130,0,0),[eyes([(30,24),(37,24)],gl),shock(32,40),dust(4,60,4),dust(62,60,4)]),fr(0,z,z)]
    O=[fr(0,(-30,-2,0),(40,2,-1),[merge(line((28,34),(34,44),hx(gl)),line((34,44),(30,52),hx(gl)),line((34,44),(42,48),hx(gl))),spark((32,40),10,hx('ffe27a'))],h=(-2,-1)),
       fr(3,(-10,-4,8),(60,14,12),[merge(line((26,36),(36,50),hx(gl)),line((36,40),(24,52),hx(gl))),dust(70,60,5),rocks([(60,30,1.8),(8,28,1.8)],stone)],h=(5,2)),
       merge(pile(4),dust(2,58,6),dust(62,58,6),dust(32,52,6,150),rocks([(-10,40,2),(74,38,2),(40,30,1.8)],stone)),fade(pile(4),0.3,4),fade(pile(4),0.75,10)]
    return dict(atk=atk,big=bg,guard=gd,**{'in':I,'out':O})
# ---- 獄炎の竜 ----
def dragon():
    p=F('dragon'); c=core(p); wing=cut(c,(7,15,23,36)); hd=cut(c,(28,12,53,33)); body=solid(rest(cut(c,(2,28,45,62)),wing,hd)); red=[K(c,30,38),K(c,24,46)]
    def flame(x,y,L,w,a=255,t=0): # 先へ行くほど広がる炎
        o={}
        for lay,(k,col) in enumerate(((1,'e8401c'),(0.74,'ff8a2a'),(0.46,'ffd84a'),(0.2,'fff6d0'))):
            for i in range(int(L)):
                u=i/L; h=w*(0.18+0.82*u**0.7)*k*(1-max(0,u-0.8)*(2.2+lay)); h*=1+0.16*math.sin(i*0.55+t+lay)
                if h>0.4: o.update({(round(x+i),round(y+i*0.16+j)):hx(col,a) for j in range(-round(h),round(h)+1) if y+i*0.16+j<=64})
        return o
    def fr(dy,wa,hx_,hy,ha=0,ov=(),un=(),x=0,sq=0,wd=0):
        b=bend(body,56,0,sq,30) if sq else body; h=move(rot(hd,34,30,ha) if ha else hd,hx_+x,hy+dy+sq); w=move(rot(wing,22,36,wa),x,dy+sq+wd); w2=move(rot(wing,22,36,wa*0.8-8),x+5,dy+sq+wd+1)
        nk=stroke((30+x,40+dy+sq),(36+hx_+x,27+hy+dy+sq),11,red); return compose([w2,move(b,x,dy),nk,h,w],over=ov,under=un)
    big_=[fr(0,-8,-2,-1,4),fr(0,-30,-9,-3,16,[merge(disc((44,24),6,hx('ff8a2a',190)),disc((44,24),3.4,hx('fff0a0')),spark((44,24),8,hx('ffd84a'))),eyes([(31,17)],'ffb03a'),merge(disc((52,14),1.2,hx('ff8a2a')),disc((58,26),1,hx('ffd84a')),disc((54,34),1.2,hx('ff8a2a')))],x=-3,sq=1),
          fr(0,26,6,6,-8,[flame(62,40,56,17)],x=3,sq=2),fr(0,14,5,6,-6,[flame(66,41,50,13,190,2),merge(*[disc((x,y),1.6,hx('ff8a2a',230)) for x,y in ((78,24),(92,20),(104,28),(112,60),(86,60))])],x=3,sq=2),fr(0,-6,1,1,0,[merge(disc((60,32),2.4,hx('6a5a5a',150)),disc((65,28),3,hx('8a7a7a',120)))])]
    sh=lambda r,a:flat(28,61,r,r*0.14,hx('2a2426',a))
    I=[sh(14,110),fr(-34,-34,2,2,-6,un=[sh(22,130)]),fr(2,40,2,6,-10,[shock(28,48),rocks([(-8,36,2),(70,34,2.2),(82,46,1.8)]),dust(-8,60,6),dust(60,60,6)],[crack(28,40)],sq=2),
       fr(0,-26,-2,-6,24,[merge(*[line((56+i*3,6+i*7),(68+i*4,0+i*8),hx('ffd84a')) for i in range(4)]),flame(50,8,24,6,230)]),fr(0,0,0,0,0)]
    dn=lambda:fr(2,60,8,18,-20,sq=5,wd=4)
    O=[fr(0,-30,-6,-5,28,[spark((36,36),11,hx('ffe27a'))],x=-3),fr(1,30,4,8,-14,[dust(56,60,4)],sq=3),merge(dn(),dust(0,60,6),dust(64,60,6)),fade(merge(dn(),*[disc((x,y),1.4,hx('ff8a2a')) for x,y in ((10,30),(30,22),(48,34),(20,44))]),0.35,8),fade(dn(),0.78,16)]
    return dict(big=big_,**{'in':I,'out':O})
# ---- 異空の王 ----
def voidking():
    p=F('voidking'); c=core(p); orb=cut(c,(46,32,57,44)); body=rest(c,orb); pu=[K(c,40,44),K(c,42,52)]; sk=K(c,15,47); vi,cy='a06aff','7affea'
    lh=cut(c,(13,42,18,51)); body=rest(body,lh)
    void=lambda x,y,r,a=255:merge(ring((x,y),r+3,hx(vi,150),1),disc((x,y),r,hx('2a1450',a)),disc((x-r*0.25,y-r*0.25),r*0.55,hx('5a2ca0',a)),disc((x-r*0.35,y-r*0.35),r*0.22,hx('d8c0ff',a)))
    def fr(dy,L,R,ov=(),un=(),x=0,ob=True,k=0):
        b=lean(body,62,k,0) if k else body; arm=lambda s,h:merge(stroke(s,h,5,pu),disc(h,2.2,sk)); t=round(20*k)+x
        Q=[arm((18+t,42+dy),L),move(b,x,dy),arm((42+t,41+dy),R)]; Q+=[move(orb,R[0]-46,R[1]-41)] if ob else []
        return compose(Q,over=ov,under=un)
    A=(14,49); B=(47,42)
    atk=[fr(-1,A,(48,36)),fr(-2,(8,44),(56,16),[merge(ring((57,14),9,hx(vi,210)),spark((57,14),6,hx(cy)))],k=-0.04),fr(0,(10,44),(60,38),[merge(ring((74,36),10,hx(vi,230),1),spark((74,36),11,hx(cy))),merge(line((58,8),(70,24),hx(vi,180)),line((64,6),(76,22),hx(vi,140)))],x=3,ob=False,k=0.12),fr(0,(11,46),(60,41),[ring((86,36),13,hx(vi,130),1)],x=3,ob=False,k=0.14),fr(-1,A,(50,42),k=0.03)]
    bg=[fr(-2,(10,40),(50,34),[void(30,2,4)]),fr(-4,(12,14),(48,14),[void(30,-6,13),eyes([(28,23),(33,23)],r=2),merge(*[line((x,y),(30+(x-30)*0.6,-6+(y+6)*0.6),hx(vi,200)) for x,y in ((-2,-14),(62,-14),(0,14),(60,14))])],ob=False),
        fr(1,(20,46),(60,40),[void(84,44,15),merge(ring((84,44),24,hx(vi,230),1.2),spark((84,44),20,hx('d8c0ff'))),{k:v for k,v in shock(84,33,vi).items()}],[crack(84,28,'3a1a6a')],x=2,ob=False,k=0.14),fr(1,(18,47),(59,43),[merge(void(84,46,8,170),ring((84,44),30,hx(vi,120),1))],x=2,ob=False,k=0.12),fr(-1,A,B,k=0.03)]
    bg=[{k:v for k,v in f.items() if k[1]<=65 and k[1]>=-26 and k[0]<=119} for f in bg]
    def clock(r,a,m,al=235): return {k:v for k,v in merge(ring((30,-7),r,hx('ffe27a',al),1),ring((30,-7),r-3,hx('ffe27a',al//2),0.5),*[disc(at((30,-7),i*30,r-1),0.9 if i%3 else 1.6,hx('fff6d0',al)) for i in range(12)],line((30,-7),at((30,-7),a,r*0.5),hx('ffffff',al)),line((30,-7),at((30,-7),m,r*0.78),hx(cy,al)),line((31,-7),at((31,-7),m,r*0.74),hx(cy,al))).items() if k[1]>=-26}
    song=[fr(-1,(10,42),(50,38),[clock(7,90,60,150)]),fr(-3,(8,28),(54,28),[clock(13,90,0)],ob=False),fr(-3,(4,24),(58,24),[clock(17,40,-120),merge(ring((30,40),34,hx('ffe27a',180),0.8,0.7))],ob=False),fr(-2,(5,28),(57,28),[clock(18,10,150,130)],ob=False),fr(0,A,B)]
    song=[{k:v for k,v in f.items() if k[1]<=65} for f in song]
    def ghost(x,h,a=255): return merge(flat(x,61,10,2.6,hx('2a1450')),{k:v for k,v in merge(flat(x,61-h/2,5,h/2+2,hx('5a3a8c',a)),{(x-2,61-h+2):hx(cy),(x+2,61-h+2):hx(cy),(x-1,61-h+2):hx(cy),(x+3,61-h+2):hx(cy)} if h>8 else {}).items() if k[1]<=62})
    call=[fr(-1,(12,46),(50,38)),fr(-2,(8,34),(54,32),[merge(flat(-14,61,6,1.8,hx('2a1450')),flat(78,61,6,1.8,hx('2a1450')))],ob=False),fr(-3,(4,22),(58,22),[ghost(-14,10),ghost(78,10),spark((4,20),4,hx(cy)),spark((58,20),4,hx(cy))],ob=False),fr(-2,(6,28),(56,28),[ghost(-14,18),ghost(78,18)],ob=False),fr(0,A,B)]
    full=fr(0,A,B); full=fr(0,A,B)
    def tear(h,w): return {(30+d,36+t):(hx('2a1450') if abs(d)<w*(1-abs(t)/h)-1.5 else hx('b890ff')) for t in range(-h,h+1) for d in range(-w,w+1) if abs(d)<=w*(1-abs(t)/h) and 36+t<=63}
    I=[tear(22,3),merge(tear(34,16),{k:v for k,v in scale(full,30,40,0.55).items()}),merge(tear(40,26),fr(-3,(10,44),(50,40))),fr(-3,(2,26),(60,26),[merge(ring((30,36),30,hx(vi,220),1),eyes([(28,24),(33,24)],cy,2)),shock(30,40,vi)],ob=False),full]
    hurt=fr(-2,(4,34),(56,30),[spark((30,38),12,hx('ffe27a'))],x=-3,ob=False,k=-0.12)
    O=[hurt,fr(3,(6,56),(52,56),[merge(*[line((30,40),at((30,40),a,22),hx('d8c0ff')) for a in (20,95,160,230,310)])],ob=False),merge(ring((30,38),26,hx(vi,200),1),scale(full,30,40,0.7),disc((30,40),5,hx('ffffff',220))),merge(ring((30,38),18,hx(vi,220),1),disc((30,40),10,hx('2a1450')),scale(full,30,40,0.3),spark((30,40),16,hx('d8c0ff'))),merge(ring((30,40),30,hx(vi,120),0.8),spark((30,40),6,hx('d8c0ff')))]
    return dict(atk=atk,big=bg,song=song,call=call,**{'in':I,'out':O})
# ---- 森喰いの大樹(登場と撃破だけ。攻撃は trial.py) ----
def treant():
    p=F('treant'); c=core(p); gr=[hx('a9d780'),hx('62ad5f'),hx('3f784a')]; leaf={k:v for k,v in c.items() if v[1]>v[0]+15 and v[1]>v[2] and k[1]<39}; wood=rest(c,leaf); so=('a07848','5c3524'); lv=lambda *q:{(x+i,y+j):gr[i] for x,y in q for i,j in ((0,0),(1,0),(1,-1))}
    I=[merge(crack(32,18),compose([merge(stroke((32,61),(32,52),2.4,hx('a9713f')),disc((29,51),2.6,gr[1]),disc((35,49),3,gr[0]))])),compose([sink(c,30)],over=[dust(8,60,4),dust(56,60,4),rocks([(6,44,2),(58,42,2)],so)],under=[crack(32,34)]),
       compose([sink(c,8)],over=[shock(32,44),rocks([(-4,30,2.4),(68,26,2.4),(80,42,2),(-14,46,2)],so),dust(-2,60,6),dust(66,60,6),lv((2,20),(62,14),(12,4),(50,2))]),compose([wood,move(scale(leaf,32,38,1.12),0,-1)],over=[eyes([(29,41),(35,41)]),lv((-4,34),(70,30),(6,14),(60,10),(-12,48),(78,46))]),compose([c])]
    thin=lambda t:{k:v for k,v in leaf.items() if ((k[0]+k[1]//5)//5*37+k[1]//5*53)%100/100>=t}
    tilt=lambda a:rot(merge(wood,thin(0.75)),32,60,a); cl=lambda l:{k:v for k,v in l.items() if k[1]<=62}
    O=[compose([lean(c,60,-0.12)],over=[spark((32,42),11,hx('ffe27a')),lv((4,30),(58,20))]),compose([lean(merge(wood,thin(0.4)),60,0.08)],over=[lv((-2,40),(8,24),(60,34),(68,48),(20,8),(46,6),(74,28)),line((28,44),(36,56),INK)]),
       compose([cl(tilt(22))],over=[lv((-8,54),(4,48),(60,50),(72,58),(30,16)),dust(20,60,5),dust(46,60,5)]),fade(compose([cl(tilt(40))]),0.35,5),fade(compose([cl(tilt(40))]),0.78,11)]
    return {'in':I,'out':O}
def make():
    for f in (spider,sandking,colossus,dragon,voidking,treant):
        for n,q in f().items(): big(f.__name__,[{k:v for k,v in g.items() if -26<=k[1]<=65 and -56<=k[0]<=119} for g in q],n) # 広がる光や土煙は枠で切る
    TABLE['dragon']['atk']=TABLE['dragon']['big'] # 竜は毎回が炎の息
