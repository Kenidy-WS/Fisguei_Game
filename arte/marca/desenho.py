"""Marcas e ícones do Fisguei, desenhados em curvas (SVG), sem 3D.
Uso: python3 arte/marca/desenho.py [marca a|c] [icone boia|fisgado|vara|chapeu]
Sem argumentos só gera as opções em /tmp/marca. Precisa de fonttools, brotli e playwright (e npm install em web/)."""
import math, pathlib, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
RAIZ = pathlib.Path(__file__).resolve().parent.parent.parent; W = RAIZ / 'web'; TMP = pathlib.Path('/tmp/marca'); TMP.mkdir(exist_ok=True)
F = TTFont(W / 'node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2'); GS, CM, UPM = F.getGlyphSet(), F.getBestCmap(), F['head'].unitsPerEm
n = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')
def letra(ch, tam, x, y, giro=0):
    k = tam / UPM; c, s = math.cos(giro), math.sin(giro); pen = SVGPathPen(GS, ntos=n); GS[CM[ord(ch)]].draw(TransformPen(pen, (c * k, s * k, s * k, -c * k, x, y))); return pen.getCommands()
larg = lambda ch, tam: F['hmtx'][CM[ord(ch)]][0] * tam / UPM
def frase(t, tam, folga=2.6):
    x, d = 0, ''
    for c in t: d += letra(c, tam, x, 0); x += larg(c, tam) + folga
    return d, x
ESC = '#0e4453'  # contorno da marca

def curva(pts, passo=60):
    """Spline suave pelos pontos dados: devolve lista de (x, y)."""
    P = [pts[0]] + pts + [pts[-1]]; o = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for k in range(passo):
            t = k / passo; o.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in (0, 1)))
    return o + [pts[-1]]
lin = lambda p, fecha=True: 'M' + 'L'.join(f'{n(x)} {n(y)}' for x, y in p) + ('z' if fecha else '')

