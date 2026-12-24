# 残り31体の下描き。体は共通の形、装備と輪郭は職ごとに描く。足元は y=25
import sys
import grid as g0
C=dict(g0.C); C.update(a='5fae5c',A='37743f',l='a8dc8c',o='ec8a3c',O='a9522b',v='52c8b8',V='2b7c7a',z='fff4b8',K='3b3646',J='5c566e',i='f6f1e4',I='cdbfa6',x='e86aa8',X='9c3a74')
P={}
def G(t,x,y,m=None):
    for j,r in enumerate(t.strip('\n').split('\n')):
        for i,c in enumerate(r):
            if m and c in m: c=m[c]
            if c not in '. ': P[x+i,y+j]=c
def rc(x,y,w,h,c):
    for i in range(w):
        for j in range(h): P[x+i,y+j]=c
def ln(a,b,c,d,ch,w=1):
    n=max(abs(c-a),abs(d-b),1)
    for k in range(n+1):
        for q in range(w): P[round(a+(c-a)*k/n)+q,round(b+(d-b)*k/n)]=ch
def dl(*p):
    for q in p: P.pop(q,None)
HEAD="..7777..\n.777778.\n.777788.\n.788888.\n.8FeFFeF\n.8FffffF\n..FfffF."
BODY=".1222223\n11222233\n12222233\n.2222233\n.9999y99\n.2232233\n.2232233\n..44.55.\n..44.55.\n..66.66.\n..66.666"
ROBE=".1222223\n11222233\n12232233\n.2233233\n.9999999\n.1223223\n11223233\n11223233\n112232233\n122332233\n122332233"
def man(t,leg='hH',boot='D',hair='hH',belt='h',robe=0,x=8,y=8):
    m=dict(zip('123',t)); m.update({'4':leg[0],'5':leg[1],'6':boot,'7':hair[0],'8':hair[1],'9':belt}); G(HEAD,x,y,m); G(ROBE if robe else BODY,x,y+7,m)
def arm(x,y,c,x0=14,y0=16): ln(x0,y0,x,y,c,1); ln(x0,y0+1,x,y+1,c,1); P[x,y]='f'; P[x,y+1]='f'
def bow(x,y0,y1,k,c,d,pull=3):
    m=(y0+y1)//2; ln(x,y0,x-pull,m,'w'); ln(x-pull,m,x,y1,'w')
    for y in range(y0,y1+1):
        q=round(k*(1-((y-m)/((y1-y0)/2))**2)**.5) if y0<y<y1 else 0; P[x+q,y]=c; P[x+q+1,y]=d
def arrow(x0,x1,y,c='h',tip='w'): ln(x0,y,x1,y,c); P[x1+1,y]=tip; P[x1,y-1]=tip; P[x1,y+1]=tip
def blade(x,y,x2,y2): ln(x,y,x2,y2,'w'); ln(x+1,y,x2+1,y2,'s'); ln(x+2,y,x2+1,y2+1,'t')
def horse(n='nNMDm',x=2,y=8):
    m=dict(zip('nNMDm',n)); G("""
..................n.n..
.................Nnnn..
...............MMnnnnn.
..............MMnnnennn
.............MMnnnnnnmm
............MMnnnnn.mmN
D..........MMnnnnN.....
DM..nnnnnnnMnnnnnN.....
DDMnnnnnnnnnnnnnNN.....
.DDnnnnnnnnnnnnnN......
.DDnnnnnnnnnnnnNN......
.D.nnnnnnnnnnnNN.......
.D.NnnNNmmmmNNnnN......
...Nnn..N....NNnnN.....
..NNn...NN.....N.nnn...
..Nn.....N....N...nn...
..N......NN..NN...NM...
..MM......MM..MM.......""",x,y,m)
def rider(t,hair='hH',leg='gG',boot='G',x=6,y=2):
    m=dict(zip('123',t)); m.update({'7':hair[0],'8':hair[1]}); G(HEAD,x,y,m); G(".1222223\n11222233\n12222233\n.2222233\n.hhhhyhh",x,y+7,m); G("rr44..rr\n.r444.r.\n..Y444..\n...444..\n....45..\n....666.",x,y+12,{'4':leg[0],'5':leg[1],'6':boot})
