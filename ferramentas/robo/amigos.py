"""Perfil e amigos com a conta de mentira: lista, pedido, código, perfil do amigo, erros e texto malicioso."""
from jogo import *; from PIL import Image
falsa=open(AQUI+'../../web/teste/conta-falsa.js').read()
R={"corpo":"ela","pele":"#8a5636","cabelo":"trancas","corCabelo":"#17120f","chapeu":"palha","corChapeu":"propria","camisa":"#6b4f9e","colete":"#2a2f36","calca":"#2d3440","acessorio":"colar","acessorios":["colar"],"vara":"original","boia":"#e8473f"}
P=lambda i,n,l,**k:{"id":i,"nome":n,"nivel":l,"titulo":"","moldura":"agua","roupa":R,"especies":3,"total":240,**k}
al={"lambari":{"qtd":60,"recorde":.05,"dourado":True,"trofeu":True},"tilapia":{"qtd":9,"recorde":2.1},"carpa":{"qtd":3,"recorde":12},"dourado":{"qtd":4,"recorde":18}}
am={"codigo":"K7M2PXQ4","amigos":[P("a","Bia",9,titulo="Mestre do Lago"),P("b","<img src=x>",4)],"pedidos":[P("c","Nando",6)],"enviados":[]}
class J(Jogo):
    def __init__(s):
        s.p=sync_playwright().start(); s.b=s.p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']); s.g=s.b.new_page(viewport={'width':393,'height':852}); s.er=[]; s.g.on('pageerror',lambda e:s.er.append(str(e)))
        s.g.add_init_script(falsa+";window.__semDesenho=true;window.fisgueiSalvo="+json.dumps(json.dumps(estado()))+";window.fisgueiContaTeste=contaFalsa("+json.dumps({"dentro":True,"amigos":am,"perfis":{"a":{**P("a","Bia",9,titulo="Mestre do Lago"),"album":al}},"gente":{"ABCD2345":P("d","Rui",3)}})+");")
        s.g.goto(PAGINA); s.g.wait_for_function("window.__fisguei && !document.querySelector('#abertura.carregando')",timeout=60000); s.g.wait_for_timeout(300); s.g.evaluate("document.querySelector('.naPlaca').click()"); s.g.wait_for_timeout(2500)
j=J(); fs=[]
def f(n): j.foto('am_'+n,900); fs.append('am_'+n)
def b(t): j.g.locator('#folha button',has_text=t).first.click(); j.g.wait_for_timeout(600)
j.e("__fisguei.nuvem.amigos.responder&&0"); j.g.click('#nivelAnel'); j.g.wait_for_timeout(600); f('perfil'); b('Amigos'); f('lista')
j.g.fill('.resgate .campo','zzzz-9999'); b('Enviar pedido'); print('erro:',j.e("document.querySelector('.resgate .erroConta').textContent")); f('erro')
j.g.fill('.resgate .campo','abcd-2345'); b('Enviar pedido'); b('Aceitar'); f('aceito'); b('Bia'); j.g.wait_for_timeout(600); f('ficha'); j.g.locator('#folha .regioes button',has_text='Pantanal').click(); j.g.wait_for_timeout(500); b('Denunciar'); f('denuncia'); b('Nome ofensivo'); print(j.e("JSON.stringify(__conta.chamadas)"), 'html injetado:',j.e("!!document.querySelector('#folha img[src=x]')"), j.er)
o=Image.new('RGB',(393*len(fs),852)); [o.paste(Image.open(SAIDA+n+'.png'),(i*393,0)) for i,n in enumerate(fs)]; o.save(SAIDA+'amigos.png'); j.fim()