def peixe(eixo, meia, cont=ESC, borda=20, boca=True, vira=1):
    """Dourado do jogo: eixo é a espinha, da boca à cauda; meia é a meia altura do corpo."""
    C = curva(eixo); N = len(C); perfil = lambda u: (lambda u: (math.sin(min(1, u / .36) * math.pi / 2) ** .8 if u < .36 else 1 - .8 * ((u - .36) / .64) ** 1.5) * (1 if u < 1 else 0))(max(0., min(1., u)))
    def em(u, v):
        i = max(0, min(N - 2, int(u * (N - 1)))); x, y = C[i]; dx, dy = C[min(N - 1, i + 16)][0] - C[max(0, i - 16)][0], C[min(N - 1, i + 16)][1] - C[max(0, i - 16)][1]; L = math.hypot(dx, dy) or 1; m = meia * perfil(u) * vira
        return x + dy / L * m * v, y - dx / L * m * v  # v = +1 dorso, -1 barriga
    fx = lambda v0, v1, a=0, b=1, q=60: lin([em(a + (b - a) * i / q, v0) for i in range(q + 1)] + [em(b - (b - a) * i / q, v1) for i in range(q + 1)])
    corpo = fx(1, -1); us = [i / 40 for i in range(41)]
    def leque(a, b, alt, cai, raios=7, lado=1):
        """Nadadeira: base de a até b no dorso (lado 1) ou na barriga (lado -1)."""
        base = [em(a + (b - a) * i / raios, lado * .9) for i in range(raios + 1)]; pts = []
        for i, (x, y) in enumerate(base):
            u = a + (b - a) * i / raios; ox, oy = em(u, lado * 2); d = (ox - x, oy - y); L = math.hypot(*d) or 1; t = em(min(1, u + .05), 0); s = em(u, 0); T = (t[0] - s[0], t[1] - s[1]); Q = math.hypot(*T) or 1; h = alt * (1 - .62 * i / raios)
            pts.append((x + d[0] / L * h + T[0] / Q * cai * h, y + d[1] / L * h + T[1] / Q * cai * h))
        rec = []
        for i in range(raios): rec += [pts[i], ((pts[i][0] + pts[i + 1][0]) / 2 * .9 + (base[i][0] + base[i + 1][0]) / 2 * .1, (pts[i][1] + pts[i + 1][1]) / 2 * .9 + (base[i][1] + base[i + 1][1]) / 2 * .1)]
        return lin(base + [pts[-1]] + rec[::-1]), ''.join(f'M{n(b_[0])} {n(b_[1])}L{n(b_[0] + (p[0] - b_[0]) * .82)} {n(b_[1] + (p[1] - b_[1]) * .82)}' for b_, p in zip(base[1:-1], pts[1:-1]))
    cx, cy = em(.985, 0); ax, ay = em(.9, 0); g = math.atan2(cy - ay, cx - ax); K = meia * 1.25
    R = lambda x, y: (cx + (x * math.cos(g) - y * math.sin(g)) * K, cy + (x * math.sin(g) + y * math.cos(g)) * K)
    cauda = lin(curva([R(-.12, -.17), R(.35, -.55), R(1.12, -1.02), R(1.02, -.55), R(.72, 0), R(1.02, .55), R(1.12, 1.02), R(.35, .55), R(-.12, .17)], 10))
    faixa = lin(curva([R(-.35, -.07), R(.4, -.12), R(.76, -.05)], 8) + curva([R(.76, .05), R(.4, .12), R(-.35, .07)], 8)); rc = ''.join('M%s %sL%s %s' % tuple(map(n, (*R(.18, .1 * s + .06 * s * k), *R(.88 - .02 * k, s * (.2 + .2 * k))))) for s in (-1, 1) for k in range(4))
    dor, rd = leque(.4, .6, meia * .92, .5); ana, ra = leque(.66, .84, meia * .6, .55, 5, -1); ven, rv = leque(.46, .56, meia * .62, .6, 4, -1); adi, _ = leque(.79, .84, meia * .32, .9, 2)
    esc = ''
    for i in range(15):
        for j in range(9):
            u, v = .315 + i * .044, -.86 + j * .215 + (i % 2) * .107
            if v > .93: continue
            a, b_, c = em(u, v + .1), em(u + .036, v), em(u, v - .1); esc += f'M{n(a[0])} {n(a[1])}Q{n(b_[0] * 1)} {n(b_[1])} {n(c[0])} {n(c[1])}'
    ox, oy = em(.125, .3); r = meia * .17; op = lin([em(.245 + .05 * math.cos(t * math.pi / 2), t * .93) for t in [k / 14 - 1 for k in range(29)]], False)
    pa, pb, pc = em(.31, -.28), em(.5, -.5), em(.47, -.95); peit = f'M{n(pa[0])} {n(pa[1])}Q{n(em(.45, -.12)[0])} {n(em(.45, -.12)[1])} {n(pb[0])} {n(pb[1])}Q{n(pc[0])} {n(pc[1])} {n(em(.3, -.62)[0])} {n(em(.3, -.62)[1])}z'
    b0, b1 = em(.004, -.1), em(.1, -.3); bo = em(.06, -.05)
    id_ = f'p{abs(hash((n(cx), n(meia)))) % 9999}'
    return f'''<g stroke-linejoin="round" stroke-linecap="round"><g fill="{cont}" stroke="{cont}" stroke-width="{borda * 2}"><path d="{cauda}{dor}{ana}{ven}{adi}"/><path d="{corpo}"/></g>
<path d="{cauda}" fill="#f0552b"/><path d="{faixa}" fill="#5c2410"/><path d="{rc}" stroke="#b8330f" stroke-width="{meia * .035:.1f}" fill="none"/><path d="{dor}{ana}{ven}{adi}" fill="#ee6a2c"/><path d="{rd}{ra}{rv}" stroke="#b8400f" stroke-width="{meia * .035:.1f}" fill="none"/>
<clipPath id="{id_}"><path d="{corpo}"/></clipPath><g clip-path="url(#{id_})"><path d="{corpo}" fill="#f7b52a"/><path d="{fx(1.1, .45)}" fill="#c9761a"/><path d="{fx(.55, .28)}" fill="#e2951f"/><path d="{fx(-.28, -1.1)}" fill="#ffd667"/><path d="{fx(-.66, -1.1)}" fill="#fff0b8"/>
<path d="{esc}" fill="none" stroke="#a85c10" stroke-width="{meia * .03:.1f}" opacity=".62"/><path d="{fx(.16, .06, .26, .97)}" fill="#fff3bd" opacity=".55"/><path d="{fx(1.1, -1.1, 0, .25)}" fill="#f2a326"/><path d="{fx(1.1, .5, 0, .27)}" fill="#b9661a"/><path d="{fx(-.45, -1.1, 0, .25)}" fill="#ffe39a"/><path d="{fx(.9, .74, .06, .7)}" fill="#ffd98a" opacity=".55"/></g>
<path d="{op}" fill="none" stroke="#8a4510" stroke-width="{meia * .075:.1f}"/><path d="{peit}" fill="#f4702c" stroke="{cont}" stroke-width="{borda * .5:.1f}"/>
{f'<path d="M{n(b0[0])} {n(b0[1])}Q{n(bo[0])} {n(bo[1])} {n(b1[0])} {n(b1[1])}" fill="none" stroke="{cont}" stroke-width="{meia * .08:.1f}"/>' if boca else ''}
<circle cx="{n(ox)}" cy="{n(oy)}" r="{n(r * 1.22)}" fill="{cont}"/><circle cx="{n(ox)}" cy="{n(oy)}" r="{n(r)}" fill="#fff6d8"/><circle cx="{n(ox)}" cy="{n(oy)}" r="{n(r * .62)}" fill="#1c2a30"/><circle cx="{n(ox - r * .24)}" cy="{n(oy - r * .3)}" r="{n(r * .24)}" fill="#fff"/></g>'''

