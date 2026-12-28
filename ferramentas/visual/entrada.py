"""Refaz as telas de carregamento e de entrada (1179x2556) com o pescador atual.
Uso: python3 ferramentas/visual/entrada.py  (grava em web/src/img, App/Assets e arte/entrada)."""
import os, json, subprocess
os.environ.setdefault('PROVA', '/tmp/fisguei-arte')
from base import *
from PIL import Image

subprocess.run(['bash', RAIZ + '/ferramentas/visual/preparar.sh'], check=True)
m = PROVA + '/src/mundo.js'
s = open(m).read()  # a arte sai sem balde, caixa e poste
a, z = s.index("add(cil(0.26, 0.2, 0.42, 16), '#e9663c'"), s.index('const poste = em(')
s = s[:a] + s[z:]
for t in ("add(cil(0.045, 0.06, 1.3), '#2d3c42', poste.clone().add(V(0, 0.65, 0)));", "add(new THREE.ConeGeometry(0.24, 0.18, 8), '#2d3c42', poste.clone().add(V(0, 1.65, 0)));", 'grupo.add(vidro); '):
    assert t in s, t
    s = s.replace(t, '')
open(m, 'w').write(s)
open(PROVA + '/src/main.js', 'a').write('window.__tralha = { linha, linhaAtras, chicote: tralha.chicote, boia }; window.__placa = () => placa;\n')
subprocess.run(['npm', 'run', '-s', 'build'], cwd=PROVA, check=True)

el, limpa = [open(f'{RAIZ}/arte/entrada/{n}.js').read().strip().rstrip(';') for n in ('elementos', 'limpa')]
cena = {'aves': [[.88, .307, 1], [.80, .333, 1.2], [.93, .349, .8]], 'regias': [[.66, .768, .75, True], [.89, .752, .65, False], [.93, .778, .8, True]], 'peixe': [.69, .715, .55, 1]}
corte = {'alem': 1, 'doca': 2.4, 'y': -.6, 'agua': [3, 6, 9]}  # tira o mato da frente e estende a água
estado = {'nome': 'Kenidy', 'nivel': 12, 'total': 40, 'licao': 9, 'regiao': 'pantanal', 'vara': 1}
with sync_playwright() as p:
    for hora, saidas in (('10:30', ['web/src/img/abertura.webp', 'App/Assets.xcassets/Abertura.imageset/abertura.jpg', 'arte/entrada/carregamento.jpg']), ('17:40', ['web/src/img/entrada.webp', 'arte/entrada/login.jpg'])):
        b, q = novo(p, f'2027-08-04T{hora}:00-04:00', dpr=3)
        q.add_init_script("localStorage['fisguei-v1']=JSON.stringify(%s)" % json.dumps(estado))
        q.goto(f'file://{PROVA}/dist/index.html')
        q.wait_for_function("!document.querySelector('#abertura').classList.contains('carregando')", timeout=90000)
        q.wait_for_timeout(2500)
        q.evaluate("document.head.insertAdjacentHTML('beforeend','<style>body *{visibility:hidden!important}canvas{visibility:visible!important}</style>');window.__semDesenho=2")
        q.wait_for_timeout(200)
        q.evaluate('__placa()&&(__placa().grupo.visible=false)')
        q.evaluate(f'({limpa})({json.dumps(corte)})')
        q.evaluate(f'({el})({json.dumps(cena)})')
        q.evaluate('(()=>{window.__fisguei.cena.traverse(o=>{if(o.isPoints)o.visible=false});__quadro()})()')
        q.screenshot(path='/tmp/arte.png', timeout=90000)
        assert not q.er, q.er
        b.close()
        im = Image.open('/tmp/arte.png').convert('RGB')
        for f in saidas:
            im.save(f'{RAIZ}/{f}', quality=86 if f.endswith('webp') else 88)
