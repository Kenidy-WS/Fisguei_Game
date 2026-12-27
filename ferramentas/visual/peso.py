# peso.py: custo de desenhar cada mapa (ms sem e com sombra, mil triângulos, chamadas) e de montar os outros. Comparar com PROVA de outra versão; o número só vale como relação.
import sys,os; V=os.environ.get('PROVA','atual'); sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import cena as C
from base import *
M="""()=>{const F=__fisguei,R=F.renderer,g=R.getContext(),p=new Uint8Array(4),t=[[],[]];for(let i=0;i<18;i++){const s=i%2;__passo(1/60);R.shadowMap.needsUpdate=!!s;const a=performance.now();R.render(F.cena,F.camera);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,p);t[s].push(performance.now()-a)}
 const m=t.map(l=>l.sort((a,b)=>a-b)[l.length>>1]);R.shadowMap.needsUpdate=false;R.render(F.cena,F.camera);const s1=R.info.render.triangles;R.shadowMap.needsUpdate=true;R.render(F.cena,F.camera);return [m[0].toFixed(0),m[1].toFixed(0),s1,R.info.render.triangles,R.info.render.calls,R.info.memory.geometries]}"""
with sync_playwright() as p:
    for reg,h in [('jauru','17:40'),('amazonia','10:30'),('pantanal','10:30'),('lago','21:00')]:
        o=C.novo
        def nv(p,d,extra=None,dpr=2):
            b,q=o(p,d,extra,dpr);q.add_init_script("window.__clima='limpo'");return b,q
        C.novo=nv;b,q=C.cena(p,reg,h);C.novo=o
        q.evaluate("()=>{const b=document.querySelector('.naPlaca');b&&b.click()}");q.wait_for_timeout(300)
        q.evaluate("()=>{window.__semDesenho=2;const R=__fisguei.renderer;R.setPixelRatio(1);R.setSize(590,1278,false);for(let i=0;i<160;i++)__passo(1/20)}")
        r=q.evaluate(M);v=q.evaluate("(r)=>['litoral','lago','jauru','amazonia','pantanal'].filter(x=>x!==r).map(x=>x+':'+__viaja(x))",reg)
        print(V,reg,h,r,v,q.er,flush=True);b.close()
