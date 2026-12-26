import sys;sys.path.insert(0,'/home/claude/m')
from estudio import *
import time
N=int(sys.argv[1]);W,H=786,1704
with sync_playwright() as p:
    b,q=cena(p,'jauru','17:30');q.evaluate("window.__semDesenho=2;document.querySelector('#abertura').style.display='none';document.querySelector('#hud').style.display='none'")
    q.evaluate("for(let i=0;i<30;i++)__passo(1/24)")
    t=time.time()
    for i in range(N):
        d=q.evaluate("""([w,h])=>{__passo(1/24);const F=__fisguei,R=F.renderer,C=F.camera,P=F.pescador.raiz.position,k=window.__k||=C.clone();R.setPixelRatio(1);R.setSize(w,h,false);k.fov=36;k.aspect=w/h;k.position.set(P.x+7,1.6,P.z+11);k.lookAt(P.x+.95,1.98,P.z);k.updateProjectionMatrix();k.updateMatrixWorld(true);R.shadowMap.needsUpdate=true;R.render(F.cena,k);return R.domElement.toDataURL('image/jpeg',.94)}""",[W,H])
        open(f'/home/claude/m/tela/q/{i:03d}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        if i==1:print('s/quadro',(time.time()-t)/2,flush=True)
    print(q.er);b.close()
