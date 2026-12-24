# 決闘者系。素早い突き。将軍は大剣を横に振り、剣聖帝は浮いた剣を飛ばす
from parts import *
from trial import U,unit
from senshi import arm,sword
from yari import jab
from mahou import RIM
def lunge(body,wp,limb,R=None,col='ffffff',sh=(24,37),head=34,big=0,L=14,wing=None,halo=None,hold=None,up=38):
    P=[(-0.05,0,(28,36),52),(-0.2,2,(18,39),5),(0.36,2,(36,36),0),(0.38,3,(36,38),-5),(0.1,1,(30,37),34)]; out=[]
    W=[(8,0,0),(up,-1,-3),(-16,-2,1),(-8,-1,2),(4,0,0)]
    for i,(k,sq,h,a) in enumerate(P):
        b=bend(body,43,k,sq,head); s=(sh[0]+round((43-sh[1])*k),sh[1]+sq); e=at(h,a,L); l=[]; ov=[]
        if wing: d,x,y=W[i]; l.append(move(rot(wing,20,37,-d),round(6*k)+x,sq+y))
        l+=[b,wp(h,a),limb(s,h)]
        if halo: l.append(move(halo,round((43-head)*k),sq+(-3 if i==1 else 0)))
        if hold: l.append(move(hold,round(4*k),sq))
        if i==1: ov=[spark(e,2+big//2,hx(col))]
        if i==2:
            ov=[jab((e[0]+2,e[1]),9+big*4,col,2+big),{**line((e[0]-14,e[1]-5),(e[0]+2,e[1]-5),hx(col,170)),**line((e[0]-12,e[1]+5),(e[0]+3,e[1]+5),hx(col,170))}]
            if big>1: ov+=[jab((e[0]-3,e[1]-9),10,col,2),jab((e[0]-3,e[1]+8),10,col,2)] # 3星は、素早い3連の突き
        if i==3: ov=[{**line((e[0]-10,e[1]-6),(e[0],e[1]-6),hx(col,120)),**line((e[0]-8,e[1]+6),(e[0]+2,e[1]+6),hx(col,120))}]
        out.append(compose(l,R,over=ov))
    return out
def kettou():
    p=U('kettou'); c=core(p); body=cut(c,(13,24,27,30),(13,31,24,46)); return lunge(body,sword([p[30,34],p[32,34]],p[28,35],p[28,36],12,2.2),arm([p[20,36],p[25,37]],p[27,36],2.4),head=33,L=15)
def koutei():
    p=U('koutei'); c=core(p); body=cut(c,(14,24,26,46)); return lunge(body,sword([p[33,25],p[33,25],p[34,26]],p[30,33],p[31,34],11,3.2,0,0.4),arm([p[21,37],p[27,36]],p[29,35],2.6),col='ffe27a',big=0,L=15)
def veteran():
    p=U('veteran'); c=core(p); s=cut(c,(14,35,19,43)); body=rest(cut(c,(14,27,27,46)),s)
    for y in range(36,42): body[19,y]=p[21,38]; body[18,y]=p[21,38]
    return lunge(body,sword([p[32,26],p[33,27]],p[30,31],p[30,31],10,3.4,0,0.6),arm([p[21,36],p[26,37]],p[29,35],2.6),col='bcd0ff',L=14,hold=s)
def wings(c): return {k:v for k,v in c.items() if k[0]<=20 and v[2]>170 and k[1]>=23}
def wingblade():
    p=U('wingblade'); c=core(p); w=wings(c); body=cut(rest(c,w),(19,27,27,46)); return lunge(body,sword([p[36,25],p[37,26]],p[31,33],p[31,33],13,2.8),arm([p[22,38],p[26,38]],p[29,34],2.4),col='9fe8ff',L=16,wing=w,sh=(25,37))
def seraph():
    p=U('seraph'); R=RIM(p,(23,21)); c=core(p,R); w=wings(c); h={k:v for k,v in p.items() if 20<=k[0]<=27 and 23<=k[1]<=25 and v[:3]!=hx(R)[:3] and not ink(v)}; body=cut(rest(c,w),(19,28,27,46)); W=hx('f4f4f4')
    return lunge(body,sword([p[34,26],W,p[33,28] if not ink(p[33,28]) else W],p[32,31],p[32,31],13,3.4),arm([p[21,37],p[26,37]],p[30,34],2.6),R,'fff0a0',big=2,L=16,wing=w,halo=h,up=-4,sh=(25,37))
def sweep(c,rx,ry,a0,a1,col,w=5): # 横なぎの軌跡。手前側を通る平たい弧
    o={}
    for i in range(141):
        t=i/140; a=math.radians(a0+(a1-a0)*t); 
        for j in range(int(w*t*4)+1):
            r=1-j*0.25/rx*1.5; o[round(c[0]+math.cos(a)*rx*r),round(c[1]-math.sin(a)*ry*r)]=hx('ffffff',235) if t>0.7 and j<w*2 else hx(col,210 if t>0.35 else 120)
    return o
def shogun():
    p=U('shogun'); R=RIM(p,(20,16)); c=core(p,R); flag=cut(c,(14,17,25,23),(15,24,15,45)); body=cut(c,(17,25,27,46)); g=p[31,35]
    wp=sword([hx('f1ede2'),hx('a2b9cf'),hx('5f7ca3')],g,p[30,37],15,4.4,0,0.8,None,3.4); limb=arm([p[22,37],p[26,38]],p[30,37],2.8)
    def fr(k,sq,h,a,front,fa,ov=()):
        b=bend(body,43,k,sq,34); s=(25+round(6*k),37+sq); f=rot(flag,15,45,fa) if fa else flag; w=[wp(h,a),limb(s,h)]; return compose([f,*([b]+w if front else w+[b])],R,over=ov)
    C=(26,38)
    return [fr(-0.04,0,(30,36),62,True,0),fr(-0.16,2,(15,37),172,False,4),fr(0.24,3,(33,39),-6,True,-4,[sweep(C,30,11,190,352,R,6)]),fr(0.28,3,(35,36),14,True,-6,[sweep((26,36),32,12,290,385,R,3)]),fr(0.08,1,(31,37),44,True,-2)]
def kenseitei():
    p=U('kenseitei'); R=RIM(p,(20,23)); c=core(p,R); f1=cut(c,(11,23,16,36)); f2=cut(c,(29,20,34,34)); f3=cut(c,(36,25,40,38)); body=cut(c,(17,24,26,46),(15,37,16,46)); g=p[29,38]; wp=sword([p[31,37],p[32,38]],g,g,11,3); limb=arm([p[21,37],p[25,38]],p[27,38] if not ink(p[27,38]) else hx('ffcfa8'),2.6)
    ctr=[(13.5,29),(31.5,27),(37.5,31)]
    fs=sword([hx('f1ede2'),hx('a2b9cf')],g,hx('9a6430'),10,2.8)
    def fl(i,x,y,a): return fs(at((x,y),a+90,-5),a+90) if a else move((f1,f2,f3)[i],x-ctr[i][0],y-ctr[i][1])
    def fr(k,sq,h,a,F,un=(),ov=()):
        b=bend(body,43,k,sq,34); return compose([fl(0,*F[0]),b,wp(h,a),limb((24+round(6*k),37+sq),h),fl(1,*F[1]),fl(2,*F[2])],R,under=un,over=ov)
    st=lambda x,y,n,a:line((x-n,y),(x-8,y),hx(R,a)); ln=lambda x,y,n,a:{**st(x,y,n,a),**{(q[0],q[1]+1):hx('ffffff',a) for q in st(x,y,n-4,a)}}
    return [fr(-0.03,0,(29,36),40,[(12,26,0),(33,24,0),(40,29,0)]),
            fr(-0.12,0,(28,27),94,[(9,17,-50),(17,8,-62),(38,13,-40)],un=[ring((23,18),17,hx(R,140),0.6)],ov=[spark((28,12),4,hx(R))]),
            fr(0.26,2,(35,36),0,[(50,22,-90),(60,33,-90),(50,44,-90)],un=[ln(50,22,26,200),ln(60,33,22,200),ln(50,44,26,200)],ov=[jab((68,33),7,R,2)]),
            fr(0.3,3,(35,38),-4,[(60,24,-90),(64,33,-90),(60,42,-90)],un=[ln(60,24,24,120),ln(60,42,24,120)]),
            fr(0.08,1,(30,37),30,[(15,22,-20),(33,18,-30),(43,26,-30)])]
def make():
    for f in (kettou,koutei,kenseitei,veteran,shogun,wingblade,seraph): unit(f.__name__,f())