def boia(cx, cy, r, ang=12, cont=ESC, b=None, topo=1.75):
    b = b or r * .14; e = r * .13
    return f'''<g transform="translate({cx} {cy}) rotate({ang})" stroke-linejoin="round"><path d="M0-{n(r * topo)}V{n(r * 1.12)}" stroke="{cont}" stroke-width="{n(r * .24 + b * 2)}" stroke-linecap="round"/><path d="M0-{n(r * topo)}V0" stroke="#ffd34d" stroke-width="{n(r * .24)}" stroke-linecap="round"/><path d="M{n(r * .05)}-{n(r * topo)}V0" stroke="#d99420" stroke-width="{n(r * .09)}"/><path d="M0-{n(r * topo)}v{n(r * .3)}" stroke="#ef4b38" stroke-width="{n(r * .24)}" stroke-linecap="round"/><path d="M0 {n(r)}v{n(r * .12)}" stroke="#ffd34d" stroke-width="{n(r * .24)}" stroke-linecap="round"/>
<circle r="{n(r + b)}" fill="{cont}"/><circle r="{r}" fill="#fff8ea"/><path d="M{n(r * .5)}-{n(r * .866)}A{r} {r} 0 0 1-{n(r * .72)} {n(r * .69)}A{n(r * 1.12)} {n(r * 1.12)} 0 0 0 {n(r * .5)}-{n(r * .866)}z" fill="#cfe0dd"/><path d="M-{r} 0A{r} {r} 0 0 1 {r} 0Q0 {n(r * .34)}-{r} 0z" fill="#ea4434"/><path d="M{n(r * .3)}-{n(r * .954)}A{r} {r} 0 0 1 {r} 0Q{n(r * .8)} {n(r * .09)} {n(r * .56)} {n(r * .125)}Q{n(r * .85)}-{n(r * .5)} {n(r * .3)}-{n(r * .954)}z" fill="#b82a2a"/><path d="M-{n(r * .985)} {n(e * .05)}Q0 {n(r * .36)} {n(r * .985)} {n(e * .05)}" fill="none" stroke="{cont}" stroke-width="{n(b * .75)}"/><path d="M-{n(r * .78)}-{n(r * .2)}A{n(r * .8)} {n(r * .8)} 0 0 1-{n(r * .3)}-{n(r * .74)}" fill="none" stroke="#ffb3a0" stroke-width="{n(r * .15)}" stroke-linecap="round"/><circle cx="-{n(r * .1)}" cy="-{n(r * .8)}" r="{n(r * .075)}" fill="#ffb3a0"/></g>'''
def anzol(x, y, k, cor='#eef4f3', cont=ESC, b=16, giro=0):
    d = 'M0-150V60C0 150-130 150-130 45L-130 8'; f = 'M-130-34l-34 62 42-10 30 22z'
    return f'<g transform="translate({x} {y}) scale({k}) rotate({giro})" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="{cont}" stroke-width="{26 + b * 2}"><path d="{d}"/><circle cy="-172" r="20"/><path d="{f}" fill="{cont}" stroke-width="{b * 2}"/></g><path d="{d}" stroke="#9fb6b8" stroke-width="26"/><path d="{d}" stroke="{cor}" stroke-width="15" transform="translate(-4 -2)"/><circle cy="-172" r="20" stroke="{cor}" stroke-width="15"/><path d="{f}" fill="{cor}"/></g>'
def chapeu_(x, y, k, g, B):
    return f'''<g transform="translate({x} {y}) rotate({g}) scale({k})" stroke-linejoin="round"><path d="M-104 14C-92-14-54-20-50-24C-48-84-26-100 6-100C40-100 56-82 58-24C64-20 100-12 110 14C70 34-66 34-104 14z" fill="{B}" stroke="{B}" stroke-width="22"/><path d="M-104 14C-92-14-54-20-50-24C-48-84-26-100 6-100C40-100 56-82 58-24C64-20 100-12 110 14C70 34-66 34-104 14z" fill="#f2c45c"/><path d="M58-24C64-20 100-12 110 14C70 34-66 34-104 14C-40 22 50 20 58-24z" fill="#d79a34"/><path d="M34-94C52-84 57-60 58-24L30-18C36-50 38-70 34-94z" fill="#d79a34"/><path d="M-51-32C-20-18 30-18 58-32V-14C30 0-20 0-52-14z" fill="#c9402c"/><path d="M-40-50C-14-40 24-40 48-52M-30-72C-10-64 20-64 40-74M-84 10C-40 24 50 24 90 10" fill="none" stroke="#b67a22" stroke-width="4" stroke-linecap="round"/></g>'''
