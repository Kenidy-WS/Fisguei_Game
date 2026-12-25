import math, pathlib, base64, sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union
from shapely import affinity as A
W=pathlib.Path(__file__).resolve().parents[2]/'web'
F=TTFont(W/'node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2');GS=F.getGlyphSet();CM=F.getBestCmap();UPM=F['head'].unitsPerEm
def glifo(ch,tam):
    p=DecomposingRecordingPen(GS);GS[CM[ord(ch)]].draw(p);cs=[];c=[]
    for op,a in p.value:
        if op=='moveTo':c=[a[0]]
        elif op=='lineTo':c.append(a[0])
        elif op=='qCurveTo':
            pts=list(a)
            if pts[-1] is None:
                pts.pop();m=((pts[-1][0]+pts[0][0])/2,(pts[-1][1]+pts[0][1])/2);c=[m];pts.append(m)
            p0=c[-1]
            for i in range(len(pts)-1):
                q=pts[i];e=pts[i+1] if i==len(pts)-2 else((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
                for k in range(1,13):
                    t=k/12;c.append(tuple((1-t)**2*p0[j]+2*t*(1-t)*q[j]+t*t*e[j] for j in(0,1)))
                p0=e
        elif op=='curveTo':
            p0=c[-1];q,r,e=a
            for k in range(1,17):
                t=k/16;c.append(tuple((1-t)**3*p0[j]+3*t*(1-t)**2*q[j]+3*t*t*(1-t)*r[j]+t**3*e[j] for j in(0,1)))
        elif op in('closePath','endPath'):cs.append(c)
    g=Polygon()
    for c in cs:g=g.symmetric_difference(Polygon(c).buffer(0))
    k=tam/UPM;return A.scale(g,k,-k,origin=(0,0))
larg=lambda ch,t:F['hmtx'][CM[ord(ch)]][0]*t/UPM
n=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.')
def d(g):
    g=g.simplify(.12);o=''
    for q in(g.geoms if hasattr(g,'geoms') else[g]):
        if q.geom_type!='Polygon':continue
        for r in[q.exterior,*q.interiors]:o+='M'+'L'.join(f'{n(x)} {n(y)}' for x,y in list(r.coords)[:-1])+'z'
    return o
def frase(t,tam,f=2):
    x=0;g=[]
    for c in t:
        if c!=' ':g.append(A.translate(glifo(c,tam),x,0))
        x+=larg(c,tam)+f
    return A.translate(unary_union(g),-(x-f)/2,0)
def cub(*p,q=40):return[tuple((1-t)**3*p[0][j]+3*t*(1-t)**2*p[1][j]+3*t*t*(1-t)*p[2][j]+t**3*p[3][j] for j in(0,1)) for t in[i/q for i in range(q+1)]]
def fita(pts,w):
    """traço de largura variável; w(u)->largura"""
    L=[0]
    for a,b in zip(pts,pts[1:]):L.append(L[-1]+math.dist(a,b))
    ds=[Point(p).buffer(max(.4,w(l/L[-1])/2),32) for p,l in zip(pts,L)]
    return unary_union([a.union(b).convex_hull for a,b in zip(ds,ds[1:])])
def macio(g,r):return g.buffer(-r).buffer(2*r).buffer(-r)
def anzolF(tam=240,desce=62,raio=52,lado=-1,ponta=58):
    """F cuja haste vira anzol: desce, faz a volta e termina em farpa."""
    g=glifo('F',tam);x0,y0,x1,y1=g.bounds
    # haste: largura medida perto da base
    b=g.intersection(box(-99,y1-30,999,y1-22)).bounds;wl=b[2]-b[0]-2;cx=(b[0]+b[2])/2;s=lado
    yb=y1+desce
    pts=[(cx,y1-40),(cx,y1-10)]+[(cx,y1-10+(desce+10)*i/8) for i in range(1,9)]
    pts+=[(cx+s*raio*(1-math.cos(a)),yb+raio*math.sin(a)) for a in[math.pi*i/50 for i in range(1,51)]]
    xe=cx+s*2*raio;pts+=[(xe,yb-ponta*i/10) for i in range(1,11)]
    k=fita(pts,lambda u:wl if u<.38 else wl-(wl*.62)*((u-.38)/.62)**.9)
    yt=yb-ponta
    farpa=Polygon([(xe-wl*.23,yt+14),(xe,yt-wl*.75),(xe+wl*.23,yt+14),(xe+wl*.2,yt+wl*1.0),(xe-s*wl*.98,yt+wl*.78)] if False else [(xe+s*wl*.24,yt+wl*.9),(xe+s*wl*.1,yt-wl*.72),(xe-s*wl*.95,yt+wl*.62),(xe-s*wl*.1,yt+wl*.5)]).buffer(2.5)
    return unary_union([g,k,farpa]).buffer(1.2).buffer(-1.2)
