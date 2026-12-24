# 敵35種とペット2種を raw/foe_*.png から切り分け、images/foes/ に保存する(小さい敵は48×48、強敵とボスは64×64)
import os,sys
sys.dont_write_bytecode=True; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
import foes,grid
from cut import load
OUT=os.path.join(H,'..','..','images','foes')
# 形がつぶれた所だけ、下描きのドットに戻す範囲(x,y,幅,高さ。foes.py の座標)。ALL=全体
ALL=(-20,-20,90,90)
MEND=dict(vulture=[ALL],scorpion=[ALL],spiderling=[ALL],imp=[ALL],pet_ferret=[ALL],bandit=[ALL],bat=[(8,2,8,9)],magma=[(12,3,9,8)],shade=[(5,4,8,3)],boar=[(33,17,6,4)],spider=[(33,15,10,6)],sandking=[(36,22,6,4)],beetle=[(18,10,9,8)],skeleton=[(5,2,8,8)],statue=[(13,4,8,5)],cursed=[(8,4,8,8)])
FLY=dict(bat=9,vulture=7,watcher=4,shade=2,ghost=3) # 浮いている敵は、地面から離す高さ
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); n=0
    for k,v in foes.SETS.items():
        names=v.split(); done=load(f'{H}/raw/foe_{k}.png'); d,pos,Hh=foes.sheet(names,None); S=64 if k in 'fghi' else 48
        for i in names:
            X,w=pos[i]; f=foes.F[i]; l=min(x for x,_ in f); b=max(y for _,y in f); p={(x,y):c for (x,y),c in done.items() if X-2<=x<X+w+2}
            for a,t,ww,hh in MEND.get(i,[]):
                for x in range(a,a+ww):
                    for y in range(t,t+hh):
                        s=(x-l+X+1,y-b+Hh-3)
                        if not X-2<=s[0]<X+w+2: continue
                        p.pop(s,None)
                        if s in d: p[s]=d[s]
            x0=min(x for x,_ in p); x1=max(x for x,_ in p); y1=max(y for _,y in p); a=(x0+x1)//2
            q={(x-a+S//2,y-y1+S-2-FLY.get(i,0)):c for (x,y),c in p.items()}
            assert all(0<=x<S and 0<=y<S for x,y in q),i
            grid.png(f'{OUT}/{i}.png',S,S,q); n+=1
    print(n,'体を保存')
