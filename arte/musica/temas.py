# Trilhas por mapa (amostras de 26/12, à espera da escolha do Kenidy). Precisa do pacote npm generaluser (GeneralUser GS) e do pip tinysoundfont.
from tocar import *
esc=lambda t:{(N[t[0]]+(1 if '#' in t else 0)+i)%12 for i in(0,2,4,5,7,9,11)}
def forma(p,partes,compasso):
    """partes: lista de (melodia, acordes, opcoes); devolve blocos com inicio"""
    t=0; out=[]
    for m,ac,o in partes:
        ev,d=mel(m); bars=ac.split('|'); assert abs(d-len(bars)*compasso)<1e-6,(d,len(bars)*compasso,m[:30]); out.append((t,ev,[b.split() for b in bars],o)); t+=d
    return out,t
def cadabarra(bl,comp):
    for t,ev,bars,o in bl:
        for i,b in enumerate(bars):
            for k,c in enumerate(b): yield t+i*comp+k*comp/len(b),comp/len(b),c,o,i
R=lambda n,c:' '.join(['R:%g'%c]*n)
# 1. Lago
def lago():
    p=Peca(98,1); A="D5:1 B4:.5 D5:.5 G5:1.5 E5:.5|F#5:1 D5:.5 A4:.5 D5:2|E5:1 D5:.5 B4:.5 E5:1 G5:1|E5:1.5 D5:.5 C5:1 E5:1|D5:1 B4:.5 D5:.5 G5:1.5 A5:.5|B5:.5 A5:.5 F#5:1 D5:2|E5:.5 G5:.5 E5:.5 C5:.5 D5:.5 F#5:.5 A5:1|G5:3 R:1"; a='G|D|Em|C|G|D|C D|G'
    B="G5:1.5 F#5:.5 E5:1 B4:1|F#5:1 D5:1 B4:2|E5:.5 F#5:.5 G5:1 C5:2|D5:1 B4:1 G4:2|A4:.5 C5:.5 E5:1 C5:1 A4:1|D5:.5 E5:.5 F#5:1 A5:2|G5:1 D5:1 B4:1 D5:1|A4:1 D5:1 F#5:1 R:1"; b='Em|Bm|C|G|Am|D|G|D'
    bl,d=forma(p,[(R(4,4),'G|C|G|D',{'v':0}),(A,a,{'v':1}),(A,a,{'v':2}),(B,b,{'v':3}),(A,a,{'v':2}),(R(2,4),'C|G',{'v':0})],4)
    for t,ev,_,o in bl:
        for s,q,n in ev:
            if o['v']!=3: p.toca(0,t+s,q,n,.62)
            if o['v']==2: p.toca(1,t+s,q,terca(n,esc('G')),.42)
            if o['v']==3: p.toca(2,t+s,q,n,.55); 
    for t,L,c,o,i in cadabarra(bl,4):
        r,ns=acorde(c); al=[r,ns[2],ns[0]+12,ns[1]+12,ns[2]+12,ns[1]+12,ns[0]+12,ns[2]]
        for k in range(int(L*2)): p.toca(3,t+k*.5,1.2,al[k%8],.42 if k%4 else .52)
        for k in range(0,int(L),2): p.toca(4,t+k,1.7,(r if k%4==0 else ns[2]-12)-12+(12 if r<43+12 else 0)-0,.55)
        if o['v']: 
            for k in range(int(L*2)): p.toca(9,t+k*.5,.2,70,.2 if k%2 else .3)
    p.fim({0:(25,-2,.45),1:(25,-6,.62),2:(73,-3,.5),3:(24,-9,.34),4:(32,-8,.5),9:(0,-24,.6)},d,'lago')
