"""Volume que sai do jogo, em dB (pico e média), e a duração dos sons tocados."""
import jogo; from jogo import *
from PIL import Image
js=open(AQUI+'bot.js').read(); fs=[]
espia="""(()=>{window.toques=[];const s=AudioBufferSourceNode.prototype.start,c=GainNode.prototype.connect;AudioBufferSourceNode.prototype.start=function(...a){toques.push(+this.buffer.duration.toFixed(2));return s.apply(this,a)};
const D=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...r){if(d===this.context.destination&&!window.an){window.an=this.context.createAnalyser();an.fftSize=32768;}if(d===this.context.destination){D.call(this,an)}return D.call(this,d,...r)};
window.nivel=()=>{const x=new Float32Array(an.fftSize);an.getFloatTimeDomainData(x);let m=0,s=0;for(const v of x){m=Math.max(m,Math.abs(v));s+=v*v}return [+(20*Math.log10(m+1e-9)).toFixed(1),+(10*Math.log10(s/x.length+1e-12)).toFixed(1)]}})()"""
class J2(Jogo):
    def __init__(s,est,w=393,h=852):
        s.p=sync_playwright().start(); s.b=s.p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        s.g=s.b.new_page(viewport={'width':w,'height':h}); s.er=[]; s.g.on('pageerror',lambda e:s.er.append(str(e)))
        s.g.add_init_script(espia+";window.__semDesenho=true;window.fisgueiSalvo="+json.dumps(json.dumps(est)))
        s.g.goto(PAGINA); s.g.wait_for_function("window.__fisguei && !document.querySelector('#abertura.carregando')",timeout=60000)
        s.g.wait_for_timeout(300); s.g.click('.naPlaca'); s.g.wait_for_timeout(2500)

j=J2(estado(regiao='litoral',som=True,luz='dia',volAmbiente=.3,volEfeitos=.25,volMusica=None)); print(j.e("document.title"))
n=[]
for i in range(30): n.append(j.e('nivel()')); j.g.wait_for_timeout(1000)
print('pico/rms',n[::2]); print('duracoes',j.e("[...new Set(toques)]")); print(j.er); 
j.fim()
