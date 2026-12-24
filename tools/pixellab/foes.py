# 敵35種とペット2種の下描き。すべて右向き(戦場では左右を反転する)。道具の使い方は units.py と同じ
import os,sys,math
sys.dont_write_bytecode=True; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
import units as u
P,G,rc,ln,dl=u.P,u.G,u.rc,u.ln,u.dl
F={}
def foe(f): P.clear(); f(); F[f.__name__]=dict(P); return f
def el(cx,cy,a,b,c):
    # 丸み。左上が明るく、右下が暗い
    for y in range(math.floor(cy-b),math.ceil(cy+b)+1):
        for x in range(math.floor(cx-a),math.ceil(cx+a)+1):
            p,q=(x-cx)/a,(y-cy)/b
            if p*p+q*q<=1.04: t=p*.7+q; P[x,y]=c[0] if t<-.72 else c[2] if t>.62 else c[1]
def pg(c,*p):
    n=len(p)//2; m=set(); xs,ys=p[::2],p[1::2]
    for y in range(min(ys),max(ys)+1):
        for x in range(min(xs),max(xs)+1):
            s=False; b=n-1
            for a in range(n):
                if (ys[a]>y+.01)!=(ys[b]>y+.01) and x<=(xs[b]-xs[a])*(y+.01-ys[a])/(ys[b]-ys[a])+xs[a]: s=not s
                b=a
            if s: m.add((x,y))
    for x,y in m: P[x,y]=c[0] if (x-1,y) not in m or (x,y-1) not in m else c[2] if (x+1,y) not in m or (x,y+1) not in m else c[1]
def box(x,y,w,h,c): rc(x,y,w,h,c[1]); rc(x,y,w,1,c[0]); rc(x,y,1,h,c[0]); rc(x+w-1,y+1,1,h-1,c[2]); rc(x+1,y+h-1,w-1,1,c[2])
GH="""
ll...lllaa....
.laalaaaaaa.aa
..laaaaaaaaaa.
...aaayeayeA..
...aaaaaaaaaa.
...Aaaeeewa...
....AAaaAA....
"""
GB=".122223.\n12222233\na122223a\na.YYYY.a\n..2223..\n..aa.aA.\n..aa.aA.\n..AA.AAA"
def gob(c,y=4): G(GB,6,y+7,dict(zip('123',c))); G(GH,2,y)
@foe
def goblin(): gob('nhH'); ln(14,13,17,13,'a'); pg('nhH',16,12,17,3,21,2,22,5,19,13); P[18,5]='w'; P[20,8]='w'; P[17,13]='l'
@foe
def thief():
    el(4,14,4.5,5,'mno'.replace('o','N')); rc(3,8,3,2,'N'); P[4,13]='y'; P[4,14]='Y'; P[5,13]='y'; gob('JJK'); G("..pppppP.\n.ppppppPP\npppppppPPP",5,2,{'p':'J','P':'K'}); rc(5,8,9,1,'J'); rc(6,9,8,1,'K'); rc(5,6,1,1,'l')
@foe
def slinger():
    gob('rrR'); G("...rrrr..\n..rrrrrrR\n.rrrrrrrRR",5,2); ln(13,13,17,13,'a'); u.bow(18,7,19,3.4,'h','H',4); u.arrow(12,20,13)
@foe
def shaman():
    G("....rrrrrrr....\n..rrrwwrrrrrR..\n.rwwrrrrrrwwrR.\n.rwwrrwwrrwwRR.\nrrrrrrwwrrrrRRR\nrrrwrrrrrwwrRRR\n.RRRRRRRRRRRRR.",1,1); G(".iiiiiiI\n.iieiieI\n.iieiieI\n.iiiiiiI\n.iiieeiI\n.iiiiiiII\niiiiiiiII\niYYYYYYYI\niiiiiiiII\niiiiiiiiI\n.IIiiiII\n..II.II",4,8); rc(17,9,1,11,'h'); el(17,7,2,2,'wla'); ln(12,14,16,14,'i')