U={}
def unit(f): P.clear(); f(); U[f.__name__]=dict(P); return f
KET="...wss....\n..wssstt..\n..wssssu..\n.tttttttuu"
@unit
def heishi():
    man('cbB','gG','G',belt='h'); G(KET,7,8); blade(0,0,0,0); dl((0,0),(1,0),(2,0),(1,1)); ln(18,12,26,12,'w'); ln(18,13,25,13,'t'); rc(17,11,1,4,'Y')
    G("wwwwwwwt\nwbbYYbBt\nwbbYYbBt\nwYYYYYYt\nwYYYYYYt\nwbbYYbBt\nwbbYYbBt\nwbbYYbBt\n.tbYYBt.\n..tttu..",16,14)
CUT="....ww.\n...wwst\n...wsst\n..wwst.\n..wsst.\n.wwst..\n.wst...\nYYY...."
@unit
def kaizoku():
    ln(3,13,8,10,'r'); ln(4,15,8,11,'R'); man('wws','HD','D','DD',belt='r'); G("..rrrr..\n.rrwrrR.\n.rrrrrRR\n.RRRRRRR",8,8); rc(13,12,2,1,'k'); rc(15,11,1,1,'k'); rc(9,15,1,4,'h'); rc(14,15,2,4,'H'); G("rrR\n.rR\n.r.",7,20); arm(18,12,'w'); G(CUT,17,4)
@unit
def kaizokuou():
    man('rrR','KJ','D','DD',belt='Y'); rc(11,15,3,4,'i'); G("...ww.......\n..wwKKKKK...\n...KKywyKK..\n..KKKyYyKKK.\n.YYYYYYYYYYY",6,7); G(".DDDDDDD\n..DDDDD.\n...DDD..",8,13); rc(11,14,2,1,'F')
    G("rrR\nrrR\nrrR\nrrR\nrrRR\n.rrR",6,19); G("rR\nrR\nrR\nrrR\n.rR",15,20); arm(19,13,'r'); G(CUT,18,5); G("YYY.\n.wst\n.wst\nwwst\nwst.\nst..",3,17,); rc(7,16,1,2,'f')
@unit
def yumi():
    G("w.w\nhhH\nhhH\nhhH\nhHD",5,13); man('laA','hH','D','yY'); rc(8,11,9,1,'a'); ln(5,12,8,11,'A'); arm(17,15,'a'); bow(20,9,22,4,'h','H'); arrow(15,24,15); P[17,15]='f'; P[24,16]='f'
@unit
def crossbow():
    man('laA','hH','D','hH'); G("..AAAA..\n.AaaaaA.\nAAaaaaAA\nAAAAAAAA",8,8); rc(11,15,3,3,'h'); arm(18,16,'A'); rc(15,15,12,2,'h'); ln(15,17,22,17,'H'); G(".ts\n..ts\n...ts\n...ts\n...ts\n...ts\n..ts\n.ts",21,12); ln(21,12,18,15,'w'); ln(21,19,18,16,'w'); rc(26,15,2,1,'w'); rc(17,17,1,2,'f')
@unit
def longbow():
    G("aA..\naaA.\naaA.\naaA.\naAA.\naaA.\naaA.\naA..",5,15); man('laA','hH','D','yY',belt='Y'); G("yYY\nyYY\nyY.\nyY.",7,12); G("..aaaa..\n.alaaaA.\naaaaaaAA\naAAAAAAA",8,8); P[12,10]='y'; arm(18,15,'a'); bow(20,2,27,5,'h','H',4); arrow(14,26,15,'I'); P[16,15]='f'; P[25,16]='f'
@unit
def ranger():
    G("aA\naA\naaA\naaA\naaA\naAA",6,16); man('hHD','gG','D','hH'); G("...aaa...\n..aaaaA..\n.alaaaaA.\naalaaaaAA\naAFeFFeFA\naA.ffffFA\n.aAFfffA.\n..aaaaA..",7,8); P[10,13]='F'; arm(19,14,'a'); bow(20,7,22,4,'H','D',3); arrow(14,24,13); arrow(14,24,16); P[18,14]='f'; P[24,15]='f'
