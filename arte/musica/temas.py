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
# base rítmica comum: baixo, acompanhamento e percussão por estilo
def base(p,bl,estilo,oit=lambda n:n+(12 if n<55 else 0)):
    for t,L,c,o,i in cadabarra(bl,4):
        r,ns=acorde(c); g=lambda n:n-12 if n>=52 else n; f=o['v']; cheio=f>0
        if estilo=='estrada': # viola alternada, palmas e bumbo leve
            al=[0,2,1,2,0,2,1,2]
            for k in range(int(L*2)): p.toca(3,t+k*.5,.6,oit(ns[al[k%8]]),.5 if k%2==0 else .36)
            for k in range(int(L)): p.toca(4,t+k,.8,g(r) if k%2==0 else g(ns[2]),.58)
            if cheio:
                for k in range(int(L)):
                    p.toca(9,t+k,.2,36 if k%2==0 else 39,.5 if k%2==0 else .3)
                    for h in (0,.5): p.toca(9,t+k+h,.2,70,.34 if h else .24)
        if estilo=='xote': # zabumba e triângulo
            for k in (.5,1.5,2.5,3.5):
                if k<L:
                    for n in ns[:3]: p.toca(3,t+k,.3,oit(n),.42)
            for q,d in ((0,1.3),(1.5,.4),(2,1.3),(3.5,.4)):
                if q<L: p.toca(4,t+q,d,g(r) if q!=1.5 else g(ns[2]),.6)
            if cheio:
                for q in (0,1.5,2,3.5): p.toca(9,t+q,.3,64 if q in(0,2) else 63,.6 if q in(0,2) else .4)
                for q in range(int(L*4)): p.toca(9,t+q*.25,.2,81 if q%4==2 else 80,.32 if q%4==2 else .2)
        if estilo=='carimbo': # tambores, maraca e marimba
            al=[0,2,1,2,0,1,2,1]
            for k in range(int(L*2)): p.toca(3,t+k*.5,.4,oit(ns[al[k%8]])+ (12 if k%4==3 else 0),.5 if k%2==0 else .38)
            for q,d in ((0,1),(1.5,.5),(2,1),(3,.8)):
                if q<L: p.toca(4,t+q,d,g(r) if q in(0,2) else g(ns[2]),.6)
            for q in (0,.75,1.5,2,2.75,3.5):
                if q<L: p.toca(9,t+q,.3,64 if q in(0,2) else 62,.6 if q in(0,2) else .42)
            for q in range(int(L*4)): p.toca(9,t+q*.25,.15,70,.34 if q%4==2 else .18)
        if estilo=='praia': # contratempo de ilha
            for k in (.5,1.5,2,2.5,3.5):
                if k<L:
                    for z,n in enumerate(ns[:3]): p.toca(3,t+k+z*.015,.35,oit(n)+12,.5 if k!=2 else .3)
            for q,d,n in ((0,.9,r),(1,.4,ns[2]),(1.5,.9,r),(3,.9,ns[1])):
                if q<L: p.toca(4,t+q,d,g(n),.6)
            if cheio:
                for q in range(int(L*2)): p.toca(9,t+q*.5,.2,70,.34 if q%2 else .2)
                for q in (0,1.5,3): p.toca(9,t+q,.2,37,.3)
                for q in (1,3): p.toca(9,t+q,.3,63,.35)
def canta(p,bl,quem,esc_):
    for t,ev,_,o in bl:
        for s,q,n in ev:
            a,b=quem[o['v']]; p.toca(a,t+s,q,n,.62)
            if b is not None: p.toca(b,t+s,q,terca(n,esc_),.5)
