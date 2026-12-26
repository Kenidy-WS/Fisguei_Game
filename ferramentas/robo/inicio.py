"""Abertura em dois tamanhos, entrada, briga, captura e foto."""
from jogo import *
from PIL import Image
js=open(AQUI+'bot.js').read(); fs=[]
def f(j,n,ms=900): j.foto(n,ms); fs.append(n)
def pesca(j,peixe,kg,lados,briga=False):
    for tent in range(4):
        for d in lados:
            j.e(f"__fisguei.lancar({d[0]},{d[1]})"); j.g.wait_for_timeout(200)
            if j.e("__fisguei.fase")!='livre': break
        j.ate('espera',9000); j.e(f"__fisguei.por('{peixe}',{kg})"); j.g.wait_for_function("['briga','livre'].includes(__fisguei.fase)",timeout=60000)
        if briga and j.e("__fisguei.fase")=='briga': j.g.wait_for_timeout(4000); f(j,'v0',2500); briga=False
        j.g.wait_for_function("['resultado','livre'].includes(__fisguei.fase)",timeout=200000)
        if j.e("__fisguei.fase")=='resultado': return True
        j.g.wait_for_timeout(1000)

def abre(reg,w,h,n,novo=False):
    p=sync_playwright().start(); b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']); g=b.new_page(viewport={'width':w,'height':h}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    if not novo: g.add_init_script("window.fisgueiSalvo="+json.dumps(json.dumps(estado(regiao=reg,equip={"cadeira":True},roupa_=0))))
    g.goto(PAGINA); g.wait_for_timeout(900)
    if n==0: g.screenshot(path=f'{SAIDA}g_c.png',timeout=60000); fs.append('g_c')
    g.wait_for_function("!document.querySelector('#abertura.carregando')",timeout=90000); g.wait_for_timeout(5000); g.screenshot(path=f'{SAIDA}g_i{n}.png',timeout=60000); fs.append(f'g_i{n}')
    g.click('.naPlaca'); g.wait_for_timeout(6000); g.screenshot(path=f'{SAIDA}g_e{n}.png',timeout=60000); fs.append(f'g_e{n}'); print(reg,er); b.close(); p.stop()
abre('pantanal',393,852,0); abre('litoral',375,667,1)
j=Jogo(estado(regiao='jauru',luz='dia',equip={"polarizado":True,"cadeira":True})); j.e(js)
print(pesca(j,'pintado',20,[(5,-2),(4,-4),(6,0)],True)); f(j,'g_r',2500)
j.e("document.querySelector('[aria-label*=oto],.foto,#btFoto')?.click()"); f(j,'g_f',2500); print(j.er); j.fim()
o=Image.new('RGB',(393*8,852))
for i,n in enumerate(fs): o.paste(Image.open(f'{SAIDA}{n}.png'),(i*393,0))
o.resize((393*8*3//4,639)).save(SAIDA+'mg.png')
