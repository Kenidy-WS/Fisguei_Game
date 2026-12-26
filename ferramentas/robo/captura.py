"""Pesca espécies escolhidas e fotografa briga e captura. Uso: captura.py REGIAO peixe:kg peixe:kg ... (saída: capturas.png)"""
import sys; from jogo import *; from PIL import Image
reg=sys.argv[1]; js=open(AQUI+'bot.js').read(); fs=[]
j=Jogo(estado(regiao=reg,nivel=16,luz='dia')); j.e(js)
for q in sys.argv[2:]:
    id_,kg=q.split(':'); ok=False
    for t in range(5):
        for d in ((5,-2),(4,-4),(6,0),(-5,-3),(0,-7)):
            j.e(f"__fisguei.lancar({d[0]},{d[1]})"); j.g.wait_for_timeout(200)
            if j.e("__fisguei.fase")!='livre': break
        try: j.ate('espera',9000)
        except Exception: continue
        j.e(f"__fisguei.por('{id_}',{kg})"); j.g.wait_for_function("['briga','livre'].includes(__fisguei.fase)",timeout=60000)
        j.g.wait_for_function("['resultado','livre'].includes(__fisguei.fase)",timeout=240000)
        if j.e("__fisguei.fase")=='resultado': ok=True; break
        j.g.wait_for_timeout(1000)
    print(id_,ok); j.foto('c_'+id_,2500); fs.append('c_'+id_)
    j.g.wait_for_timeout(700); j.e("[...document.querySelectorAll('button')].find(b=>/Continuar/.test(b.innerText))?.click()"); j.g.wait_for_timeout(1500)
print(j.er); j.fim(); o=Image.new('RGB',(393*len(fs),852)); [o.paste(Image.open(SAIDA+n+'.png'),(i*393,0)) for i,n in enumerate(fs)]; o.save(SAIDA+'capturas.png')
