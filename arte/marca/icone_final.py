from icones2 import *
C2='M970 286 C930 228 850 178 752 162 C640 146 524 162 432 194 C344 226 272 256 204 270 L204 318 C280 332 352 368 440 394 C552 426 700 430 800 394 C872 366 930 334 958 308 L904 296z'
CAUDA2='M232 264 C170 252 104 206 44 134 C34 122 24 128 28 142 C44 200 76 254 104 293 C76 336 46 392 32 448 C28 462 38 468 48 456 C106 386 170 334 232 324z'
FINS=[CAUDA2,
 'M630 160 C604 134 566 116 524 110 C508 108 499 113 497 126 C493 150 478 172 440 194z',
 'M320 244 C306 228 290 220 272 218 C264 218 262 224 266 230 C272 240 274 250 274 262z',
 'M470 398 C452 434 424 458 388 470 C374 474 366 468 364 454 C358 420 332 384 290 338z',
 'M650 410 C638 440 614 462 584 472 C572 476 566 470 566 458 C566 440 564 422 566 406z']
def fish(cur):
    P=lambda s:Polygon(dobra(cam(s),cur)).buffer(0)
    t=unary_union([P(C2),*[P(f) for f in FINS]])
    t=t.buffer(9,24).buffer(-9,24)          # junções suaves nas nadadeiras
    m=P('M968 280 L906 291 L956 304 L990 300z')
    pe=P('M760 356 C716 366 664 392 622 436 C616 443 620 448 628 446 C690 434 742 404 768 366z')
    return t.difference(m),pe,P(CAUDA2).union(unary_union([P(f) for f in FINS[1:]])),P(C2)
def anel(cx,cy,rx,e,wf,wb,op):
    """onda em perspectiva: grossa na frente, fina atrás"""
    ry=rx*e;o=[(cx+rx*math.cos(a),cy+ry*math.sin(a)) for a in[i*math.pi/90 for i in range(181)]]
    i_=[(cx+(rx-(wf+wb)/2)*math.cos(a),cy-(wf-wb)/2*.55+(ry-(wf+wb)/2*.62)*math.sin(a)) for a in[i*math.pi/90 for i in range(181)]]
    return f'<path fill-rule="evenodd" d="{"M"+"L".join(f"{n(x)} {n(y)}" for x,y in o)}z{"M"+"L".join(f"{n(x)} {n(y)}" for x,y in i_)}z" fill="url(#on)" opacity="{op}"/>'