@foe
def sapling():
    G("""
.lla.........lll..
llaaa.....llaaaaA.
laaaaa...laaaaAA..
.AaaaA...aaaAA....
...AaA..aaA.......
.....a.aA.........
.....nhhH.........
....nhhhhHH.......
...nhhhhhhH.......
...nhooHooH.......
...nhoyHoyH.......
...nhhhhhhH.......
...nheeeehH.......
...nhheehhH.......
...nhhhhhhH.......
..nhhhhhhhHH......
.nhhHHhhHhhHH.....
nhH..hH..HHhHH....
""",0,2)
WOLF="""
...............g...g....
..............sg..gg....
..............sggggg....
.............sggggggg...
g............ggggyeggggg
gg..ssssss..ggggggggggGe
.gGsggggggggggggggwwww..
.GGgggggggggggggGGwew...
..Gggggggggggggwww......
...ggggggggggggww.......
...gggGGGGGGgggG........
..ggg.GG....ggGGG.......
..gG...GG...gG..GG......
..gG...GG...gG...G......
..GGg..GGg..GGg..GG.....
"""
@foe
def wolf(): G(WOLF,0,4); P[17,8]='r'
@foe
def hound():
    G(WOLF,0,8,{'s':'J','g':'K','G':'D','w':'o'}); G("""
...........o.....
....o.....oo..o..
...oo..o..oyo.oo.
o..oyo.oo.oyyooy.
oo.oyyooyooyyyoyo
.oooyyyoyyoyyyyoo
""",1,6); P[17,12]='y'; G("..o\n.oy\noyo\n.oo",-1,8); P[21,14]='y'; P[22,15]='o'; P[21,15]='o'
@foe
def bat():
    G("""
p......................P
pp........p...p.......PP
ppp......pp..pp......PPP
pppPp....qpppp....pPppPP
.ppPppp.qpppppp.pppPppP.
.ppPpppPqpyepyePpppPppP.
..ppPppPpppppppPppPppP..
..p.PpPPppweewpPPpP.pP..
.....p..PppppPP..p......
.........PPPPP..........
..........P.P...........
""",0,0); P[12,22]='k'; del P[12,22]
@foe
def vulture():
    G("""
HH....................
HhH...................
HhhHH.................
HhhhhH................
.HhhhhHh..............
.HhHhhhhH......rff....
..HhHhhhhh....rfffF...
..HhhHhhhhh...rfyeYYY.
...HhhHhhhhhiirfffYYYY
....HhhHhhhhiiiiF...Y.
.HHhhhhhhhhhhiii......
HHHHhhhhhhhhhhI.......
.HHHHhhhhhhhhH........
....HHHhhhhHH.........
.......YY.YY..........
......Y.Y.Y.Y.........
""",0,0)
@foe
def beetle():
    el(11,12,10,8,'sgG'); ln(11,4,11,19,'G'); ln(12,4,12,19,'s')
    for x,y in((5,9),(8,14),(15,8),(16,14)): rc(x,y,2,2,'G'); P[x,y]='t'
    el(20,14,4,4,'JKe'); P[21,13]='y'; P[22,13]='y'; G("..n\n.nN\nnN.",22,8); G("nN.\n.nN\n..n",23,16) if 0 else None
    for x in(4,9,14): G("KK\n.K\n.KK",x,20)
@foe
def scorpion():
    G("""
....yy...............
...yy................
..rrr................
.rrR.................
.rR...............rr.
.rR..............rrrr
.rrR.............rR.r
..rrR...rrrr.....rR..
..rrrrrrrrrrrr..rrR..
...rrRrrRrrRrrrrrR.rr
....rrRrrRrrRrrrRRrrr
....RrrRrrRrryeryerR.
.....RRRRRRRRrrrrrR..
....R.R..R.R..RR.....
...R..R..R..R........
...R.R...R..RR.......
""",0,6)
@foe
def spiderling():
    el(6,9,6,5.5,'qpP'); el(14,10,4,4,'qpP'); G("rr\nrr",4,7); P[5,10]='r'; P[4,10]='r'; P[15,9]='y'; P[17,9]='y'; P[16,8]='r'; P[14,8]='r'; P[17,13]='w'; P[15,14]='w'
    for x,d in((3,-2),(7,-1),(11,1),(14,2)): ln(x,13,x+d,18,'P'); P[x+d,18]='Q'
