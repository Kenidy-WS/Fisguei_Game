"""Conta nova em tela pequena, tutorial, Loja, Ajustes e isca artificial."""
from jogo import *
from PIL import Image
js=open(AQUI+'bot.js').read(); fs=[]
def f(j,n,ms=900): j.foto(n,ms); fs.append(n)
# 1: conta nova, tutorial, tela pequena
j=Jogo({"licao":0},375,667)
print('novo',j.e("[__fisguei.fase,__fisguei.estado.licao]")); j.g.locator('button:visible',has_text='Começar a pescar').click(); j.g.wait_for_timeout(1500); f(j,'t1'); j.e(js)
box=None
j.e("__fisguei.lancar(-1.2,-4)"); j.g.wait_for_timeout(300); print(j.e("__fisguei.fase"))
j.ate('espera',9000); f(j,'t2',500); j.ate('briga',30000); f(j,'t3',400); j.ate('resultado',60000); print('licao',j.e("__fisguei.estado.licao"),j.er); j.fim()
# 2: telas
j=Jogo(estado(isca='artificial'),393,852)
def clica(t): j.g.locator('button:visible',has_text=t).first.click(); j.g.wait_for_timeout(500)
clica('Loja'); clica('Iscas'); f(j,'s1'); j.e("document.querySelector('.fechar').click()"); j.g.wait_for_timeout(500)
j.g.click('#btAjustes'); j.g.wait_for_timeout(400); j.g.locator('button.linha',has_text='Jogo').first.click(); f(j,'s2')
j.e("document.querySelector('.fechar').click()"); j.g.wait_for_timeout(400)
# artificial com o dedo de verdade
for d in [(0,-6),(-3,-5),(3,-5)]:
    j.e(f"__fisguei.lancar({d[0]},{d[1]})"); j.g.wait_for_timeout(150)
    if j.e("__fisguei.fase")=='arremesso': break
j.ate('espera',9000); j.e("__fisguei.por('blackbass',2)"); b=j.g.locator('#btAcao').bounding_box(); j.g.mouse.move(b['x']+70,b['y']+70)
for i in range(30):
    if j.e("__fisguei.fase")!='espera': break
    j.g.mouse.down(); j.g.wait_for_timeout(150); j.g.mouse.up(); j.g.wait_for_timeout(260)
    if i==4: print('tec',j.e("JSON.stringify([__fisguei.vez.tecnica,__fisguei.vez.fazendo,__fisguei.vez.interesse])"))
print('apos toques',j.e("__fisguei.fase")); f(j,'s3',100); print(j.er); j.fim()
a=[Image.open(f'{SAIDA}{i}.png') for i in fs]; o=Image.new('RGB',(393*3,852*2))
for i,x in enumerate(a[:6]): o.paste(x,((i%3)*393,(i//3)*852))
o.save(SAIDA+'m3.png')
