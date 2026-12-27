"""Amigos com a conta de mentira: abas, pedido, código, menu do amigo, bloquear e desbloquear, erros e texto malicioso."""
from jogo import *; from PIL import Image
falsa=open(AQUI+'../../web/teste/conta-falsa.js').read().replace('amigos: { existe:','amigos: { async mostrarOnline(v) { q.amigos.mostrar_online = v; return { ok: true }; }, existe:')  # o servidor ainda não tem status online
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
def b(t,onde='#folha'): j.g.locator(onde+' button',has_text=t).first.click(); j.g.wait_for_timeout(600)
def sheet(t): b(t,'.acoesSobre')
j.g.click('#menu [data-menu=amigos]'); j.g.wait_for_timeout(600); f('pedidos'); b('Aceitar'); b('Amigos','#folha .abas'); f('lista')
b('Adicionar','#folha .abas'); j.g.fill('.resgate .campo','zzzz-9999'); b('Enviar pedido'); print('erro:',j.e("document.querySelector('.resgate .erroConta').textContent")); f('erro')
j.g.fill('.resgate .campo','abcd-2345'); b('Enviar pedido'); f('enviado')
b('Amigos','#folha .abas'); j.g.locator('#folha .amigo button.meio',has_text='Bia').click(); j.g.wait_for_timeout(900); f('ficha'); j.g.locator('#folha .regioes button',has_text='Pantanal').click(); j.g.wait_for_timeout(500)
j.g.click('#folha .tresPontos'); j.g.wait_for_timeout(500); f('menu'); sheet('Denunciar'); f('denuncia'); sheet('Nome ofensivo')
j.g.click('#folha [aria-label="Opções: Nando"]'); j.g.wait_for_timeout(400); sheet('Bloquear'); f('confirma'); sheet('Bloquear')
b('Adicionar','#folha .abas'); f('adicionar'); b('Jogadores bloqueados'); f('bloqueados'); b('Desbloquear'); sheet('Desbloquear'); f('vazio')
j.g.click('#folha .voltar') if j.e("!!document.querySelector('#folha .voltar')") else None
print(j.e("JSON.stringify(__conta.chamadas)"), 'bloqueados:',j.e("JSON.stringify(__conta.amigos.bloqueados)"), 'html injetado:',j.e("!!document.querySelector('#folha img[src=x]')"), j.er)
# sem amigos e com status online (o servidor ainda não envia; aqui é de mentira)
j.g.locator('#folha .fechar').click(); j.g.wait_for_timeout(400)
j.e("__conta.amigos.amigos.forEach((p,i)=>p.online=!i); __conta.amigos.mostrar_online=true; __fisguei.nuvem&&0")
j.g.click('#menu [data-menu=amigos]'); j.g.wait_for_timeout(600); b('Amigos','#folha .abas'); f('online')
j.g.locator('#folha .fechar').click(); j.e("__conta.amigos.amigos=[]; __conta.amigos.pedidos=[]"); j.g.wait_for_timeout(400); j.g.click('#menu [data-menu=amigos]'); j.g.wait_for_timeout(600); f('semninguem')
j.g.locator('#folha .fechar').click(); j.g.wait_for_timeout(400)
j.e("__conta.amigos.mostrar_online=true")
j.g.click('#topo [aria-label="Ajustes"], #btAjustes, [data-menu=ajustes]'); j.g.wait_for_timeout(900); f('ajustes'); j.g.click('#folha [role=switch]'); j.g.wait_for_timeout(600); print('mostrar_online:',j.e("__conta.amigos.mostrar_online")); f('ajustes2')
print(j.er)
o=Image.new('RGB',(393*7,852*((len(fs)+6)//7))); [o.paste(Image.open(SAIDA+n+'.png'),((i%7)*393,(i//7)*852)) for i,n in enumerate(fs)]; o.resize((o.width//2,o.height//2)).save(SAIDA+'amigos.png'); j.fim()