@unit
def marksman():
    G("yY..\naA..\naaA.\naaA.\naaA.\naAA.\naaA.",5,14); man('laA','iI','H','yY',belt='Y'); G("w.........\nww........\n.ww.aaa...\n..waaaaA..\n..aaaaaaA.\naaaaaaaaaaA",4,6); P[13,10]='y'; arm(18,15,'a'); bow(20,5,25,5,'Y','H',4); arrow(14,27,15,'z','y'); rc(26,14,3,3,'y'); rc(27,15,1,1,'w'); P[16,15]='f'; P[25,16]='f'
def spear(x,y0,y1,c='h',d='H'): rc(x,y0,1,y1-y0,c)
@unit
def yari():
    man('yoO','hH','D','hH'); G("..hhhh..\n.hhhhhH.\n.HHHHHHH",8,8); ln(10,21,25,12,'h'); ln(10,22,25,13,'H'); G("..ww\n.wws\n.wst\n..t.",24,9); arm(17,17,'o'); rc(12,20,2,1,'f')
@unit
def halberd():
    man('yoO','tu','u','hH'); G(KET,7,8); rc(21,4,1,22,'h'); G("..w...\n.ws...\n.wsww.\n.wswws\n.wswst\n..tst.\n..t...",19,0); arm(20,15,'o'); G("tttttt\ntooYot\ntoYYYt\ntooYot\n.tooot\n..tt..",6,16)
@unit
def konoe():
    G("rrR.\nrrR.\nrrrR\nrrrR\nrrrR\nrrRR\nrrRR\nrrRR\nrR..",4,15); man('wst','tu','u','tu',belt='Y'); G("..rr....\n.rrrr...\nrrYsst..\n.wsssst.\n.wsssstu\n.YYYYYYY",8,5); P[8,8]='R'; ln(9,24,27,6,'h'); ln(9,25,27,7,'H'); G("...ww\n..wws\n.wwst\n.wst.\nY.t..\n.Y...",25,1); arm(17,16,'s'); rc(11,21,2,2,'f'); rc(9,15,7,1,'Y')
@unit
def raider():
    man('hHD','gG','D','DD'); G("..IiIi..\n.IiiiiI.\nIiIIiIiI\n.IDDDDDI",8,8); G("iIiIiIii\nIiIIIiII\n.I.I..I.",8,15); arm(16,11,'F',14,16); ln(6,14,24,8,'h'); G("ww..\nwwws\n.wst\n.t..",23,6); ln(5,20,9,9,'h'); ln(3,18,7,9,'h'); G("w\nw",9,7); G("w\nw",7,7)
@unit
def muhou():
    G("KJ..\nKKJ.\nKKJ.\nKKJ.\nK.KJ\nK.K.",5,16); man('rRR','KJ','D','KK',belt='Y'); G("...KKK..\n..KKKKK.\n.KKJKKKK\nKKKKKKKK",8,8); G("rrrrrr\n.rrrRR\n..rrR.",10,13); G("rr.\n.rR\nr.R",6,14); ln(8,24,25,7,'H'); ln(9,24,26,7,'h'); G("..ww.\n.wwst\nwws..\nws.w.\nwt.st\n.wsst\n..tt.",24,1); arm(17,15,'R'); rc(11,20,2,2,'f')
@unit
def hexer():
    man('qpP','pP','P','DD',belt='i',robe=1); G("i......i\niI....iI\n.iIvvIi.\n..vvvV..",8,5); G("..KKKK..\n.KKKKKK.\n.KiiiiiI\n.KikiikI\n.KiiiiiI\n..iIiIi.\n..I.I.I.",8,8); G("i......i\niI....iI\n.iI..iI.",8,5); arm(19,16,'p'); rc(20,9,1,17,'H'); G(".iiii.\niiiiiI\nikkikI\niiiiiI\n.iIiI.",18,3); rc(20,2,2,1,'v'); P[21,1]='v'; ln(9,16,14,17,'i'); P[11,18]='i'
