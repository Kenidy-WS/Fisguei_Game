"""Grava web/src/img/marca.webp a partir de web/src/logo.svg (a marca das telas de início, já com a sombra)."""
from playwright.sync_api import sync_playwright
from PIL import Image
import os
RAIZ=os.path.abspath(os.path.dirname(__file__)+'/../..')
svg=open(RAIZ+'/web/src/logo.svg').read()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=b.new_page(viewport={'width':408,'height':240},device_scale_factor=3)
    # 360 pt de marca (o maior uso) com 4% de folga para a sombra
    g.set_content(f'<style>body{{margin:0;background:transparent}}div{{width:360px;padding:14.4px}}svg{{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 4px 6px rgba(8,38,46,.25))}}</style><div>{svg}</div>')
    g.locator('div').screenshot(path='/tmp/marca.png',omit_background=True); b.close()
Image.open('/tmp/marca.png').save(RAIZ+'/web/src/img/marca.webp',quality=92,method=6); print(Image.open('/tmp/marca.png').size)