# 2. Jauru: moda em 3/4, violas em terças
def jauru():
    p=Peca(112,2); A="E5:1.5 C#5:.5 A4:1|C#5:2 E5:1|D5:1.5 B4:.5 G#4:1|B4:3|B4:1 C#5:1 D5:1|F#5:1.5 E5:.5 D5:1|C#5:1 B4:.5 A4:.5 C#5:1|E5:3|E5:1.5 C#5:.5 A4:1|C#5:1 E5:1 G5:1|F#5:2 E5:.5 D5:.5|F#5:2 A5:1|E5:1.5 C#5:.5 E5:1|D5:1 B4:1 G#4:1|A4:3|R:3"; a='A|A|E|E|E7|E7|A|A|A|A7|D|D|A|E7|A|A'
    B="A5:2 F#5:1|D5:1 F#5:1 A5:1|A5:1 E5:2|C#5:1 D5:.5 C#5:.5 A4:1|B4:1 E5:1 G#5:1|F#5:1 E5:1 D5:1|C#5:3|R:1 C#5:1 E5:1|F#5:2 D5:1|A5:1 F#5:1 D5:1|E5:2 C#5:1|A4:1 C#5:1 E5:1|D5:1.5 C#5:.5 B4:1|G#4:1 B4:1 D5:1|A4:3|R:3"; b='D|D|A|A|E7|E7|A|A7|D|D|A|A|E7|E7|A|A'
    bl,d=forma(p,[(R(4,3),'A|E7|A|A',{'v':0}),(A,a,{'v':1}),(B,b,{'v':2}),(A,a,{'v':3}),(R(2,3),'E7|A',{'v':0})],3)
    for t,ev,_,o in bl:
        for s,q,n in ev:
            c=5 if o['v']==2 else 0
            p.toca(c,t+s,q,n,.62); p.toca(6 if c else 1,t+s,q,terca(n,esc('A')),.5)
    for t,L,c,o,i in cadabarra(bl,3):
        r,ns=acorde(c); p.toca(4,t,1.6,(r if i%2==0 else ns[2]-12)-12+(12 if r<50 else 0),.55)
        for k in (1,1.5,2,2.5):
            for j,n in enumerate(ns[:3]): p.toca(3,t+k+j*.02,.45,n+(12 if n<55 else 0),.34 if k%1 else .44)
        if o['v']:
            for k in (0,1,2): p.toca(9,t+k,.2,70,.26 if k else .34)
    p.fim({0:(25,-2,.42),1:(25,-5,.6),5:(21,-4,.46),6:(21,-8,.58),3:(24,-9,.33),4:(32,-8,.5),9:(0,-25,.62)},d,'jauru')
# 3. Pantanal: chamamé
def pantanal():
    p=Peca(152,3); A="F#5:.5 G5:.5 F#5:.5 E5:.5 D5:1|A4:1 D5:1 F#5:1|E5:.5 F#5:.5 E5:.5 D5:.5 C#5:1|A4:3|C#5:.5 D5:.5 E5:1 G5:1|B5:.5 A5:.5 G5:1 E5:1|F#5:.5 G5:.5 F#5:.5 E5:.5 D5:1|A5:3|F#5:.5 G5:.5 A5:1 F#5:1|D5:1 F#5:1 C5:1|B4:1 D5:1 G5:1|B5:2 A5:1|A5:.5 G5:.5 F#5:1 D5:1|E5:.5 F#5:.5 G5:.5 E5:.5 C#5:1|D5:3|R:3"; a='D|D|A7|A7|A7|A7|D|D|D|D7|G|G|D|A7|D|D'
    B="B5:2 G5:1|D5:1 G5:1 B5:1|A5:3|F#5:1 A5:1 F#5:1|E5:1 G5:1 C#5:1|E5:2 A4:1|D5:1 E5:1 F#5:1|A5:2 F#5:1|G5:.5 A5:.5 B5:1 G5:1|D6:2 B5:1|A5:1 F#5:1 D5:1|F#5:3|G5:.5 F#5:.5 E5:1 C#5:1|A4:1 C#5:1 E5:1|D5:3|R:3"; b='G|G|D|D|A7|A7|D|D7|G|G|D|D|A7|A7|D|D'
    bl,d=forma(p,[(R(4,3),'D|A7|D|D',{'v':0}),(A,a,{'v':1}),(B,b,{'v':2}),(A,a,{'v':3}),(B,b,{'v':1}),(R(2,3),'A7|D',{'v':0})],3)
    for t,ev,_,o in bl:
        for s,q,n in ev:
            p.toca(0,t+s,q,n,.55); 
            if o['v']!=1: p.toca(1,t+s,q,terca(n,esc('D')),.42)
    for t,L,c,o,i in cadabarra(bl,3):
        r,ns=acorde(c); bx=lambda n:n-12 if n>=52 else n
        p.toca(4,t,.9,bx(r),.6); p.toca(4,t+1,.8,bx(ns[2]),.45); p.toca(4,t+2,.8,bx(ns[1]),.45)
        for k in (0,.5,1.5,2,2.5):
            for j,n in enumerate(ns[:3]): p.toca(3,t+k+j*.025,.4,n+(12 if n<55 else 0),{0:.3,1.5:.5}.get(k,.36))
    p.fim({0:(21,-2,.5),1:(21,-7,.6),3:(24,-8,.32),4:(32,-8,.5)},d,'pantanal',.24)
