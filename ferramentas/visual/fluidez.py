# fluidez.py [mapas]: mede quadro a quadro a passagem da placa e uma caminhada: envios à placa de vídeo, compilações, desenho e tempo do processador
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import cena as C
from base import *
GL="""(()=>{const P=WebGL2RenderingContext.prototype,Z=window.__z={buf:0,sub:0,tex:0,prog:0,tri:0,n:0};
for(const [k,f] of [['bufferData',a=>{Z.buf+=typeof a[1]==='number'?a[1]:a[1]?.byteLength||0}],['bufferSubData',a=>{Z.sub+=a[2]?.byteLength||0}],['texImage2D',()=>Z.tex++],['texSubImage2D',()=>Z.tex++],['texStorage2D',()=>Z.tex++],['linkProgram',()=>Z.prog++],['drawElements',a=>{Z.n++;Z.tri+=a[1]/3}],['drawArrays',a=>{Z.n++;Z.tri+=a[2]/3}]]){const o=P[k];P[k]=function(...a){f(a);return o.apply(this,a)}}})()"""
RODA="""(n)=>{const F=__fisguei,R=F.renderer,Z=__z,o=[];for(let i=0;i<n;i++){Object.assign(Z,{buf:0,sub:0,tex:0,prog:0,tri:0,n:0});const a=performance.now();__passo(1/60);const b=performance.now();__quadro();const c=performance.now();const g=R.getContext();g.finish();const p=new Uint8Array(4);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,p);const d=performance.now();o.push([+(b-a).toFixed(1),+(c-b).toFixed(1),+(d-a).toFixed(0),Z.n,Math.round(Z.tri/1000),Math.round(Z.buf/1024),Z.tex,Z.prog])}return o}"""
def res(nome,l):
    print(nome,'quadros',len(l));
    cab=['passo ms','desenhar(cpu)','total','chamadas','mil tri','KB enviados','texturas','programas']
    for i,c in enumerate(cab):
        v=[q[i] for q in l]; s=sorted(v); print('  ',c.ljust(15),'media',round(sum(v)/len(v),1),'mediana',s[len(s)//2],'max',s[-1],'no quadro',v.index(s[-1]))
    print('   mil tri por quadro:',[q[4] for q in l][::12]); print('   total por quadro:',[q[2] for q in l][::6])
with sync_playwright() as p:
    for reg,h in [('jauru','10:30'),('amazonia','10:30')][:int(sys.argv[1]) if len(sys.argv)>1 else 2]:
        o=C.novo
        def nv(p,d,extra=None,dpr=2):
            b,q=o(p,d,extra,dpr);q.add_init_script("window.__clima='limpo';"+GL);return b,q
        C.novo=nv;b,q=C.cena(p,reg,h);C.novo=o
        q.evaluate("()=>{window.__semDesenho=2;const R=__fisguei.renderer;R.setPixelRatio(1);R.setSize(393,852,false)}")
        res(reg+' CAPA parada',q.evaluate(RODA,30))
        q.evaluate("""()=>{const b=document.querySelector('.naPlaca');window.__t=performance.now();window.__lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__lt.push([Math.round(e.startTime-__t),Math.round(e.duration)]))).observe({entryTypes:['longtask']});b.click();window.__clique=performance.now()-__t}""")
        q.wait_for_timeout(1500);print('clique: ',q.evaluate("[Math.round(__clique),__lt]"))
        res(reg+' PASSAGEM',q.evaluate(RODA,180)); q.wait_for_timeout(500)
        res(reg+' PARADO',q.evaluate(RODA,40))
        print('anda',q.evaluate("()=>{const P=__pe();for(const [x,z] of [[4,9],[-4,9],[6,6],[0,10],[-6,8]])if(__fisguei.irPara(P[0]+x,P[2]+z))return [x,z]}"))
        res(reg+' ANDANDO',q.evaluate(RODA,200)); print(q.er); b.close()