@foe
def skeleton():
    G("..iiiii..\n.iiiiiiI.\niiiiiiiI.\niieeieeI.\niiecieci.\n.iiiieiI.\n..iiiiiI.\n..IeIeI..",5,2); G("...i....\n.iiiiii.\ni.iIiI.i\ni..iiI.i\ni.iIiI..\n...i....\n.JJJJJJ.\n.JKJKJK.\n..i..i..\n..i..i..\n..ii.ii.",5,10); u.blade(15,13,20,4); G(".Y..\nYYYY",13,12); ln(12,13,15,14,'i'); el(4,15,3.6,4.2,'nhH'); rc(4,14,2,2,'y')
@foe
def bandit():
    u.man('mnN','iI','D','rr',belt='R'); G("..rrrr..\n.rrrrrR.\nrrrrrrRR",8,7); G("rR\nRr\nR.",5,10); rc(10,12,6,2,'r'); rc(9,13,7,1,'R'); u.arm(17,16,'n'); rc(14,16,9,2,'h'); ln(21,11,23,14,'s'); ln(23,14,23,19,'s'); ln(23,19,21,22,'s'); ln(21,12,17,16,'w'); ln(21,21,17,17,'w'); ln(16,15,24,15,'w'); P[25,15]='t'
@foe
def cursed():
    G("PP.\nPPp\nPPp\nPPp\nPPp\nPPPp\nPPPp\nP.PP\n..P.",4,15); u.man('JJK','KK','e','KK',belt='P'); G("p.......\npp.JJJ..\n.pJJJJK.\n.JJJJJKK\n.JJJJJKK\n.Jeeeeee\n.JerrerK\n.JJKKKKK\n..KKJKK.",8,5); G("JJJJJJJ\nJKKpKKe\nJKKpKKe\nJKpppKe\nJKKpKKe\nJKKpKKe\n.JKpKe.\n..Kee..",15,15); u.blade(8,15,2,8); G("p.\npp\n.p",8,14)
@foe
def ghost():
    G("""
...wwccc....
..wwccccc...
.wwcccccccc.
.wccccccccc.
wwcceeceecbb
wcccevcevcbb
wcccccccccbb
wccccceeccb.
wcccccccccbb
wccccccccccb
wcccccccccbb
wcccccccccb.
wcccccccbb..
.wccwccbb...
.cc..ccb....
.c....c.....
""",3,1); el(18,10,2.6,3.4,'wcb'); P[18,6]='c'; P[18,10]='w'; ln(12,11,15,11,'c')
@foe
def orc():
    G("...lllaaa..\n..laaaaaaaA\n..aaaaaaaaA\n..aaayeayeA\n..aaaaaaaaa\n..aawaaaawA\n..AAeeeeeA.\n...AAAAAA..",7,3); G("..ttttttu..\n.ttttttttuu\nttttttttuuu",7,1); el(12,18,8,7.5,'nhH'); rc(6,20,13,1,'Y'); el(6,16,3.5,6,'laA'); box(8,25,4,4,'HHD'); box(14,25,4,4,'HHD')
    for x in(16,20,24): box(x,11,4,16,'mnN')
    rc(16,14,12,2,'t'); rc(16,22,12,2,'t'); rc(16,15,12,1,'u'); rc(16,23,12,1,'u'); el(17,19,1.6,1.6,'laA')
