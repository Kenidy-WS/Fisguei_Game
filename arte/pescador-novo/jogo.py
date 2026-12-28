import sys,os,base64;os.environ.setdefault('PROVA','/tmp/fisguei-novo');sys.path.insert(0,'/home/claude/fisguei_game/ferramentas/visual')
import cena as C
from base import *
FT="""(v)=>{const F=__fisguei,R=F.renderer;window.__seg=window.__seg||false;let k=F.camera;const W=v?v[7]||540:393,H=v?v[8]||700:852;if(v){const P=F.pescador.raiz.position,a=F.pescador.raiz.rotation.y+v[0];k=F.camera.clone();k.clearViewOffset?.();k.fov=v[4];k.aspect=W/H;const d=v[1];k.position.set(P.x+Math.cos(a)*d,P.y+v[2]+v[3]*d,P.z-Math.sin(a)*d);k.lookAt(P.x+(v[5]||0),P.y+v[2],P.z+(v[6]||0));k.updateProjectionMatrix();k.updateMatrixWorld(true)}R.setPixelRatio(1);R.setSize(W,H,false);R.shadowMap.needsUpdate=true;R.render(F.cena,k);return R.domElement.toDataURL('image/jpeg',.92)}"""
def abre(p,reg='jauru',h='10:30'):
    o=C.novo
    def nv(p,d,extra=None,dpr=2):
        b,q=o(p,d,extra,dpr);q.add_init_script("window.__clima='limpo';(()=>{let s=12345;Math.random=()=>(s=(s*16807)%2147483647)/2147483647})()");return b,q
    C.novo=nv;b,q=C.cena(p,reg,h);C.novo=o
    q.evaluate("{const e=__fisguei.estado;e.licao=9;e.vara=2;e.tralha.linha=3;__vestir({...e.roupa,vara:'original'});}window.__semDesenho=2;document.querySelector('.naPlaca').click();const a=document.querySelector('#abertura');if(a)a.style.display='none';for(let i=0;i<90;i++)__passo(1/30)");return b,q
def foto(q,n,v=None): open(n,'wb').write(base64.b64decode(q.evaluate(FT,v).split(',')[1]))
BRIGA="""([n])=>{const F=__fisguei,bt=document.querySelector('#btAcao'),P=(t)=>bt.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:7,clientX:200,clientY:700}));window.__seg??=false;for(let i=0;i<n;i++){if(F.fase==='fisgada'){P('pointerdown');P('pointerup')}else if(F.fase==='briga'){const m=F.m,quer=m.arranco>0?m.tensao<.25:m.tensao<.72;if(quer!==__seg){P(quer?'pointerdown':'pointerup');__seg=quer}}else __seg=false;__passo(1/30)}return [F.fase,+(F.m?.tensao||0).toFixed(2),+(F.m?.puxada||0).toFixed(2),+(F.m?.progresso||0).toFixed(2),__seg]}"""
if __name__=='__main__':
    L=(.95,7.2,1.05,.10,26);D=(-.85,7.2,1.05,.10,26);R0="([x,y,t])=>{const e=document.querySelector('canvas');e.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:3,clientX:x,clientY:y}))}"
    n=[0]
    def f(q,v=None): q.evaluate("__quadro()");foto(q,f'j{n[0]}.jpg',v);n[0]+=1
    with sync_playwright() as p:
        b,q=abre(p);f(q,L)
        # olhar de perto: arrasta começando nele
        q.evaluate("()=>{const R=__fisguei.renderer;R.setSize(393,852,false);for(let i=0;i<60;i++)__passo(1/30)}")
        c=q.evaluate("()=>{const F=__fisguei,p=F.pescador.raiz.position.clone();p.y+=.9;p.project(F.camera);return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]}");print('na tela',c)
        def mexe(x,y,tp): q.evaluate(R0,[x,y,tp])
        mexe(c[0],c[1],'pointerdown')
        for i in range(1,5): mexe(c[0]+5*i,c[1],'pointermove')
        q.evaluate("()=>{for(let i=0;i<40;i++)__passo(1/30)}");f(q)
        for i in range(12): mexe(c[0]+20+8*i,c[1],'pointermove')
        q.evaluate("()=>{for(let i=0;i<20;i++)__passo(1/30)}");f(q);mexe(c[0]+110,c[1],'pointerup')
        mexe(30,300,'pointerdown');mexe(30,300,'pointerup');q.evaluate("()=>{for(let i=0;i<70;i++)__passo(1/30)}");f(q);print('voltou',q.evaluate("[__fisguei.fase,JSON.stringify(__fisguei.pescador.raiz.position)]"))
        # andar
        print('anda',q.evaluate("()=>{const p=__fisguei.pescador.raiz.position;const r=__fisguei.irPara(p.x+1.5,p.z+6);return r}"))
        for k in(12,4,4): q.evaluate("n=>{for(let i=0;i<n;i++)__passo(1/30)}",k);f(q,(1.2,7.2,1.05,.10,26))
        q.evaluate("()=>{for(let i=0;i<120;i++)__passo(1/30);__fisguei.lancar(3.5,-2)}")
        for k in (5,5,4): q.evaluate(BRIGA,[k]);f(q,(.75,7.2,1.05,.10,26))
        q.evaluate("()=>{for(let i=0;i<150&&__fisguei.fase!=='espera';i++)__passo(1/30);__fisguei.por('dourado',9)}")
        for i in range(60):
            if q.evaluate(BRIGA,[15])[0]=='briga':break
        for k in range(5):
            r=q.evaluate(BRIGA,[21]);print(r);f(q,[L,D][k%2] if k!=2 else None)
        for i in range(500):
            r=q.evaluate(BRIGA,[5])
            if r[0]!='briga':break
        print(r)
        for k in (22,26): q.evaluate(BRIGA,[k]);f(q)
        print(q.er,n);b.close()
