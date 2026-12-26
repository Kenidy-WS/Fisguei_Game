# cenas.py [pantanal jauru lago amazonia litoral]: foto de hoje (-0) e as três opções (-1 a -3). Antes, rodar preparar-foto.sh.
import sys;import os;sys.path.insert(0,os.path.abspath(os.path.dirname(__file__)+'/../../ferramentas/visual'))
from base import *
import json
def abrir(p,reg='pantanal',data='2026-12-26T11:50:00-04:00',peixe='dourado',kg=20,lado=None):
    b,q=novo(p,data,dpr=1);q.goto(PAGINA);q.wait_for_timeout(1200)
    q.evaluate("(r)=>{const e=JSON.parse(localStorage['fisguei-v1']||'{}');Object.assign(e,{nome:'Kenidy',nivel:12,total:40,licao:9,regiao:r,vara:3});e.equip={...(e.equip||{}),cadeira:false};localStorage['fisguei-v1']=JSON.stringify(e)}",reg)
    q.reload();q.wait_for_timeout(5000);q.evaluate("window.__semDesenho=2;document.querySelector('.naPlaca')?.click();document.querySelector('#abertura').style.display='none'")
    q.evaluate("for(let i=0;i<60;i++)__passo(1/30)")
    q.evaluate("([i,k])=>{__pega(i,k);for(let i=0;i<330;i++)__passo(1/30)}",[peixe,kg])
    return b,q
def salva(d,n):open(n,'wb').write(base64.b64decode(d.split(',')[1]))
ROUPA=dict(chapeu='pantaneiro',traje='x',acessorios=['barba','oculos','lenco','mochila'],acessorio='mochila',camisa='#f3efe4',colete='#6e7f45',calca='#4a4f3c')
def vestir(q,r=ROUPA):
    q.evaluate("(r)=>{const e=__estado.roupa;Object.assign(e,r);__vestir(e);for(let i=0;i<10;i++)__passo(1/30)}",r)
import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
C={'pantanal':('pantanal','2026-12-26T11:50:00-04:00','dourado',20),'jauru':('jauru','2026-12-26T17:40:00-04:00','piraputanga',2.1),'lago':('lago','2026-12-26T21:00:00-04:00','lambari',None),'amazonia':('amazonia','2027-08-05T09:30:00-04:00','pirarucu',None),'litoral':('litoral','2027-08-05T10:30:00-04:00','robalo',None)}
# acha um ponto em terra, perto do pinheiro/enfeites, com água por perto
def terra(q,k):
    return q.evaluate("""(k)=>{const m=__mapa(),a=__peAgora(),l=[];for(let x=-14;x<14;x+=.5)for(let z=-14;z<14;z+=.5){const d=m.d(a[0]+x,a[2]+z);if(d<-.5&&d>-.95)l.push([a[0]+x,a[2]+z,Math.hypot(x,z)])}l.sort((p,q)=>p[2]-q[2]);const p=l[k];let b=0,g=[0,1];for(let i=0;i<32;i++){const t=i/32*6.283,v=m.d(p[0]+Math.cos(t)*4,p[1]+Math.sin(t)*4);if(v>b){b=v;g=[Math.cos(t),Math.sin(t)]}}__porEm(p[0],p[1],...g);return [p,g,l.length]}""",k)
S=sys.argv[1:] or list(C)
if __name__=='__main__':
    with sync_playwright() as p:
        for n in S:
            r,d,pe,k=C[n];b,q=abrir(p,r,d,pe,k);vestir(q,ROUPA if n!='jauru' else dict(corpo='ela',cabelo='longo',chapeu='palha',camisa='#1f8fa0|flor|#ffe08a',colete='#e8e2d2',calca='#f0e6cf',acessorios=['colar'],acessorio='colar'));q.wait_for_timeout(500)
            if n=='pantanal':
                q.evaluate("[...document.querySelectorAll('#premio button')].pop()?.click();for(let i=0;i<30;i++)__passo(1/30)");terra(q,30);q.evaluate("for(let i=0;i<20;i++)__passo(1/30);__pega('dourado',20);for(let i=0;i<330;i++)__passo(1/30)")
            print(n,q.evaluate("__giro()"))
            q.evaluate("[...document.querySelectorAll('#premio button')].find(x=>/foto/i.test(x.getAttribute('aria-label')||''))?.click()");q.wait_for_timeout(300)
            salva(q.evaluate("document.querySelector('#foto img').src"),f'{n}-0.jpg')
            for i in (1,2,3): salva(q.evaluate("(o)=>__acabar(o)",i),f'{n}-{i}.jpg')
            print(q.er);b.close()
            subprocess.run(f'convert {n}-0.jpg {n}-1.jpg {n}-2.jpg {n}-3.jpg +append -resize 32% L{n}.jpg',shell=True)
    subprocess.run('convert '+' '.join(f'L{n}.jpg' for n in S)+' -append L.jpg',shell=True)
