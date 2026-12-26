import sys
from cena import *
import subprocess
def foto(q,f,W,H):
    d=q.evaluate("([w,h])=>{const F=__fisguei,R=F.renderer;R.setPixelRatio(1);R.setSize(w,h,false);R.shadowMap.needsUpdate=true;R.render(F.cena,F.camera);R.domElement.style.visibility='hidden';for(const e of [document.documentElement,document.body])e.style.background='transparent';return R.domElement.toDataURL('image/jpeg',.92)}",[W,H])
    open('/tmp/fu.jpg','wb').write(base64.b64decode(d.split(',')[1]));q.screenshot(path='/tmp/hu.png',omit_background=True,timeout=90000);subprocess.run(['convert','/tmp/fu.jpg','/tmp/hu.png','-composite',f])
CHECA="""()=>{const r=document.querySelector('#fala>div').getBoundingClientRect(),v=document.querySelector('#fala').style.visibility,c=__cena();let pior=0,n=0;for(const[x,y,R]of c.evitar){const dx=Math.max(r.left-x,0,x-r.right),dy=Math.max(r.top-y,0,y-r.bottom),f=(R-8)-Math.hypot(dx,dy);if(f>0){n++;pior=Math.max(pior,f)}}return [v,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),'cobre',n,Math.round(pior)]}"""
A="for(let i=0;i<%d;i++)__passo(1/60)"
if __name__=='__main__':
  casos=sys.argv[1].split(',');W,H=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (393,852);fs=[]
  with sync_playwright() as p:
    for i,c in enumerate(casos):
        reg,dx,dz,peixe=c.split(':');b,q=cena(p,reg,'10:30',W=W,H=H)
        q.evaluate("window.__semDesenho=2;const e=__fisguei.estado;e.licao=9;e.equip.cadeira=true;document.querySelector('.naPlaca').click()");q.wait_for_timeout(3200)
        q.evaluate("document.querySelector('#folha .fechar')?.click()");q.wait_for_timeout(700);q.evaluate(A%150)
        q.evaluate("__ui.falha('A linha arrebentou','Solte o botão quando o medidor ficar vermelho.');__ui.faixa([{titulo:'Missão cumprida',texto:'Pesque 3 lambaris'}])");q.evaluate(A%120);f=f'/tmp/r{i}a.png';foto(q,f,W,H);fs.append(f);print(c,'livre',q.evaluate(CHECA),flush=True)
        q.evaluate(A%500);q.evaluate("([x,z])=>{__fisguei.lancar(x,z);for(let i=0;i<200&&__fisguei.fase!=='espera';i++)__passo(1/30);__fisguei.estado.dicas.toque=0;__ui.dica('belisca','Beliscou. Não mexa: espere a boia afundar.',9,3)}",[float(dx),float(dz)]);q.evaluate(A%70);f=f'/tmp/r{i}b.png';foto(q,f,W,H);fs.append(f);print('  espera',q.evaluate(CHECA),flush=True)
        r=q.evaluate("""(id)=>{const F=__fisguei,bt=document.querySelector('#btAcao'),P=t=>bt.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:7,clientX:200,clientY:700}));F.por(id);let n=0;while(F.fase==='espera'&&n++<1500)__passo(1/30);if(F.fase==='fisgada'){P('pointerdown');P('pointerup')}for(let i=0;i<30;i++)__passo(1/30);__ui.truque({tipo:'enrosca'});for(let i=0;i<60;i++)__passo(1/60);return F.fase}""",peixe);f=f'/tmp/r{i}c.png';foto(q,f,W,H);fs.append(f);print('  ',r,q.evaluate(CHECA),q.er,flush=True);b.close()
  subprocess.run(['montage',*fs,'-tile','6x','-geometry','330x+3+3','v.png'])
