"""Gera web/src/logo.svg: letras em curva, boia no pingo do ultimo i, anzol segurando a placa.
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

TAM, CX, R = 104, 170, 780          # corpo das letras e raio do arco
tams = [TAM * 1.2] + [TAM] * 6
txt = 'F\u0131sgue\u0131'
ws = [larg(c, t) + 1.5 for c, t in zip(txt, tams)]
x = -sum(ws) / 2; ds = []; meio = []
for c, t, w in zip(txt, tams, ws):
    a = (x + w / 2) / R
    px, py = CX + R * math.sin(a), 132 + R * (1 - math.cos(a))
    dx, dy = -w / 2 * math.cos(a), -w / 2 * math.sin(a)
    ds.append(letra(c, t, px + dx, py + dy, a)); meio.append((px, py, a)); x += w
d = ''.join(ds)
i1, i2 = meio[1], meio[6]
alto = TAM * 0.68
p1 = (i1[0] + math.sin(i1[2]) * alto, i1[1] - math.cos(i1[2]) * alto)
p2 = (i2[0] + math.sin(i2[2]) * (alto + 4), i2[1] - math.cos(i2[2]) * (alto + 4))
CONT, PAP = '#2b2016', '#fdf3dc'
pingo = f'<circle cx="{p1[0]:.1f}" cy="{p1[1]:.1f}" r="12"/>'
placa_x, placa_y, pw = 170, 186, 214
gx, gy = i2[0] + 2, i2[1] + 9
def placa():
    x0, x1 = placa_x - pw / 2, placa_x + pw / 2; s = 'Pesca e Coleção'; t = 21; w = sum(larg(c, t) for c in s); q = placa_x - 16 - w / 2; o = []
    for c in s: o.append(letra(c, t, q, placa_y + 7.3)); q += larg(c, t)
    forma = f'M{x0+7} {placa_y-16}L{x1-5} {placa_y-18}q8 0 8 8l-1 20q0 8-8 8L{x0+6} {placa_y+17}q-8 0-8-8l1-17q0-8 8-8z'
    return (f'<path d="{forma}" transform="translate(0 5)" fill="#4a2c18" stroke="#2b2016" stroke-width="7" stroke-linejoin="round"/><path d="{forma}" fill="#a8693a" stroke="#2b2016" stroke-width="7" stroke-linejoin="round" paint-order="stroke"/>'
            f'<path d="M{x0+6} {placa_y-12}L{x1-4} {placa_y-14}" stroke="#d3965c" stroke-width="3" stroke-linecap="round"/><path d="M{x0+14} {placa_y+11}q40-4 70-1M{x1-60} {placa_y+10}q24 3 46 0" stroke="#7f4c28" stroke-width="2" fill="none" stroke-linecap="round"/><path d="{"".join(o)}" fill="#fff1d2"/>')
bx, by = p2
svg = f'''<svg viewBox="-22 14 390 204" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fisguei: Pesca e Coleção">
<defs><linearGradient id="lg" x1="0" y1="40" x2="0" y2="150" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffcf4a"/><stop offset=".5" stop-color="#f58a2e"/><stop offset="1" stop-color="#df4f25"/></linearGradient>
<linearGradient id="lb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff7a62"/><stop offset=".55" stop-color="#e2402f"/><stop offset="1" stop-color="#ab2417"/></linearGradient>
<clipPath id="lc"><path d="{d}"/></clipPath></defs>
<g class="placaLogo">{placa()}
<g fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate({placa_x+pw/2-14:.1f} {placa_y-22:.1f})"><path d="M0 -26v44c0 15-20 15-20 1" stroke="{CONT}" stroke-width="12"/><path d="M-20 20l0-9 7 7" stroke="{CONT}" stroke-width="10"/><path d="M0 -26v44c0 15-20 15-20 1" stroke="#dfe7ea" stroke-width="5.500"/><path d="M-20 20l0-9 6 6" stroke="#dfe7ea" stroke-width="4"/></g></g>
<g stroke-linejoin="round"><path d="{d}" transform="translate(0 8)" fill="{CONT}" stroke="{CONT}" stroke-width="22"/><path d="{d}" fill="{CONT}" stroke="{CONT}" stroke-width="22"/><path d="{d}" fill="{PAP}" stroke="{PAP}" stroke-width="10"/><path d="{d}" fill="url(#lg)"/>
<g clip-path="url(#lc)"><path d="M-20 62q95-30 190-30t200 34V0H-20z" fill="#fff" opacity=".28"/><path d="M-30 128q30-12 60 0t60 0 60 0 60 0 60 0 60 0 60 0v60H-30z" fill="#b93317" opacity=".35"/></g>
<g fill="{CONT}" stroke="{CONT}" stroke-width="22">{pingo}</g><g fill="{PAP}" stroke="{PAP}" stroke-width="10">{pingo}</g><g fill="#f9a93a">{pingo}</g><circle cx="{p1[0]-4:.1f}" cy="{p1[1]-4:.1f}" r="3.5" fill="#fff" opacity=".7"/></g>
<g class="boiaLogo" style="transform-origin:{bx:.0f}px {by:.0f}px"><path d="M{bx+5:.1f} {by-30:.1f}Q{bx+22:.1f} {by-52:.1f} {bx+14:.1f} -40" fill="none" stroke="#fff" stroke-width="2.200"/>
<g transform="rotate(12 {bx:.1f} {by:.1f})"><path d="M{bx:.1f} {by-30:.1f}v14" stroke="{CONT}" stroke-width="10" stroke-linecap="round"/><path d="M{bx:.1f} {by-30:.1f}v14" stroke="#ffd447" stroke-width="4.500" stroke-linecap="round"/><circle cx="{bx:.1f}" cy="{by:.1f}" r="20.500" fill="{CONT}"/><circle cx="{bx:.1f}" cy="{by:.1f}" r="16.500" fill="#fdf6e6"/><path d="M{bx-16.5:.1f} {by:.1f}a16.500 16.500 0 0 1 33 0z" fill="url(#lb)"/><path d="M{bx-16.5:.1f} {by:.1f}h33" stroke="{CONT}" stroke-width="3"/><path d="M{bx-10:.1f} {by-5:.1f}q2-6 8-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/></g></g>
</svg>'''
(W / 'src/logo.svg').write_text(svg); print(len(svg), p1, p2)
