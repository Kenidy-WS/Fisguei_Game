import sys
from cena import *
import subprocess
with sync_playwright() as p:
    todos=[]
    for reg,dx,dz,peixe,kg in (('jauru',3.5,-2,'dourado',9),('lago',-3.5,-1.5,'blackbass',2)):
        b,q=cena(p,reg,'10:30');q.evaluate("{const e=__fisguei.estado;e.licao=9;}window.__semDesenho=2;document.querySelector('.naPlaca').click();document.querySelector('#abertura').style.display='none'");q.evaluate("for(let i=0;i<90;i++)__passo(1/30)")
        r=q.evaluate("""([dx,dz,id,kg])=>{const F=__fisguei,R=F.renderer,o=[],bt=document.querySelector('#btAcao'),P=(t)=>bt.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:7,clientX:200,clientY:700}));
          const foto=()=>{R.setPixelRatio(1);R.setSize(393,852,false);R.shadowMap.needsUpdate=true;R.render(F.cena,F.camera);o.push(R.domElement.toDataURL('image/jpeg',.9))};
          F.lancar(dx,dz);for(let i=0;i<120&&F.fase!=='espera';i++)__passo(1/30);foto();F.por(id,kg);let n=0;while(F.fase==='espera'&&n++<900)__passo(1/30);if(F.fase==='fisgada'){P('pointerdown');P('pointerup')}
          let visto=0,seg=false,pulo=0,k=0;for(let i=0;i<4000&&F.fase!=='livre'&&k<11;i++){if(F.fase==='briga'){const m=F.m,quer=m.tensao<.62&&!(m.arranco>0);if(quer!==seg){P(quer?'pointerdown':'pointerup');seg=quer}}__passo(1/30);const y=__pos().y;if(F.fase==='briga'&&y>.5&&pulo<3){if(i%6==0){foto();pulo++;k++}}else if(F.fase==='briga'&&m_()>.5&&visto<4&&i%30==0){foto();visto++;k++}else if(F.fase==='puxando'&&i%14==0){foto();k++}}
          function m_(){return F.m?.progresso||0} return [o,F.fase]}""",[dx,dz,peixe,kg])
        fs=[]
        for i,d in enumerate(r[0]):f=f'/tmp/b{i:02d}.jpg';open(f,'wb').write(base64.b64decode(d.split(',')[1]));fs.append(f)
        s=f'/tmp/br_{reg}.jpg';subprocess.run(['convert',*fs[:10],'+append',s]);todos.append(s);print(reg,len(fs),r[1],q.er);b.close()
    subprocess.run(['convert',*todos,'-append','-resize','50%','br.jpg'])
