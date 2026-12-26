# cena.py saida.png regiao hora 'x,y,z,ax,ay,az,fov' ... (relativo ao pescador)
import sys
from base import *
def cena(p,reg,hora,roupa=None,W=393,H=852):
    b,q=novo(p,f'2027-08-04T{hora}:00-04:00',dpr=1);q.set_viewport_size({'width':W,'height':H})
    q.goto(PAGINA);q.wait_for_timeout(1200)
    q.evaluate("([r,rp])=>{const e=JSON.parse(localStorage['fisguei-v1']||'{}');Object.assign(e,{nome:'K',nivel:12,total:40,licao:9,regiao:r});if(rp)e.roupa={...(e.roupa||{}),...rp};localStorage['fisguei-v1']=JSON.stringify(e)}",[reg,roupa])
    q.reload();q.wait_for_timeout(6500);q.evaluate("window.__semDesenho=true");q.wait_for_timeout(400);return b,q
TIRA="""([c,w,h,esconde])=>{const F=__fisguei,R=F.renderer,C=F.camera,P=F.pescador.raiz.position,k=C.clone();R.setPixelRatio(1);R.setSize(w,h,false);
 const [x,y,z,ax,ay,az,fov]=c;k.clearViewOffset?.();k.fov=fov;k.aspect=w/h;k.position.set(P.x+x,y,P.z+z);k.up.set(0,1,0);k.lookAt(P.x+ax,ay,P.z+az);k.updateProjectionMatrix();k.updateMatrixWorld(true);R.shadowMap.needsUpdate=true;R.render(F.cena,k);return R.domElement.toDataURL('image/png')}"""
if __name__=='__main__':
    sai,reg,hora=sys.argv[1:4];import subprocess
    with sync_playwright() as p:
        b,q=cena(p,reg,hora);fs=[]
        for i,c in enumerate(sys.argv[4:]):
            d=q.evaluate(TIRA,[[float(v) for v in c.split(',')],393,852,None]);n=f'/tmp/e{i}.png';open(n,'wb').write(base64.b64decode(d.split(',')[1]));fs.append(n)
        print(q.er,q.evaluate("[__fisguei.camera.fov,JSON.stringify(__fisguei.pescador.raiz.position)]"));b.close()
        subprocess.run(['convert',*fs,'+append',sai])
