"""Quinas da linha: maior ângulo entre dois trechos seguidos, em graus, por fase. Uso: linha.py REGIAO [foto]"""
import sys
from jogo import *
reg=sys.argv[1] if len(sys.argv)>1 else 'lago'; js=open(AQUI+'bot.js').read()
j=Jogo(estado(regiao=reg,luz='dia',isca='minhoca'))
j.e("""(()=>{window.q={};const A=()=>{const f=__fisguei.fase,L=__fisguei.linha,P=[];for(let i=0;i<L.length;i+=6){const d=[L[i+3]-L[i],L[i+4]-L[i+1],L[i+5]-L[i+2]],n=Math.hypot(...d);if(n>1e-4)P.push(d.map(v=>v/n))}
let m=0;for(let i=1;i<P.length;i++)m=Math.max(m,Math.acos(Math.min(1,P[i][0]*P[i-1][0]+P[i][1]*P[i-1][1]+P[i][2]*P[i-1][2]))*57.3);(q[f+(window.puxa?'+recolhe':'')]||=[]).push(m);requestAnimationFrame(A)};requestAnimationFrame(A)})()""")
for d in [(5,-2),(4,-4),(6,0),(-5,-3),(0,-7),(7,-5),(-7,0),(0,6)]*2:
    j.e(f"__fisguei.lancar({d[0]},{d[1]})"); j.g.wait_for_timeout(150)
    if j.e("__fisguei.fase")=='livre': continue
    try: j.ate('espera',9000)
    except Exception: continue
    j.g.wait_for_timeout(500); b=j.g.locator('#btAcao').bounding_box(); j.e("window.puxa=1")
    if b: j.g.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2); j.g.mouse.down()
    if len(sys.argv)>2: j.foto('linha_'+reg,300)
    try: j.ate('livre',9000)
    except Exception: pass
    j.g.mouse.up(); j.e("window.puxa=0"); j.g.wait_for_timeout(300)
print(reg,j.e("Object.fromEntries(Object.entries(q).map(([k,v])=>{v.sort((a,b)=>a-b);return [k,{quadros:v.length,mediana:+v[v.length>>1].toFixed(1),p95:+v[v.length*.95|0].toFixed(1),pior:+v.at(-1).toFixed(1)}]}))")); print('erros',j.er); j.fim()
