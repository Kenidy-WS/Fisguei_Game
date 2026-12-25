#!/usr/bin/env python3
"""Teste da nuvem de ponta a ponta: o jogo de verdade em aparelhos simulados, um Supabase de mentira e um Postgres de verdade.
Precisa de: um banco vazio já com base.sql e as migrações (PGHOST/PGPORT/PGUSER/PGDATABASE), playwright, psycopg2, npm ci em web/.
Uso: python3 supabase/testes/ponta_a_ponta.py [pasta para capturas]"""
import json, os, re, shutil, subprocess, sys, tempfile, threading, time, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import psycopg2
from playwright.sync_api import sync_playwright
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); FOTOS = sys.argv[1] if len(sys.argv) > 1 else None
S = {'renova': {}, 'acesso': {}, 'fora': False, 'perde': 0, 'pedidos': []}
def banco(sql, args=(), eu=None):
    c = psycopg2.connect('')
    try:
        with c, c.cursor() as k:
            if eu: k.execute("select set_config('request.jwt.claim.sub', %s, true)", (eu,)); k.execute('set local role authenticated')
            k.execute(sql, args); return k.fetchall() if k.description else None
    finally: c.close()
class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def manda(self, n, j=None):
        self.send_response(n)
        for a, b in (('Access-Control-Allow-Origin', '*'), ('Access-Control-Allow-Headers', 'apikey,authorization,content-type'), ('Access-Control-Allow-Methods', '*'), ('Content-Type', 'application/json')): self.send_header(a, b)
        self.end_headers()
        if j is not None: self.wfile.write(json.dumps(j).encode())
    do_OPTIONS = lambda self: self.manda(200)
    def sessao(self, u):
        a, r = uuid.uuid4().hex, uuid.uuid4().hex; S['acesso'][a] = u; S['renova'][r] = u
        self.manda(200, {'access_token': a, 'refresh_token': r, 'expires_in': 3600, 'user': {'id': u, 'app_metadata': {'providers': ['apple']}}})
    def atende(self):
        corpo = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or '{}'); S['pedidos'].append(self.path)
        if S['fora']: return self.connection.close() # sem internet
        if self.headers.get('apikey') != 'chave-de-teste': return self.manda(401, {})
        if 'grant_type=id_token' in self.path:
            u = eu(corpo['id_token']); assert corpo['nonce'] == 'segredo'
            banco('insert into auth.users values (%s) on conflict do nothing', (u,)); return self.sessao(u)
        if 'grant_type=refresh_token' in self.path:
            u = S['renova'].pop(corpo['refresh_token'], None); return self.sessao(u) if u else self.manda(400, {'error_code': 'refresh_token_not_found'})
        u = S['acesso'].get((self.headers.get('Authorization') or '')[7:])
        if not u: return self.manda(401, {'code': 'PGRST301'})
        try:
            if 'logout' in self.path: return self.manda(204)
            if 'guardar_progresso' in self.path:
                r = banco('select public.guardar_progresso(%s,%s,%s,%s)', (json.dumps(corpo['p_dados']), corpo['p_base'], corpo['p_aparelho'], corpo['p_copiar']), u)[0][0]
                if S['perde']: S['perde'] -= 1; return self.connection.close() # gravou, mas a resposta não chega
                return self.manda(200, r)
            if 'apagar_conta' in self.path: banco('select public.apagar_conta()', eu=u); return self.manda(204)
            campos = re.search(r'select=([\w,]+)', self.path)[1].split(',')
            return self.manda(200, [dict(zip(campos, l)) for l in banco(f"select {','.join(campos)} from public.progresso", eu=u)])
        except psycopg2.Error as e: return self.manda(400, {'code': e.pgcode})
    do_GET = do_POST = atende
eu = lambda quem: str(uuid.uuid5(uuid.NAMESPACE_DNS, quem))
srv = ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
tmp = tempfile.mkdtemp(); web = f'{tmp}/web'; shutil.copytree(f'{RAIZ}/web', web, symlinks=True)
open(f'{web}/src/nuvem-config.js', 'w').write(f"export const URL_NUVEM = 'http://127.0.0.1:{srv.server_port}'; export const CHAVE_NUVEM = 'chave-de-teste';")
subprocess.run(['npm', 'run', 'build'], cwd=web, check=True, capture_output=True)
IPHONE = """window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 150); // menos quadros: a máquina de teste não tem placa de vídeo
(() => { const L = localStorage, conta = (r) => setTimeout(() => window.fisgueiConta(r), 20);
  if (!L.apar) L.apar = 'aparelho-' + Math.random(); if (L.ud) window.fisgueiSalvo = L.ud; if (L.nuv) window.fisgueiNuvem = L.nuv;
  window.webkit = { messageHandlers: { fisguei: { postMessage(m) {
    if (m.tipo === 'salvar') L.ud = m.dados; if (m.tipo === 'nuvemGuardar') L.nuv = m.dados; if (m.tipo === 'reabrir') { L.reabriu = +(L.reabriu || 0) + 1; location.reload(); }
    if (m.tipo === 'contaLer') conta({ de: m.tipo, chave: L.chave || '', aparelho: L.apar }); if (m.tipo === 'contaGuardar') L.chave = m.dados;
    if (m.tipo === 'contaApple') conta(L.quem === 'cancela' ? { de: m.tipo, erro: 'cancelou' } : { de: m.tipo, token: L.quem || 'ana', nonce: 'segredo' });
  } } } }; })();"""
