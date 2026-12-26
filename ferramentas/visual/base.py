import sys,json,base64
from playwright.sync_api import sync_playwright
import os
RAIZ=os.path.abspath(os.path.dirname(__file__)+'/../..')
PROVA=os.environ.get('PROVA','/tmp/fisguei-prova')
PAGINA=f'file://{PROVA}/dist/index.html'
def novo(p,data='2027-08-05T10:30:00-04:00',extra=None,dpr=2):
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':393,'height':852},device_scale_factor=dpr,timezone_id='America/Cuiaba')
    c.add_init_script("(()=>{const D=Date,off=D.parse('%s')-D.now();class N extends D{constructor(...a){a.length?super(...a):super(D.now()+off)}static now(){return D.now()+off}};window.Date=N})()"%data)
    q=c.new_page();q.er=[];q.on('pageerror',lambda e:q.er.append(str(e)[:200]))
    return b,q
