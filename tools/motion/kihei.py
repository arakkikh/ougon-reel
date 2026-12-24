# 騎兵系(重騎兵は trial.py)。馬が前脚を上げ、突進して武器を振る
from parts import *
from trial import U,unit
from senshi import sword
from mahou import RIM
W1,W2,W3=hx('f4f4f4'),hx('b3c2dc'),hx('8799b0')
def cav(rider,horse,legs,hoof,wp,arm_,R=None,col='ffffff',xo=0,L=16,big=0,lance=False,back=None,ghost=False):
    # legs=[奥,手前明,手前暗]の色 / wp=武器 / xo=馬の位置のずれ / back=背中の色
    H0=(14+xo,40); horse=dict(horse)
    if back:
        for x in range(17,26): horse.setdefault((x,32),back); horse.setdefault((x,33),back)
    def turn(q,a):
        t=math.radians(a); x,y=q[0]-H0[0],q[1]-H0[1]; return (H0[0]+x*math.cos(t)+y*math.sin(t),H0[1]-x*math.sin(t)+y*math.cos(t))
    def leg(a,k,h,far=False):
        cs=[legs[0]]*2 if far else legs[1:]; k,h=(k[0]+xo,k[1]),(h[0]+xo,h[1]); return {**stroke(a,k,3,cs),**stroke(k,h,2.4,cs),**stroke((h[0]-0.6,h[1]),(h[0]+1.6,h[1]),2.2,hoof)}
    def fr(a,dx,dy,ra,rdx,hand,la,hind,fore,tr=None,under=(),over=()):
        M=lambda q: (turn((q[0]+xo,q[1]),a)[0]+dx,turn((q[0]+xo,q[1]),a)[1]+dy); hs=move(rot(horse,*H0,a),dx,dy); seat=M((18,33)); px=18+xo
        rd=move(rot(rider,px,32,ra) if abs(ra)>5 else rider,round(seat[0]-px)+rdx,round(seat[1]-33)); sh=(seat[0]+4+rdx,seat[1]-3); hand=(hand[0]+xo,hand[1])
        far=[leg(M((16,40)),*hind[0],True),leg(M((25,39)),*fore[0],True)]; near=[leg(M((13,40)),*hind[1]),leg(M((27,39)),*fore[1])]
        ar={**stroke(sh,hand,2.8,arm_[:-1]),**disc(hand,1.3,arm_[-1])}; return compose([*far,hs,rd,*near,wp(hand,la),ar],R,under=under,over=[*([tr] if tr else []),*over])
    dust=(lambda x,y,r: {**disc((x,y),r,hx('b4e680',130)),**disc((x-r,y+1),r*0.7,hx('5ec4b0',110))}) if ghost else (lambda x,y,r: {**disc((x,y),r,hx('e8dcc0',190)),**disc((x-r,y+1),r*0.7,hx('cdbb98',170))})
    G=45; A=[30,42,0,-4,24] if lance else [70,122,-2,-22,50]; c=(32+xo,26); e=(36+xo+L,26); sp=[{**line((-12,28),(4,28),hx('ffffff',200)),**line((-17,34),(2,34),hx(col,190)),**line((-9,40),(1,40),hx('ffffff',160))}]
    from yari import jab
    t2=jab((e[0]+1,e[1]),8+big*4,col,2+big) if lance else trail(c,L-3-big*2,L+4,78+big*18,-2,col); t3={**line((e[0]-12,26),(e[0]-2,26),hx(col,130)),**line((e[0]-10,37),(e[0],37),hx(col,130))} if lance else trail((31+xo,30),L-1-big*2,L+4,34+big*6,-24,col)
    return [fr(6,0,0,4,0,(25,29),A[0],[((17,43),(18,G)),((12,43),(13,G))],[((28,41),(29,G)),((30,40),(28,43))]),
        fr(32,0,0,12,-1,(15,19) if not lance else (22,22),A[1],[((19,43),(18,G)),((12,43),(14,G))],[((33,25),(31,30)),((36,24),(37,30))]),
        fr(-12,7,1,-8,1,(35,26),A[2],[((18,43),(13,G)),((14,43),(9,G))],[((40,42),(44,G)),((42,41),(47,43))],t2,under=[*(sp if big else sp[:0]),dust(4,44,2+big*0.6)]),
        fr(-3,7,1,-10,1,(34,31),A[3],[((18,43),(14,G)),((15,43),(11,G))],[((40,42),(41,G)),((42,42),(45,G))],t3,under=[dust(0,43,2+big*0.6)],over=[dust(50,45,1.5+big*0.4)]),
        fr(2,3,0,0,0,(26,30),A[4],[((18,43),(17,G)),((14,43),(13,G))],[((31,42),(32,G)),((33,41),(35,G))])]
def axe2(cols,wood,L=13,s=1): # 両刃の斧
    def f(h,a):
        t=at(h,a,L); o=stroke(at(h,a,-4),t,1.9,wood)
        for d in (1,-1): o.update(stroke(at(t,a+90*d,1.4),at(t,a+90*d,3*s),4.4*s,cols)); o.update(stroke(at(t,a+90*d,3*s),at(t,a+90*d,4.6*s),6*s,[cols[0]]))
        return o
    return f
