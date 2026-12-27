import sys,os; sys.path.insert(0,'/home/claude/fisguei_game/ferramentas/visual'); os.environ['PROVA']='/tmp/fisguei-proto'
from cena import *
CEN={'tarde':('jauru','17:40','limpo'),'noite':('jauru','21:00','limpo'),'amazonia':('amazonia','10:30','chuva')}
FR="""()=>{const F=__fisguei,R=F.renderer;R.shadowMap.needsUpdate=true;R.render(F.cena,F.camera);return R.domElement.toDataURL('image/jpeg',.95)}"""
def roda(cen,fx,n,out,W=540,H=1170):
    reg,h,cl=CEN[cen]
    with sync_playwright() as p:
        import cena as C
        o=C.novo
        def nv(p,d,extra=None,dpr=2):
            b,q=o(p,d,extra,dpr);q.add_init_script(f"window.__fx={fx};window.__tom='{cen}';window.__clima='{cl}';(()=>{{let s=12345;Math.random=()=>(s=(s*16807)%2147483647)/2147483647}})()");return b,q
        C.novo=nv; b,q=C.cena(p,reg,h); C.novo=o
        q.evaluate("()=>{const b=document.querySelector('.naPlaca');b&&b.click()}");q.wait_for_timeout(300)
        q.evaluate("([w,h])=>{window.__semDesenho=2;const R=__fisguei.renderer;R.setPixelRatio(1);for(let i=0;i<120;i++)__passo(1/20);__zera();for(let i=0;i<60;i++)__passo(1/20);R.setSize(w,h,false);window.__facho&&__facho()}",[W,H])
        for i in range(n):
            q.evaluate("()=>{__passo(1/48);__passo(1/48)}");d=q.evaluate(FR);open(f'{out}_{i:03d}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        print(cen,fx,q.er);b.close()
if __name__=='__main__': roda(sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4])
