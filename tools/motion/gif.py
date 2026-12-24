# 動く画像(GIF)を作る。gif.py 保存先.gif 名前… で好きな仲間だけを並べられる。元の絵 → 構え → 溜め → 攻撃 → 振り切り → 戻り の順に見せる
import struct,sys
from parts import *
TIME=[60,12,30,6,14,12] # 1/100秒。溜めは長く、攻撃は一瞬
def lzw(ix):
    d={bytes([i]):i for i in range(256)}; n=258; w=9; out=0; bits=0; buf=bytearray()
    def put(c):
        nonlocal out,bits
        out|=c<<bits; bits+=w
        while bits>=8: buf.append(out&255); out>>=8; bits-=8
    put(256); cur=b''
    for b in ix:
        k=cur+bytes([b])
        if k in d: cur=k; continue
        put(d[cur]); d[k]=n; n+=1
        if n>(1<<w) and w<12: w+=1
        elif n>=4096: put(256); d={bytes([i]):i for i in range(256)}; n=258; w=9
        cur=bytes([b])
    put(d[cur]); put(257)
    if bits: buf.append(out&255)
    return bytes(buf)
def gif(path,frames,W,Hh,Z,bg=(131,165,108),time=TIME):
    pal={bg:0}; tab=[bg]; ims=[]
    for f in frames:
        rows=[]
        for y in range(Hh):
            r=bytearray()
            for x in range(W):
                v=f.get((x,y)); c=bg
                if v: a=v[3]/255; c=tuple(round((v[i]*a+bg[i]*(1-a))/4)*4 if a<1 else v[i] for i in range(3))
                c=tuple(min(255,q) for q in c)
                if c not in pal:
                    if len(tab)<256: pal[c]=len(tab); tab.append(c)
                    else: pal[c]=min(range(256),key=lambda i: sum((tab[i][j]-c[j])**2 for j in range(3))) # 色が多すぎるときは、いちばん近い色
                r+=bytes([pal[c]])*Z
            rows.append(bytes(r)*Z)
        ims.append(b''.join(rows))
    tb=b''.join(bytes(c) for c in tab).ljust(768,b'\0')
    o=b'GIF89a'+struct.pack('<HHBBB',W*Z,Hh*Z,0xf7,0,0)+tb+b'\x21\xff\x0bNETSCAPE2.0\x03\x01\0\0\0'
    for i,im in enumerate(ims):
        d=lzw(im); o+=b'\x21\xf9\x04\x04'+struct.pack('<H',time[i%len(time)])+b'\0\0'+b'\x2c'+struct.pack('<HHHHB',0,0,W*Z,Hh*Z,0)+b'\x08'+b''.join(bytes([len(d[j:j+255])])+d[j:j+255] for j in range(0,len(d),255))+b'\0'
    open(path,'wb').write(o+b';')
def frames(name,src,W,Hh,ox,oy):
    p=load(os.path.join(ROOT,'images','motion',name+'.png')); full=load_a(os.path.join(ROOT,'images','motion',name+'.png'))
    f=[move(load(src),ox,oy)]
    for i in range(5): f.append({(x-i*W,y):v for (x,y),v in full.items() if i*W<=x<(i+1)*W})
    return f
def load_a(path): # 半透明も読む
    import parts; src=open(parts.__file__).read(); i=src.index('def load('); j=src.index('def save('); g=dict(struct=struct,zlib=zlib); exec(src[i:j].replace('>127','>0'),g); return g['load'](path)
def sheet(path,names,cols=4,Z=3): # 何人かを1枚に並べる
    al=[{} for _ in range(6)]; base=lambda n: next(d+n.split('_')[0]+'.png' for d in (os.path.join(ROOT,'images','units',''),os.path.join(ROOT,'images','foes','')) if os.path.exists(d+n.split('_')[0]+'.png'))
    if names[0].split('_')[0] in ('boar','troll','ogre','gargoyle','minotaur','riftlord','spider','sandking','colossus','dragon','voidking','treant'): # 大きい敵
        for k,n in enumerate(names):
            f=frames(n,base(n),176,92,56,26)
            for i in range(6): al[i].update(move(f[i],k%cols*176,k//cols*92))
        return gif(path,al,cols*176,(len(names)+cols-1)//cols*92,Z)
    for k,n in enumerate(names):
        f=frames(n,base(n) if n[:4]!='pet_' else os.path.join(ROOT,'images','foes' if n[:4]=='pet_' else 'units',n+'.png'),104,80,28,26)
        for i in range(6): al[i].update(move(f[i],k%cols*92-8,k//cols*66-14))
    gif(path,al,cols*92,(len(names)+cols-1)//cols*66,Z)
def walks(path,names,cols=6,Z=3): # 歩きの4コマをくり返す
    al=[{} for _ in range(4)]; big=lambda n: 'images/motion/'+n+'_walk.png'
    for k,n in enumerate(names):
        p=load_a(os.path.join(ROOT,big(n))); L=max(x for x,_ in p)>=416; w,h,cw,ch,dx,dy=(176,92,72,72,54,20) if L else (104,80,52,46,26,28)
        for i in range(4): al[i].update({(x-i*w-dx+k%cols*cw,y-dy+k//cols*ch):v for (x,y),v in p.items() if i*w+dx<=x<i*w+dx+cw and dy<=y<dy+ch})
    gif(path,al,cols*cw,(len(names)+cols-1)//cols*ch,Z,time=[13]*4)
if __name__=='__main__' and len(sys.argv)>3 and sys.argv[2]=='walk': walks(sys.argv[1],sys.argv[3:]) # gif.py 保存先.gif walk 名前…
elif __name__=='__main__' and len(sys.argv)>2: sheet(sys.argv[1],sys.argv[2:]) # gif.py 保存先.gif 名前…
elif __name__=='__main__':
    out=sys.argv[1]; U=lambda n: os.path.join(ROOT,'images','units',n+'.png'); T=os.path.join(ROOT,'images','foes','treant.png'); A=[]
    for n,s in (('kishi','kishi'),('longbow','longbow'),('bishop','bishop'),('bishop_heal','bishop'),('heavycav','heavycav')): A.append((n,frames(n,U(s),104,80,28,26),104,80))
    for n in ('treant','treant_big','treant_call'): A.append((n,frames(n,T,176,92,56,26),176,92))
    for n,f,w,h in A: gif(os.path.join(out,'ugoki_'+n+'.gif'),f,w,h,4)
    # 全部を1枚に
    pos=[(0,0),(104,0),(208,0),(312,0),(416,0),(0,80),(176,80),(352,80)]; al=[{} for _ in range(6)]
    for (n,f,w,h),(x,y) in zip(A,pos):
        for i in range(6): al[i].update(move(f[i],x,y))
    gif(os.path.join(out,'ugoki_zenbu.gif'),al,528,172,3)