def scythe(wood,L=17):
    def f(h,a): # 大鎌。刃は、振り下ろす向きへ曲がる
        o=stroke(at(h,a,-6),at(h,a,L),2,wood); t=at(h,a,L-1); m=at(t,a-90,7); m=at(m,a,-3.5)
        for i in range(0,31): q=a+138-i*5.6; r=7.2; w=1.9*(1-i/42); o.update(disc(at(m,q,r),max(0.6,w),W1 if i%31<31 else W2)); 
        for i in range(0,27): q=a+134-i*5.6; o.update(disc(at(m,q,5.9),0.5,W2))
        return o
    return f
def lancew(cols,tip,L=20): # 縞のある槍
    def f(h,a):
        o={}
        for i in range(-6,L): o.update(stroke(at(h,a,i),at(h,a,i+1.2),2.2 if i>1 else 1.8,cols[(i//3)%len(cols)]))
        o.update(stroke(at(h,a,L-1),at(h,a,L+4),3,tip,3)); o.update(stroke(at(at(h,a,2),a+90,2),at(at(h,a,2),a-90,2),1.8,cols[-1])); return o
    return f
def paint(q,box,bad,col): # 武器に隠れていた馬の体を塗り直す
    a,b,x,y=box
    for k in q:
        if a<=k[0]<=x and b<=k[1]<=y and bad(q[k]): q[k]=col
WHITE=lambda v: min(v[:3])>185; RED=lambda v: v[0]>110 and v[1]<100 and v[2]<100 and v[0]>v[1]*1.6
def kihei():
    p=U('kihei'); c=core(p); rider=cut(c,(17,20,25,32)); horse=cut(c,(13,33,37,40),(28,27,37,32),(26,31,27,32)); h=p[20,38]; d=p[30,38]
    return cav(rider,horse,[p[24,43],h,d],p[17,45],sword([p[30,22],p[31,23],p[32,23]],p[28,27],p[28,27],12,3),[p[22,31],p[26,30]],xo=2,L=16,back=p[20,33])
def charger():
    p=U('charger'); c=core(p); rider=cut(c,(14,19,24,32)); horse=cut(c,(11,33,35,40),(25,28,35,32)); h=p[24,38]; d=p[28,38]; bad=lambda v: WHITE(v) or RED(v)
    paint(horse,(14,29,31,40),bad,h); paint(horse,(25,29,34,31),WHITE,h); paint(horse,(21,33,26,35),lambda v:v[0]>200 and v[2]<90,h)
    return cav(rider,horse,[p[21,43],h,d],p[15,45],lancew([W1,hx('c07f55'),W1,hx('8a5a36')],[W1,p[41,26]],19),[p[22,30],p[23,33],p[23,33]],col='bcd0ff',L=23,big=0.5,lance=True,back=h)
def axecav():
    p=U('axecav'); c=core(p); rider=cut(c,(17,20,25,32)); horse=cut(c,(13,33,37,40),(28,27,37,32),(26,31,27,32)); h=p[18,38]
    return cav(rider,horse,[hx('6e472a'),h,hx('6e472a')],p[17,45],axe2([W1,W2],p[28,24],13,0.9),[p[22,31],p[26,29]],col='ffd8a8',xo=2,L=16,big=0.5,back=p[20,34])
def outlawcav():
    p=U('outlawcav'); R=RIM(p,(20,19)); c=core(p,R); rider=cut(c,(12,19,24,32)); horse=cut(c,(12,33,37,40),(28,26,37,32),(26,32,27,32)); h=p[20,39]
    return cav(rider,horse,[hx('342e40'),h,hx('5b6270')],hx('5b6270'),axe2([W1,W2],p[28,27],15,1.15),[p[23,29],p[20,30],p[22,26]],R,'ff8a70',xo=1,L=19,big=2,back=h)
def ghostcav():
    p=U('ghostcav'); c=core(p); rider=cut(c,(15,21,24,33)); horse=cut(c,(11,34,35,41),(26,29,35,33)); h=p[25,37]; d=p[28,39]
    paint(horse,(17,30,30,40),lambda v: WHITE(v) and v[1]-v[2]<30 or RED(v) or v[0]>220 and v[1]<130,h)
    return cav(rider,horse,[p[13,39],h,d],p[13,39],lancew([W1,W1,hx('4a4656')],[W1,W2],20),[p[20,31],p[20,32],p[21,28]],col='b4e680',xo=0,L=24,big=0.5,lance=True,back=d,ghost=True)
def hadesrider():
    p=U('hadesrider'); R=RIM(p,(20,19)); c=core(p,R); rider=cut(c,(12,20,24,32)); horse=cut(c,(12,33,37,40),(29,27,37,32),(27,32,28,32)); h=p[28,34]; br=p[27,24]
    paint(horse,(21,32,27,40),lambda v: v[0]>v[2]+40 and v[0]<190,h)
    return cav(rider,horse,[hx('beb795'),h,hx('beb795')],hx('453f50'),scythe(br),[p[20,30],p[20,28]],R,'a8d8b0',xo=1,L=21,big=2,back=p[20,30])
def make():
    for f in (kihei,charger,axecav,outlawcav,ghostcav,hadesrider): unit(f.__name__,f())