gota = lambda x, y, s, r=0, cor='#eafcff': f'<path transform="translate({x} {y}) rotate({r}) scale({s})" d="M0-18C9-5 12 2 12 8a12 12 0 0 1-24 0C-12 2-9-5 0-18z" fill="{cor}"/>'
def espirro(x, y, s, cont=ESC):
    """Coroa de água de onde o peixe sai."""
    d = 'M-190 40C-200-10-170-70-206-118C-140-100-120-60-104-30C-92-80-70-120-84-168C-30-130-18-80-10-40C8-90 34-110 40-150C76-110 70-60 78-26C104-62 140-84 190-96C160-50 176 0 184 40z'
    return f'<g transform="translate({x} {y}) scale({s})" stroke-linejoin="round"><path d="{d}" fill="{cont}" stroke="{cont}" stroke-width="36"/><path d="{d}" fill="#5fcfd4"/><path d="M-160 40C-160 0-150-40-168-80C-120-60-104-10-92 16C-76-30-54-70-58-118C-22-90-20-30 0 8C20-40 34-60 42-96C58-60 52-20 70 14C96-20 124-44 150-58C140-20 148 10 150 40z" fill="#dff8f6"/></g>'

# ---------- ícones ----------
def fundo_agua(y, topo, base): return f'<path d="M-20 1044V{y}q88-46 176 0t176 0 176 0 176 0 176 0 176 0V1044z" fill="url(#{topo})"/><path d="M-20 {y}q88-46 176 0t176 0 176 0 176 0 176 0 176 0" fill="none" stroke="#eafcff" stroke-width="{base}"/>'
G = lambda i, *c: f'<linearGradient id="{i}" x1="0" y1="0" x2="0" y2="1">' + ''.join(f'<stop offset="{k / (len(c) - 1):.2f}" stop-color="{q}"/>' for k, q in enumerate(c)) + '</linearGradient>'
def ic_boia():
    sombra = lambda x, y, s, o, c: f'<g transform="translate({x} {y}) scale({s})" fill="{c}" opacity="{o}"><path d="M-330 6C-240-128 0-150 170-34L318-128C300-60 300 40 326 118L168 44C10 140-230 128-330 6z"/><path d="M-60-104C-20-176 60-176 104-150C80-120 70-96 66-76zM-20 100C0 150 50 168 92 156C76 130 70 110 70 88z"/></g>'
    return f'''<defs>{G('b1', '#ffd977', '#ffb04a', '#f5803a')}{G('b2', '#2fb3bd', '#14768c', '#0b4359')}{G('b3', '#ffffff', '#ffffff')}</defs><rect width="1024" height="1024" fill="url(#b1)"/><circle cx="512" cy="430" r="330" fill="#fff0b0" opacity=".55"/><circle cx="512" cy="430" r="255" fill="#fff6cf" opacity=".7"/>
<path d="M0 520C90 430 180 440 260 500C330 440 400 470 470 520H0z" fill="#d9682e" opacity=".55"/><path d="M1024 500C930 400 850 430 770 490C700 460 640 480 590 520H1024z" fill="#d9682e" opacity=".55"/>
<path d="M590 116C660 40 780 20 1040-30" fill="none" stroke="#fffaf0" stroke-width="13" stroke-linecap="round"/>{boia(520, 505, 226, 14, b=26, topo=1.68)}
<g opacity=".93">{fundo_agua(560, 'b2', 0)}</g><g opacity=".5"><clipPath id="sub"><path d="M-20 1044V560q88-46 176 0t176 0 176 0 176 0 176 0 176 0V1044z"/></clipPath><g clip-path="url(#sub)">{boia(520, 505, 226, 14, b=26, topo=1.68)}</g></g>
<g fill="none" stroke="#eafcff" stroke-linecap="round"><path d="M-10 566q82-40 164 0t140-4" stroke-width="20"/><path d="M752 562q70-34 140 4t140 0" stroke-width="20"/><path d="M262 600C330 668 700 670 776 596" stroke-width="24"/><path d="M196 640C300 740 740 742 846 634" stroke-width="13" opacity=".55"/></g>
{sombra(560, 880, 1.22, 1, '#06283a')}<g transform="translate(560 880) scale(1.22)"><path d="M-300 0C-220-104 0-124 160-24C20-84-180-70-300 0z" fill="#1d6a80"/><circle cx="-232" cy="-22" r="24" fill="#ffd34d"/><circle cx="-236" cy="-22" r="12" fill="#06283a"/><circle cx="-242" cy="-29" r="5" fill="#fff"/><path d="M-150-64C-112-20-112 34-146 78" fill="none" stroke="#1d6a80" stroke-width="13" stroke-linecap="round"/></g>
<g fill="#bdeff0"><circle cx="196" cy="760" r="17" opacity=".7"/><circle cx="160" cy="706" r="10" opacity=".7"/><circle cx="228" cy="700" r="8" opacity=".7"/></g>'''
def ic_fisgado():
    return f'''<defs>{G('f1', '#7fdcd6', '#34a9b6', '#12657c')}{G('f2', '#2aa3b2', '#0c4a60')}</defs><rect width="1024" height="1024" fill="url(#f1)"/><circle cx="560" cy="420" r="430" fill="#c6f3ea" opacity=".35"/><circle cx="560" cy="420" r="310" fill="#e8fbf2" opacity=".4"/>
<path d="M-20 1044V800q88-52 176 0t176 0 176 0 176 0 176 0 176 0V1044z" fill="#0f5870"/>
<path d="M838-20C834 60 822 120 800 178" fill="none" stroke="{ESC}" stroke-width="34"/><path d="M838-20C834 60 822 120 800 178" fill="none" stroke="#fffaf0" stroke-width="13"/>
{peixe([(796, 212), (640, 232), (470, 350), (352, 540), (300, 780)], 178, borda=24, vira=-1)}
<g transform="translate(796 230) rotate(24)" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M0-60V46C0 104-84 108-88 44" stroke="{ESC}" stroke-width="58"/><path d="M0-60V46C0 104-84 108-88 44" stroke="#a9bfc0" stroke-width="25"/><path d="M-3-60V44C-3 94-78 98-84 44" stroke="#f6fbfa" stroke-width="13"/><circle cy="-78" r="17" stroke="{ESC}" stroke-width="44"/><circle cy="-78" r="17" stroke="#f6fbfa" stroke-width="14"/></g>
{espirro(330, 850, 1.75)}<path d="M-20 1044V872q88-52 176 0t176 0 176 0 176 0 176 0 176 0V1044z" fill="url(#f2)"/><path d="M-20 872q88-52 176 0t176 0 176 0 176 0 176 0 176 0" fill="none" stroke="#eafcff" stroke-width="20"/><path d="M120 950q70-34 140 0M620 960q80-36 160 0M380 985q44-20 88 0" fill="none" stroke="#7fdcd6" stroke-width="12" stroke-linecap="round" opacity=".7"/>
{gota(640, 640, 2.8, 30)}{gota(730, 560, 1.8, 40)}{gota(118, 560, 2.4, -30)}{gota(170, 440, 1.6, -20)}{gota(580, 730, 1.6, 20)}'''
def ic_vara():
    C = curva([(118, 952), (330, 690), (560, 390), (750, 178), (872, 150), (928, 262)], 30); N = len(C)
    def cone(a, b, w0, w1):
        L, R = [], []
        for i in range(int(a * (N - 1)), int(b * (N - 1)) + 1):
            x, y = C[i]; p, q = C[max(0, i - 1)], C[min(N - 1, i + 1)]; dx, dy = q[0] - p[0], q[1] - p[1]; h = math.hypot(dx, dy) or 1; w = w0 + (w1 - w0) * (i / (N - 1) - a) / (b - a); L.append((x - dy / h * w, y + dx / h * w)); R.append((x + dy / h * w, y - dx / h * w))
        return lin(L + R[::-1])
    def ponto(u): i = int(u * (N - 1)); return C[i]
    aneis = ''.join(f'<path d="{cone(u, u + .018, 25 - u * 17, 25 - u * 17)}" fill="#b3372a"/>' for u in (.36, .5, .64, .78)); rx, ry = 392, 728
    return f'''<defs>{G('v1', '#ffe08a', '#ffb850', '#ef7a36')}{G('v2', '#35b3bd', '#0f5a70')}</defs><rect width="1024" height="1024" fill="url(#v1)"/><circle cx="600" cy="560" r="300" fill="#fff4c4" opacity=".75"/><circle cx="600" cy="560" r="390" fill="#fff0b0" opacity=".35"/>
<path d="M0 742C110 620 250 610 360 700C470 600 640 610 760 700C850 630 950 640 1024 690V800H0z" fill="#c9582c" opacity=".5"/>{fundo_agua(770, 'v2', 18)}
<path d="M928 262C950 380 900 500 812 600" fill="none" stroke="{ESC}" stroke-width="20"/><path d="M928 262C950 380 900 500 812 600" fill="none" stroke="#fffaf0" stroke-width="9"/>
<g stroke-linejoin="round"><path d="{cone(0, 1, 38, 10)}" fill="{ESC}" stroke="{ESC}" stroke-width="42"/><path d="{cone(0, 1, 34, 9)}" fill="#d9a24a"/><path d="{cone(0, 1, 34, 9)}" fill="#8f5a20" transform="translate(7 9)" opacity=".45"/><path d="{cone(0, .3, 38, 34)}" fill="#7a4526"/>{''.join(f'<path d="{cone(.02 + k * .034, .034 + k * .034, 40, 38)}" fill="#a5683a"/>' for k in range(8))}{aneis}</g>
<path d="M940 1010C880 960 760 960 700 1000" fill="none"/>{boia(792, 700, 92, 14, b=18, topo=1.6)}<path d="M640 760C680 812 900 812 944 756" fill="none" stroke="#eafcff" stroke-width="17" stroke-linecap="round"/><path d="M684 770C720 800 866 800 902 768C900 830 860 850 792 850C724 850 690 830 684 770z" fill="#1b8396" opacity=".88"/><path d="M640 760C680 812 900 812 944 756M590 800C660 880 920 880 1000 796" fill="none" stroke="#eafcff" stroke-width="15" stroke-linecap="round"/>
<g transform="translate({rx} {ry})"><path d="M-70-62L30 30" stroke="{ESC}" stroke-width="96" stroke-linecap="round"/><circle cx="52" cy="52" r="196" fill="{ESC}"/><circle cx="52" cy="52" r="168" fill="#b3372a"/><path d="M52-116A168 168 0 0 1 52 220A190 190 0 0 0 52-116z" fill="#83231f"/><circle cx="52" cy="52" r="122" fill="{ESC}"/><circle cx="52" cy="52" r="106" fill="#ffd34d"/><path d="M52-54A106 106 0 0 1 52 158A124 124 0 0 0 52-54z" fill="#dc9a26"/>{''.join(f'<circle cx="{52 + 66 * math.cos(a):.0f}" cy="{52 + 66 * math.sin(a):.0f}" r="19" fill="#9c5a12"/>' for a in [i * 1.0472 + .3 for i in range(6)])}<path d="M52 52L196 158" stroke="{ESC}" stroke-width="64" stroke-linecap="round"/><path d="M52 52L196 158" stroke="#eef4f3" stroke-width="30" stroke-linecap="round"/><circle cx="52" cy="52" r="32" fill="#eef4f3" stroke="{ESC}" stroke-width="14"/><circle cx="202" cy="162" r="54" fill="{ESC}"/><circle cx="202" cy="162" r="37" fill="#8a4f2a"/><circle cx="191" cy="150" r="12" fill="#d59a62"/><path d="M-76 6A140 140 0 0 1 22-90" fill="none" stroke="#f0907c" stroke-width="20" stroke-linecap="round"/></g>'''
def ic_chapeu():
    return f'''<defs>{G('h1', '#5cc7c6', '#2596a6', '#0f5e74')}{G('h2', '#2aa3b2', '#0b4459')}</defs><rect width="1024" height="1024" fill="url(#h1)"/>{''.join(f'<path d="M512 470L{512 + 1100 * math.cos(a):.0f} {470 + 1100 * math.sin(a):.0f}L{512 + 1100 * math.cos(a + .16):.0f} {470 + 1100 * math.sin(a + .16):.0f}z" fill="#d9fbf0" opacity=".16"/>' for a in [i * .3927 for i in range(16)])}<circle cx="512" cy="470" r="350" fill="#d9fbf0" opacity=".28"/>
{boia(512, 560, 256, 8, b=28, topo=.4)}{fundo_agua(690, 'h2', 0)}<g opacity=".42"><clipPath id="hb"><path d="M-20 1044V690q88-46 176 0t176 0 176 0 176 0 176 0 176 0V1044z"/></clipPath><g clip-path="url(#hb)">{boia(512, 560, 256, 8, b=28, topo=.4)}</g></g>
<g fill="none" stroke="#eafcff" stroke-linecap="round"><path d="M-10 696q82-42 164 0t92 2" stroke-width="22"/><path d="M778 694q76-36 146 4t130 0" stroke-width="22"/><path d="M226 706C300 800 724 802 800 700" stroke-width="26"/><path d="M150 762C270 882 750 884 876 756" stroke-width="14" opacity=".55"/><path d="M250 890C380 948 650 948 774 886" stroke-width="11" opacity=".32"/></g>
{chapeu_(508, 372, 3.05, -7, ESC)}'''
ICONES = {'boia': ic_boia, 'fisgado': ic_fisgado, 'vara': ic_vara, 'chapeu': ic_chapeu}

