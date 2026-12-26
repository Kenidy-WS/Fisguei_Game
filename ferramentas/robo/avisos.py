"""Pesca e conta quantas vezes cada aviso aparece."""
from jogo import *
from PIL import Image
js=open(AQUI+'bot.js').read(); fs=[]
def f(j,n,ms=700): j.foto(n,ms); fs.append(n)
e=estado(regiao='jauru',luz='dia',equip={"cadeira":True}); e['roupa'].update(corpo='ela',cabelo='longo'); e['dicas']={}
j=Jogo(e); fase=lambda: j.e("__fisguei.fase"); vis=lambda: j.g.locator('#btCadeira:not(.fora)').count()
# conta cada aviso que aparece
j.e("""window.avisos={};for(const [s,q] of [['#fala','#fala'],['#bilhete','#bilhete'],['#aviso','#aviso']]){let u='';setInterval(()=>{const a=document.querySelector(s);const vis=s==='#aviso'?!a.classList.contains('fora'):a.style.visibility==='visible';const x=vis?s+' '+a.innerText.trim().replace(/\\s+/g,' '):'';if(x&&x!==u)avisos[x]=(avisos[x]||0)+1;u=x},120)}""")
def lanca(L=((0,-6),(3,-5),(-3,-5),(5,-2),(-5,-2))):
    for d in L:
        j.e(f"__fisguei.lancar({d[0]},{d[1]})"); j.g.wait_for_timeout(250)
        if fase()!='livre': return True
print('lancou',lanca()); j.ate('espera',9000)
b=j.g.locator('#btAcao'); x=b.bounding_box(); j.g.mouse.move(x['x']+60,x['y']+60); j.g.mouse.down()
for i in range(60):
    if fase()!='espera': break
    j.g.wait_for_timeout(150)
j.g.mouse.up(); f(j,'n0',1500)
for y in (445,470,500,530):
    j.g.mouse.click(185,y); j.g.wait_for_timeout(900)
    if j.e("(__fisguei.pe&&1)||0"): break
f(j,'n1',900); print('perto',vis()); lanca(); f(j,'n2',2200); print(fase())
j.e(js); 
for i in range(170):
    j.g.wait_for_timeout(1000)
    if fase()=='resultado': j.e("[...document.querySelectorAll('button')].find(b=>/Continuar/.test(b.innerText))?.click()")
    if fase()=='livre': j.g.wait_for_timeout(700); lanca()
    if len(fs)<7 and i%14==5: f(j,f'nn{len(fs)}',150)
print(json.dumps(j.e("avisos"),ensure_ascii=False,indent=0)); print(j.er); j.fim()
o=Image.new('RGB',(393*len(fs),852))
for i,n in enumerate(fs): o.paste(Image.open(f'{SAIDA}{n}.png'),(i*393,0))
o.save(SAIDA+'mn2.png')
