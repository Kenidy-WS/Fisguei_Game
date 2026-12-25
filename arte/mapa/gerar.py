"""Renderiza o fundo da tela Mapa: web/src/img/atlas.jpg. Precisa de playwright, do esbuild (npm ci em web/) e do ImageMagick."""
import pathlib, subprocess, tempfile
from playwright.sync_api import sync_playwright
A = pathlib.Path(__file__).resolve().parent; W = A.parent.parent / 'web'
with tempfile.TemporaryDirectory() as t:
    subprocess.run([W / 'node_modules/.bin/esbuild', A / 'cena.js', '--bundle', f'--outfile={t}/c.js', '--log-level=error'], check=True, env={'NODE_PATH': str(W / 'node_modules'), 'PATH': '/usr/bin:/bin:/usr/local/bin:/opt/node22/bin'})
    open(f'{t}/i.html', 'w').write('<body><script src="c.js"></script>')
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); p = b.new_page(viewport={'width': 393, 'height': 852}, device_scale_factor=2)
        p.on('pageerror', lambda e: print('ERRO', e)); p.goto(f'file://{t}/i.html'); p.wait_for_function('window.pronto', timeout=120000); p.screenshot(path=f'{t}/m.png'); b.close()
    subprocess.run(['convert', f'{t}/m.png', '-quality', '80', '-sampling-factor', '4:2:0', str(W / 'src/img/atlas.jpg')], check=True)