def vale(ok, nome):
    print(('ok     ' if ok else 'FALHOU ') + nome, flush=True)
    if not ok: raise SystemExit(1)
def espera(fn, nome, s=40):
    t = time.time()
    while time.time() - t < s:
        try:
            if fn(): return vale(True, nome) if nome else None
        except Exception: pass
        time.sleep(.25)
    vale(False, nome or 'espera')
class Aparelho:
    vez = 0
    def __init__(self, nav): self.c = nav.new_context(viewport={'width': 390, 'height': 844}); self.c.add_init_script(IPHONE); self.p = self.c.new_page(); self.erros = []; self.p.on('pageerror', lambda e: 'denied for this document' in str(e) or self.erros.append(str(e))); self.abrir()
    def abrir(self): self.p.goto(f'file://{web}/dist/index.html'); self.pronto()
    def fechar(self): self.u = self.ud(); self.p.goto('about:blank')
    def pronto(self): self.p.wait_for_selector('.jogar, .forma', timeout=60000); self.p.wait_for_function("!document.querySelector('#abertura').classList.contains('carregando')", timeout=60000)
    def ud(self): return self.u if self.p.url == 'about:blank' else json.loads(self.p.evaluate('localStorage.ud || "{}"'))
    def nuv(self):
        for _ in range(20): # a página pode estar reabrindo bem nesta hora
            try: return json.loads(self.p.evaluate('localStorage.nuv || "null"') or 'null')
            except Exception as e:
                if 'context was destroyed' not in str(e): raise
                self.p.wait_for_timeout(200)
    def mexe(self, fn):
        """Joga com o app fechado: muda o progresso guardado, reabre depois."""
        d = self.ud(); fn(d); Aparelho.vez += 1; k = f'm{Aparelho.vez}'; self.p.goto('about:blank'); self.u = d
        self.c.add_init_script(f"if (location.protocol === 'file:' && !localStorage.{k}) {{ localStorage.{k} = 1; localStorage.ud = {json.dumps(json.dumps(d))}; window.fisgueiSalvo = localStorage.ud; }}")
    def entrar(self, quem='ana'): self.p.evaluate(f"localStorage.quem='{quem}'"); self.p.locator('.forma.apple').click()
    def conta(self): self.p.evaluate("document.querySelector('#btAjustes').click()"); self.linha('Sua conta')
    def linha(self, t): self.p.evaluate("(t) => [...document.querySelectorAll('button.linha')].find((e) => e.textContent.trim().startsWith(t)).click()", t)
    def foto(self, n):
        if FOTOS: self.p.wait_for_timeout(500); self.p.screenshot(path=f'{FOTOS}/{n}.png')
linha = lambda quem='ana': (banco('select versao, dados from public.progresso where usuario=%s', (eu(quem),)) or [(0, {})])[0]
def pesca(id, kg=1.0, moedas=10, xp=0):
    def f(d):
        q = d['album'].setdefault(id, {'qtd': 0, 'recorde': 0, 'dourado': False, 'top': []}); q['qtd'] += 1; q['recorde'] = max(q['recorde'], kg); q['top'] = sorted(q['top'] + [{'kg': kg, 'dia': '2026-12-25', 'cm': 20}], key=lambda x: -x['kg'])[:5]
        d['total'] += 1; d['moedas'] += moedas; d['conta']['moedas'] += moedas; d['conta']['lances'] += 1; d['xp'] += xp
    return f
