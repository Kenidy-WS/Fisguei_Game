"""Pesca sozinho por 200 s e acusa travas e erros. Uso: python3 pescar.py REGIAO [tranquila]"""
import sys
from jogo import *
reg=sys.argv[1]; j=Jogo(estado(regiao=reg,assistida=len(sys.argv)>2)); j.e(open(AQUI+'bot.js').read()); j.e("robo.mexe=true")
j.e("""window.log=[];(()=>{let n=0;const I=['minhoca','artificial','fruta','massa','especial'];setInterval(()=>{const F=__fisguei.fase;if(window.uf!==F){window.uf=F;window.ut=performance.now()}else if(performance.now()-window.ut>75000&&!window.preso)window.preso=F;
if(F==='livre'){if(performance.now()-window.ut<700)return;__fisguei.estado.isca=I[n++%5];const a=Math.random()*6.28,r=3+Math.random()*8;__fisguei.lancar(Math.cos(a)*r,Math.sin(a)*r)}
else if(F==='resultado'){const b=[...document.querySelectorAll('button')].find(b=>/Continuar/.test(b.innerText));b&&b.click()}},300)})()""")
j.g.wait_for_timeout(200000)
print(reg,j.e("JSON.stringify([__fisguei.conta,window.preso,__fisguei.fase,__fisguei.estado.iscas])"),j.er[:3])
print(j.e("(localStorage.getItem('fisguei-registro')||'').split('\",\"').filter(x=>/ERRO|consertada|falhou|lentos/.test(x)).slice(0,5)")); j.fim()
