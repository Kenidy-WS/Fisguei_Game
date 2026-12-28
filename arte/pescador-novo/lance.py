from jogo import *
import sys
W,H=700,700
with sync_playwright() as p:
    b,q=abre(p);FE="()=>{for(const i of ['#janela','#viagem']){const e=document.querySelector(i);if(e)e.hidden=true}}"
    q.evaluate("()=>{const g=__fisguei.cena;__fisguei.lancar(3.5,-2);for(let i=0;i<150&&__fisguei.fase!=='espera';i++)__passo(1/30)}");q.evaluate(FE)
    # segundo lançamento, já virado para lá
    q.evaluate("()=>{const F=__fisguei;for(let i=0;i<30;i++)__passo(1/30);F.lancar(3.5,-2)}")
    print(q.evaluate("__fisguei.fase"))
    A=[]
    for i in range(44):
        q.evaluate("()=>__passo(1/30)");A.append(q.evaluate("()=>{const p=__pos(),t=__fisguei.pescador.ponta,r=__fisguei.pescador.raiz.position,h=__fisguei.pescador.raiz.rotation.y,f=(v)=>[(v.x-r.x)*Math.cos(h)-(v.z-r.z)*Math.sin(h),v.y];return [...f(t),...f(p)].map(x=>+x.toFixed(2))}"))
        if i%3==0 and i<42: q.evaluate("__quadro()");foto(q,f'l{i//3:02d}.jpg',(1.57,11.5,2.2,.03,38,0,0,W,H))
    for i,a in enumerate(A):
        if i%2==0:print(i,'ponta',a[:2],'isca',a[2:])
    V=[[[.95,.05,.25],[-.25,0,-1],1,1,.7],[[.95,.05,.25],[-.25,0,-1],1,1,.5],[[.95,.05,.25],[-.25,0,-1],1.05,1.1,.9],[[.55,0,.8],[-.8,0,.6],1,1,.6],[[-.62,0,-.78],[-.78,-.1,.62],1,1,.6],[[-.62,0,-.78],[-.78,-.1,.62],1.1,1,.45],[[.2,.0,-1],[-1,0,-.2],1,1,.6],[[.7,.1,.7],[-.7,0,.7],1,1,.7]]
    for n,v in enumerate(V):
        q.evaluate("(v)=>{window.__punho=v;for(let i=0;i<60;i++)__passo(1/30);__fisguei.pescador.comemora();for(let i=0;i<8;i++)__passo(1/30);__quadro()}",v);foto(q,f'm{n}.jpg',(-.25,2.3,1.62,.03,24,0,0,W,H))
    print(q.er);b.close()