@foe
def statue():
    box(9,1,12,9,'sgG'); rc(9,1,12,2,'s'); G("vv.vv\nvv.vv",14,5); rc(13,8,7,1,'G'); G("aa\na.",9,1); box(7,11,16,11,'sgG'); G("..v..\n.vwv.\nvwvvv\n.vvv.\n..v..",13,13); box(2,11,6,12,'sgG'); box(22,11,6,12,'sgG'); rc(3,11,4,1,'a'); P[4,12]='a'; box(9,22,5,6,'gGG'); box(16,22,5,6,'gGG'); ln(9,18,11,21,'G'); ln(20,12,18,14,'G'); box(3,19,5,5,'sgG'); box(23,19,5,5,'sgG')
@foe
def magma():
    el(14,18,9,7.5,'JKe'); el(5,17,4.5,6,'JKe'); el(24,17,4.5,6,'JKe'); el(15,6,6,5.5,'JKe'); G("oo.oo\nyo.yo",14,5); rc(14,9,5,1,'o'); ln(8,13,13,18,'o'); ln(13,18,20,14,'o'); ln(13,18,12,24,'o'); ln(14,18,16,23,'y'); P[13,18]='y'; ln(4,14,6,20,'o'); ln(25,13,23,19,'o'); box(8,24,5,5,'JKe'); box(16,24,5,5,'JKe'); G("o.\nyo\noo",12,-1); P[17,1]='o'
@foe
def imp():
    G("RR.....\nRrRR...\nRrrrRR.\n.RrRrrR\n.RrrRrr\n..RR.RR",1,9); G("w.......w\niw.....wi\n.iw...wi.\n..rrrrrr.\n.rrrrrrrR\n.rrrrrrrR\n.rryerye.\n.rrrrrrrr\n.Rrreeew.\n..RRrrR..",6,0); G(".rrrrR.\nrrrrrrR\nr.nnnR.\nr.nnnR.\n..KKKK.\n..rr.rR\n..rr.rR\n..RR.RR",7,10); ln(13,11,17,11,'r'); G("..o...\n..oo..\n.oyoo.\noyyyo.\noywyoo\noywwyo\n.oyyo.",17,5); G("....\nr...\nRR..\n.RR.\n..RR",3,14)
@foe
def shade():
    G("""
.....pP......
....ppPQ.....
...ppPPQQ....
..ppPPPPQQ...
..pPPPPPPQQ..
.pPPcccPccc..
.pPPPwcPPwc..
.pPPPPPPPPQQ.
.pPPPPPPPPQQ.
pPPPPPPPPPPQQ
pPPPQPPPPQPPPPP
pPPPQPPPPQQPP.P
pPPQPPPPPPQQP..
.PPQPPPPPPQQ...
.PPPPPQPPPQ....
..PPQPPPQQ.....
..P.QPP.QQ.....
....QP...Q.....
.....P.........
""",2,0)
@foe
def watcher():
    el(11,10,10,9.5,'qpP'); el(14,10,6,6,'wiI'); el(16,10,3.4,4,'xrX'); rc(16,8,2,5,'e'); P[15,8]='w'; P[15,9]='w'; ln(5,3,17,3,'P'); ln(4,4,6,4,'P')
    for x,d in((4,-1),(8,1),(12,-1),(16,1)): ln(x,18,x+d,24,'P'); P[x+d,24]='Q'
    for x,y in((4,12),(6,15)): P[x,y]='x'
@foe
def rift():
    el(11,15,10.5,7,'bBQ'); el(23,12,6,5.5,'bBQ'); G("..v....\n.vw..v.\n.vv.vw.\nvwV.vvV\nvvVvwVV\nvvVvvVV",4,4); G("..v\n.vw\nvwV\nvvV",13,5); G("cc\nwc",24,10); G("eeeeeee\nw.w.w.w\nBeeeeee",23,14); ln(5,14,9,18,'v'); ln(9,18,13,15,'v'); ln(13,15,16,18,'v')
    for x in(3,9,15,20): box(x,20,4,6,'BBQ')