# ---------- marcas ----------
X = [0, 122, 184, 304, 440, 566, 688]; LET = 'F\u0131sgue\u0131'
def marca_a():
    """Salto: letras em arco, volume pintado e o dourado saltando por cima do nome."""
    arco = lambda i: ((i - 3) ** 2 * 3.4 - 22, math.radians((i - 3) * 2.6), X[i] + 55)
    def posta(i, ch): dy, a, cx = arco(i); c, s = math.cos(a), math.sin(a); x, y = X[i] - cx, 80; return letra(ch, 240, cx + x * c - y * s, -80 + dy + x * s + y * c, a)
    d = ''.join(posta(i, c) for i, c in enumerate(LET)); s_, w = frase('Pesca e Cole\u00e7\u00e3o', 46); pingo = '<circle cx="149" cy="-172" r="24"/>'
    fish = peixe([(676, -262), (590, -300), (490, -296), (400, -250), (330, -180)], 50, borda=13, vira=-1)
    return f'''<svg viewBox="0 -62 900 542" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fisguei: Pesca e Cole\u00e7\u00e3o"><defs><linearGradient id="lb" x1="0" y1="-190" x2="0" y2="30" gradientUnits="userSpaceOnUse"><stop offset=".05" stop-color="#fffdf0"/><stop offset=".42" stop-color="#ffe796"/><stop offset=".56" stop-color="#ffcf55"/><stop offset="1" stop-color="#ff9d2e"/></linearGradient><clipPath id="lc"><path d="{d}"/></clipPath></defs>
<g transform="translate(60 342) skewY(-2)"><g>{fish}</g><g stroke-linejoin="round" stroke-width="50"><g transform="translate(0 15)" fill="#072a36" stroke="#072a36"><path d="{d}"/></g><g fill="{ESC}" stroke="{ESC}"><path d="{d}"/>{pingo}</g></g><g stroke-linejoin="round" stroke-width="24" fill="#1c7f92" stroke="#1c7f92"><path d="{d}"/></g><g stroke-linejoin="round" stroke-width="12" fill="{ESC}" stroke="{ESC}"><path d="{d}"/></g>
<path d="{d}" fill="url(#lb)"/><g clip-path="url(#lc)"><path d="{d}" fill="none" stroke="#e8741c" stroke-width="11" transform="translate(-3 -6)" opacity=".8"/><path d="{d}" fill="none" stroke="#fffef6" stroke-width="8" transform="translate(3 5)"/></g><circle cx="149" cy="-172" r="23" fill="#ffe796"/><circle cx="142" cy="-180" r="7" fill="#fff"/>
<g class="boiaLogo" style="transform-origin:727px -166px">{boia(727, -166, 34, 12, b=9, topo=1.8)}</g></g>
<g transform="translate(450 432) rotate(-2)"><path d="M-262-20l26 0v44h-40l22-22z M262-20l-26 0v44h40l-22-22z" fill="#a83a14" stroke="{ESC}" stroke-width="11" stroke-linejoin="round"/><path d="M-236-34Q0-46 236-34V34Q0 22-236 34z" fill="#e8602e" stroke="{ESC}" stroke-width="11" stroke-linejoin="round"/><path d="M-226-25Q0-37 226-25" fill="none" stroke="#ff9a66" stroke-width="5"/><path transform="translate({-w / 2:.0f} 11)" d="{s_}" fill="#fffaf0"/></g></svg>'''
def marca_c():
    """Pescador: letras de feira, chapéu de palha no F, a perna do g que vira anzol e tábua de madeira."""
    DY, GI = [0, -9, 3, -4, 5, -6, 2], [-4, 3, -3, 2, -2, 3, -3]
    def posta(i, ch): a = math.radians(GI[i]); c, s = math.cos(a), math.sin(a); cx = X[i] + 55; x, y = X[i] - cx, 60; return letra(ch, 240, cx + x * c - y * s, -60 + DY[i] + x * s + y * c, a)
    d = ''.join(posta(i, c) for i, c in enumerate(LET)); s_, w = frase('PESCA E COLE\u00c7\u00c3O', 40, 4); B = '#4e2611'
    chapeu = chapeu_(28, -194, .84, -15, B)
    gancho = 'M364 40C366 96 326 112 296 96C276 86 272 62 280 40'; ponta_ = 'M282 18l-22 34 26-4 20 12z'
    return f'''<svg viewBox="0 0 900 480" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fisguei: Pesca e Cole\u00e7\u00e3o"><defs><linearGradient id="cb" x1="0" y1="-190" x2="0" y2="40" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ff9a4a"/><stop offset=".5" stop-color="#f26c2a"/><stop offset="1" stop-color="#d2431a"/></linearGradient><clipPath id="cc"><path d="{d}"/></clipPath></defs>
<g transform="translate(66 312)"><g stroke-linejoin="round"><path d="{d}" transform="translate(0 17)" fill="#371808" stroke="#371808" stroke-width="54"/><path d="{d}" fill="{B}" stroke="{B}" stroke-width="54"/><path d="{d}" fill="#fff8e6" stroke="#fff8e6" stroke-width="30"/><circle cx="146" cy="-184" r="37" fill="{B}"/><circle cx="146" cy="-184" r="25" fill="#fff8e6"/><circle cx="146" cy="-184" r="17" fill="url(#cb)"/></g>
<path d="{d}" fill="url(#cb)"/><g clip-path="url(#cc)"><path d="{d}" fill="none" stroke="#a52d0e" stroke-width="12" transform="translate(-3 -6)" opacity=".7"/><path d="{d}" fill="none" stroke="#ffc58a" stroke-width="8" transform="translate(3 5)"/></g>
{chapeu}<g class="boiaLogo" style="transform-origin:728px -176px">{boia(728, -176, 33, 12, cont=B, b=9, topo=1.8)}</g></g>
<g transform="translate(456 418)" stroke-linejoin="round"><path d="M-262-34C-120-42 140-42 262-32L272-6 260 34C120 42-130 42-258 32L-270 4z" fill="{B}" stroke="{B}" stroke-width="16"/><path d="M-262-34C-120-42 140-42 262-32L272-6 260 34C120 42-130 42-258 32L-270 4z" fill="#d8a05e"/><path d="M-240-16C-100-24 40-10 246-18M-246 16C-120 8 100 24 244 14" fill="none" stroke="#b97c3c" stroke-width="5" stroke-linecap="round"/><circle cx="-246" cy="0" r="7" fill="{B}"/><circle cx="246" cy="0" r="7" fill="{B}"/><path transform="translate({-w / 2:.0f} 14)" d="{s_}" fill="{B}"/></g></svg>'''
MARCAS = {'a': marca_a, 'c': marca_c}

