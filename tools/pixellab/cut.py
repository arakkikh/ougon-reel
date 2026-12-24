# PixelLabで仕上げた横一列の絵(raw/)を1体ずつに切り分け、images/units/ に48×48で保存する。
# 使い方: python3 tools/pixellab/cut.py  (追加の道具は不要。PixelLabの回数も使わない)
import os,struct,zlib,sys
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); sys.dont_write_bytecode=True
import grid,units
OUT=os.path.join(H,'..','..','images','units')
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
            if ln[x*4+3]>127: px[x,y]=bytes(ln[x*4:x*4+3])+b'\xff'
        pv=ln
    return px
# つぶれた所だけ、下描きのドットに戻す範囲(x,y,幅,高さ。units.py の座標)
MEND=dict(kaizokuou=[(8,11,8,6)],healer=[(9,11,7,4)],bishop=[(8,9,8,7)],raider=[(8,10,8,5)],muhou=[(9,12,7,2)],illusionist=[(11,12,5,4)],ringmaster=[(8,12,8,3)])
# 3つ星の縁取り。陣営の色
RIM=dict(kishi='7fb0ff',kaizokuou='ff8a70',longbow='8fe07a',marksman='8fe07a',konoe='7fb0ff',muhou='ff8a70',archhexer='d79bff',bishop='ffe48a',heavycav='7fb0ff',outlawcav='ff8a70',kenseitei='7fb0ff',shogun='7fb0ff',deathknight='a8d8b0',cannoneer='ffb45a',abysslord='5ac8b8',archsage='8f9cff',hadesrider='a8d8b0',seraph='fff0a0',ringmaster='ffd84a',illusionist='ffd84a')
def save(name,px,body):
    x0=min(x for x,_ in px); x1=max(x for x,_ in px); y1=max(y for _,y in px)
    a=round((body+(x0+x1)/2)/2); a=max(x1-46,min(x0+23,a)) # 体と全体の真ん中あたりを、枠の中央にそろえる
    q={(x-a+24,y-y1+46):c for (x,y),c in px.items()}
    if name in RIM:
        col=bytes.fromhex(RIM[name])+b'\xff'
        # 外側とつながっている所だけを縁取る(脚の間や弓の内側には入れない)
        out={(-1,-1)}; st=[(-1,-1)]
        while st:
            x,y=st.pop()
            for i,j in((1,0),(-1,0),(0,1),(0,-1)):
                k=(x+i,y+j)
                if -1<=k[0]<=48 and -1<=k[1]<=48 and k not in q and k not in out: out.add(k); st.append(k)
        for x,y in list(q):
            for i,j in((1,0),(-1,0),(0,1),(0,-1)):
                if (x+i,y+j) in out and y+j<47: q[x+i,y+j]=col
    assert all(0<=x<48 and 0<=y<48 for x,y in q),(name,min(q),max(q)); grid.png(os.path.join(OUT,name+'.png'),48,48,q)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); n=0
    for k,v in units.SETS.items():
        names=v.split(); done=load(f'{H}/raw/out{k}.png'); d,pos,Hh=units.sheet(names,None)
        for i in names:
            X,w=pos[i]; u=units.U[i]; l=min(x for x,_ in u); b=max(y for _,y in u); p={(x,y):c for (x,y),c in done.items() if X-1<=x<X+w+1}
            for a,t,ww,hh in MEND.get(i,[]):
                for x in range(a,a+ww):
                    for y in range(t,t+hh):
                        s=(x-l+X+1,y-b+Hh-3); p.pop(s,None)
                        if s in d: p[s]=d[s]
            if i=='bishop': # 帽子と顔のあいだの余分な3段をつめて、背を低くする
                X0,Y0=X+1-l,Hh-3-b; p={(x,y+3 if x<X0+18 and y<Y0+9 else y):c for (x,y),c in p.items() if not (x<X0+18 and Y0+9<=y<Y0+12)}
            save(i,p,12-l+X+1); n+=1
    f=load(f'{H}/raw/first4.png')
    for i,a,b,body in(('senshi',2,19,10),('kishi',23,46,33),('mahou',49,70,57)): save(i,{k:c for k,c in f.items() if a<=k[0]<b},body); n+=1
    print(n,'体を保存')