@foe
def pet_ferret(): G("""
.............h.h.
............nhhhh
.h..........hhehhh
.hh..nnnnnnnhhhhie
.hHnhhhhhhhhhhiii.
..HhhhhhhhhhhiI...
...hhhhhhhhhhH....
...hH.hH.hH.hH....
...HH.HH.HH.HH....
""",0,8)
@foe
def pet_lion():
    el(9,15,9,5,'mnN'); ln(0,8,1,13,'n'); el(0,7,1.6,1.8,'hHM')
    for x in(2,6,11,15): box(x,18,3,7,'mnN')
    el(19,10,7.4,7.8,'hHM'); el(21,10,4.6,4.8,'mnN'); P[22,9]='e'; P[25,9]='e'; G("eee\niii\n.i.",23,11); rc(15,17,8,2,'r')
@foe
def boar():
    for x in(5,11,24,29): box(x,28,5,9,'NMD')
    el(18,21,17,11,'nNM'); G("""
......DD...DD....
..DD.DDDD.DDDD.DD
.DDDDDMDDDDMDDDDDD
DDMDDDDDMDDDDDMDDD
DDDDMDDDDDDMDDDDDD
""",8,7); pg('stu',8,14,26,13,28,26,9,27); rc(8,15,19,1,'Y'); rc(9,25,19,1,'Y')
    for x in(12,17,22): rc(x,19,2,2,'y'); P[x+1,20]='Y'
    el(33,22,8,8,'nNM'); G("DD.\nNNN\n.NN",28,12); G("yr\nre",35,18); ln(33,16,38,18,'D'); box(38,22,5,6,'ffF'); P[40,24]='e'; P[40,26]='e'; G("....ww\n....wi\n...wwi\nwwwwi.\n.iii..",35,26); ln(1,18,-1,24,'M')
@foe
def troll():
    el(17,28,14,12,'laA'); el(19,30,9,8,'zlV'.replace('V','a')); rc(6,37,24,4,'H'); rc(6,37,24,1,'h'); box(8,40,8,6,'aAA'); box(20,40,8,6,'aAA'); el(5,28,5,10,'laA'); el(20,12,11,9,'laA'); G("V.V..V.V.V.V\nVVV.VVVVVVVV\nVVVVVVVVVVVV",13,1); G("ye...ye\nyy...yy",20,10); el(28,14,4,3.4,'laA'); G("w......w\nweeeeeew\n.eeeeee.",19,17); G("l..\nla.\nlaa\n.aa",7,8)
    pg('nhH',34,20,33,2,43,1,43,8,39,32,35,33); rc(33,8,10,2,'t'); rc(33,9,10,1,'u'); G("w.\nw.\n",44,8); el(35,28,4,4,'laA')
@foe
def ogre():
    el(18,27,15,12,'onN'.replace('o','m')); el(20,13,10,9.5,'mnN'); G("ww...\niww..\n.iww.\n..ii.",8,2); G("...ww\n..wwi\n.wwi.\n.ii..",27,2); G("ye...ye\nyy...yy",20,10); ln(19,8,22,9,'N'); ln(28,8,26,9,'N'); G("eeeeeeeee\nw.eeeee.w\nw.......w",19,17); P[24,14]='N'; P[25,14]='N'; rc(5,33,27,2,'Y'); rc(5,33,27,1,'y'); pg('hHM',4,35,32,35,34,42,2,42); box(8,42,8,6,'nnN'); box(21,42,8,6,'nnN'); el(4,26,5,9,'mnN'); ln(41,8,41,42,'h',2); ln(43,8,43,42,'H'); box(34,3,16,10,'stu'); rc(37,3,2,10,'Y'); rc(46,3,2,10,'Y'); el(35,28,5,4,'mnN'); el(41,28,3.6,3.6,'mnN'); ln(12,24,16,22,'N')
