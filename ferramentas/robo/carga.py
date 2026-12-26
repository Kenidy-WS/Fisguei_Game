"""Filma o carregamento quadro a quadro: tela sem imagem, salto da barra e a passagem para o início. Uso: carga.py REGIAO"""
import sys,json,time
from jogo import *
from PIL import Image
import io,base64
reg=sys.argv[1] if len(sys.argv)>1 else 'lago'
p=sync_playwright().start(); b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
g=b.new_page(viewport={'width':393,'height':852}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
g.add_init_script("window.fisgueiSalvo="+json.dumps(json.dumps(estado(regiao=reg)))+";window.barra=[];(function f(){const i=document.querySelector('.corda i');if(i)barra.push([Math.round(performance.now()),+(new DOMMatrix(getComputedStyle(i).transform).m41/i.offsetWidth*100).toFixed(1)]);requestAnimationFrame(f)})()")
c=g.context.new_cdp_session(g); q=[]
def recebe(f): q.append((f['metadata']['timestamp'],f['data'])); c.send('Page.screencastFrameAck',{'sessionId':f['sessionId']})
c.on('Page.screencastFrame',recebe); c.send('Page.startScreencast',{'format':'jpeg','quality':70,'everyNthFrame':1})
g.goto(PAGINA,wait_until='commit'); g.wait_for_function("document.querySelector('#abertura')&&!document.querySelector('#abertura.carregando')",timeout=90000); print(reg,'abriu em',g.evaluate("Math.round(performance.now())"),'ms'); g.wait_for_timeout(2500)
B=g.evaluate("barra"); print('barra: maior recuo',min([y[1]-x[1] for x,y in zip(B,B[1:])]+[0]),'amostras',B[::max(1,len(B)//14)]); print('erros',er,'quadros',len(q))
t0=q[0][0]; esc=q[:8]+q[8::max(1,(len(q)-8)//8)][:8]; o=Image.new('RGB',(196*8,426*2))
for i,(t,d) in enumerate(esc): o.paste(Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB').resize((196,426)),(i%8*196,i//8*426))
print('tempos',[round(t-t0,2) for t,_ in esc]); o.save(SAIDA+'carga.png'); b.close(); p.stop()
