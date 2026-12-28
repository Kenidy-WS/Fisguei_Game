import os,sys;os.environ['PROVA']=sys.argv[1];pre=sys.argv[2];maps=sys.argv[3].split(',');lados=sys.argv[4] if len(sys.argv)>4 else 'NnLO'
from jogo import *
FE="()=>{for(const i of ['#janela','#viagem']){const e=document.querySelector(i);if(e)e.hidden=true}}"
# câmera baixa como na captura, atrás dele, olhando para fora
FB="""([dx,dz,W,H])=>{const F=__fisguei,R=F.renderer,P=F.pescador.raiz.position,k=F.camera.clone();k.clearViewOffset?.();k.fov=32;k.aspect=W/H;F.mundo.vista?.(true);k.fov=40;k.updateProjectionMatrix();k.position.set(P.x+dx*2,P.y+3.2,P.z+dz*2);k.lookAt(P.x+dx*14,P.y+2.4,P.z+dz*14);k.updateProjectionMatrix();k.updateMatrixWorld(true);F.mundo.animar(3,true,k.position);R.setPixelRatio(1);R.setSize(W,H,false);R.shadowMap.needsUpdate=true;R.render(F.cena,k);const i=R.info.render;return [R.domElement.toDataURL('image/jpeg',.9),i.calls,i.triangles]}"""
PT=dict(lago=dict(L=(29,3,1,.1),S=(-3,29,0,1),O=(-28,-2,-1,0)),jauru=dict(O=(-28,-2,-1,0),N=(-6,-38,-.1,-1),L=(29,9,1,0)),pantanal=dict(N=(1,-38,.1,-1),L=(28,3,1,.1)),amazonia=dict(N=(-9,-38,-.1,-1),O=(-28,11,-1,0),L=(29,-8,1,0)),litoral=dict(O=(-28,-2,-1,0),L=(28,6,1,0)))
with sync_playwright() as p:
    b,q=abre(p,maps[0],'10:30')
    for m in maps:
        q.evaluate("(m)=>{__viaja(m)}",m);q.evaluate(FE)
        for n,(x,z,dx,dz) in PT[m].items():
            
            r=q.evaluate("([x,z])=>{const r=__vai(x,z)||__vai(x*.9,z*.6);for(let i=0;i<60;i++)__passo(1/30);return r}",[x,z])
            a=q.evaluate(FB,[dx,dz,720,420]);open(f'{pre}-{m}-{n}.jpg','wb').write(base64.b64decode(a[0].split(',')[1]));print(m,n,a[1:])
    print(q.er);b.close()