@foe
def treant():
    pg('nhH',14,26,31,26,31,40,38,49,6,49,13,40); pg('hHM',1,17,5,17,8,25,15,28,15,34,6,31,2,25); pg('hHM',45,15,41,16,38,25,30,28,31,34,40,31,44,24); G("hH....\nnhhH..\n.nhhhH",3,47); G("...hH\n..hhH\nhhhHH",37,47)
    for x,y,r,c in((9,14,8,'aAV'),(37,14,8,'aAV'),(16,9,9,'laA'),(30,9,9,'laA'),(23,14,9,'laA'),(12,20,5,'laA'),(34,20,5,'laA')): el(x,y,r,r*.9,c)
    for x,y in((13,4),(27,4),(22,9),(7,11),(35,11),(18,15),(30,16)): rc(x,y,3,1,'l'); P[x+1,y+1]='l'
    G("oo....oo\nyoo..ooy\n.yo..oy.",19,28); G(".eeeeeeee.\neeyeeyeeye\neeyeeyeeye\neeeeeeeeee\n.eeyeeyee.",18,34); ln(17,41,15,47,'H'); ln(28,42,30,47,'H'); ln(23,42,23,47,'H'); G("r.\nrr",10,16); G("rr\n.r",33,8)
@foe
def spider():
    el(16,16,16,14,'qpP'); G("...rr...\n..rrrr..\n.rrrrrr.\n..rrrr..\n...rr...\n..rrrr..\n.rrrrrr.",12,8); el(36,21,9,8.5,'qpP'); G("rr.rr.\nrr.rr.r\n..yy.yy\n..ye.ye",35,16); P[35,16]='w'; P[38,16]='w'; G("ww..ww\nwi..wi\n.w...w\n.w...w",36,27)
    for a,b,c,d,e in((8,24,0,20,-3),(14,28,8,27,5),(27,27,25,26,23),(32,27,31,29,30),(41,26,46,20,47),(38,28,42,27,43)): ln(a,b,c,d,'P',2); ln(c,d,e,41,'P',2); ln(c+1,d,e+1,41,'Q'); P[e,42]='Q'; P[e+1,42]='Q'
@foe
def sandking():
    G("",0,0)
    for x,y,r in((9,24,5),(5,18,4.4),(4,12,4),(7,6,3.6)): el(x,y,r,r,'mYN')
    G("y....\nzyy..\n.zyyy\n..yYY\n....Y",9,1); el(20,27,14,8,'yYN')
    for x in(12,17,22,27): ln(x,20,x+1,34,'N')
    el(36,25,7,6.5,'yYN'); G("y..y..y\nyy.y.yy\nyyyryyy\nYYYYYYY",32,14); G("rr\nre",38,23); G("e.e\nNNN",38,28)
    for a,b in((12,9),(18,16),(25,24),(31,31)): ln(a,33,b,42,'Y',2); P[b+1,42]='N'; P[b+2,42]='N'
    ln(38,30,45,31,'Y',3); el(49,28,5,4.5,'yYN'); G("..yy\n.yyY\nyyY.\nyY..",49,20); G("..Y\n.YY\nYY.",53,26); rc(52,25,3,2,'e'); dl(*[(x,y) for x in range(52,57) for y in range(25,27)])
@foe
def colossus():
    box(15,8,17,12,'sgG'); G("y...y...y...y..y\nyy.yyy.yy..yy.yy\nyyyyyyyyyyyyyyyy\nyYYrrYYvvYYrrYYY\nYYYYYYYYYYYYYYYY",16,3); G("vv..vv\nvw..vw",22,12); rc(22,17,8,1,'G'); box(9,20,29,18,'sgG'); rc(9,20,29,2,'s'); G("....v....\n...vvv...\n..vwwvv..\n.vwwvvvv.\nvvwvvvvvv\n.vvvvvvv.\n..vvvvv..\n...vvv...\n....v....",19,24); rc(9,35,29,2,'G'); rc(9,34,29,1,'s'); box(0,19,10,9,'sgG'); box(37,19,10,9,'sgG'); rc(1,19,8,1,'a'); G("a.aa\n...a",2,20); box(1,28,8,12,'sgG'); box(38,28,8,12,'sgG'); box(12,38,10,11,'gGG'); box(25,38,10,11,'gGG'); ln(11,24,16,30,'G'); ln(16,30,15,33,'G'); ln(35,23,32,27,'G'); rc(10,47,12,2,'G'); rc(25,47,12,2,'G')