@unit
def archhexer():
    G("PQ.\npPQ\npPQ\npPQ\npPQ\npPQ\npPQ\nPQQ",5,17); man('ppP','pP','P','DD',belt='v',robe=1); G("Y..Y..Y..\nYv.Y.vY..\n.YYYYYY..",8,5); G(".KKKKKK.\n.YyyyyyY\n.YkkykkY\n.YyyyyyY\n..YyYyY.\n...YYY..",8,8); rc(12,11,1,1,'Y'); arm(19,14,'p'); arm(6,14,'p',9,16)
    for x,y,c,d in((21,4,'x','X'),(24,12,'v','V'),(1,8,'v','V')): G(".12.\n1w12\n1122\n.22.",x,y,{'1':c,'2':d})
    G(".i.\niiI\nkik\niiI",16,1)
@unit
def healer():
    man('iiI','iI','I','yY',belt='Y',robe=1); G("...iiii..\n..iiiiiI.\n.iiiiiiiI\n.iIIIIIII\niI.......\niI.......\niiI......\n.iiI.....",7,7); P[12,9]='r'; rc(11,9,3,1,'r'); rc(12,8,1,3,'r'); rc(12,16,1,3,'r'); rc(11,17,3,1,'r'); rc(20,8,1,18,'Y'); G(".aaa.\nalaaA\naaaaA\n.aAA.",18,4); arm(19,16,'i')
@unit
def bishop():
    G("..yyyyyy..\n.y......y.\ny........y\n.y......y.\n..yyyyyy..",7,-3); G("rR.\nrrR\nrrR\nrrR\nrrR\nrrR\nrrR\nrrR",5,17); man('iiI','iI','I','II',belt='Y',robe=1); G("...ii...\n..iiiI..\n.iiYiiI.\n.iYYYiI.\n.iiYiiI.\n.iiYiiII\n.YYYYYYY",8,2); G(".iiiii\n..iii.\n..iI..",10,14); rc(11,17,2,8,'Y'); rc(9,15,2,3,'r'); rc(14,15,2,3,'R'); rc(21,6,1,20,'Y'); G("..y..\n..y..\nyyyyy\n.zyz.\n..y..\n..Y..",19,0); arm(20,16,'i')
@unit
def kihei():
    horse(); rider('hhH','hH','gG','D'); G("..wss...\n.wsssst.\n.wssssu.\ntttttttt\n",6,1); arm(15,8,'h',12,10); blade(16,6,20,-2); G("YYY",15,7); P[20,-3]='w'
@unit
def charger():
    horse(); rider('cbB','tu','tu','u'); G("..wss..\n.wsssst\n.wssssu\n.YYYYYYY",6,1); G("b\ncb\ncb",5,0); G("bbbbbb.\nbYbbYbB\n.bBbBb.",3,16); arm(15,13,'s',12,11); ln(9,16,30,7,'i'); ln(9,17,30,8,'r'); ln(14,14,18,12,'Y'); ln(14,15,18,14,'Y'); G("..w\nwws\nwt.",29,5); 
@unit
def heavycav():
    horse('ttuBs'); rider('wst','tu','tu','u'); G("...bb...\n..bbbb..\n.bbwsst.\n.bwsssst\n..YYYYYY\n..tkkkkk\n..tssYst\n...tssu.",5,-1); G("YYYYYYYYYY\nbbYbbYbbbB\nbbbbbbbbbB\nbYbbYbbYbB\n.BbBbBbBb.",5,15); G("..Y..\n.wsst.\nwsksst\n.sssst\n..YYY.",18,8); rc(16,14,2,6,'t'); arm(14,12,'s',12,10); ln(6,16,32,3,'t',2); ln(6,17,32,4,'u',2); ln(13,12,16,11,'Y',2); G("..ww\n.wws\nwwst\n.t..",32,0); G("bbbbY\nbYbb.\nbbbbY\nbb...",23,8) if 0 else G("bbbb\nbYbB\nbb..",26,9) 
@unit
def axecav():
    horse('NNMDm'); rider('hHD','oO','hH','D'); G("..oooo..\n.ooooOO.\nooooooOO\nO.......",6,2); G("oooooOo\n.oooOO.\n..oO...",7,7); rc(10,7,3,1,'F'); arm(15,8,'F',12,10); ln(9,13,19,1,'h',2); G(".ww..\nwwst.\nwsstt\nwsst.\n.wst.\n..t..",19,-2); G("ws.\nwst\n.wt",14,-1)
