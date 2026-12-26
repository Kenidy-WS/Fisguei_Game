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
