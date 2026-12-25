"""Marcas (marca1 Anzol, marca2 Boia-peixe) e ícones (ic_f, ic_bp, ic_d) em estudo, em 25/12. Em curvas; precisa de fonttools, brotli e shapely, e npm ci em web/."""
from letras import *
def d(g,s=.03):
    g=g.simplify(s);o=''
    for q in(g.geoms if hasattr(g,'geoms') else[g]):
        if q.geom_type!='Polygon':continue
        for r in[q.exterior,*q.interiors]:o+='M'+'L'.join(f'{n(x)} {n(y)}' for x,y in list(r.coords)[:-1])+'z'
    return o
n=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.')
def Fanzol(tam=240,desce=46,Ri=43,fim=25,sobe=26):
    """F do Fisguei: a haste desce e vira anzol para a esquerda. Origem na linha de base."""
    g=glifo('F',tam);b=g.intersection(box(-99,-46,999,-40)).bounds;a,c=b[0],b[2];w=c-a
    topo=g.intersection(box(-99,-999,999,-42));yb=desce
    Ro=(w+2*Ri+fim)/2;ext=Point(c-Ro,yb).buffer(Ro,128);inn=Point(a-Ri,yb).buffer(Ri,128)
    arco=ext.difference(inn).intersection(box(-999,yb,999,999))
    haste=box(a,-44,c,yb+.5);xi=a-2*Ri;xe=xi-fim;yt=yb-sobe
    perna=box(xe,yt,xi,yb+.5)
    farpa=Polygon([(xe,yt+2),(xe+3,yt-46),(xi+33,yt+12),(xi,yt+6),(xi,yt+14),(xe,yt+14)]).buffer(-2.4).buffer(2.4,32)
    g=unary_union([topo,haste,arco,perna,farpa]);return g.buffer(3.2,32).buffer(-3.2,32).buffer(-2,32).buffer(2,32)
# ---- boia da versão "antes", sem brilho exagerado
def boia(cx,cy,r,ang=12,cont='#0e4453',b=6,ant='#ffd34d',ha=1.8,verm='#e8473f',creme='#fffaf0'):
    return f'<g transform="translate({n(cx)} {n(cy)}) rotate({ang})"><path d="M0-{n(r*ha)}V0" stroke="{cont}" stroke-width="{n(r*.3+2*b)}" stroke-linecap="round"/><path d="M0-{n(r*ha)}V-{n(r*.8)}" stroke="{ant}" stroke-width="{n(r*.3)}" stroke-linecap="round"/><circle r="{n(r+b)}" fill="{cont}"/><circle r="{n(r)}" fill="{creme}"/><path d="M-{n(r)} 0a{n(r)} {n(r)} 0 0 1 {n(2*r)} 0z" fill="{verm}"/><path d="M-{n(r*.62)}-{n(r*.36)}A{n(r*.72)} {n(r*.72)} 0 0 1-{n(r*.2)}-{n(r*.69)}" stroke="#fff" stroke-opacity=".75" stroke-width="{n(r*.17)}" stroke-linecap="round" fill="none"/></g>'