@unit
def outlawcav():
    horse('KKJRJ',y=8); G("r.r\nrr.\n.rR\n.rr",14,11) ; P[21,11]='r'; rider('rRR','KK','KJ','D'); G("..KKKK..\n.KKKKKK.\n.KKKKKKK\nKKKKKKKKKK",6,1); G("rrrrrR\n.rrrR.\n..rR..",8,7); G("rr.\n.rR\nr.R\n.R.",3,8); arm(16,8,'R',12,10); ln(11,14,20,-1,'H',2); G(".www..\nwwsst.\nwssstt\nwsstt.\nwst...",20,-4); G("..ws\n.wst\nwsst\n.wst\n..tt",14,-3); G("rrr\n.R.",3,14)
RAP=lambda x,y,x2,y2:ln(x,y,x2,y2,'w')
@unit
def kettou():
    G("rR.\nrrR\nrrR\nrrR\nrrR\n.rR",5,16); man('iiI','KJ','D','yY',belt='r'); G("y\nyY\nyY",7,11); G("..rrrr...\n.rrrrrR..\nrrrrrrrRRR",8,7); ln(6,5,10,8,'w',2); arm(18,16,'i'); ln(20,15,29,10,'w'); ln(20,16,29,11,'t'); G(".Y\nYY\n.Y",18,14)
@unit
def koutei():
    G("rR..\nrrR.\nrrR.\nrrR.\nrrrR\nrrrR\nrrrR\nrrrR\nrrrR\nrrR.",4,15); man('rrR','iI','Y','HD',belt='Y'); G(".y.y.y.y\n.yryryrY\n.YYYYYYY",8,6); G("iIiIiIi",9,15); rc(12,16,1,4,'Y'); G("HHHHH\n.HHH.",10,13); arm(18,15,'r'); G("...zy\n..zyY\n..zyY\n.zyY.\n.zyY.\nzyY..\nzyY..\nYY...",19,4); G("Y....\n.YYY.",17,13)
def flo(x,y,n=9): rc(x,y,1,n,'z'); rc(x+1,y,1,n,'s'); P[x,y-1]='w'; rc(x-1,y+n,4,1,'Y'); rc(x,y+n+1,2,2,'H')
@unit
def kenseitei():
    G("rR..\nrrR.\nrrR.\nrrrR\nrrrR\nrrrR\nrrrR\nrrR.",5,17); man('iis','iI','Y','II',belt='Y'); G("y..y..y\nyY.r.yY\nyyyryyY\nYYYYYYY",9,5); G("rYrrYrR",9,15); arm(18,17,'i'); ln(20,17,27,20,'w',2); ln(20,18,27,21,'s'); G("Y\nY\nY\nY",19,16); flo(2,5,8); flo(20,2,9); flo(26,7,8)
@unit
def veteran():
    man('stu','gG','G','II'); G("..IiiI..\n.IiiiII.\n.IIIIIII\n.IIFFFFF",8,8); P[14,13]='r'; P[13,12]='r'; P[14,11]='r'; G(".IIIII\n..III.",9,14); ln(10,17,13,19,'k'); P[14,16]='O'; rc(15,17,1,2,'O'); G("tst\nsst\ntuu",7,15); arm(18,15,'t'); G("...ww\n..wwst\n..wst\n.wwst\n.wt.\nwwst\nYYY",18,5); G(".tttt.\ntRRRRt\ntRssRt\ntRRsRt\n.tRRt.\n..tt..",4,17)
@unit
def shogun():
    rc(4,-2,1,27,'h'); G("Y..........\nrrrrrrrrrr.\nrrrYYrrrrRR\nrrYyyYrrrR.\nrrrYYrrrRR.\nrrrrrrrrr..\nRRRRRR.....",4,-3); G("rrR\nrrR\nrrR\nrrR\nrrR\nrrR",6,18); man('gGK','gG','K','KK',belt='Y'); G("Y......Y\nYY.rr.YY\n.YYrrYY.\n.GggggG.\nGGggggGG\nYYYYYYYY",8,6); G("gYg\nGYG\ngGg",6,15); G("gYg\nGGg",14,15); arm(19,16,'G'); G("....ww.\n...wwst\n...wsst\n..wwsst\n..wsst.\n..wsst.\n.wwsst.\n.wsst..\n.wsst..\nwwsst..\nwsst...\nYYYYY..",19,4)
