from icones2 import *
DY=[0,-9,3,-4,5,-6,2];GI=[-4,3,-3,2,-2,3,-3]
LL=compor(lambda i:(DY[i],GI[i],-60),glifo('F',240))
def boiaL(cx,cy,r,ang):
    return f'<g transform="translate({cx} {cy}) rotate({ang})"><path d="M0-{n(r*1.78)}V-{n(r*.9)}" stroke="#ffc93d" stroke-width="{n(r*.34)}" stroke-linecap="round"/><circle r="{r}" fill="#f3dfbd"/><path d="M-{r} 0a{r} {r} 0 0 1 {2*r} 0z" fill="#e8473f"/><path d="M-{n(r*.62)}-{n(r*.36)}A{n(r*.72)} {n(r*.72)} 0 0 1-{n(r*.2)}-{n(r*.69)}" stroke="#fff" stroke-opacity=".8" stroke-width="{n(r*.16)}" stroke-linecap="round" fill="none"/></g>'
def antes():
    t=unary_union(LL);p=Point(146,-182).buffer(22,64);r=28
    som=A.translate(t.buffer(23,32),0,10);cr=unary_union([t,p]).buffer(17,32)
    tag=A.translate(frase('Pesca e Cole\u00e7\u00e3o',50,2),390,112)
    b=f'<g transform="translate(728 -172) rotate(12)"><path d="M0-{r*1.9}V0" stroke="#fffaf0" stroke-width="{r*.62}" stroke-linecap="round"/><path d="M0-{r*1.85}V-{r}" stroke="#ffd34d" stroke-width="{r*.3}" stroke-linecap="round"/><circle r="{r*1.18}" fill="#fffaf0"/><path d="M-{r} 0a{r} {r} 0 0 1 {2*r} 0z" fill="#e8473f"/><ellipse cx="-{r*.35}" cy="-{r*.45}" rx="{r*.28}" ry="{r*.16}" fill="#fff" opacity=".75" transform="rotate(-30)"/></g>'
    return f'<path d="{d(som)}" fill="#5b2f16"/><path d="{d(cr)}" fill="#fffaf0"/><path d="{d(unary_union([t,p]))}" fill="#ef6a2c"/>{b}<path d="{d(tag.buffer(6.5,32))}" fill="#5b2f16"/><path d="{d(tag)}" fill="#fffaf0"/>'
vaos=[a.distance(b) for a,b in zip(LL,LL[1:])]
def marca():
    alvo=19.5;o=[LL[0]];
    for g in LL[1:]:
        a=o[-1];lo,hi=-60,60;base=g
        for _ in range(22):
            m=(lo+hi)/2;v=a.distance(A.translate(base,m+dxs(o,LL),0))
            if v<alvo:lo=m
            else:hi=m
        o.append(A.translate(base,(lo+hi)/2+dxs(o,LL),0))
    i1_,i2_=o[1].bounds,o[-1].bounds
    c1=((i1_[0]+i1_[2])/2+1,-181);c2=((i2_[0]+i2_[2])/2+7,-172);r=29
    t=unary_union(o);p=Point(c1).buffer(23,64)
    ant=A.rotate(LineString([(c2[0],c2[1]),(c2[0],c2[1]-r*1.78)]).buffer(r*.17,32),12,origin=c2);bo=Point(c2).buffer(r,64).union(ant)
    cr=unary_union([t,p]).buffer(17,48).union(bo.buffer(7.5,48));cr=cr.buffer(5,48).buffer(-5,48);cr=Polygon(cr.exterior)
    ma=A.translate(cr.buffer(6,48),0,10);ma=Polygon(ma.buffer(7,48).buffer(-7,48).exterior)
    xm=(cr.bounds[0]+cr.bounds[2])/2
    tag=A.translate(frase('Pesca e Cole\u00e7\u00e3o',50,3.2),xm,117)
    marca.v=[a.distance(b) for a,b in zip(o,o[1:])]
    return f'<path d="{d(ma)}" fill="#5b2f16"/><path d="{d(cr)}" fill="#fffaf0"/><path d="{d(unary_union([t,p]))}" fill="#ef6a2c"/>{boiaL(n(c2[0]),c2[1],r,12)}<path d="{d(tag.buffer(7.5,32))}" fill="#5b2f16"/><path d="{d(tag)}" fill="#fffaf0"/>'
def dxs(o,L):return o[-1].bounds[0]-L[len(o)-1].bounds[0]
