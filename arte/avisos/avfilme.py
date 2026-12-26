import sys,time;sys.path.insert(0,'/home/claude/m')
from estudio import *
import subprocess,json,os
G="""(n)=>{const F=__fisguei,R=F.renderer,o=[];for(let i=0;i<n;i++){__passo(1/24);R.setPixelRatio(2);R.setSize(393,852,false);R.shadowMap.needsUpdate=true;R.render(F.cena,F.camera);o.push(R.domElement.toDataURL('image/jpeg',.93))}
 const pr=(x,y,z)=>{const v=F.pescador.raiz.position.clone().set(x,y,z).project(F.camera);return [Math.round((v.x+1)/2*393),Math.round((1-v.y)/2*852)]};const P=F.pescador.raiz.position,b=F.alvo||{x:P.x+3.5,z:P.z-2};
 return [o,F.fase,pr(P.x,P.y+2.1,P.z),pr(b.x,.2,b.z)]}"""
with sync_playwright() as p:
    b,q=cena(p,'jauru','10:30');q.evaluate("window.__semDesenho=2;__fisguei.estado.licao=9;__fisguei.estado.equip.cadeira=true;document.querySelector('.naPlaca').click()");q.wait_for_timeout(3500)
    q.evaluate("document.querySelector('#folha .fechar')?.click();for(let i=0;i<150;i++)__passo(1/30)");q.wait_for_timeout(900)
    q2=q
    def hud(n):
        q.evaluate("__fisguei.renderer.domElement.style.visibility='hidden';for(const e of [document.documentElement,document.body])e.style.background='transparent';document.querySelector('#abertura').style.display='none';for(const s of ['#aviso','#cartaz','#breve','#faixa','#dica','#janela'])document.querySelector(s).style.opacity=0");q.wait_for_timeout(700)
        q.screenshot(path=f'av/{n}-hud.png',omit_background=True,timeout=90000)
    info={}
    for n in ('livre','espera'):
        if n=='espera':q.evaluate("__fisguei.lancar(3.5,-2);for(let i=0;i<150&&__fisguei.fase!=='espera';i++)__passo(1/30);for(let i=0;i<20;i++)__passo(1/30)")
        hud(n);t=time.time();k=0
        for _ in range(9):
            r=q.evaluate(G,12)
            for d in r[0]:open(f'av/{n}{k:03d}.jpg','wb').write(base64.b64decode(d.split(',')[1]));k+=1
        info[n]=r[1:];print(n,r[1:],round(time.time()-t),q.er,flush=True)
    b.close()