# 1. Lago: estrada de chão, viola e assobio
def lago():
    p=Peca(118,1); A="D5:1 B4:.5 D5:.5 G5:1.5 E5:.5|F#5:1 D5:.5 A4:.5 D5:2|E5:1 D5:.5 B4:.5 E5:1 G5:1|E5:1.5 D5:.5 C5:1 E5:1|D5:1 B4:.5 D5:.5 G5:1.5 A5:.5|B5:.5 A5:.5 F#5:1 D5:2|E5:.5 G5:.5 E5:.5 C5:.5 D5:.5 F#5:.5 A5:1|G5:3 R:1"; a='G|D|Em|C|G|D|C D|G'
    B="G5:1.5 F#5:.5 E5:1 B4:1|F#5:1 D5:1 B4:2|E5:.5 F#5:.5 G5:1 C5:2|D5:1 B4:1 G4:2|A4:.5 C5:.5 E5:1 C5:1 A4:1|D5:.5 E5:.5 F#5:1 A5:2|G5:1 D5:1 B4:1 D5:1|A4:1 D5:1 F#5:1 R:1"; b='Em|Bm|C|G|Am|D|G|D'
    bl,d=forma(p,[(R(4,4),'G|C|G|D',{'v':0}),(A,a,{'v':1}),(A,a,{'v':2}),(B,b,{'v':3}),(A,a,{'v':2}),(A,a,{'v':4}),(R(2,4),'C|G',{'v':0})],4)
    canta(p,bl,{0:(0,None),1:(0,None),2:(0,1),3:(2,None),4:(2,1)},esc('G')); base(p,bl,'estrada')
    p.fim({0:(25,-2,.45),1:(25,-6,.62),2:(78,-5,.5),3:(24,-9,.34),4:(32,-7,.5),9:(0,-16,.55)},d,'lago')
# 2. Jauru: xote de sanfona e viola
def jauru():
    p=Peca(104,2); A="E5:.5 E5:.5 C#5:.5 E5:.5 A5:1 E5:1|F#5:.5 F#5:.5 D5:.5 F#5:.5 A5:1 F#5:1|E5:.5 D5:.5 B4:.5 D5:.5 G#5:1 E5:1|C#5:.5 E5:.5 C#5:.5 B4:.5 A4:2|E5:.5 E5:.5 C#5:.5 E5:.5 A5:1 C#6:1|B5:.5 A5:.5 F#5:.5 A5:.5 D5:2|E5:.5 F#5:.5 G#5:.5 B5:.5 G#5:.5 E5:.5 D5:1|C#5:.5 B4:.5 A4:3"; a='A|D|E7|A|A|D|E7|A'
    B="F#5:1 A5:1 C#5:1 F#5:1|D5:1 F#5:1 A5:2|E5:1 C#5:.5 E5:.5 A5:1 E5:1|B4:1 D5:1 E5:2|F#5:1 A5:1 C#6:1 A5:1|F#5:1 D5:1 A4:2|B4:.5 C#5:.5 D5:.5 E5:.5 F#5:.5 G#5:.5 B5:1|G#5:2 E5:1 R:1"; b='F#m|D|A|E7|F#m|D|E7|E7'
    bl,d=forma(p,[(R(4,4),'A|D|E7|A',{'v':0}),(A,a,{'v':1}),(A,a,{'v':2}),(B,b,{'v':3}),(A,a,{'v':2}),(R(2,4),'E7|A',{'v':0})],4)
    canta(p,bl,{0:(0,None),1:(0,1),2:(5,1),3:(0,1)},esc('A')); base(p,bl,'xote')
    p.fim({0:(25,-2,.42),1:(25,-6,.62),5:(21,-3,.5),3:(24,-9,.33),4:(32,-7,.5),9:(0,-15,.56)},d,'jauru')