# ---- boia-peixe
def boiapeixe(r=250,sombra=True,linha=None,cont=None,b=0):
    """r=raio. Nada para a esquerda. Origem no centro."""
    k=r/250
    cauda=Polygon(cub((196,-8),(270,-40),(330,-150),(420,-168))+cub((420,-168),(452,-172),(452,-140),(436,-108))+cub((436,-108),(404,-46),(404,14),(436,76))+cub((436,76),(452,108),(446,138),(414,132))+cub((414,132),(330,112),(270,30),(196,24))).buffer(0).buffer(-8).buffer(8)
    raio=''.join(f'<path d="M{x0} {y0}Q{x1} {y1} {x2} {y2}" />' for x0,y0,x1,y1,x2,y2 in[(300,-34,340,-62,386,-104),(306,0,350,-8,384,-16),(302,30,344,48,384,78)])
    corpo=Point(0,0).buffer(250,128)
    ct=''
    if cont:ct=f'<path d="{d(unary_union([cauda,corpo,LineString([(0,-250),(0,-392)]).buffer(24)]).buffer(b/k))}" fill="{cont}"/>'
    return f'''<g transform="scale({n(k)})">{ct}<path d="M0-392V-240" stroke="#5b2f16" stroke-width="44" stroke-linecap="round"/><path d="M0-392V-352" stroke="#ffd34d" stroke-width="44" stroke-linecap="round"/>
<path d="{d(cauda,.2)}" fill="#e8473f"/><g stroke="#b93029" stroke-width="13" stroke-linecap="round" fill="none">{raio}</g>
<circle r="250" fill="#fff6e4"/><path d="M-250 0A250 250 0 0 1 250 0C170 46 70 -6 0 6S-160 52-250 0z" fill="#e8473f"/>
<path d="M-176-96A200 200 0 0 1-70-187" stroke="#fff" stroke-opacity=".5" stroke-width="26" stroke-linecap="round" fill="none"/>
<circle cx="-118" cy="-34" r="50" fill="#fff"/><circle cx="-128" cy="-34" r="31" fill="#17303a"/><circle cx="-138" cy="-46" r="10" fill="#fff"/>
<path d="M44 34C104 8 150 38 156 92C108 116 62 98 44 34z" fill="#f59a34"/></g>'''
# ---- dourado enrolado (visto de cima da água)
def dourado(R=300,a0=200,a1=-52,larg=150):
    """espinha em arco: a0 = cabeça, a1 = rabo (graus)."""
    N=160;pt=lambda u,dr=0:(lambda a:((R+dr)*math.cos(a),(R+dr)*math.sin(a)))(math.radians(a0+(a1-a0)*u))
    perf=lambda u:larg/2*(((.2+.8*math.sin(min(1,u/.36)*math.pi/2)**.85)*min(1,(u/.012)**.5 if u<.012 else 1)) if u<.36 else 1-.8*((u-.36)/.64)**1.5)
    corpo=Polygon([pt(i/N,perf(i/N)) for i in range(N+1)]+[pt(i/N,-perf(i/N)*.96) for i in range(N,-1,-1)]).buffer(0)
    faixa=lambda f0,f1,u0=0,u1=1:Polygon([pt(u0+(u1-u0)*i/N,perf(u0+(u1-u0)*i/N)*f0) for i in range(N+1)]+[pt(u0+(u1-u0)*i/N,perf(u0+(u1-u0)*i/N)*f1) for i in range(N,-1,-1)]).buffer(0)
    def cl(u0,h0,u1,h1,u2,h2,q=30):return[pt((1-t)**2*u0+2*t*(1-t)*u1+t*t*u2,(1-t)**2*h0+2*t*(1-t)*h1+t*t*h2) for t in[i/q for i in range(q+1)]]
    L=larg/2
    cauda=Polygon(cl(.93,L*.2,1.04,L*.3,1.2,L*1.12)+cl(1.2,L*1.12,1.17,L*.4,1.115,0)+cl(1.115,0,1.17,-L*.4,1.2,-L*1.12)+cl(1.2,-L*1.12,1.04,-L*.3,.93,-L*.2)).buffer(0).buffer(-4).buffer(4)
    listra=Polygon(cl(.9,L*.1,1.0,L*.12,1.13,L*.1,10)+cl(1.13,-L*.1,1.0,-L*.12,.9,-L*.1,10)).buffer(0)
    dorsal=Polygon(cl(.42,L*.8,.52,L*1.75,.63,L*1.38)+cl(.63,L*1.38,.625,L*1.0,.66,L*.5)).buffer(0).buffer(-5).buffer(5)
    anal=Polygon(cl(.66,-L*.5,.75,-L*1.3,.84,-L*.98)+cl(.84,-L*.98,.83,-L*.6,.85,-L*.3)).buffer(0).buffer(-4).buffer(4)
    peit=Polygon(cl(.27,-L*.2,.36,L*.05,.45,-L*.35)+cl(.45,-L*.35,.36,-L*.75,.27,-L*.2)).buffer(0)
    ox,oy=pt(.135,L*.2);op=cl(.25,L*.93,.29,0,.25,-L*.9);bo=cl(.004,-L*.06,.045,-L*.1,.075,-L*.3,12)
    ln=lambda p:'M'+'L'.join(f'{n(x)} {n(y)}' for x,y in p)
    return corpo,unary_union([corpo,cauda,dorsal,anal]),f'''<path d="{d(cauda,.1)}{d(dorsal,.1)}{d(anal,.1)}" fill="#e8552b"/><path d="{d(listra,.1)}" fill="#5b2413"/>
<path d="{d(corpo,.1)}" fill="#ffc23f"/><path d="{d(faixa(1,.42).intersection(corpo),.1)}" fill="#ef9a27"/><path d="{d(faixa(-.42,-.96).intersection(corpo),.1)}" fill="#ffe9a8"/>
<path d="{ln(op)}" fill="none" stroke="#b9641a" stroke-width="{n(L*.1)}" stroke-linecap="round"/><path d="{ln(bo)}" fill="none" stroke="#7a3d14" stroke-width="{n(L*.09)}" stroke-linecap="round"/><path d="{d(peit,.1)}" fill="#e8552b"/>
<circle cx="{n(ox)}" cy="{n(oy)}" r="{n(L*.29)}" fill="#fff"/><circle cx="{n(ox)}" cy="{n(oy)}" r="{n(L*.18)}" fill="#17303a"/>'''
svg=lambda c,vb='0 0 1024 1024',w=1024,h=1024,x='':f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}" {x}>{c}</svg>'
def onda(y,a=22,l=342):
    o=f'M-20 1044V{y}';x=-20
    while x<1044:o+=f'q{l/4} -{a} {l/2} 0t{l/2} 0';x+=l
    return o+'V1044z'
