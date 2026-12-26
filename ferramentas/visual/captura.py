# captura.py sufixo peixe,peixe [regiao] : tira quadros da retirada e do cartão, com recorte de perto
import sys
from cena import *
import subprocess
suf=sys.argv[1];ps=sys.argv[2].split(',');reg=sys.argv[3] if len(sys.argv)>3 else 'jauru'
with sync_playwright() as p:
    b,q=cena(p,reg,'10:30');q.evaluate("window.__semDesenho=2;document.querySelector('.naPlaca').click();document.querySelector('#abertura').style.display='none'");q.evaluate("for(let i=0;i<60;i++)__passo(1/30)")
    linhas=[]
    for id in ps:
        q.evaluate("(i)=>{document.querySelector('#premio').hidden=true;__pega(i)}",id);t=0;fs=[]
        for alvo in (.35,.8,1.3,2.0,2.8,4.0,5.6,8.0):
            n=round((alvo-t)*30);t=alvo
            d=q.evaluate("""([n])=>{for(let i=0;i<n;i++)__passo(1/30);const F=__fisguei,R=F.renderer;R.setPixelRatio(1);R.setSize(590,1278,false);R.shadowMap.needsUpdate=true;R.render(F.cena,F.camera);return [R.domElement.toDataURL('image/jpeg',.92),F.fase]}""",[n])
            f=f'/tmp/k{len(fs)}.jpg';open(f,'wb').write(base64.b64decode(d[0].split(',')[1]));fs.append(f)
        o=f'/tmp/l_{id}.jpg';subprocess.run(['convert',*fs,'-crop','590x900+0+100','+repage','+append',o]);linhas.append(o)
        q.evaluate("for(let i=0;i<200;i++)__passo(1/30)");q.evaluate("[...document.querySelectorAll('#premio button')].pop()?.click()");q.evaluate("for(let i=0;i<20;i++)__passo(1/30)")
    print(q.er);b.close()
subprocess.run(['convert',*linhas,'-append','-resize','42%',f'cap_{suf}.jpg'])
