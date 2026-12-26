"""Abre o jogo no Chrome sem tela, com um progresso de mentira. Os outros roteiros usam isto. Requer: pip install playwright pillow; npm run build em web/."""
import os
AQUI=os.path.dirname(os.path.abspath(__file__))+'/'; SAIDA=AQUI+'saida/'; os.makedirs(SAIDA,exist_ok=True); PAGINA='file://'+os.path.abspath(AQUI+'../../web/dist/index.html')
import json,sys
from playwright.sync_api import sync_playwright
G=json.load(open(AQUI+'guarda.json'))
def estado(**k):
    d={"xp":0,"isca":"minhoca","nome":"Pescador","vara":4,"album":{"lambari":{"qtd":3,"recorde":.08,"dourado":False},"dourado":{"qtd":1,"recorde":5,"dourado":False},"pacu":{"qtd":2,"dourado":False,"recorde":3.97}},"conta":{"dias":1,"desde":"2026-12-25","lances":56,"moedas":1998,"fugiram":10,"metros":862.2,"ultimoDia":"2026-12-25","perfeitos":5,"melhorSerie":5},"dicas":{},"equip":{"polarizado":False,"cadeira":False},"fugas":0,"iscas":{"fruta":99,"massa":99,"especial":99,"artificial":9},"licao":9,"nivel":12,"roupa":{"boia":"#e8473f","pele":"#ffcfa8","vara":"original","calca":"#b9a27a","corpo":"ele","cabelo":"curto","camisa":"#2f7d8c","chapeu":"bone","colete":"#d9672f","acessorio":"nenhum","corCabelo":"#3d2417","corChapeu":"#e9663c"},"total":60,"varas":[0,4,1,2,3],"moedas":61438,"regiao":"lago","tralha":{},"premios":[],"achados":{"garrafa":1},"guardaRoupa":G,"luz":"dia","avisos":{"ligado":True,"convidado":True},"brinde":{"pegos":[0,1,2,3,4,5,6],"inicio":20812}}
    d.update(k); return d
class Jogo:
    def __init__(s,est,w=393,h=852):
        s.p=sync_playwright().start(); s.b=s.p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
        s.g=s.b.new_page(viewport={'width':w,'height':h}); s.er=[]
        s.g.on('pageerror',lambda e:s.er.append(str(e)+'\n'+str(getattr(e,'stack',''))[:400]))
        s.g.add_init_script("window.__semDesenho=true;window.fisgueiSalvo="+json.dumps(json.dumps(est)))
        s.g.goto(PAGINA)
        s.g.wait_for_function("window.__fisguei && !document.querySelector('#abertura.carregando')",timeout=60000)
        s.g.wait_for_timeout(300); s.g.evaluate("document.querySelector('.naPlaca').click()"); s.g.wait_for_timeout(2500)
    def e(s,x): return s.g.evaluate(x)
    def foto(s,n,ms=900):
        s.e("window.__semDesenho=false"); s.g.wait_for_timeout(ms); s.g.screenshot(path=SAIDA+n+'.png'); s.e("window.__semDesenho=true")
    def ate(s,f,t=30000):
        s.g.wait_for_function(f"window.__fisguei.fase==='{f}'",timeout=t)
    def fim(s): s.b.close(); s.p.stop()
