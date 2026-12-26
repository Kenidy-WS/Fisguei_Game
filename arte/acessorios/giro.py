# giro.py: folhas de 24 ângulos, hoje (-0) e novo (-1), de cada acessório. Antes, rodar preparar.sh.
import os,sys;sys.path.insert(0,os.path.abspath(os.path.dirname(__file__)+'/../foto'))
from cenas import *
V="""([w,h,vs])=>{const F=__fisguei,R=F.renderer,P=F.pescador.raiz;R.setPixelRatio(1);R.setSize(w,h,false);const o=[],T=F.THREE;__vara().visible=false;
const vis=F.cena.children.map(c=>[c,c.visible]);F.cena.children.forEach(c=>{if(c!==P&&!c.isLight&&!(c.type==='Object3D'))c.visible=false});const bg=F.cena.background;F.cena.background=new T.Color('#a9c4c0');const cam=new T.PerspectiveCamera(24,w/h,.1,60),r0=P.rotation.y;
for(const [g,y,d,al] of vs){P.rotation.y=g;cam.position.set(P.position.x,P.position.y+y+(al||.25),P.position.z+d);cam.lookAt(P.position.x,P.position.y+y,P.position.z);cam.updateMatrixWorld();P.updateMatrixWorld(true);R.shadowMap.needsUpdate=true;R.render(F.cena,cam);o.push(R.domElement.toDataURL('image/jpeg',.93))}
P.rotation.y=r0;vis.forEach(([c,v])=>c.visible=v);F.cena.background=bg;return o}"""
import math
O='./';N=24
CAM={'mochila':(1.2,3.7,1.57),'remo':(1.32,4.7,1.3),'colar':(1.36,2.5,-1.57),'lenco':(1.4,2.5,-1.57),'oculos':(1.76,2.6,-1.57),'bigode':(1.72,2.4,-1.57),'barba':(1.68,2.6,-1.57)}
with sync_playwright() as p:
    b,q=abrir(p,'lago','2027-08-04T10:30:00-04:00');q.evaluate("[...document.querySelectorAll('#premio button')].pop()?.click();for(let i=0;i<30;i++)__passo(1/30)")
    for n,(y,d,g0) in CAM.items():
        for novo_ in (0,1):
            q.evaluate("([a,v])=>{window.__acNovo=!!v;const e=__estado.roupa;e.acessorios=[a];e.acessorio=a;e.chapeu=['mochila','remo'].includes(a)?'palha':'nenhum';e.polarizado=false;__vestir(e);for(let i=0;i<6;i++)__passo(1/30)}",[n,novo_])
            fs=[]
            for i,dd in enumerate(q.evaluate(V,[440,440,[[g0-0.45+i/N*2*math.pi,y,d] for i in range(N)]])): f=f'/tmp/f/g{i:02d}.jpg';salva(dd,f);fs.append(f)
            subprocess.run('montage '+' '.join(fs)+f' -tile 6x4 -geometry +0+0 -quality 82 {O}{n}-{novo_}.jpg',shell=True)
    print(q.er);b.close()