# ---- ícones
def ic_f():
    g=Fanzol();x0,y0,x1,y1=g.bounds;k=690/(y1-y0);cx=(x0+x1)/2;g=A.affine_transform(g,[k,0,0,k,512-cx*k+14,512-(y0+y1)/2*k])
    ag=box(-20,640,1044,1044)
    return f'''<rect width="1024" height="1024" fill="#1f93a3"/><path d="{onda(604)}" fill="#0e5a70"/><path d="{d(g,.1)}" fill="#ffe08a"/><clipPath id="fa"><path d="{onda(604)}"/></clipPath><path d="{d(g,.1)}" fill="#ffb63d" clip-path="url(#fa)"/>'''
def ic_bp():
    bp=boiapeixe(226)
    return f'''<rect width="1024" height="1024" fill="#9fd6e4"/><path d="M0 620H1024V1024H0z" fill="#2a8ea6"/><g transform="translate(440 540) rotate(9)">{bp}</g>
<clipPath id="ba"><path d="M0 660H1024V1024H0z"/></clipPath><path d="M0 660H1024V1024H0z" fill="#2a8ea6"/><g clip-path="url(#ba)" opacity=".42"><g transform="translate(440 540) rotate(9)">{bp}</g></g>
<g fill="none" stroke="#d8f3f4" stroke-width="20" stroke-linecap="round"><path d="M150 664Q470 760 800 664" stroke="none"/><path d="M206 806Q452 846 698 806"/><path d="M112 884Q452 940 792 884" opacity=".6"/></g>'''
def ic_d():
    c,t,s=dourado(282,192,-26,214)
    return f'''<rect width="1024" height="1024" fill="#1b8294"/><circle cx="512" cy="512" r="196" fill="#2596a6"/><g fill="none" stroke="#2f9fad"><circle cx="512" cy="512" r="440" stroke-width="24" opacity=".6"/></g>
<g transform="translate(516 494) rotate(-6)"><path d="{d(t,.2)}" transform="translate(12 28)" fill="#0b4a5c" opacity=".6"/>{s}</g>{boia(506,540,96,12,'#0e4453',0,ha=1.75)}'''
# ---- marcas
LET=['F','\u0131','s','g','u','e','\u0131'];X=[0,122,184,304,440,566,688]
def compor(fn,Fg):
    o=[]
    for i,c in enumerate(LET):
        g=Fg if i==0 else glifo(c,240);g=A.translate(g,X[i],0);dy,a,py=fn(i);g=A.rotate(g,a,origin=(X[i]+55,py));o.append(A.translate(g,0,dy))
    return o
