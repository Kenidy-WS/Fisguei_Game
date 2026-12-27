"""Só o torneio: aba Semana com conta, classificação, denunciar e bloquear, sem internet e sem conta."""
from jogo import *; from PIL import Image
falsa=open(AQUI+'../../web/teste/conta-falsa.js').read()
P=lambda l,n,kg,peixe='tucunare',**k:{"lugar":l,"id":f"j{l}","nome":n,"nivel":3+l,"moldura":"agua","peixe":peixe,"kg":kg,"eu":False,**k}
nomes=["Bia","<img src=x>","Nando Pescador","Rui","Carla","Zeca","Lia","Otto"]
top=[P(i+1,n,9-i*.7) for i,n in enumerate(nomes)]
T={"lago":{"participantes":31,"primeiros":top,"eu":{"lugar":14,"peixe":"tucunare","kg":1.2}}}
def abre(dentro=True,torneio=T,net=True,w=393,h=852):
    class J(Jogo):
        def __init__(s):
            s.p=sync_playwright().start(); s.b=s.p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']); s.g=s.b.new_page(viewport={'width':w,'height':h}); s.er=[]; s.g.on('pageerror',lambda e:s.er.append(str(e)))
            s.g.add_init_script(falsa+";window.__semDesenho=true;window.fisgueiSalvo="+json.dumps(json.dumps(estado(regiao='jauru')))+";window.fisgueiContaTeste=contaFalsa("+json.dumps({"dentro":dentro,"torneio":torneio,"amigos":{"codigo":"K7M2PXQ4","amigos":[],"pedidos":[],"enviados":[]}})+");"+("" if net else "window.fisgueiContaTeste&&(window.__semNet=1);"))
            s.g.goto(PAGINA); s.g.wait_for_function("window.__fisguei && !document.querySelector('#abertura.carregando')",timeout=90000); s.g.wait_for_timeout(300); s.g.evaluate("document.querySelector('.naPlaca').click()"); s.g.wait_for_timeout(2500)
    return J()
def semana(j,n):
    j.g.click('#menu [data-menu=missoes]'); j.g.wait_for_timeout(600); j.g.locator('#folha .abas button',has_text='Semana').click(); j.g.wait_for_timeout(700); j.foto(n)
def toca(j,t,onde='#folha'): j.g.locator(onde+' button',has_text=t).first.click(); j.g.wait_for_timeout(600)
fs=['t_semana','t_lista','t_opcoes','t_bloqueado','t_vazio','t_semnet','t_convidado','t_se']
j=abre(); semana(j,fs[0]); print('nomes/eu:',j.g.locator('#folha .posto').count()); toca(j,'Ver classificação'); j.foto(fs[1]); toca(j,'Bia'); j.foto(fs[2]); toca(j,'Denunciar nome','.acoesSobre'); toca(j,'Nome ofensivo','.acoesSobre')
toca(j,'Nando'); toca(j,'Bloquear','.acoesSobre'); toca(j,'Bloquear','.acoesSobre'); j.foto(fs[3]); j.g.click('#folha .volta'); j.g.wait_for_timeout(500)
print([c for c in j.e('__conta.chamadas') if c[0] in ('classificacao','denunciar','bloquear')], 'injetado:',j.e("!!document.querySelector('#folha img[src=x]')"), j.er); j.fim()
j=abre(torneio={}); semana(j,fs[4]); print(j.er); j.fim()
j=abre(); j.e("__conta.net=false"); semana(j,fs[5]); print(j.er); j.fim()
j=abre(dentro=False); semana(j,fs[6]); print(j.er); j.fim()
j=abre(w=375,h=667); semana(j,fs[7]); print(j.er); j.fim()
o=Image.new('RGB',(393*4,852*2),'white'); [o.paste(Image.open(SAIDA+n+'.png'),((i%4)*393,(i//4)*852)) for i,n in enumerate(fs)]; o.resize((o.width//2,o.height//2)).save(SAIDA+'torneio.png')
