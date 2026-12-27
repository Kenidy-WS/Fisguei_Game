# filma.py regiao hora clima copa modo(aprovado|novo|velho) quadros saida [zoom]
import sys,os; RAIZ=os.path.abspath(os.path.dirname(__file__)+'/../..'); sys.path.insert(0,RAIZ+'/ferramentas/visual'); os.environ.setdefault('PROVA','/tmp/fisguei-proto')
import cena as C
from base import *
FR="""([v,w,h])=>{const F=__fisguei,R=F.renderer;let k=F.camera;if(v){const P=F.pescador.raiz.position;k=F.camera.clone();k.clearViewOffset?.();k.fov=v[6];k.aspect=w/h;k.position.set(P.x+v[0],v[1],P.z+v[2]);k.lookAt(P.x+v[3],v[4],P.z+v[5]);k.updateProjectionMatrix();k.updateMatrixWorld(true)}R.shadowMap.needsUpdate=true;R.render(F.cena,k);const g=R.info.render;return [R.domElement.toDataURL('image/jpeg',.95),g.calls,g.triangles]}"""
def filma(reg,h,cl,copa,modo,n,out,vista=None,W=540,H=1170):
    with sync_playwright() as p:
        o=C.novo
        def nv(p,d,extra=None,dpr=2):
            b,q=o(p,d,extra,dpr);q.add_init_script(f"window.__copa={copa};window.__{modo}=1;window.__clima='{cl}';(()=>{{let s=12345;Math.random=()=>(s=(s*16807)%2147483647)/2147483647}})()");return b,q
        C.novo=nv
        try: b,q=C.cena(p,reg,h)
        finally: C.novo=o
        q.evaluate("()=>{const b=document.querySelector('.naPlaca');b&&b.click()}");q.wait_for_timeout(300)
        q.evaluate("([w,h])=>{window.__semDesenho=2;const R=__fisguei.renderer;R.setPixelRatio(1);for(let i=0;i<120;i++)__passo(1/20);__zera();for(let i=0;i<60;i++)__passo(1/20);R.setSize(w,h,false)}",[W,H])
        for i in range(n):
            q.evaluate("()=>{__passo(1/40);__passo(1/40)}");d=q.evaluate(FR,[vista,W,H]);open(f'{out}_{i:03d}.jpg','wb').write(base64.b64decode(d[0].split(',')[1]))
        print(reg,h,copa,modo,d[1:],q.er,flush=True);b.close()
if __name__=='__main__':
    a=sys.argv; filma(a[1],a[2],a[3],int(a[4]),a[5],int(a[6]),a[7],[float(v) for v in a[8].split(',')] if len(a)>8 else None)