LAR='#e0592c'
def marca1(borda=22,cont='#0e4453',fundo=True):
    """Anzol: a versão 'antes' da Salto com o F fisgando."""
    L=compor(lambda i:((i-3)**2*3.0-20,(i-3)*2.4,-80),Fanzol(240,40,38,24,22))
    t=unary_union(L);p1=Point(151,-170).buffer(23,64);p2=Point(727,-170)
    tudo=unary_union([t,p1]);base=macio(tudo.buffer(borda,32),0.01).union(p2.buffer(38,64))
    base=base.buffer(9,32).buffer(-9,32)
    furos=Polygon(base.exterior) if base.geom_type=='Polygon' else base
    tag=A.translate(frase('Pesca e Cole\u00e7\u00e3o',50,3.4),462,86)
    tg=tag.buffer(11,32)
    return f'''<g transform="skewY(-2)"><path d="{d(base.union(tg))}" transform="translate(0 9)" fill="#08303c" opacity=".45"/><path d="{d(furos.union(tg))}" fill="{cont}"/><path d="{d(tudo)}" fill="url(#m1)"/><path d="{d(tag)}" fill="#ff8a4c"/>{boia(727,-166,31,12,cont,0)}</g>
<defs><linearGradient id="m1" gradientUnits="userSpaceOnUse" x1="0" y1="-190" x2="0" y2="110"><stop offset=".05" stop-color="#fff6d6"/><stop offset=".45" stop-color="#ffe28e"/><stop offset=".8" stop-color="#ffb63d"/></linearGradient></defs>'''
def marca2(cont='#5b2f16'):
    """Boia-peixe: a versão 'antes' da Pescador com o pingo que nada."""
    DY=[0,-9,3,-4,5,-6,2];GI=[-4,3,-3,2,-2,3,-3]
    L=compor(lambda i:(DY[i],GI[i],-60),glifo('F',240));t=unary_union([*L,Point(146,-180).buffer(23,64)])
    cr=t.buffer(17,32).buffer(8,32).buffer(-8,32);cr=Polygon(cr.exterior) if cr.geom_type=='Polygon' else unary_union([Polygon(q.exterior) for q in cr.geoms])
    ma=cr.buffer(9,32);tag=A.translate(frase('Pesca e Cole\u00e7\u00e3o',50,3),392,102)
    return f'''<path d="{d(ma.union(A.translate(ma,0,14)))}" fill="{cont}"/><path d="{d(cr)}" fill="#fffaf0"/><path d="{d(t)}" fill="#ef6a2c"/><path d="{d(tag.buffer(9,32))}" fill="{cont}"/><path d="{d(tag)}" fill="#fffaf0"/>
<g transform="translate(722 -186) rotate(8)">{boiapeixe(40,cont=cont,b=9)}</g>'''

def outra(nome,boia_i,esq=False):
    """Mesmo traço para nomes alternativos."""
    x=0;o=[];xs=[]
    for i,c in enumerate(nome):
        k=(i-(len(nome)-1)/2);g=A.translate(glifo(c,210),x,0);w=larg(c,210);g=A.rotate(g,k*2,origin=(x+w/2,-70));o.append(A.translate(g,0,k*k*2.6));xs.append(x+w/2);x+=w+5
    t=unary_union(o);b=t.buffer(22,32).buffer(9,32).buffer(-9,32);b=Polygon(b.exterior)
    tg=A.translate(frase('Pesca e Cole\u00e7\u00e3o',46,3),x/2,98)
    return x,f'''<g transform="skewY(-2)"><path d="{d(b.union(tg.buffer(11,32)))}" transform="translate(0 9)" fill="#08303c" opacity=".45"/><path d="{d(b.union(tg.buffer(11,32)))}" fill="#0e4453"/><path d="{d(t)}" fill="url(#o)"/><path d="{d(tg)}" fill="#ff8a4c"/></g><defs><linearGradient id="o" gradientUnits="userSpaceOnUse" x1="0" y1="-170" x2="0" y2="40"><stop offset=".05" stop-color="#fff6d6"/><stop offset=".5" stop-color="#ffe28e"/><stop offset="1" stop-color="#ffb63d"/></linearGradient></defs>'''