@foe
def gargoyle():
    pg('gGK',14,20,8,4,0,1,-2,14,1,12,2,20,6,18,7,26,12,24); ln(7,4,12,20,'g'); ln(3,3,6,18,'K'); pg('gGK',27,20,34,3,42,1,43,14,40,12,39,19,35,17,34,25,29,24); ln(35,5,30,19,'g'); box(12,18,17,15,'sgG'); el(21,11,8.5,8,'sgG'); G("g.......g\nsg.....sg\nsgg...sgg\n.sg...sg.",16,0); G("xx...xx\nwx...wx",20,9); G("eeeeeee\nw.w.w.w",19,15); G("..x..\n.xwx.\nxwxxx\nxxxxx\n.xxx.\n..x..",18,21); box(8,20,5,13,'sgG'); box(28,20,5,13,'sgG'); G("s.s.s",8,33); G("s.s.s",28,33); box(13,32,6,9,'gGG'); box(22,32,6,9,'gGG'); G("sggggG",12,40); G("sggggG",22,40)
@foe
def minotaur():
    el(17,27,14,11,'nNM'); el(5,27,5,9,'nNM'); el(20,20,12,8,'nNM'); G("DDDD\nDMDDD\nMDDDDD\nDDMDDDD\nDDDDDDD\n.DDMDDD\n..DDDDD",9,8); el(23,12,9,8,'nNM'); G("ww.......\nwwww.....\n.iwwwww..\n..iiwwwww\n....iiiii",8,1); G("...oo\n..ww.\n.www.\nwwwi.\nwii..",28,0); G("yy\nye",26,9); ln(24,7,28,9,'D'); el(31,15,4.5,4,'mfF'); P[32,14]='e'; P[34,14]='e'; G("yYy",31,18); rc(5,34,25,2,'Y'); rc(5,34,25,1,'y'); pg('JKe',5,36,30,36,31,43,4,43); box(8,42,7,6,'NMD'); box(21,42,7,6,'NMD'); rc(8,47,7,2,'e'); rc(21,47,7,2,'e'); ln(42,4,42,46,'h',2); G("...s.........s\n..ws..ss.sss.st\n.wss.sst.ssttstt\n.wsssssttssstttt\n.wsss.st.sstttt\n..wss.....sstt\n...s........t",36,3); el(35,28,5,4,'nNM'); el(42,27,3.6,3.6,'nNM')
@foe
def dragon():
    pg('rRe',17,24,8,8,0,2,-1,20,3,16,5,25,9,21,12,29); ln(8,9,14,24,'o'); ln(2,6,6,22,'r'); pg('rrR',8,30,2,37,-3,43,7,43,14,37); G("o..\noo.\nyoo\noo.\no..",-5,38); el(19,33,12,10,'rrR'); box(11,40,8,9,'rRR'); box(23,40,8,9,'rRR'); rc(10,48,10,1,'i'); rc(23,48,10,1,'i'); pg('rrR',19,28,24,8,34,8,33,20,33,33); pg('ymn'.replace('n','Y'),27,18,33,18,34,40,24,41)
    for y in(21,25,29,33,37): ln(26,y,33,y,'Y')
    el(31,10,8,6.5,'rrR'); pg('rrR',32,8,43,10,45,13,44,16,32,16); G("yy\nye",34,7); P[42,11]='e'; G("eeeeeeeee\nw.w.w.w.w",35,16); pg('rRR',32,18,43,18,42,20,33,21); G("w.......\nww....w.\n.wwi..ww\n..wwi.iw\n...iii.i",22,-1); G("oo\n.oo",21,12); G("oo\n.oo",19,18); G("oo.\n.oo",16,23); G("...oo\n.ooyyo\noyywwyo\n.ooyyo\n...oo",47,14); ln(26,30,33,34,'r',2); G("i.i.i",32,34)
