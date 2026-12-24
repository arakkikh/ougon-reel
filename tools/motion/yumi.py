# 弓兵系(長弓兵は trial.py)。弓は弦を引いて放つ。クロスボウや銃は、構えて撃ち、反動でのけぞる
from parts import *
from trial import U,unit
W1=hx('f4f4f4')
def bowman(body,cols,limbc,skin,half,R=None,head=33,arrow=None,tipc=W1,two=False,big=0,y=34,sh=(22,36),glow='ffffff'):
    br,bd=cols; gr,gd=limbc; arrow=arrow or br
    def bow(g,a,dep,nock,ar):
        o={}; pts=[]
        for i in range(-24,25):
            t=i/24; q=at(at(g,a,-dep*t*t),a+90,half*t); pts.append(q)
            for j in range(1 if abs(t)>0.86 else 2): X,Y=at(q,a,-j); o[round(X),round(Y)]=bd if j==0 else br
        e0,e1=pts[0],pts[-1]; s={**line(e0,nock,W1),**line(nock,e1,W1)} if nock else line(e0,e1,W1); w={}
        for d in ((-1,2) if two else (0,)):
            if not ar: break
            p=(ar[0],ar[1]+d); L=g[0]-ar[0]+3; w.update(stroke(p,at(p,a,L),1.2,arrow)); t=at(p,a,L+1); w.update(stroke(at(t,a,-1),at(t,a,1.6+big*0.4),2.2+big*0.7,tipc,1.5))
            if not two: w.update({(round(p[0]),round(p[1])-1):W1,(round(p[0]),round(p[1])+1):W1})
        return s,o,w
    def limb(s,e,h): return {**stroke(s,e,2.4,[gr,gd]),**stroke(e,h,2.2,[gr,gd]),**disc(h,1.1,skin)}
    def fr(k,g,a,dep,nock,ar,back,over=(),under=()):
        b=bend(body,43,k,0,head); sx=round((43-36)*k); s,o,w=bow(g,a,dep,nock,ar); L=[limb((sh[0]+sx,sh[1]),((sh[0]+sx+g[0])/2,sh[1]+0.5),g),b,s,o]
        if w: L.append(w)
        L.append(limb((sh[0]-3+sx,sh[1]),*back)); return compose(L,R,over=over,under=under)
    lt=hx(glow,200); x=35; f=half/13
    return [fr(0,(x,y+1),0,6*f+1,(28,y+1),(28,y+1),((22,y+5),(28,y+2))),
            fr(-0.12,(x,y),0,9*f+2,(20,y),(20,y),((14,y+3),(20,y)),[spark((x+6,y),2+big,lt)] if big or half>7 else []),
            fr(0.06,(x+1,y),0,4*f,None,None,((15,y+1),(13,y-2)),[{**ring((x+5,y),3+big,hx(glow,220),0.6),**(line((x+3,y-6),(x+7,y-9),lt) if big else {}),**(line((x+3,y+6),(x+7,y+9),lt) if big else {})}]),
            fr(0.12,(x+1,y+1),-12,3*f,None,None,((14,y+3),(11,y+1)),[ring((x+7,y),5+big*2,hx(glow,110),0.5)]),
            fr(0.03,(x,y+2),-5,6*f,None,None,((16,y+4),(18,y+1)))]
def yumi():
    p=U('yumi'); c=core(p); body=cut(c,(15,27,26,46)); body[26,35]=body[26,36]=p[25,36]
    return bowman(body,(p[35,33],p[36,33]),(p[22,37],p[25,36]),p[23,34],7)
def ranger():
    p=U('ranger'); c=core(p); body=cut(c,(15,27,25,46)); body[25,36]=p[23,37]
    return bowman(body,(p[34,31],p[35,31]),(p[17,39],p[18,39]),p[22,33],8.5,two=True)
def marksman():
    p=U('marksman'); R='%02x%02x%02x'%p[15,24][:3] if (15,24) in p else '8fe07a'; R='%02x%02x%02x'%p[14,24][:3]; c=core(p,R); body=cut(c,(12,24,25,46)); body[24,35]=body[25,35]=p[25,37]
    return bowman(body,(p[35,33],p[36,33]),(p[22,37],p[25,37]),p[22,34],11,R,arrow=p[30,35],tipc=p[37,34],big=2,glow='ffe27a')
def shooter(body,gun,after,R=None,head=34,hip=(26,36),muz=(38,35),kick=1,flash=None,smoke='e8e4da',lift=0):
    # gun=構えている武器 / after=撃ったあとの武器(矢がないなど) / kick=反動の強さ
    def fr(k,sq,g,dx,dy,a,over=()):
        b=bend(body,43,k,sq,head); sx=round((43-36)*k); w=rot(g,*hip,a) if a else g; return compose([b,move(w,round(sx+dx),round(sq+dy))],R,over=over)
    fl=[] if not flash else [{**disc((muz[0]+3+kick,muz[1]),2+kick,hx(flash,235)),**spark((muz[0]+3+kick,muz[1]),4+kick*2,hx(flash))}]
    if not flash: fl=[{**line((muz[0]+2,muz[1]),(muz[0]+8,muz[1]),hx('ffffff',220)),**line((muz[0]-1,muz[1]-6),(muz[0]+3,muz[1]-9),hx('ffffff',160)),**line((muz[0]-1,muz[1]+6),(muz[0]+3,muz[1]+9),hx('ffffff',160))}]
    sm=[] if not flash else [{**disc((muz[0]+1,muz[1]-6),2+kick*0.7,hx(smoke,170)),**disc((muz[0]+4+kick,muz[1]-9),1.4+kick*0.6,hx(smoke,120)),**disc((muz[0]-3,muz[1]-9-kick),1.2,hx(smoke,90))}]
    s2=[] if not flash else [{**disc((muz[0]+2,muz[1]-13),1+kick*0.5,hx(smoke,80))}]
    return [fr(0.05,0,gun,1,1,-10),fr(0.12,2,gun,0,-1,0,[spark((muz[0]+1,muz[1]),2,hx('ffffff',220))]),fr(-0.06*kick,1,after,-1,-1,0,fl),fr(-0.13*kick,0,after,-1-kick,-1,12+4*kick,sm),fr(-0.03,0,gun,0,0,4,s2)]
def crossbow():
    p=U('crossbow'); c=core(p); w=cut(c,(25,31,39,41),(24,35,24,37)); body=rest(c,w); body[24,35]=body[24,36]=body[24,37]=p[24,38]
    after={k:v for k,v in w.items() if not(k[0]>=35 or(k[0]==34 and k[1]==35))}; return shooter(body,w,after,muz=(36,35))
def gunner():
    p=U('gunner'); c=core(p); w=cut(c,(26,33,39,38),(24,36,25,38)); body=rest(c,w)
    for y in (36,37,38): body[24,y]=body[25,y]=p[24,41]
    return shooter(body,w,w,muz=(38,35),kick=1.2,flash='ffcf5a')
def cannoneer():
    p=U('cannoneer'); R='%02x%02x%02x'%p[21,26][:3]; c=core(p,R); w=cut(c,(25,34,40,41),(23,37,24,38),(24,36,24,36),(26,40,29,42)); body=rest(c,w)
    for y in range(35,43):
        for x in (23,24,25): body[x,y]=p[22,41] if x<24 else p[24,42]
    return shooter(body,w,w,R,muz=(39,36),kick=2,flash='ff9a3a',hip=(25,38))
def make():
    for f in (yumi,ranger,marksman,crossbow,gunner,cannoneer): unit(f.__name__,f())
