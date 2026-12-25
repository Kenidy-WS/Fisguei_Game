"""Tiras de peixe nadando (8 quadros) para a tela de carregar: web/src/img/nado-<id>.webp. Precisa de playwright, pillow e npm install em web/."""
import base64, io, os, pathlib, subprocess
from PIL import Image
from playwright.sync_api import sync_playwright
AQUI = pathlib.Path(__file__).resolve().parent; WEB = AQUI.parent.parent / 'web'; TMP = pathlib.Path('/tmp/marca'); TMP.mkdir(exist_ok=True)
subprocess.run(['npx', 'esbuild', str(AQUI / 'nado.js'), '--bundle', '--format=iife', '--loader:.bin=binary', f'--outfile={TMP}/n.js', '--log-level=error'], cwd=WEB, check=True, env={**os.environ, 'NODE_PATH': str(WEB / 'node_modules')})
PEIXES = ['tilapia', 'blackbass', 'piraputanga', 'piavucu', 'dourado', 'pintado', 'tucunare', 'pirarucu', 'robalo', 'xareu', 'lambari']  # dois por região e o cardume
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); p = b.new_page(); (TMP / 'n.html').write_text('<body><script src="n.js"></script>'); p.goto(f'file://{TMP}/n.html')
    for q in PEIXES:
        i = Image.open(io.BytesIO(base64.b64decode(p.evaluate(f"nadar('{q}',8,6.28319)").split(',')[1]))); a = WEB / f'src/img/nado-{q}.webp'; i.save(a, quality=80, method=6); print(q, i.size, a.stat().st_size)
