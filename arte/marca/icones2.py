from nova import *
import re
def cam(s,q=24):
    t=re.findall(r'[MCLz]|-?[\d.]+',s);o=[];i=0;op=None;c=None
    while i<len(t):
        if t[i] in'MCLz':op=t[i];i+=1
        if op=='z':continue
        if op in'ML':c=(float(t[i]),float(t[i+1]));i+=2;o.append(c)
        else:
            p=[(float(t[i+k]),float(t[i+k+1])) for k in(0,2,4)];i+=6;o+=cub(c,*p,q=q)[1:];c=p[-1]
    return o
CORPO='M966 276 C905 222 832 186 750 171 C640 152 520 164 430 194 C340 224 270 256 200 266 L200 320 C280 334 360 372 450 396 C560 424 700 424 795 388 C865 361 925 330 955 306 L912 292z'
CAUDA='M225 262 C160 246 92 190 34 118 C48 195 82 252 104 293 C82 338 50 396 30 474 C96 402 165 340 225 324z'
DORSAL='M640 172 C606 138 572 112 530 100 C508 95 497 104 495 120 C492 146 484 170 462 194z'
ADIP='M306 246 C290 222 272 212 250 210 C258 230 262 246 262 264z'
ANAL='M440 384 C424 428 402 454 376 464 C362 468 354 460 350 446 C340 412 318 376 288 338z'
PELV='M620 408 C606 446 582 468 556 474 C546 475 541 468 540 458 C538 436 538 422 544 408z'
PEIT='M768 352 C716 342 664 356 622 392 C672 408 734 398 768 352z'
OPERC='M806 192 C760 246 762 336 806 384'
RAIOS=['M205 293 L112 293','M205 281 C160 268 118 236 82 194','M205 305 C160 320 116 354 78 400']
def dobra(p,cur):
    """entorta o peixe: cur>0 arqueia as pontas para baixo."""
    if not cur:return p
    R=1000/cur;o=[]
    for x,y in p:
        a=(x-500)/R;r=R-(y-293);o.append((500+r*math.sin(a),293+R-r*math.cos(a)))
    return o
def peixe(cur=0):
    P=lambda s:Polygon(dobra(cam(s),cur)).buffer(0)
    ln=lambda s:'M'+'L'.join(f'{n(x)} {n(y)}' for x,y in dobra([q for a,b in zip(cam(s),cam(s)[1:]) for q in[(a[0]+(b[0]-a[0])*k/6,a[1]+(b[1]-a[1])*k/6) for k in range(6)]]+[cam(s)[-1]],cur))
    corpo=P(CORPO);nad=[P(s) for s in(CAUDA,DORSAL,ADIP,ANAL,PELV)]
    olho=dobra([(884,262)],cur)[0]
    return dict(corpo=corpo,nad=unary_union(nad),tudo=unary_union([corpo,*nad]).buffer(3).buffer(-3).buffer(-1.5).buffer(1.5),peit=P(PEIT),oper=ln(OPERC),raios=[ln(r) for r in RAIOS],olho=olho,cauda=nad[0])
def boia2(cx,cy,r,ang,i='',ant=1.55):
    """a boia da marca, com luz de verdade: esfera em degradê, sem contorno."""
    return f'''<defs><radialGradient id="bv{i}" cx=".34" cy=".26" r=".95"><stop offset="0" stop-color="#ff7a55"/><stop offset=".45" stop-color="#e5432f"/><stop offset="1" stop-color="#8f1d1c"/></radialGradient><radialGradient id="bc{i}" cx=".34" cy="-.1" r="1.25"><stop offset="0" stop-color="#fffdf6"/><stop offset=".6" stop-color="#f1e6d2"/><stop offset="1" stop-color="#a99a86"/></radialGradient><linearGradient id="ba{i}"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#d98f28"/></linearGradient><clipPath id="be{i}"><circle r="{r}"/></clipPath></defs>
<g transform="translate({cx} {cy}) rotate({ang})"><rect x="{n(-r*.085)}" y="{n(-r*(1+ant-.55))}" width="{n(r*.17)}" height="{n(r*ant)}" rx="{n(r*.085)}" fill="url(#ba{i})"/><rect x="{n(-r*.16)}" y="{n(-r*1.13)}" width="{n(r*.32)}" height="{n(r*.3)}" rx="{n(r*.06)}" fill="#8f1d1c"/><g clip-path="url(#be{i})"><rect x="{-r}" y="{-r}" width="{2*r}" height="{2*r}" fill="url(#bc{i})"/><path d="M{-r} {-r}H{r}V0Q0 {n(r*.3)} {-r} 0z" fill="url(#bv{i})"/></g></g>'''