def ic(ver=0):
    t,pe,nd,cp=fish(.38);cx,cy,r=512,392,200;wy=486;hw=r*math.sqrt(1-((wy-cy)/r)**2);hy=44
    ab=f'M-9 1033V{wy}H{n(cx-hw)}A{n(hw)} {hy} 0 0 0 {n(cx+hw)} {wy}H1033V1033z'
    g='translate(510 782) rotate(-9) scale(.78 .74) translate(-500 -293)'
    ec=''
    for i in range(16):
        for j in range(7):
            x=300+i*30+(j%2)*15;y=196+j*30;q=dobra([(x+11,y-13),(x-7,y),(x+11,y+13)],.38);ec+=f'M{n(q[0][0])} {n(q[0][1])}Q{n(q[1][0])} {n(q[1][1])} {n(q[2][0])} {n(q[2][1])}'
    op=dobra(cam('M806 186 C764 246 766 340 808 388'),.38);ox,oy=dobra([(890,258)],.38)[0]
    base=f'<path d="{d(t,.15)}" fill="#04222d" opacity=".55" filter="url(#b2)" transform="translate(4 26)"/>'
    if ver==0:px=base+f'<g filter="url(#b1)"><path d="{d(t,.15)}" fill="#04222d"/><path d="{d(pe,.15)}" fill="#0d4453"/></g>'
    else:px=base+f'''<g filter="url(#b4)"><path d="{d(t,.15)}" fill="url(#fi)"/><clipPath id="cq"><path d="{d(cp.intersection(t),.15)}"/></clipPath><path d="{d(cp.intersection(t),.15)}" fill="url(#ou)"/><g clip-path="url(#cq)"><path d="{ec}" fill="none" stroke="#5a3510" stroke-width="4" opacity=".28"/></g><path d="M{'L'.join(f'{n(x)} {n(y)}' for x,y in op)}" fill="none" stroke="#5d3412" stroke-width="7" opacity=".55" stroke-linecap="round"/><path d="{d(pe,.15)}" fill="#c4511f"/><circle cx="{n(ox)}" cy="{n(oy)}" r="12" fill="#0b2027"/><path d="{d(t.buffer(1),.15)}" fill="url(#ti)"/></g>'''
    return f'''<defs><linearGradient id="ou" gradientUnits="userSpaceOnUse" x1="560" y1="150" x2="540" y2="425"><stop offset="0" stop-color="#8a5a1c"/><stop offset=".3" stop-color="#e09a2c"/><stop offset=".62" stop-color="#f3bd52"/><stop offset="1" stop-color="#7d7a45"/></linearGradient><linearGradient id="fi" gradientUnits="userSpaceOnUse" x1="30" y1="0" x2="700" y2="0"><stop offset="0" stop-color="#d9561f"/><stop offset="1" stop-color="#a8471c"/></linearGradient><linearGradient id="ti" gradientUnits="userSpaceOnUse" x1="800" y1="120" x2="330" y2="470"><stop offset="0" stop-color="#12606f" stop-opacity=".08"/><stop offset=".5" stop-color="#0d5262" stop-opacity=".27"/><stop offset="1" stop-color="#0a4152" stop-opacity=".5"/></linearGradient><filter id="b4" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2"/></filter>
<radialGradient id="ag" gradientUnits="userSpaceOnUse" cx="440" cy="300" r="860"><stop offset="0" stop-color="#4cc0bd"/><stop offset=".34" stop-color="#1f8b99"/><stop offset=".72" stop-color="#136478"/><stop offset="1" stop-color="#0a4152"/></radialGradient>
<linearGradient id="on" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2fffb"/><stop offset="1" stop-color="#8fd9d3"/></linearGradient>
<linearGradient id="pz" gradientUnits="userSpaceOnUse" x1="560" y1="90" x2="440" y2="480"><stop offset="0" stop-color="#0b4656"/><stop offset=".45" stop-color="#052835"/><stop offset="1" stop-color="#031c26"/></linearGradient>
<radialGradient id="vm" gradientUnits="userSpaceOnUse" cx="-70" cy="-96" r="300"><stop offset="0" stop-color="#ff8a5c"/><stop offset=".3" stop-color="#f04f33"/><stop offset=".68" stop-color="#cf2f25"/><stop offset="1" stop-color="#7e1518"/></radialGradient>
<radialGradient id="cr" gradientUnits="userSpaceOnUse" cx="-70" cy="-40" r="290"><stop offset="0" stop-color="#fffaf0"/><stop offset=".5" stop-color="#f3e7d2"/><stop offset=".8" stop-color="#cdbfa8"/><stop offset="1" stop-color="#7f8f8a"/></radialGradient>
<linearGradient id="an"><stop offset="0" stop-color="#ffe9a6"/><stop offset=".45" stop-color="#f6b83f"/><stop offset="1" stop-color="#a9641a"/></linearGradient>
<linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
<linearGradient id="sb" gradientUnits="userSpaceOnUse" x1="0" y1="{wy}" x2="0" y2="{cy+r+20}"><stop offset="0" stop-color="#1c7f8e" stop-opacity=".62"/><stop offset="1" stop-color="#1c7f8e" stop-opacity=".97"/></linearGradient>
<filter id="b1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter><filter id="b2" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="20"/></filter><filter id="b3" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
<clipPath id="k1"><circle r="{r}"/></clipPath><clipPath id="k2"><circle cx="{cx}" cy="{cy}" r="{r+.8}"/></clipPath></defs>
<rect width="1024" height="1024" fill="url(#ag)"/>
<g transform="{g}">{px}</g>
{anel(cx,wy+2,452,.31,13,5,.22)}{anel(cx,wy+2,350,.31,17,6,.42)}{anel(cx,wy+2,262,.30,21,7,.8)}
<ellipse cx="{cx+8}" cy="{wy+22}" rx="{n(hw+18)}" ry="54" fill="#06303d" opacity=".55" filter="url(#b3)"/>
<g transform="translate({cx} {cy}) rotate(13)"><rect x="-15" y="{n(-r*1.74)}" width="30" height="{n(r*.9)}" rx="15" fill="url(#an)"/><path d="M-15 {n(-r*1.74+15)}a15 15 0 0 1 30 0v34h-30z" fill="#e23f2b"/><path d="M-30 {n(-r*1.09)}q30 -12 60 0l5 {n(r*.16)}h-70z" fill="#7e1518"/>
<g clip-path="url(#k1)"><circle r="{r}" fill="url(#cr)"/><path d="M{-r-2} {-r}H{r+2}V4Q0 {n(r*.34)} {-r-2} 4z" fill="url(#vm)"/><path d="M{-r-2} 4Q0 {n(r*.34)} {r+2} 4v9Q0 {n(r*.34+10)} {-r-2} 13z" fill="#5d1013" opacity=".5"/></g></g>
<path d="M{cx-142} {cy-52}C{cx-128} {cy-112} {cx-84} {cy-152} {cx-28} {cy-163}C{cx-18} {cy-165} {cx-14} {cy-150} {cx-24} {cy-146}C{cx-72} {cy-130} {cx-104} {cy-98} {cx-120} {cy-48}C{cx-124} {cy-36} {cx-145} {cy-38} {cx-142} {cy-52}z" fill="url(#gl)" opacity=".62" filter="url(#b1)"/>
<g clip-path="url(#k2)"><path d="{ab}" fill="url(#sb)"/></g>
<path d="M{n(cx-hw-9)} {wy-4}A{n(hw+9)} {hy+8} 0 0 0 {n(cx+hw+9)} {wy-4}A{n(hw+3)} {hy-3} 0 0 1 {n(cx-hw-9)} {wy-4}z" fill="#effffb" opacity=".92"/>'''
