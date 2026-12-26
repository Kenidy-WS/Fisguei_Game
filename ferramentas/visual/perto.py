import sys
from cena import *
import subprocess
with sync_playwright() as p:
    b,q=cena(p,'jauru','10:30');q.evaluate("{const e=__fisguei.estado;e.licao=1;}window.__semDesenho=2;document.querySelector('.naPlaca').click();document.querySelector('#abertura').style.display='none'");q.evaluate("for(let i=0;i<60;i++)__passo(1/30)")
    fs=[];ts=[]
    for id,isca in (('lambari','minhoca'),('dourado','artificial'),('pintado','minhoca'),('piavucu','massa'),('pirarucu','especial'),('piranha','fruta')):
        q.evaluate("([i,s])=>{document.querySelector('#premio').hidden=true;window.__isca?.(s);__pega(i)}",[id,isca])
        d=q.evaluate("""()=>{for(let i=0;i<110;i++)__passo(1/30);const F=__fisguei,R=F.renderer,k=F.camera.clone(),T=F.THREE;k.clearViewOffset();const m=window.__pos(),d=F.camera.position.clone().sub(m).normalize();k.position.copy(m).addScaledVector(d,3.2);k.position.y+=.1;k.fov=24;k.aspect=1;k.lookAt(m.x,m.y+.12,m.z);k.updateProjectionMatrix();k.updateMatrixWorld(true);R.setPixelRatio(1);R.setSize(560,560,false);R.render(F.cena,k);return R.domElement.toDataURL('image/jpeg',.92)}""")
        f=f'/tmp/p{len(fs)}.jpg';open(f,'wb').write(base64.b64decode(d.split(',')[1]));fs.append(f)
        q.evaluate("for(let i=0;i<150;i++)__passo(1/30)")
        if id in('lambari','dourado','pirarucu'):
            q.evaluate("()=>{const F=__fisguei;F.renderer.setPixelRatio(1);window.dispatchEvent(new Event('resize'));F.renderer.setSize(393,852,false);F.renderer.render(F.cena,F.camera)}");q.evaluate("window.__semDesenho=false");q.wait_for_timeout(1800);f=f'/tmp/t{len(ts)}.png';q.screenshot(path=f,timeout=90000);ts.append(f);q.evaluate("window.__semDesenho=2")
        q.evaluate("[...document.querySelectorAll('#premio button')].pop()?.click()");q.evaluate("for(let i=0;i<20;i++)__passo(1/30)")
    print(q.er);b.close()
subprocess.run('montage '+' '.join(fs)+' -tile 3x -geometry 420x420+3+3 p1.jpg; convert '+' '.join(ts)+' +append p2.png',shell=True)
