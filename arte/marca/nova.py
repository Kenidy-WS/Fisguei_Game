"""Base das letras do logo, usada por fina.py e icone_final.py. Precisa de fonttools, brotli e shapely, e de npm ci em web/."""
from letras import *
def d(g,s=.03):
    g=g.simplify(s);o=''
    for q in(g.geoms if hasattr(g,'geoms') else[g]):
        if q.geom_type!='Polygon':continue
        for r in[q.exterior,*q.interiors]:o+='M'+'L'.join(f'{n(x)} {n(y)}' for x,y in list(r.coords)[:-1])+'z'
    return o
n=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.')
# ---- boia da versão "antes", sem brilho exagerado
# ---- boia-peixe
# ---- dourado enrolado (visto de cima da água)
# ---- ícones
# ---- marcas
LET=['F','\u0131','s','g','u','e','\u0131'];X=[0,122,184,304,440,566,688]
def compor(fn,Fg):
    o=[]
    for i,c in enumerate(LET):
        g=Fg if i==0 else glifo(c,240);g=A.translate(g,X[i],0);dy,a,py=fn(i);g=A.rotate(g,a,origin=(X[i]+55,py));o.append(A.translate(g,0,dy))
    return o

