from jogo import *
import subprocess,time
W,H=540,960;t0=time.time()
o=C.cena
def cena2(p,reg,h,roupa=None): return o(p,reg,h,roupa,W,H)
C.cena=cena2
L=lambda a:(a,7.4,1.10,.09,30,0,0,W,H)
with sync_playwright() as p:
    b,q=abre(p);q.evaluate("([w,h])=>{const R=__fisguei.renderer;R.setPixelRatio(1);R.setSize(w,h,false)}",[W,H])
    ff=subprocess.Popen('ffmpeg -y -loglevel error -f image2pipe -c:v mjpeg -r 30 -i - -c:v libx264 -crf 20 -preset veryfast -pix_fmt yuv420p -movflags +faststart no-jauru.mp4'.split(),stdin=subprocess.PIPE)
    n=[0]
    def quadro(v=None,briga=False):
        q.evaluate("()=>{for(const i of ['#janela','#viagem']){const e=document.querySelector(i);if(e)e.hidden=true}}")
        r=q.evaluate(BRIGA,[1]) if briga else q.evaluate("()=>{__passo(1/30);return [__fisguei.fase]}")
        n[0]+=1
        if v is None: d=q.evaluate("()=>{__quadro();return __fisguei.renderer.domElement.toDataURL('image/jpeg',.92)}")
        else: d=q.evaluate("(v)=>{__quadro();return ("+FT+")(v)}",v)
        ff.stdin.write(base64.b64decode(d.split(',')[1]));return r
    def ev(x,y,t): q.evaluate("([x,y,t])=>document.querySelector('canvas').dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:3,clientX:x,clientY:y}))",[x,y,t])
    # 1 olhar de perto e girar
    for i in range(12): quadro()
    c=q.evaluate("()=>{const F=__fisguei,p=F.pescador.raiz.position.clone();p.y+=.9;p.project(F.camera);return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]}")
    ev(*c,'pointerdown')
    for i in range(1,5): ev(c[0]+4*i,c[1],'pointermove')
    for i in range(58): quadro()
    for i in range(62):
        ev(c[0]+16+9*i,c[1],'pointermove');quadro()
    ev(c[0]+600,c[1],'pointerup');ev(30,300,'pointerdown');ev(30,300,'pointerup')
    for i in range(22): quadro()
    q.evaluate("()=>{for(let i=0;i<20;i++)__passo(1/30)}")
    # 2 andar logo depois de sair
    P="[+__fisguei.pescador.raiz.position.x.toFixed(2),+__fisguei.pescador.raiz.position.z.toFixed(2)]"
    print('antes',q.evaluate(P),q.evaluate("(()=>{const p=__fisguei.pescador.raiz.position;return __fisguei.irPara(p.x+1.63,p.z+5.4)})()"))
    for i in range(36): quadro(L(1.15))
    print('andou',q.evaluate(P));q.evaluate("(()=>__fisguei.irPara(1.37,2.09))()")
    for i in range(45): quadro(L(-1.0))
    print('voltou',q.evaluate(P))
    # 3 arremesso
    q.evaluate("()=>{for(let i=0;i<40;i++)__passo(1/30);__fisguei.lancar(3.5,-2)}")
    for i in range(34): quadro(L(.72),True)
    q.evaluate("()=>{for(let i=0;i<150&&__fisguei.fase!=='espera';i++)__passo(1/30);__fisguei.por('dourado',9)}")
    for i in range(60):
        if q.evaluate(BRIGA,[8])[0]=='briga':break
    # 4 briga de perto, depois na câmera do jogo
    for i in range(112): quadro(L(.95),True)
    for i in range(45): quadro(None,True)
    for i in range(900):
        if q.evaluate(BRIGA,[2])[0]!='briga':break
    for i in range(100): quadro(None,True)
    # 5 peixe pequeno
    ok=False
    for tenta in range(6):
        q.evaluate("()=>{for(const i of ['#janela','#viagem']){const e=document.querySelector(i);if(e)e.hidden=true}for(let i=0;i<300&&__fisguei.fase!=='livre';i++){document.querySelector('#btAcao').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));document.querySelector('#btAcao').dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));__passo(1/30)}}")
        q.wait_for_timeout(200)
        if q.evaluate("__fisguei.fase")=='livre':ok=True;break
    print('livre?',ok,q.evaluate("__fisguei.fase"))
    if ok:
        q.evaluate("()=>{__fisguei.lancar(3.5,-2);for(let i=0;i<150&&__fisguei.fase!=='espera';i++)__passo(1/30);__fisguei.por('lambari',.05)}")
        for i in range(80):
            if q.evaluate(BRIGA,[8])[0]=='briga':break
        for i in range(70): quadro(L(.95),True)
    ff.stdin.close();ff.wait();print(q.er,n[0],round(time.time()-t0),'s');b.close()
