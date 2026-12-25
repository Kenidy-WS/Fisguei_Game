"""Gera web/src/logo.svg: palavra limpa, com a boia no lugar do pingo do ultimo i.
Uso: python3 arte/logo.py (precisa de fonttools e brotli)."""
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

TAM, CONT = 100, '#16424c'
txt = 'F\u0131sgue\u0131'; x = 14; ds = []; meio = []
for c in txt:
    w = larg(c, TAM); ds.append(letra(c, TAM, x, 100)); meio.append(x + w / 2); x += w + 1.5
d = ''.join(ds); W_ = x + 14
px, bx, y = meio[1], meio[6], 100 - TAM * 0.655
pingo = f'<circle cx="{px:.1f}" cy="{y:.1f}" r="11.500"/>'
svg = f'''<svg viewBox="0 0 {W_:.0f} 134" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fisguei">
<defs><linearGradient id="lb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff7a5f"/><stop offset="1" stop-color="#dd4430"/></linearGradient></defs>
<g fill="{CONT}" stroke="{CONT}" stroke-width="11" stroke-linejoin="round"><path d="{d}"/>{pingo}</g>
<g fill="#fffaf0"><path d="{d}"/>{pingo}</g>
<g class="boiaLogo" style="transform-origin:{bx:.0f}px {y:.0f}px"><g transform="rotate(10 {bx:.1f} {y:.1f})"><path d="M{bx:.1f} {y-24:.1f}v12" stroke="{CONT}" stroke-width="8" stroke-linecap="round"/><path d="M{bx:.1f} {y-24:.1f}v12" stroke="#ffd34d" stroke-width="3.500" stroke-linecap="round"/><circle cx="{bx:.1f}" cy="{y:.1f}" r="17.500" fill="{CONT}"/><circle cx="{bx:.1f}" cy="{y:.1f}" r="13" fill="#fffaf0"/><path d="M{bx-13:.1f} {y:.1f}a13 13 0 0 1 26 0z" fill="url(#lb)"/></g></g>
</svg>'''
(W / 'src/logo.svg').write_text(svg); print(len(svg))