@unit
def doukeshi():
    man('rry','bb','r','oO',belt='Y'); rc(12,15,4,4,'b'); rc(13,15,1,4,'c'); G("y.........y\nrr.......bb\nrrrr...bbbB\n.rrrrrbbbB.\n..rrrrbbbb.\n..rrrrbbbb.\n..YYYYYYYY.",7,5); G("iiiii\nikiik\niiirr\n.irr.",11,12); rc(9,24,3,1,'r'); rc(13,24,4,1,'b'); G("iwiwiwi",9,15); arm(18,14,'b'); arm(6,15,'r',9,16)
    for x,y,c in((20,11,'r'),(22,5,'y'),(18,1,'b')): G("w1\n11" ,x,y,{'1':c}); rc(x+2,y,1,2,c); rc(x,y+2,3,1,c)
@unit
def ferret():
    man('laA','oO','H','oO',belt='Y'); G("..oooo..\n.oooooO.\nHHHHHHHHH",8,8); P[10,8]='a'; ln(8,5,10,9,'a'); rc(9,15,7,1,'r'); arm(18,17,'a'); G(".mm.mm...\n.mmmmmm..\n.mkmkmmN.\n.mmDmmN..\n..mmmNN..\n...mmmNN.\n...mmNNN.\nN..mmmNN.\nNNNNmNN..",0,8); G("m.m\nmmmm\nkmkm\nmmmD\n.mm.",18,12); ln(19,17,19,18,'m',2)
@unit
def ringmaster():
    G("rR.\nrrR\nrrR\nrrR\n.rR\n.rR",6,18); man('rrR','iI','K','KK',belt='K'); G("..KKKKK.\n..KKKKJ.\n..KKKKJ.\n..KKKKJ.\n..rrrrR.\n..KKKKJ.\nKKKKKKKKKK",7,2); rc(11,15,3,4,'i'); P[12,15]='k'; rc(10,16,1,3,'Y'); rc(14,16,1,3,'Y'); rc(12,14,4,1,'K'); G("YYY",7,15); arm(18,13,'r'); ln(18,14,20,10,'H'); 
    for a,b,c,d in((20,10,23,5),(23,5,27,5),(27,5,29,9),(29,9,27,13),(27,13,24,13),(24,13,23,16)): ln(a,b,c,d,'O')
@unit
def trickster():
    G("pP.\npPP\npPP\npPP\npP.",6,17); man('vvV','PQ','Q','PP',belt='Y'); rc(9,15,3,4,'p'); G("y........\npp....v..\npppp.vvvy\n.ppppvvV.\n.ppppvvV.\n.YYYYYYY.",7,6); G("iiiiii\nikkikk\niiiiiI\n.rrrI.",10,12); arm(17,14,'v')
    for k,(x,y,c) in enumerate(((17,5,'r'),(21,7,'k'),(23,12,'r'))): G("iiii\ni11i\ni11i\niiiI\niiiI",x,y,{'1':c})
@unit
def illusionist():
    for dx,c,d in((-8,'J','K'),(9,'J','K')):
        G("...22...\n..2221..\n.22211..\n22222222\n..2221..\n..2w2w..\n..2222..\n.222222.\n22222222\n22222222\n.222222.\n.222222.\n.222222.\n22222222\n22222222\n22222222",8+dx,9,{'1':d,'2':c})
    man('xpP','pP','P','PP',belt='Y',robe=1); G("....pp...\n...pppP..\n..pxppP..\n..pppyPP.\n..YYYYYY.\npppppppppP",7,4); G("iiiii\nikiik\niiiii\n.iii.",11,12); P[14,13]='v'; arm(17,12,'x'); G(".ww.\nwvcv\nwccv\n.vV.",17,7); rc(12,16,1,3,'y')
SK="..iiii..\n.iiiiiI.\n.iiiiiiI\n.ikkikkI\n.ikkikkI\n.iiikiiI\n..ikikI."
@unit
def gravekeep():
    G("KJ.\nKKJ\nKKJ\nKKJ\nKKJ\nK.K",6,16); man('gGK','KJ','D','II'); G("...KKK..\n..KJJJK.\n.KJJJJKK\n.KKKKKKK\n.K......\n.K......\n.KK....K\n..KKKKK.",8,8); arm(19,16,'G'); rc(20,6,1,16,'h'); rc(18,5,5,1,'H'); G("tttt\nwsst\nwsst\nwsst\n.st.",19,21); G(".Y.\nYzY\nzwz\nYzY",4,19); ln(5,17,8,17,'H')
