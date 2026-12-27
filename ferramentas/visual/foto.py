# foto.py regiao@AAAA-MM-DDTHH:MM:peixe[:kg[:terra|sentado|ela]] ... : foto da captura nas três molduras (foto_<n>.jpg) e a tela de escolha (tela_<n>.png)
import sys,subprocess
from base import *
ELE=dict(corpo='ele',cabelo='curto',chapeu='pantaneiro',corChapeu='propria',acessorios=['barba','oculos','lenco','mochila'],acessorio='mochila',camisa='#f3efe4',colete='#6e7f45',calca='#4a4f3c')
ELA=dict(corpo='ela',cabelo='longo',chapeu='palha',corChapeu='propria',acessorios=['colar','oculos','mochila'],acessorio='mochila',camisa='#1f8fa0|flor|#ffe08a',colete='#e8e2d2',calca='#f0e6cf')
def passos(q,n):q.evaluate("(n)=>{for(let i=0;i<n;i++)__passo(1/30)}",n)
def abrir(p,reg,data,W=393,H=852,extra=None,clima=None):
    b,q=novo(p,data+':00-04:00',dpr=1);
    if clima:q.add_init_script(f"window.__clima='{clima}'")
    q.set_viewport_size({'width':W,'height':H});q.goto(PAGINA);q.wait_for_timeout(1200)
    q.evaluate("([r,x])=>{const e=JSON.parse(localStorage['fisguei-v1']||'{}');Object.assign(e,{nome:'Kenidy',nivel:15,total:40,licao:9,regiao:r,...x});localStorage['fisguei-v1']=JSON.stringify(e)}",[reg,extra or {}])
    q.reload();q.wait_for_timeout(5500);q.evaluate("window.__semDesenho=2;document.querySelector('.naPlaca')?.click();document.querySelector('#abertura').style.display='none'");passos(q,60);return b,q
def vestir(q,r):q.evaluate("(r)=>{Object.assign(__estado.roupa,r);__vestir(__estado.roupa);for(let i=0;i<10;i++)__passo(1/30)}",r)
def terra(q,k=30):
    """põe o pescador na margem, longe do trapiche"""
    q.evaluate("""(k)=>{const m=__mapa(),a=__pe(),l=[];for(let x=-14;x<14;x+=.5)for(let z=-14;z<14;z+=.5){const d=m.d(a[0]+x,a[2]+z);if(d<-.5&&d>-.95)l.push([a[0]+x,a[2]+z,Math.hypot(x,z)])}l.sort((p,q)=>p[2]-q[2]);const p=l[Math.min(k,l.length-1)];let b=0,g=[0,1];for(let i=0;i<32;i++){const t=i/32*6.283,v=m.d(p[0]+Math.cos(t)*4,p[1]+Math.sin(t)*4);if(v>b){b=v;g=[Math.cos(t),Math.sin(t)]}}__porEm(p[0],p[1],...g)}""",k);passos(q,20)
def pega(q,peixe,kg=None):q.evaluate("([i,k])=>{__pega(i,k)}",[peixe,kg]);passos(q,330)
def salva(d,n):open(n,'wb').write(base64.b64decode(d.split(',')[1]))
if __name__=='__main__':
    with sync_playwright() as p:
        for n,a in enumerate(sys.argv[1:]):
            reg,r=a.split('@');data,m,peixe,*r=r.split(':');kg=float(r[0]) if r and r[0] else None;jeito=r[1] if len(r)>1 else ''
            b,q=abrir(p,reg,f'{data}:{m}',extra={'equip':{'cadeira':jeito=='sentado','polarizado':False}});vestir(q,ELA if jeito=='ela' else ELE)
            if jeito=='terra':terra(q)
            pega(q,peixe,kg);t=q.evaluate("performance.now()");q.evaluate("document.querySelector('#premio .camera').click()");t=q.evaluate("performance.now()")-t;q.wait_for_timeout(2500);q.screenshot(path=f'tela_{n}.png',timeout=90000)
            fs=q.evaluate("[...document.querySelectorAll('#foto img')].map(i=>i.src)")
            for i,f in enumerate(fs):salva(f,f'/tmp/ft{i}.jpg')
            subprocess.run(['convert',*[f'/tmp/ft{i}.jpg' for i in range(len(fs))],'+append','-resize','40%',f'foto_{n}.jpg']);print(a,len(fs),f'{t:.0f} ms',q.er);b.close()