# 3. Pantanal: chamamé
def pantanal():
    p=Peca(166,3); A="F#5:.5 G5:.5 F#5:.5 E5:.5 D5:1|A4:1 D5:1 F#5:1|E5:.5 F#5:.5 E5:.5 D5:.5 C#5:1|A4:3|C#5:.5 D5:.5 E5:1 G5:1|B5:.5 A5:.5 G5:1 E5:1|F#5:.5 G5:.5 F#5:.5 E5:.5 D5:1|A5:3|F#5:.5 G5:.5 A5:1 F#5:1|D5:1 F#5:1 C5:1|B4:1 D5:1 G5:1|B5:2 A5:1|A5:.5 G5:.5 F#5:1 D5:1|E5:.5 F#5:.5 G5:.5 E5:.5 C#5:1|D5:3|R:3"; a='D|D|A7|A7|A7|A7|D|D|D|D7|G|G|D|A7|D|D'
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
# 4. Amazônia: carimbó de flauta e marimba
def amazonia():
    p=Peca(122,4); A="G5:.5 E5:.5 G5:.5 E5:.5 C5:1 E5:1|F5:.5 A5:.5 F5:.5 A5:.5 C6:1 A5:1|G5:.5 B5:.5 G5:.5 F5:.5 D5:1 F5:1|E5:.5 G5:.5 E5:.5 D5:.5 C5:2|G5:.5 E5:.5 G5:.5 E5:.5 C5:1 G5:1|A5:.5 A5:.5 F5:.5 A5:.5 C6:2|B5:.5 A5:.5 G5:.5 F5:.5 D5:1 B4:1|C5:3 R:1"; a='C|F|G|C|C|F|G|C'
    B="E5:1 A5:1 C6:1 A5:1|G5:1 E5:1 B4:2|A4:.5 C5:.5 F5:1 A5:1 F5:1|E5:1 G5:1 E5:2|D5:.5 F5:.5 A5:1 F5:1 D5:1|G5:.5 A5:.5 B5:1 G5:2|E5:.5 G5:.5 C6:1 G5:1 E5:1|D5:2 G4:1 R:1"; b='Am|Em|F|C|Dm|G|C|G'
    bl,d=forma(p,[(R(4,4),'C|C|G|C',{'v':0}),(A,a,{'v':1}),(A,a,{'v':2}),(B,b,{'v':3}),(A,a,{'v':2}),(B,b,{'v':1}),(R(2,4),'G|C',{'v':0})],4)
    canta(p,bl,{0:(0,None),1:(0,None),2:(0,5),3:(5,None)},esc('C')); base(p,bl,'carimbo')
    p.fim({0:(75,-2,.5),5:(73,-4,.62),3:(12,-8,.34),4:(32,-7,.5),9:(0,-12,.56)},d,'amazonia',.26)
# 5. Litoral: ilha, tambor de aço e violão no contratempo
def litoral():
    p=Peca(112,5); A="D5:.5 G5:.5 B5:.5 G5:.5 D5:1 B4:1|E5:.5 G5:.5 B5:1 G5:.5 E5:.5 B4:1|C5:.5 E5:.5 G5:.5 E5:.5 C5:1 E5:1|D5:.5 F#5:.5 A5:1 F#5:1 D5:1|D5:.5 G5:.5 B5:.5 G5:.5 D6:1 B5:1|G5:.5 B5:.5 G5:.5 E5:.5 B4:2|C5:.5 E5:.5 G5:.5 A5:.5 G5:.5 E5:.5 C5:1|D5:.5 F#5:.5 G5:3"; a='G|Em|C|D|G|Em|C|D G'
    B="E5:1.5 G5:.5 C6:1 G5:1|F#5:1.5 A5:.5 D5:2|B5:1 G5:1 D5:1 G5:1|E5:1 G5:1 B4:2|C5:.5 E5:.5 G5:1 E5:1 C5:1|D5:.5 E5:.5 F#5:1 A5:2|G5:1 B5:1 D6:1 B5:1|A5:2 F#5:1 R:1"; b='C|D|G|Em|C|D|G|D'
    bl,d=forma(p,[(R(4,4),'G|C|G|D',{'v':0}),(A,a,{'v':1}),(B,b,{'v':2}),(A,a,{'v':3}),(B,b,{'v':1}),(R(2,4),'C|G',{'v':0})],4)
    canta(p,bl,{0:(0,None),1:(0,None),2:(2,None),3:(0,2)},esc('G')); base(p,bl,'praia')
    p.fim({0:(114,-3,.5),2:(73,-4,.55),3:(24,-8,.34),4:(32,-7,.5),9:(0,-16,.6)},d,'litoral',.24)
for f in (lago,jauru,pantanal,amazonia,litoral): f()