@unit
def deathknight():
    G("KV..\nKKV.\nKKV.\nKKKV\nKKKV\nKKKV\nK.KV\nK..K",4,15); man('JKK','KJ','K','II',belt='l'); G(SK,8,8); P[11,11]='l'; P[14,11]='l'; G("i......i\niI....Ii\n.KKKKKK.\n.KJJJJK.",8,5); G("JKJ\nJJK",6,15); arm(18,16,'K'); G("...ll.\n..lwV\n.lwwV\n..lwVV\n.lwV\nllwV\n.lwVV\n.lwV\nllwV\n.lwV\nKKKKK",18,4)
@unit
def ghostcav():
    horse('lvVVw'); 
    for k in [k for k in P if k[1]>20]: del P[k]
    G("..lvv.vv..lv.\n.lv.vV..lvvV.\nvv.V...vv.V..\n.V....V......",4,21); rider('ivV','iI','vV','V'); G("..iiii..\n.iiiiiI.\niiiiiiI.\nii......\nii......\n.iI.....",6,1); P[8,6]='V'; arm(14,10,'v',12,10); ln(9,16,28,4,'i'); G(".ww\nwwl\nwl.",27,2)
@unit
def hadesrider():
    horse('iIJKi'); P[21,11]='r'; P[20,11]='r'
    for x,y in((8,17),(10,17),(12,17),(14,17),(8,18),(10,18),(12,18),(14,18)): P[x,y]='K'
    rider('KKK','KK','KJ','K'); G("..KKKK..\n.KKJJKK.\nKKJJJJKK\nKKkkkkKK\nKkrkkrkK\nKKkkkkKK\n.KKkkKK.",6,1); G("RK.\nRKK\n.RK\nRRK\nR.K",3,10); ln(12,17,17,-3,'H',2); arm(15,7,'K',12,10); G("..wwwwww...\n.wwsssssst.\nwstt...tsst\n.........st\n..........t",17,-5)
@unit
def gunner():
    man('OoO','gG','D','hH',belt='D'); rc(11,15,3,4,'I'); G("...KKKK..\n..KKKKKK.\n..YYYYYY.\nKKKKKKKKKK",7,8); arm(17,16,'O'); rc(14,15,13,1,'t'); rc(14,16,13,1,'u'); rc(13,16,4,2,'h'); rc(27,15,1,2,'y'); G("HHH\nhHH\nhHH",6,18); P[19,14]='Y'; P[17,17]='Y'
@unit
def cannoneer():
    man('OoO','hH','D','oO',belt='Y'); G("..tttt..\n.YtttuY.\nywYywYuu\n.YY.YY..",8,8); G("...ooo.\n..ooO..",9,13); rc(9,15,7,1,'H'); G("..wsssssssssst..\n.wsssYsssssYsstt\nutttttYtttttYtkk\nuttttuYutttuYukk\n.uuuuuuuuuuuuut.",13,15); rc(17,20,2,2,'f'); G("hHH\nhHH\nHHH\nYYY",5,17); G(".y\nyw\n.y",30,17) if 0 else None
@unit
def abysspear():
    man('vvV','VV','K','VV',belt='Y'); G("....v...\n...vvv..\n.vvvvvV.\nvvvVvvvV\nvV......\nV.......",8,6); P[12,9]='y'; G("VK\nVKK\n.VK\nVKK\nV.K",6,16); ln(9,24,25,8,'t'); ln(10,24,26,8,'u'); G("w..w..\nws.ws.w\n.wswsws\n..wwst\n..vst",23,2); arm(17,16,'v'); rc(12,20,2,1,'f')
