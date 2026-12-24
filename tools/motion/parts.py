# 攻撃の絵を作る道具。元の絵を部位に分け、動かし、描き足し、黒い線と縁取りを付け直す(追加の道具は不要)
import os,struct,zlib,math
H=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(H,'..','..')
INK=(0x2a,0x24,0x26,255)
def hx(s,a=255): return tuple(int(s[i:i+2],16) for i in (0,2,4))+(a,)
def load(path):
    d=open(path,'rb').read(); p=8; z=b''
    while p<len(d):
        n,t=struct.unpack('>I4s',d[p:p+8]); c=d[p+8:p+8+n]; p+=12+n
        if t==b'IHDR': W,Hh,bit,ct=struct.unpack('>IIBB',c[:10]); assert (bit,ct)==(8,6),path
        if t==b'IDAT': z+=c
    r=zlib.decompress(z); px={}; pv=bytearray(W*4); q=0
    for y in range(Hh):
        ft=r[q]; ln=bytearray(r[q+1:q+1+W*4]); q+=1+W*4
        for i in range(W*4):
            a=ln[i-4] if i>3 else 0; b=pv[i]; c=pv[i-4] if i>3 else 0
            if ft==1: v=a
            elif ft==2: v=b
            elif ft==3: v=(a+b)//2
            elif ft==4:
                e=a+b-c; pa,pb,pc=abs(e-a),abs(e-b),abs(e-c); v=a if pa<=pb and pa<=pc else b if pb<=pc else c
            else: v=0
            ln[i]=(ln[i]+v)&255
        for x in range(W):
            if ln[x*4+3]>127: px[x,y]=tuple(ln[x*4:x*4+4])
        pv=ln
    return px
def save(path,px,W,Hh):
    raw=b''.join(b'\0'+b''.join(bytes(px.get((x,y),(0,0,0,0))) for x in range(W)) for y in range(Hh))
    ch=lambda t,c: struct.pack('>I',len(c))+t+c+struct.pack('>I',zlib.crc32(t+c))
    open(path,'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',W,Hh,8,6,0,0,0))+ch(b'IDAT',zlib.compress(raw,9))+ch(b'IEND',b''))
N4=((1,0),(-1,0),(0,1),(0,-1))
def outside(px):
    xs=[x for x,_ in px]; ys=[y for _,y in px]; a,b,c,d=min(xs)-2,max(xs)+2,min(ys)-2,max(ys)+2
    out=set(); st=[(a,c)]
    while st:
        x,y=st.pop()
        if x<a or x>b or y<c or y>d or (x,y) in out or (x,y) in px: continue
        out.add((x,y)); st+=[(x+i,y+j) for i,j in N4]
    return out
def ink(c): return max(c[:3])<0x34
def core(px,rim=None):
    # 縁取りと、いちばん外の黒い線をはがす(あとで付け直す)
    if rim: px={k:v for k,v in px.items() if v[:3]!=hx(rim)[:3]}
    empty=lambda p: p not in px
    return {k:v for k,v in px.items() if not (ink(v) and any(empty((k[0]+i,k[1]+j)) for i,j in N4))}
def cut(px,*boxes): return {k:v for k,v in px.items() if any(a<=k[0]<=c and b<=k[1]<=d for a,b,c,d in boxes)}
def rest(px,*parts): return {k:v for k,v in px.items() if not any(k in q for q in parts)}
def move(px,dx,dy=0):
    dx,dy=round(dx),round(dy); return {(x+dx,y+dy):v for (x,y),v in px.items()}
def lean(px,base,k,dy=0): return {(x+round((base-y)*k),y+dy):v for (x,y),v in px.items()} # 足元を動かさずに体を傾ける
def bend(px,base,k,squat=0,head=-99):
    # base から上を傾け、squat だけ沈める(足はそのまま)。head より上は顔がゆがまないように丸ごと動かす
    o={}
    for (x,y),v in px.items():
        if y>=base: o.setdefault((x,y),v)
    for (x,y),v in px.items():
        if y<base: o[x+round((base-max(y,head))*k),y+squat]=v
    return o
def rot(px,cx,cy,deg):
    a=math.radians(deg); c,s=math.cos(a),math.sin(a); o={}
    R=int(max(math.hypot(x-cx,y-cy) for x,y in px))+2
    for y in range(int(cy)-R,int(cy)+R+1):
        for x in range(int(cx)-R,int(cx)+R+1):
            dx,dy=x-cx,y-cy; k=(round(cx+dx*c-dy*s),round(cy+dx*s+dy*c))
            if k in px: o[x,y]=px[k]
    return o