if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    import base64
    lago = 'data:image/jpeg;base64,' + base64.b64encode((W / 'src/img/lago.jpg').read_bytes()).decode()
    with sync_playwright() as pw:
        b = pw.chromium.launch(); p = b.new_page(viewport={'width': 1024, 'height': 1024}, device_scale_factor=1)
        def foto(html, w, h, arq): p.set_viewport_size({'width': w, 'height': h}); p.set_content('<style>body{margin:0;font-family:sans-serif}</style>' + html); p.wait_for_timeout(120); p.screenshot(path=str(arq))
        for q, fn in ICONES.items(): foto(f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">{fn()}</svg>', 1024, 1024, TMP / f'icone_{q}.png')
        ic = lambda q: 'data:image/png;base64,' + base64.b64encode((TMP / f'icone_{q}.png').read_bytes()).decode()
        nomes = {'boia': '1 · Boia', 'fisgado': '2 · Fisgado', 'vara': '3 · Vara', 'chapeu': '4 · Boia de chapéu'}
        foto('<div style="background:#f4e3c1;display:grid;grid-template-columns:1fr 1fr;gap:26px;padding:34px;font:700 34px sans-serif;color:#43281a">' + ''.join(f'<div style="display:grid;grid-template-columns:400px 110px;gap:22px;align-items:end"><b style="grid-column:1/-1">{t}</b><img src="{ic(q)}" style="width:400px;border-radius:92px;box-shadow:0 10px 22px #0003"><div><img src="{ic(q)}" style="width:110px;border-radius:25px;margin-bottom:18px;display:block"><img src="{ic(q)}" style="width:58px;border-radius:13px;display:block"></div></div>' for q, t in nomes.items()) + '</div>', 1190, 1090, TMP / 'icones.png')
        foto('<div style="display:grid;grid-template-columns:1fr">' + ''.join(f'<div style="position:relative;height:520px;background:linear-gradient(#0a3c4a55,#0a3c4a11),url({lago}) center/cover"><b style="position:absolute;left:28px;top:20px;font-size:32px;color:#fff;text-shadow:0 2px 5px #000a">{t}</b><div style="width:800px;margin:auto;padding-top:46px">{MARCAS[q]()}</div></div>' for q, t in (('a', 'A · Salto'), ('c', 'C · Pescador'))) + '</div>', 1000, 1040, TMP / 'marcas.png')
    arg = sys.argv[1:]
    if 'marca' in arg: (W / 'src/logo.svg').write_text(MARCAS[arg[arg.index('marca') + 1]]())
    if 'icone' in arg:
        from PIL import Image
        Image.open(TMP / f"icone_{arg[arg.index('icone') + 1]}.png").convert('RGB').save(RAIZ / 'App/Assets.xcassets/AppIcon.appiconset/icone.png')
