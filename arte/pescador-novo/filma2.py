from jogo import *
import subprocess,time
W,H=540,960;t0=time.time()
o=C.cena
def cena2(p,reg,h,roupa=None): return o(p,reg,h,roupa,W,H)
C.cena=cena2
L=lambda a:(a,7.4,1.10,.09,30,0,0,W,H)
with sync_playwright() as p:
    b,q=abre(p);q.evaluate("([w,h])=>{const R=__fisguei.renderer;R.setPixelRatio(1);R.setSize(w,h,false)}",[W,H])
    ff=subprocess.Popen('ffmpeg -y -loglevel error -f image2pipe -c:v mjpeg -r 30 -i - -c:v libx264 -crf 20 -preset veryfast -pix_fmt yuv420p -movflags +faststart ajustes.mp4'.split(),stdin=subprocess.PIPE)
    n=[0]
    def quadro(v=None,briga=False):
        q.evaluate("()=>{for(const i of ['#janela','#viagem']){const e=document.querySelector(i);if(e)e.hidden=true}}")
        r=q.evaluate(BRIGA,[1]) if briga else q.evaluate("()=>{__passo(1/30);return [__fisguei.fase]}")
        n[0]+=1
        if v is None: d=q.evaluate("()=>{__quadro();return __fisguei.renderer.domElement.toDataURL('image/jpeg',.92)}")
        else: d=q.evaluate("(v)=>{__quadro();return ("+FT+")(v)}",v)
        ff.stdin.write(base64.b64decode(d.split(',')[1]));return r
    def ev(x,y,t): q.evaluate("([x,y,t])=>document.querySelector('canvas').dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:3,clientX:x,clientY:y}))",[x,y,t])
    FECHA="()=>{for(const i of ['#janela','#viagem']){const e=document.querySelector(i);if(e)e.hidden=true}}"
    q.evaluate("()=>{for(let i=0;i<30;i++)__passo(1/30)}")
    q.evaluate("()=>__fisguei.pescador.acena()")
    for i in range(58): quadro((0,5.2,1.30,.06,27,0,0,W,H))
    ALVO=None
    for a in ([8,-5],[7,-4],[6,-3.5],[5,-3]):
        q.evaluate("(a)=>{const F=__fisguei;for(let i=0;i<200&&F.fase!=='livre'&&F.fase!=='espera';i++)__passo(1/30);F.lancar(...a);for(let i=0;i<120&&F.fase==='arremesso';i++)__passo(1/30)}",a)
        d=q.evaluate("()=>{const p=__pos(),r=__fisguei.pescador.raiz.position;return [__fisguei.fase,Math.hypot(p.x-r.x,p.z-r.z)]}");print(a,d)
        if d[0]=='espera':ALVO=a;break
    q.evaluate("(a)=>{const F=__fisguei;for(let i=0;i<20;i++)__passo(1/30);F.lancar(...a)}",ALVO)
    for i in range(52): quadro((1.57,14,2.3,.05,40,1.5,0,W,H),True)
    q.evaluate("(a)=>{const F=__fisguei;for(let i=0;i<30;i++)__passo(1/30);F.lancar(...a)}",ALVO)
    for i in range(50): quadro(None,True)
    q.evaluate("()=>{for(let i=0;i<20;i++)__passo(1/30);__fisguei.pescador.comemora()}")
    for i in range(56): quadro((-.30,4.4,1.38,.05,26,0,0,W,H))
    ff.stdin.close();ff.wait();print(q.er,n[0],round(time.time()-t0),'s');b.close()