def at(p,deg,r): return (p[0]+math.cos(math.radians(deg))*r,p[1]-math.sin(math.radians(deg))*r)
def stroke(p,q,w,cols,taper=0):
    # p から q への太い線。cols は線の横方向の色(進む向きの左から右)
    if isinstance(cols,tuple): cols=[cols]
    L=math.hypot(q[0]-p[0],q[1]-p[1])
    if L<1: return disc(p,w/2,cols[0]) # 長さがほとんどないときは丸
    ux,uy=(q[0]-p[0])/L,(q[1]-p[1])/L; o={}; m=int(w)+2
    for y in range(int(min(p[1],q[1]))-m,int(max(p[1],q[1]))+m+1):
        for x in range(int(min(p[0],q[0]))-m,int(max(p[0],q[0]))+m+1):
            dx,dy=x-p[0],y-p[1]; u=dx*ux+dy*uy; v=-dx*uy+dy*ux; hw=w/2
            if taper and u>L-taper: hw*=max(0.2,(L-u)/taper)
            if -0.3<=u<=L+0.3 and abs(v)<=hw: o[x,y]=cols[min(len(cols)-1,int((v+w/2)/w*len(cols)))]
    return o
def line(p,q,col): # 1ドットの線
    n=int(max(abs(q[0]-p[0]),abs(q[1]-p[1]),1)); return {(round(p[0]+(q[0]-p[0])*i/n),round(p[1]+(q[1]-p[1])*i/n)):col for i in range(n+1)}
def disc(p,r,col): return {(x,y):col for x in range(int(p[0]-r)-1,int(p[0]+r)+2) for y in range(int(p[1]-r)-1,int(p[1]+r)+2) if math.hypot(x-p[0],y-p[1])<=r}
def ring(p,r,col,w=0.6,sy=1): return {(x,y):col for x in range(int(p[0]-r)-2,int(p[0]+r)+3) for y in range(int(p[1]-r)-2,int(p[1]+r)+3) if abs(math.hypot(x-p[0],(y-p[1])/sy)-r)<=w}
def dots(rows,x0,y0,pal): return {(x0+i,y0+j):pal[c] for j,r in enumerate(rows) for i,c in enumerate(r) if c in pal}
def trail(p,r0,r1,a0,a1,col):
    # 武器の軌跡。a0(古い側)から a1(今の武器の側)へ、太く明るくなる
    o={}; w=hx('ffffff',235); c1=hx(col,220); c2=hx(col,120)
    for x in range(int(p[0]-r1)-1,int(p[0]+r1)+2):
        for y in range(int(p[1]-r1)-1,int(p[1]+r1)+2):
            r=math.hypot(x-p[0],y-p[1]); a=math.degrees(math.atan2(p[1]-y,x-p[0]))
            for q in (a,a+360,a-360):
                t=(q-a0)/(a1-a0)
                if 0<=t<=1 and r1-(r1-r0)*t<=r<=r1: o[x,y]=w if t>0.72 and r>r1-(r1-r0)*0.55 else c1 if t>0.4 else c2
    return o
def spark(p,r,col): # 十字に光る
    x,y=round(p[0]),round(p[1]); o={}
    for i in range(1,int(r)+1):
        for a,b in N4: o[x+a*i,y+b*i]=col if i>r//2 else hx('ffffff')
    for a in (-1,1):
        for b in (-1,1): o[x+a,y+b]=col
    o[x,y]=hx('ffffff'); return o
def compose(layers,rim=None,under=(),over=()):
    # layers=奥から順の部位。1枚ごとに黒い線を付けて重ね、最後に全体を縁取る
    c={}
    for l in layers:
        for (x,y) in l:
            for i,j in N4:
                if (x+i,y+j) not in l: c[x+i,y+j]=INK
        c.update(l)
    if rim:
        out=outside(c); r=hx(rim)
        for (x,y) in [k for k in out if any((k[0]+i,k[1]+j) in c for i,j in N4)]: c[x,y]=r
    f={}
    for u in under: f.update(u)
    f.update(c)
    for u in over: f.update(u)
    return f
TABLE={}
def strip(key,kind,frames,W,Hh,ox,oy):
    # 5枚を横に並べて保存。ox,oy=元の絵の左上が、広げた枠のどこに来るか
    name=key if kind=='atk' else key+'_'+kind; out={}
    for i,f in enumerate(frames):
        for (x,y),v in f.items():
            X,Y=x+ox,y+oy
            if not(0<=X<W and 0<=Y<Hh): print('はみ出し',name,i+1,(x,y)); continue
            out[i*W+X,Y]=v
    d=os.path.join(ROOT,'images','motion'); os.makedirs(d,exist_ok=True); save(os.path.join(d,name+'.png'),out,W*len(frames),Hh)
    TABLE.setdefault(key,dict(w=W,h=Hh,ox=ox,oy=oy))[kind]="images/motion/"+name+".png"
def write():
    # ゲームが読む一覧(data/motion.js)
    rows=["  %s: { w: %d, h: %d, ox: %d, oy: %d, %s }"%(k,t['w'],t['h'],t['ox'],t['oy'],', '.join("%s: '%s'"%(n,p) for n,p in t.items() if n not in('w','h','ox','oy'))) for k,t in TABLE.items()]
    open(os.path.join(ROOT,'data','motion.js'),'w').write("// 攻撃の動きの絵。tools/motion/make.py が書き出すので、ここは直さない\nDATA.motion = {\n"+",\n".join(rows)+"\n};\n")
