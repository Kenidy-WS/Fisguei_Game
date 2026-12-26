"""Aviso de presente: ponto no menu, faixa no Diário, receber e voltar para o Diário. Conta de mentira."""
from jogo import *; from PIL import Image
falsa=open(AQUI+'../../web/teste/conta-falsa.js').read(); src=open(AQUI+'amigos.py').read()
fs=[]
def abre(pres):
    p=sync_playwright().start(); b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']); g=b.new_page(viewport={'width':393,'height':852}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.add_init_script(falsa+";window.__semDesenho=true;window.fisgueiSalvo="+json.dumps(json.dumps(estado()))+";window.fisgueiContaTeste=contaFalsa("+json.dumps({"dentro":True,"presentes":pres})+");")
    g.goto(PAGINA); g.wait_for_function("window.__fisguei && !document.querySelector('#abertura.carregando')",timeout=60000); g.wait_for_timeout(300); g.evaluate("document.querySelector('.naPlaca').click()"); g.wait_for_timeout(2500); return p,b,g,er
T="document.querySelector('#folha h2').textContent"
for pres in ([],[{"id":"p1","titulo":"Boas festas <b>","mensagem":"Obrigado por jogar.","premio":{"moedas":300}}]):
    p,b,g,er=abre(pres); print('presentes',len(pres),'ponto no menu:',g.evaluate("document.querySelector('[data-menu=missoes]').classList.contains('alerta')"))
    g.evaluate("document.querySelector('[data-menu=missoes]').click()"); g.wait_for_timeout(900); print('faixa:',g.evaluate("[...document.querySelectorAll('.faixaBrinde.tem')].map(b=>b.innerText).join(' / ')")); n=SAIDA+f'pr{len(pres)}.png'; g.screenshot(path=n); fs.append(n)
    if pres:
        g.evaluate("[...document.querySelectorAll('.faixaBrinde')].find(b=>/Presente/.test(b.textContent)).click()"); g.wait_for_timeout(700); print(g.evaluate(T)); g.screenshot(path=SAIDA+'pr2.png'); fs.append(SAIDA+'pr2.png')
        g.locator('#folha button',has_text='Receber').click(); g.wait_for_timeout(700); print(g.evaluate(T)); g.locator('#folha button',has_text='Continuar').click(); g.wait_for_timeout(500); g.evaluate("document.querySelector('.voltar,[aria-label=Voltar]').click()"); g.wait_for_timeout(600); print('voltou para:',g.evaluate(T),'| faixa de presente:',g.evaluate("/Presente/.test(document.querySelector('#folha').innerText)"))
    print('erros',er); b.close(); p.stop()
o=Image.new('RGB',(393*len(fs),852)); [o.paste(Image.open(n),(i*393,0)) for i,n in enumerate(fs)]; o.save(SAIDA+'presentes.png')