def i1():
    """Horizonte: a boia é o sol na linha d'água"""
    p=peixe(-.2);R=196
    return f'''<defs><linearGradient id="s1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9b25a"/><stop offset="1" stop-color="#ffe2ae"/></linearGradient><linearGradient id="w1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f8593"/><stop offset=".45" stop-color="#17697b"/><stop offset="1" stop-color="#0d4a5a"/></linearGradient><linearGradient id="r1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ee5a35"/><stop offset="1" stop-color="#d23a26"/></linearGradient><linearGradient id="q1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f1e6" stop-opacity=".85"/><stop offset="1" stop-color="#e6f1e6" stop-opacity=".12"/></linearGradient></defs>
<rect width="1024" height="440" fill="url(#s1)"/><rect y="440" width="1024" height="584" fill="url(#w1)"/><rect x="499" y="112" width="26" height="200" rx="13" fill="#4e2611"/><path d="M{512-R} 440A{R} {R} 0 0 1 {512+R} 440z" fill="url(#r1)"/><path d="M{512-R} 440A{R} {R} 0 0 0 {512+R} 440z" fill="url(#q1)"/><rect y="434" width="1024" height="12" fill="#fff3d9" opacity=".85"/>
<path d="{d(p['tudo'],.1)}" transform="translate(512 806) rotate(-7) scale(.74) translate(-500 -290)" fill="#04212c"/>'''
def i2():
    """Emblema: dourado saltando, em uma cor"""
    p=peixe(.95);t=p['tudo'].difference(p['peit'].buffer(8));x0,y0,x1,y1=t.bounds
    c='url(#o2)';F='#e2592a'
    a=f"<path d=\"{d(t,.1)}\" fill=\"#fff6e4\"/><path d=\"{d(p['peit'],.1)}\" fill=\"#fff6e4\"/><path d=\"{p['oper']}\" fill=\"none\" stroke=\"{F}\" stroke-width=\"11\" stroke-linecap=\"round\"/><circle cx=\"{n(p['olho'][0])}\" cy=\"{n(p['olho'][1])}\" r=\"11\" fill=\"{F}\"/>"
    return f'''<defs><linearGradient id="o2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1702f"/><stop offset="1" stop-color="#d84c1f"/></linearGradient></defs><rect width="1024" height="1024" fill="{c}"/><g transform="translate(520 520) rotate(-40) scale(.94) translate({n(-(x0+x1)/2)} {n(-(y0+y1)/2-8)})">{a}</g>'''
def i3():
    """Boia na água, com a sombra do peixe por baixo"""
    p=peixe(.4);cx,cy,r=536,418,184;wy=498
    el=lambda rx,w,o:f'<ellipse cx="{cx}" cy="{wy}" rx="{rx}" ry="{n(rx*.33)}" fill="none" stroke="#c9f3ec" stroke-width="{w}" opacity="{o}"/>'
    ag=f'M-9 1033V{wy}H{cx-165}A165 48 0 0 0 {cx+165} {wy}H1033V1033z'
    return f'''<defs><radialGradient id="w3" cx=".53" cy=".36" r=".85"><stop offset="0" stop-color="#43b3b5"/><stop offset=".45" stop-color="#17788a"/><stop offset="1" stop-color="#083a4a"/></radialGradient><filter id="f3" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter><clipPath id="c3"><path d="{ag}"/></clipPath><clipPath id="d3"><circle cx="{cx}" cy="{cy}" r="{r+1}"/></clipPath></defs>
<rect width="1024" height="1024" fill="url(#w3)"/><path filter="url(#f3)" opacity=".88" d="{d(p['tudo'],.2)}" transform="translate(512 790) rotate(-9) scale(.74 .69) translate(-500 -293)" fill="#04222e"/>
{el(432,10,.2)}{el(334,13,.4)}{el(246,16,.75)}
{boia2(cx,cy,r,13,ant=1.4)}<g clip-path="url(#d3)"><path d="{ag}" fill="#1b7f8e" opacity=".74"/></g><path d="M{cx-165} {wy}A165 48 0 0 0 {cx+165} {wy}" fill="none" stroke="#effdf9" stroke-width="14" stroke-linecap="round"/>'''