@foe
def voidking():
    el(20,18,20,19,'pPQ'); el(20,18,17,16,'KQQ')
    for x,y in((7,10),(12,5),(33,9),(35,20),(5,22),(28,4),(9,28)): P[x,y]='w'
    for x,y in((9,15),(34,14),(31,27)): P[x,y]='v'; P[x+1,y]='v'; P[x,y+1]='v'
    pg('JPQ',14,24,28,24,31,36,36,50,30,47,26,50,21,47,15,50,11,47,4,50,9,36); pg('qpP',19,27,25,27,27,44,16,44); el(22,16,7,7,'wiI'); G("rr...rr\nee...ee",20,15); rc(22,20,5,1,'e'); G("y..y..y..y\nyy.yy.yy.y\nyyyyxyyyyy\nyYYxxxYYYY\nYYYYYYYYYY",16,5); pg('qpP',9,24,20,22,32,22,35,26,24,28,12,29); ln(31,27,39,29,'p',3); el(42,26,4,4,'wqp'); P[42,21]='q'; P[47,26]='q'; P[42,31]='q'; ln(10,28,5,37,'p',3); G("ii\niI",4,38)
@foe
def riftlord():
    pg('pPQ',9,17,18,17,14,42,8,40,5,43,1,41); box(13,18,18,14,'JBQ'); el(22,11,8.5,8,'JBQ'); G("B........B\nJB......JB\n.JB....JB.\n.JJB..JBB.",17,0); G("eeeeeeeeee\nevvveevvve\neeeeeeeeee",21,9); el(13,20,5,4.5,'cBQ'); el(31,20,5,4.5,'cBQ'); G("...v...\n..vwv..\n.vwwvv.\nvvwvvvv\n.vvvvv.\n..vvv..\n...v...",19,20); rc(13,31,18,2,'Y'); box(14,33,7,11,'BBQ'); box(24,33,7,11,'BBQ'); rc(13,43,8,2,'e'); rc(24,43,8,2,'e'); G("sssssssssss\nsBBBBBBBBBe\nsBBBBvBBBBe\nsBBBvwvBBBe\nsBBvwvvvBBe\nsBBBvvvBBBe\nsBBBBvBBBBe\n.sBBBBBBBe.\n..sBBBBBe..\n...sBBBe...\n....see....",2,22); ln(33,22,38,25,'B',3); pg('wvV',38,24,43,0,48,1,47,6,42,25); ln(45,3,40,23,'w'); G("yy......\n.YYYYYYy\n......yy",36,24); ln(39,27,38,30,'H',2)
SETS=dict(a='goblin thief slinger shaman sapling',b='wolf hound vulture scorpion beetle',c='skeleton bandit cursed ghost spiderling',d='orc statue magma rift',e='imp shade watcher bat pet_ferret pet_lion',f='boar troll ogre',g='treant spider sandking',h='colossus gargoyle minotaur',i='dragon voidking riftlord')
def sheet(names,out):
    u.U.update(F); m=min(min(y for _,y in F[n])-max(y for _,y in F[n]) for n in names)
    px={}; X=1; k=(0x2a,0x24,0x26,255); pos={}; Hh=-m+7; Hh+=Hh%2
    for n in names:
        f=F[n]; l=min(x for x,_ in f); r=max(x for x,_ in f); b=max(y for _,y in f); q={(x-l+X+1,y-b+Hh-3):bytes.fromhex(u.C[c])+b'\xff' for (x,y),c in f.items()}
        for x,y in q:
            for a,c in((1,0),(-1,0),(0,1),(0,-1)):
                if (x+a,y+c) not in q: px[x+a,y+c]=bytes(k)
        px.update(q); pos[n]=(X,r-l+3); X+=r-l+7
    W=X+X%2
    if out: u.g0.png(out,W,Hh,px); print(os.path.basename(out),W,Hh)
    return px,pos,Hh
if __name__=='__main__':
    for k,v in SETS.items(): sheet(v.split(),f'{sys.argv[1]}/f_{k}.png')