def testador(d): d.update(licao=9, total=5, nivel=3, moedas=200, nome='Kenidy', brinde={'inicio': 1, 'pegos': []}, album={'lambari': {'qtd': 5, 'recorde': .05, 'dourado': False, 'top': []}}, roupa={**d.get('roupa', {}), 'chapeu': 'palha'}); d['conta']['lances'] = 9
soma = lambda d: (d['total'], d['moedas'], sum(q['qtd'] for q in d['album'].values()))
with sync_playwright() as pw:
    nav = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'])
    # testador antigo, com progresso só no celular
    A = Aparelho(nav); A.foto('1-entrada'); vale(A.p.locator('.forma').count() == 1 and not A.p.locator('.jogar').count(), 'sem conta: só a entrada, com a Apple'); vale(not S['pedidos'], 'nada vai ao servidor antes de entrar')
    A.mexe(testador); A.abrir(); A.entrar('cancela'); A.p.wait_for_timeout(700); vale(not A.p.locator('.erroConta:visible').count(), 'cancelar não mostra erro')
    S['fora'] = True; A.entrar(); espera(lambda: A.p.locator('.erroConta:visible').count(), 'servidor fora na primeira entrada: avisa'); vale(A.ud()['nivel'] == 3 and not (A.nuv() or {}).get('usuario'), 'e o progresso do celular fica'); S['fora'] = False
    S['perde'] = 2; A.entrar(); espera(lambda: linha()[0] >= 1 and A.p.locator('.erroConta:visible').count(), 'primeira gravação feita, resposta perdida'); S['perde'] = 0
    A.entrar(); espera(lambda: A.nuv()['usuario'] and A.nuv()['versao'] == linha()[0], 'tenta de novo e entra'); vale(soma(linha()[1]) == soma(A.ud()) and linha()[1]['total'] == 5, 'sem contar em dobro'); vale(not any(k in linha()[1] for k in ('som', 'avisos', 'volEfeitos')), 'ajustes do aparelho não sobem')
    A.p.wait_for_timeout(1500); A.foto('2-jogando')
    # segundo aparelho
    B = Aparelho(nav); B.entrar(); espera(lambda: B.p.evaluate('localStorage.reabriu') == '1' and B.ud()['total'] == 5, 'aparelho novo traz o progresso e reabre'); B.pronto(); B.foto('3-aparelho-novo'); vale(B.ud()['nome'] == 'Kenidy' and B.ud()['roupa']['chapeu'] == 'palha', 'com nome e roupa da conta')
    espera(lambda: B.nuv()['versao'] == linha()[0], 'e fica em dia'); vale(soma(linha()[1])[0] == 5, 'sem mudar o servidor')
    # os dois sem internet, cada um pescando; voltam em ordens diferentes
    S['fora'] = True; A.mexe(pesca('dourado', 9, 100)); B.mexe(lambda d: (pesca('pintado', 8, 50)(d), pesca('lambari', .09, 7)(d)))
    A.abrir(); A.p.wait_for_timeout(1500); vale(A.p.locator('.jogar').count() == 1 and A.p.get_by_text('Salvo no celular').count() == 1, 'sem servidor: abre na capa e avisa que está no celular'); A.foto('4-sem-internet'); A.p.locator('.jogar').click(); A.p.wait_for_timeout(1500); A.conta(); A.p.wait_for_timeout(400); vale(A.p.get_by_text('1 captura espera').count() == 1, 'conta mostra a captura por subir'); A.foto('5-conta-pendente'); A.fechar()
    S['fora'] = False; B.abrir(); espera(lambda: soma(linha()[1]) == (7, 257, 7), 'B volta primeiro e sobe o dele'); B.fechar()
    A.abrir(); espera(lambda: soma(linha()[1]) == (8, 357, 8) and soma(A.ud()) == (8, 357, 8), 'A volta depois: tudo somado, sem perguntar'); vale({'dourado', 'pintado', 'lambari'} == set(linha()[1]['album']) and linha()[1]['album']['lambari']['recorde'] == .09, 'álbum com os peixes dos dois')
    vale(banco('select count(*) from public.progresso_copias')[0][0] >= 1, 'antes de juntar, guardou cópia'); B.abrir(); espera(lambda: soma(B.ud()) == (8, 357, 8), 'B recebe a soma')
    # resposta perdida, com outro aparelho gravando em seguida
    B.pronto(); B.p.wait_for_timeout(1500); B.mexe(pesca('tilapia', 2, 5)); S['perde'] = 2; B.abrir(); espera(lambda: soma(linha()[1])[0] == 9 and S['perde'] < 2, 'B gravou, a resposta se perdeu'); B.p.wait_for_timeout(800); B.fechar(); S['perde'] = 0
    A.pronto(); A.mexe(pesca('dourado', 11, 20)); A.abrir(); espera(lambda: soma(linha()[1])[0] == 10 and soma(A.ud())[0] == 10, 'A grava por cima'); A.fechar()
    B.abrir(); espera(lambda: soma(B.ud()) == (10, 382, 10) and B.nuv()['versao'] == linha()[0], 'B volta: a captura dele conta uma vez só'); vale(soma(linha()[1]) == (10, 382, 10), 'e o servidor também')
    # no meio da pesca nada reabre
    B.p.wait_for_timeout(500); B.pronto(); B.p.locator('.jogar').click(); B.p.wait_for_timeout(1500); B.conta(); r0 = B.p.evaluate('localStorage.reabriu')
    A.mexe(pesca('dourado', 3, 1)); A.abrir(); espera(lambda: soma(linha()[1])[0] == 11, 'A pesca mais um'); A.fechar()
    B.p.evaluate('window.fisgueiPausa(true)'); B.p.evaluate('window.fisgueiPausa(false)'); B.p.wait_for_timeout(5000); vale(B.p.evaluate('localStorage.reabriu') == r0 and soma(B.ud())[0] == 10, 'com janela aberta, espera'); B.p.locator('#folha .fechar').click(); espera(lambda: soma(B.ud())[0] == 11, 'fechou a janela: entra o progresso novo')
    # sessão vencida
    B.pronto(); espera(lambda: B.p.evaluate('localStorage.chave') in S['renova'], 'a chave guardada é a que o servidor aceita'); S['renova'].pop(B.p.evaluate('localStorage.chave')); S['acesso'].clear(); B.fechar(); B.abrir(); espera(lambda: B.p.locator('.jogar').count() and B.p.get_by_text('Entre de novo').count(), 'sessão recusada: joga e avisa'); B.p.locator('.jogar').click(); B.p.wait_for_timeout(1500); B.conta(); B.p.wait_for_timeout(300); B.foto('6-expirou')
    B.entrar('bia'); espera(lambda: B.p.get_by_text('já é de outra conta').count(), 'entrar com outra conta não mistura'); vale(linha('bia')[0] == 0 and soma(B.ud())[0] == 11, 'nada mudou')
    B.entrar('ana'); espera(lambda: B.p.get_by_text('Tudo salvo').count() or B.p.get_by_text('Conferindo').count(), 'entra de novo na mesma conta')
    # começar do zero vale para os dois
    B.p.locator('#folha .fechar').click(); B.p.wait_for_timeout(1500); B.p.evaluate("document.querySelector('#btAjustes').click()"); B.linha('Começar do zero'); B.p.get_by_text('Apagar tudo', exact=True).click(); espera(lambda: linha()[1].get('recomeco') == 1 and linha()[1]['total'] == 0, 'começar do zero chega ao servidor')
    A.mexe(pesca('dourado', 5, 5)); A.abrir(); espera(lambda: A.ud()['total'] == 0 and A.ud().get('recomeco') == 1, 'o outro aparelho recomeça também, sem ressuscitar o álbum') if A.nuv() else None
    # sair com algo por subir, outra conta, apagar
    A.pronto(); A.p.wait_for_timeout(1500); A.mexe(lambda d: (d.update(licao=9), pesca('tilapia', 1, 40)(d))); A.abrir(); espera(lambda: linha()[1]['total'] == 1, 'A volta a pescar'); A.p.locator('.jogar').click(); A.p.wait_for_timeout(1800); A.conta(); A.linha('Sair da conta'); A.p.wait_for_timeout(300); A.foto('7-sair'); A.p.locator('.principal', has_text='Sair').click()
    espera(lambda: A.p.locator('.forma.apple').count() == 1 and A.ud()['total'] == 0 and not A.nuv(), 'sair limpa o aparelho e volta à entrada'); vale(A.p.evaluate('localStorage.chave') == '' and linha()[1]['total'] == 1, 'a chave some, a conta fica'); A.pronto()
    A.entrar('bia'); espera(lambda: linha('bia')[0] >= 1 and A.p.get_by_text('Seu nome no rio').count(), 'conta nova pede o nome'); A.foto('8-nome'); A.p.locator('.campo').fill('Bia'); A.p.get_by_text('Pescar', exact=True).last.click(); espera(lambda: linha('bia')[1].get('nome') == 'Bia', 'o nome sobe'); vale(linha('bia')[1]['total'] == 0, 'conta nova começa do zero')
    A.p.wait_for_timeout(500); A.conta(); A.linha('Apagar conta'); A.p.locator('.certeza input').check(); A.foto('9-apagar'); S['fora'] = True; A.p.locator('.perigoso').click(); espera(lambda: A.p.get_by_text('Não deu para apagar').count(), 'apagar sem servidor: avisa e nada muda'); vale(A.ud()['nome'] == 'Bia', 'o aparelho continua com a conta'); S['fora'] = False
    A.p.locator('.certeza input').check(); A.p.locator('.perigoso').click(); espera(lambda: A.p.locator('.forma.apple').count() == 1 and linha('bia')[0] == 0, 'apagar remove tudo e volta à entrada'); A.pronto()
    A.entrar('ana'); espera(lambda: A.ud()['total'] == 1, 'e dá para voltar com a primeira conta')
    vale(not A.erros and not B.erros, f'sem erros na página {A.erros + B.erros}')
shutil.rmtree(tmp)