# 4. Amazônia
def amazonia():
    p=Peca(106,4); A="A4:.5 C5:.5 E5:1 D5:.5 C5:.5 A4:1|B4:1.5 G4:.5 B4:1 D5:1|C5:.5 A4:.5 F4:1 A4:1 C5:1|D5:1.5 B4:.5 G4:2|A4:.5 C5:.5 E5:1 G5:.5 E5:.5 C5:1|D5:1.5 E5:.5 D5:1 B4:1|C5:1 A4:1 B4:1 G#4:1|A4:3 R:1"; a='Am|G|F|G|Am|G|F E|Am'
    B="A5:1.5 G5:.5 F5:1 C5:1|G5:1.5 F5:.5 D5:1 B4:1|E5:1 G5:1 B4:2|C5:1 E5:1 A4:2|A4:.5 C5:.5 F5:1 E5:1 C5:1|D5:1 B4:1 G5:2|E5:2 D5:1 B4:1|G#4:2 R:2"; b='F|G|Em|Am|F|G|E|E'
    bl,d=forma(p,[(R(4,4),'Am|Am|G|Am',{'v':0}),(A,a,{'v':1}),(A,a,{'v':2}),(B,b,{'v':3}),(A,a,{'v':2}),(R(2,4),'Am|Am',{'v':0})],4)
    for t,ev,_,o in bl:
        for s,q,n in ev:
            p.toca(0,t+s,q,n+(0),.6)
            if o['v']==2: p.toca(5,t+s,q,n-12,.35)
    for t,L,c,o,i in cadabarra(bl,4):
        r,ns=acorde(c); al=[0,2,1,2,0,2,1,2]; up=[ns[0]+12,ns[1]+12,ns[2]+12]
        for k in range(int(L*2)): p.toca(3,t+k*.5,.5,up[al[k%8]],.34 if k%2 else .46)
        for q,q2 in ((0,1.4),(1.5,.4),(2,1.4)):
            if q<L: p.toca(4,t+q,q2,(r-12 if r>=52 else r) if q!=1.5 else (ns[2]-12),.6)
        for q in range(int(L*2)):
            x=t+q*.5
            p.toca(9,x,.2,70,.22 if q%2 else .34)
            if q%8 in (0,3,6): p.toca(9,x,.3,64,.42)
            if q%8 in (4,7): p.toca(9,x,.3,63,.3)
    p.fim({0:(75,-2,.5),5:(73,-9,.64),3:(12,-9,.34),4:(32,-8,.5),9:(0,-17,.58)},d,'amazonia',.3)
# 5. Litoral: bossa
def litoral():
    p=Peca(114,5); A="E5:1.5 G5:.5 B4:1 D5:1|C5:2 R:.5 E5:.5 G5:1|F5:1.5 A5:.5 C5:1 E5:1|D5:2.5 B4:.5 D5:1|G5:1.5 F5:.5 E5:1 D5:1|C#5:1.5 E5:.5 G5:2|F5:1 D5:.5 F5:.5 A5:1 C6:1|B5:2 R:2"; a='Cmaj7|Am7|Dm7|G7|Em7|A7|Dm7|G7'
    B="A5:2 G5:1 E5:1|G#5:2 F5:1 D5:1|G5:2 B4:1 D5:1|E5:1 C#5:1 A4:2|F5:1 E5:.5 D5:.5 A4:1 C5:1|B4:1 D5:1 F5:1 A5:1|G5:3 E5:1|D5:3 R:1"; b='Fmaj7|Fm6|Em7|A7|Dm7|G7|Cmaj7|G7'
    bl,d=forma(p,[(R(4,4),'Cmaj7|Dm7|Cmaj7|G7',{'v':0}),(A,a,{'v':1}),(B,b,{'v':2}),(A,a,{'v':3}),(B,b,{'v':1}),(R(2,4),'Cmaj7|Cmaj7',{'v':0})],4)
    for t,ev,_,o in bl:
        for s,q,n in ev: p.toca(2 if o['v']==2 else 0,t+s,q,n,.52)
    for t,L,c,o,i in cadabarra(bl,4):
        r,ns=acorde(c); v=[n+(12 if n<55 else 0) for n in ns[1:]]+[r+12]
        for q in ((0,1.5,2.5,3.5) if i%2==0 else (.5,1.5,2,3)):
            for n in v: p.toca(3,t+q,.7,n,.34)
        x=r-12 if r>=52 else r; y=ns[2]-12 if ns[2]>=55 else ns[2]
        p.toca(4,t,1.4,x,.6); p.toca(4,t+1.5,.45,y,.4); p.toca(4,t+2,1.4,y,.55); p.toca(4,t+3.5,.45,x,.4)
        for q in range(8): p.toca(9,t+q*.5,.2,70,.2 if q%2 else .3)
        for q in ((0,1.5,3) if i%2==0 else (1,2.5)): p.toca(9,t+q,.2,37,.26)
    p.fim({0:(11,-2,.5),2:(73,-3,.5),3:(24,-8,.34),4:(32,-8,.5),9:(0,-23,.6)},d,'litoral',.24)
for f in (lago,jauru,pantanal,amazonia,litoral): f()
