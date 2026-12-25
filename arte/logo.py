"""Gera web/src/logo.svg: a marca A (Salto), em curvas, com a boia no pingo do ultimo i.
As outras opcoes estao em arte/marca/gerar.py. Uso: python3 arte/logo.py (precisa de fonttools e brotli)."""
import math, pathlib
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

W = pathlib.Path(__file__).resolve().parent.parent / 'web'
f = TTFont(W / 'node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2')
gs, cmap, upm = f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm

def letra(ch, tam, x, y, giro=0):
    k = tam / upm; c, s = math.cos(giro), math.sin(giro); pen = SVGPathPen(gs, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    gs[cmap[ord(ch)]].draw(TransformPen(pen, (c * k, s * k, s * k, -c * k, x, y))); return pen.getCommands()
def larg(ch, tam): return f['hmtx'][cmap[ord(ch)]][0] * tam / upm

CONT, SOMBRA = '#0e4453', '#0a3340'
X = [0, 122, 184, 304, 440, 566, 688]
def curva(i):
    """Arco leve: as pontas descem e giram um pouco."""
    return (i - 3) ** 2 * 3.4 - 22, math.radians((i - 3) * 2.6), X[i] + 55
def posta(ch, i, tam=240):
    dy, a, cx = curva(i); c, s = math.cos(a), math.sin(a); x, y = X[i] - cx, 80
    return letra(ch, tam, cx + x * c - y * s, -80 + dy + x * s + y * c, a)
d = ''.join(posta(c, i) for i, c in enumerate('F\u0131sgue\u0131')); pingo = '<circle cx="149" cy="-172" r="23"/>'
x = 0; sub = ''
for c in 'Pesca e Cole\u00e7\u00e3o':
    sub += letra(c, 46, x, 0); x += larg(c, 46) + 2.6
bx, by, r = 727, -166, 31
svg = f'''<svg viewBox="0 0 900 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fisguei: Pesca e Cole\u00e7\u00e3o"><defs><linearGradient id="lb" x1="0" y1="-190" x2="0" y2="40" gradientUnits="userSpaceOnUse"><stop offset=".08" stop-color="#fffdf2"/><stop offset=".5" stop-color="#ffe59a"/><stop offset="1" stop-color="#ffb63d"/></linearGradient></defs>
<g transform="translate(60 262) skewY(-2)"><g stroke-linejoin="round" stroke-width="52"><g transform="translate(0 10)" fill="{SOMBRA}" stroke="{SOMBRA}"><path d="{d}"/></g><g fill="{CONT}" stroke="{CONT}"><path d="{d}"/>{pingo}</g></g><g fill="url(#lb)"><path d="{d}"/>{pingo}</g>
<g class="boiaLogo" style="transform-origin:{bx}px {by}px"><g transform="translate({bx} {by}) rotate(12)"><path d="M0-58V0" stroke="{CONT}" stroke-width="20" stroke-linecap="round"/><path d="M0-57v26" stroke="#ffd34d" stroke-width="9" stroke-linecap="round"/><circle r="{r * 1.2:.0f}" fill="{CONT}"/><circle r="{r}" fill="#fffaf0"/><path d="M-{r} 0a{r} {r} 0 0 1 {2 * r} 0z" fill="#e8473f"/><ellipse cx="-10" cy="-15" rx="9" ry="5" fill="#fff" opacity=".75" transform="rotate(-30)"/></g></g></g>
<g transform="translate(450 352) rotate(-2)"><path d="M-232-32h464l-24 32 24 32h-464l24-32z" fill="#e0592c" stroke="{CONT}" stroke-width="12" stroke-linejoin="round"/><path transform="translate({-x / 2:.0f} 16)" d="{sub}" fill="#fffaf0"/></g></svg>'''
(W / 'src/logo.svg').write_text(svg); print(len(svg))