@unit
def abysslord():
    G("PK..\nPPK.\nPKPK\nPPKK\nPKPK\nPPK.\nP.PK\n.P.K",4,16); man('VVK','VV','K','VV',belt='v',robe=1); G("v......v\nvV....vV\n.vVvvvV.\n.VVVVVVV\n.VKKKKKV\n.VyKKyKV\n.VKKKKKV\n..vKvKv.\n..v.v.v.",8,6); arm(18,13,'V'); rc(20,2,1,24,'u'); G("w...w...w\nws..ws..ws\n.ws.ws.ws.\n..wwwwws..\n...wvs....\n....v.....",16,-3); G(".v.\nvwv\nVvV",4,10)
@unit
def arcanist():
    man('BbB','bB','B','iI',belt='y',robe=1); G("...cbb..\n..cbbbB.\n.cbbbbbB\n.byByByB",8,8); rc(9,15,7,1,'Y'); arm(18,16,'b'); G("hhhhhhh\nhiihiiH\nhkihikH\nhiihiiH\nHHHHHHH",18,14); G("..c\n.cw\ncwwc\n..wc\n.wc\n.c",20,6)
@unit
def archsage():
    G("Bb.\nBBb\nBBb\nBBb\nBBb\nBBb",5,18); man('cbB','bB','B','iI',belt='Y',robe=1); G(".....bb.\n....bbB.\n...cbbB.\n..cbybB.\n..bbbbBB\n.YYYYYYY\nbbbbbbbbbB",7,5); G("iiiiii\niiiiiI\n.iiiI.\n.iiiI.\n..iI..",10,14); arm(19,14,'b'); rc(20,7,1,19,'Y'); G("..c..\n.cwc.\ncwwwc\n.cwc.\nY.c.Y\n.YYY.",18,2); G("cc\ncw",4,8); G("cw\ncc",25,12)
def wing(x,y): G("i........\nii..i....\niiI.ii...\n.iiIiiI..\niiiiiiiI.\n.iiiiiiiI\n..iIiiiiI\n.iiiiiiI.\n..IiiiI..\n...IiI...",x,y)
@unit
def wingblade():
    wing(0,10); man('icB','iI','Y','yY',belt='Y'); G("..yyyy..\n.yYYYYY.",8,9) if 0 else None; rc(9,11,7,1,'c'); arm(18,14,'i'); blade(19,12,25,3); G("YYY",18,13); G("yy\nyY\n.Y",7,12)
@unit
def seraph():
    G(".yyyyyy.\ny......y\n.yyyyyy.",8,3); wing(-1,4); wing(0,13); man('iis','wt','Y','yY',belt='Y'); rc(9,11,7,1,'y'); P[14,10]='w'; G("Yy\nyy\nyY\nYY",7,12); rc(11,15,3,4,'y'); P[12,16]='c'; arm(18,14,'i'); G(".....z.\n....zwy\n...zwwy\n...zwy\n..zwwy\n..zwy\n.zwwy\n.zwy\nYYYYY",18,3)
def sheet(names,out):
    px={}; X=1; k=(0x2a,0x24,0x26,255); pos={}
    top=max(26-min(y for _,y in U[n]) for n in names)+2; H=top+2; H+=H%2
    for n in names:
        u=U[n]; l=min(x for x,_ in u); r=max(x for x,_ in u); b=max(y for _,y in u); q={(x-l+X+1,y-b+H-3):bytes.fromhex(C[c])+b'\xff' for (x,y),c in u.items()}
        for x,y in q:
            for a,c in((1,0),(-1,0),(0,1),(0,-1)):
                if (x+a,y+c) not in q: px[x+a,y+c]=bytes(k)
        px.update(q); pos[n]=(X,r-l+3); X+=r-l+6
    W=X+X%2
    if out: g0.png(out,W,H,px); print(out,W,H,pos)
    return px,pos,H
SETS=dict(H='gravekeep deathknight ghostcav hadesrider',I='gunner cannoneer abysspear abysslord',J='arcanist archsage wingblade seraph',A='heishi kaizoku kaizokuou',B='yumi crossbow longbow ranger marksman',C='yari halberd konoe raider muhou',D='hexer archhexer healer bishop',E='kihei charger heavycav axecav outlawcav',F='kettou koutei kenseitei veteran shogun',G='doukeshi ferret ringmaster trickster illusionist')
if __name__=='__main__':
    for k in (sys.argv[1] if len(sys.argv)>1 else 'ABCDEFG'): sheet(SETS[k].split(),f'set{k}.png')
