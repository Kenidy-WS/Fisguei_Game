#!/usr/bin/env python3
"""Teste da nuvem de ponta a ponta: o jogo de verdade em dois aparelhos simulados, um Supabase de mentira e um Postgres de verdade.
Precisa de: um banco vazio já com base.sql e a migração (PGHOST/PGPORT/PGUSER/PGDATABASE), playwright, psycopg2, npm ci em web/.
Uso: python3 supabase/testes/ponta_a_ponta.py [pasta para capturas]"""
import json, os, re, shutil, subprocess, sys, tempfile, threading, time, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import psycopg2
from playwright.sync_api import sync_playwright
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); FOTOS = sys.argv[1] if len(sys.argv) > 1 else None
S = {'renova': {}, 'acesso': {}, 'fora': False, 'perde': False, 'pedidos': []}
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
        self.manda(200, {'access_token': a, 'refresh_token': r, 'expires_in': 3600, 'user': {'id': u}})
    def atende(self):
        corpo = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or '{}'); S['pedidos'].append(self.path)
        if S['fora']: return self.manda(503, {})
        if self.headers.get('apikey') != 'chave-de-teste': return self.manda(401, {})
        if 'grant_type=id_token' in self.path:
            u = str(uuid.uuid5(uuid.NAMESPACE_DNS, corpo['id_token'])); assert corpo['nonce'] == 'segredo'
            banco('insert into auth.users values (%s) on conflict do nothing', (u,)); return self.sessao(u)
        if 'grant_type=refresh_token' in self.path:
            u = S['renova'].pop(corpo['refresh_token'], None); return self.sessao(u) if u else self.manda(400, {'error_code': 'refresh_token_not_found'})
        u = S['acesso'].get((self.headers.get('Authorization') or '')[7:])
        if not u: return self.manda(401, {'code': 'PGRST301'})
        try:
            if 'logout' in self.path: return self.manda(204)
            if 'guardar_progresso' in self.path:
                r = banco('select public.guardar_progresso(%s,%s,%s,%s)', (json.dumps(corpo['p_dados']), corpo['p_base'], corpo['p_aparelho'], corpo['p_trocar']), u)[0][0]
                if S['perde']: S['perde'] = False; return self.connection.close()
                return self.manda(200, r)
            if 'apagar_conta' in self.path: banco('select public.apagar_conta()', eu=u); return self.manda(204)
            campos = re.search(r'select=([\w,]+)', self.path)[1].split(',')
            return self.manda(200, [{k: v.isoformat() if hasattr(v, 'isoformat') else v for k, v in zip(campos, l)} for l in banco(f"select {','.join(campos)} from public.progresso", eu=u)])
        except psycopg2.Error as e: return self.manda(400, {'code': e.pgcode})
    do_GET = do_POST = atende
srv = ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
tmp = tempfile.mkdtemp(); web = f'{tmp}/web'; shutil.copytree(f'{RAIZ}/web', web, symlinks=True)
open(f'{web}/src/nuvem-config.js', 'w').write(f"export const URL_NUVEM = 'http://127.0.0.1:{srv.server_port}'; export const CHAVE_NUVEM = 'chave-de-teste';")
subprocess.run(['npm', 'run', 'build'], cwd=web, check=True, capture_output=True)
IPHONE = """window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 150); // menos quadros: a máquina de teste não tem placa de vídeo
(() => { const L = localStorage, conta = (r) => setTimeout(() => window.fisgueiConta(r), 20);
  if (!L.apar) L.apar = crypto.randomUUID ? crypto.randomUUID() : 'aparelho-' + Math.random(); if (L.ud) window.fisgueiSalvo = L.ud;
  window.webkit = { messageHandlers: { fisguei: { postMessage(m) {
    if (m.tipo === 'salvar') L.ud = m.dados; if (m.tipo === 'reabrir') { L.reabriu = +(L.reabriu || 0) + 1; location.reload(); }
    if (m.tipo === 'contaLer') conta({ de: m.tipo, chave: L.chave || '', aparelho: L.apar }); if (m.tipo === 'contaGuardar') L.chave = m.dados;
    if (m.tipo === 'contaApple') conta(L.quem === 'cancela' ? { de: m.tipo, erro: 'cancelou' } : { de: m.tipo, token: L.quem || 'ana', nonce: 'segredo' });
  } } } }; })();"""
def vale(ok, nome):
    print(('ok     ' if ok else 'FALHOU ') + nome, flush=True)
    if not ok: raise SystemExit(1)
def espera(fn, nome, s=25):
    t = time.time()
    while time.time() - t < s:
        try:
            if fn(): return vale(True, nome)
        except Exception: pass
        time.sleep(.25)
    vale(False, nome)
class Aparelho:
    def __init__(self, nav): self.c = nav.new_context(viewport={'width': 390, 'height': 844}); self.c.add_init_script(IPHONE); self.p = self.c.new_page(); self.erros = []; self.p.on('pageerror', lambda e: 'denied for this document' in str(e) or self.erros.append(str(e))); self.abrir()
    def abrir(self): self.p.goto(f'file://{web}/dist/index.html'); self.pronto()
    def pronto(self): self.p.wait_for_selector('.jogar', timeout=60000); self.p.wait_for_function("!document.querySelector('#abertura').classList.contains('carregando')", timeout=60000)
    def ud(self): return json.loads(self.p.evaluate('localStorage.ud || "{}"'))
    def jogou(self, **m):
        """Muda o progresso como se tivesse jogado, com o app fechado."""
        d = self.ud(); d.update(m); self.p.goto('about:blank')
        self.c.add_init_script(f"if (!sessionStorage.m{abs(hash(str(m)))}) {{ sessionStorage.m{abs(hash(str(m)))} = 1; localStorage.ud = {json.dumps(json.dumps(d))}; window.fisgueiSalvo = localStorage.ud; }}"); self.abrir()
    def comecar(self): self.p.locator('.jogar').click(timeout=60000); self.p.wait_for_timeout(1200)
    def conta(self): self.p.evaluate("document.querySelector('#btAjustes').click()"); self.p.locator('.linha', has_text='Conta e nuvem').or_(self.p.locator('.linha', has_text='Salvar na nuvem')).first.click()
    def tocar(self, t): self.p.get_by_text(t, exact=True).first.click()
    def foto(self, n):
        if FOTOS: self.p.wait_for_timeout(500); self.p.screenshot(path=f'{FOTOS}/{n}.png')
linha = lambda quem='ana': (banco('select versao, dados from public.progresso where usuario=%s', (str(uuid.uuid5(uuid.NAMESPACE_DNS, quem)),)) or [(0, {})])[0]
peixe = lambda kg: {'qtd': 1, 'recorde': kg, 'dourado': False, 'top': [{'kg': kg, 'dia': '2026-12-25', 'cm': 20}]}
base = dict(licao=9, total=5, nivel=3, moedas=200, album={'lambari': peixe(.05), 'tilapia': peixe(1.2)}, conviteNuvem=True, brinde={'inicio': 1, 'pegos': []})
with sync_playwright() as pw:
    nav = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'])
    A = Aparelho(nav); A.foto('1-abertura-novo')
    vale(A.p.get_by_text('Já tenho conta').count() == 1, 'jogador novo vê "Já tenho conta"'); vale(not S['pedidos'], 'visitante não fala com o servidor')
    A.jogou(**base); A.comecar(); A.conta(); A.foto('2-conta-convite')
    A.p.evaluate("localStorage.quem='cancela'"); A.tocar('Continuar com a Apple'); A.p.wait_for_timeout(500); vale(A.p.locator('.btApple').count() == 1 and not A.p.locator('.erroConta').count(), 'cancelar não mostra erro')
    A.p.evaluate("localStorage.quem='ana'"); A.tocar('Continuar com a Apple'); espera(lambda: linha()[0] == 1 and linha()[1]['nivel'] == 3, 'entrar envia o progresso')
    espera(lambda: A.p.get_by_text('Salvo na nuvem').count(), 'tela mostra que salvou'); A.foto('3-conta-salvo')
    vale(not any(k in linha()[1] for k in ('som', 'avisos', 'nuvem', 'volEfeitos')), 'ajustes do aparelho não sobem')
    # segundo aparelho, novo
    B = Aparelho(nav); B.tocar('Já tenho conta'); B.foto('4-ja-tenho-conta'); B.tocar('Continuar com a Apple')
    espera(lambda: B.ud().get('nivel') == 3 and B.ud()['nuvem']['marca'] and B.p.evaluate('localStorage.reabriu') == '1', 'aparelho novo recebe tudo e reabre'); B.pronto(); B.foto('5-aparelho-novo')
    B.p.wait_for_timeout(2500); vale(linha()[0] == 1, 'só baixar não grava de volta')
    # B joga; A, parado, recebe
    B.jogou(nivel=5, moedas=900); espera(lambda: linha()[0] == 2 and linha()[1]['nivel'] == 5, 'B jogou e enviou sozinho')
    A.abrir(); espera(lambda: A.ud()['nivel'] == 5 and A.ud()['nuvem']['versao'] == 2, 'A recebe o que B jogou')
    # os dois jogam separados
    A.pronto(); S['fora'] = True; A.jogou(nivel=6, moedas=1000, album={**A.ud()['album'], 'dourado': peixe(9)}); A.p.wait_for_timeout(1500); vale(A.ud()['nivel'] == 6, 'servidor fora do ar: o jogo segue')
    A.comecar(); A.conta(); A.foto('6-servidor-fora'); A.p.goto('about:blank'); S['fora'] = False # A fechado: senão ele reenvia sozinho antes de B
    B.jogou(nivel=7, moedas=50, album={**B.ud()['album'], 'pintado': peixe(8)}); espera(lambda: linha()[1]['nivel'] == 7, 'B envia o dele'); v = linha()[0]
    A.abrir(); A.p.wait_for_timeout(2000); vale(linha()[1]['nivel'] == 7 and A.ud()['nivel'] == 6, 'conflito: ninguém é sobrescrito'); A.comecar()
    espera(lambda: A.p.locator('.ladoNuvem').count() == 2, 'jogador escolhe'); A.foto('7-escolha')
    A.p.locator('#folha .fechar').click(); A.p.wait_for_timeout(1500); vale(linha()[0] == v and A.ud()['nivel'] == 6, 'fechar sem escolher não muda nada')
    A.conta(); A.tocar('Escolher agora'); espera(lambda: A.p.locator('.ladoNuvem').count() == 2, 'pergunta de novo pela tela da conta'); A.p.locator('.ladoNuvem').first.click()
    espera(lambda: linha()[1]['nivel'] == 6 and {'dourado', 'pintado'} <= set(linha()[1]['album']), 'vence o escolhido, álbuns somados')
    vale(banco('select count(*) from public.progresso_copias where (dados->>\'nivel\')=\'7\'')[0][0] == 1, 'o preterido virou cópia de segurança')
    B.abrir(); espera(lambda: B.ud()['nivel'] == 6, 'B acompanha a escolha')
    # resposta perdida
    B.pronto(); S['perde'] = True; v = linha()[0]; B.jogou(nivel=8); espera(lambda: linha()[0] == v + 1, 'gravou, mas a resposta se perdeu'); B.p.wait_for_timeout(500)
    B.abrir(); espera(lambda: B.ud()['nuvem']['versao'] == linha()[0] > v + 1, 'acerta sozinho, sem falso conflito')
    # sessão perdida, zerar, sair, outra conta, apagar
    A.abrir(); espera(lambda: A.ud()['nivel'] == 8, 'A atualizado'); A.pronto(); A.comecar(); A.conta(); A.p.evaluate("[...document.querySelectorAll('.linha')].find(e=>e.textContent.startsWith('Sair')).click()")
    espera(lambda: A.p.evaluate('localStorage.chave') == '' and A.p.locator('.btApple').count() == 1, 'sair limpa a chave'); vale(A.ud()['nivel'] == 8, 'sair mantém o progresso no aparelho')
    A.p.evaluate("localStorage.quem='bia'"); A.tocar('Continuar com a Apple'); espera(lambda: A.p.get_by_text('Conta nova').count(), 'outra conta: pergunta se leva o progresso'); vale(linha('bia')[0] == 0, 'nada foi enviado antes da resposta'); A.foto('8-outra-conta')
    A.p.locator('.ladoNuvem').last.click(); espera(lambda: linha('bia')[0] == 1 and linha('bia')[1]['nivel'] == 1, 'conta nova começa do zero'); vale(linha()[1]['nivel'] == 8, 'a conta anterior ficou intacta')
    S['renova'].clear(); B.abrir(); B.comecar(); B.conta(); espera(lambda: B.p.get_by_text('Entre de novo').count(), 'sessão vencida avisa'); vale(B.ud()['nivel'] == 8, 'e não perde nada')
    B.tocar('Continuar com a Apple'); espera(lambda: B.p.get_by_text('Salvo na nuvem').count(), 'entra de novo sem perguntas')
    B.p.evaluate("[...document.querySelectorAll('.linha')].find(e=>e.textContent.startsWith('Apagar conta')).click()"); B.foto('9-apagar'); B.p.locator('.principal').click()
    espera(lambda: B.p.get_by_text('Conta apagada').count() and linha()[0] == 0, 'apagar remove a conta e a nuvem'); vale(B.ud()['nivel'] == 8 and B.ud()['nuvem'] is None, 'e mantém o progresso do aparelho')
    vale(not A.erros and not B.erros, f'sem erros na página {A.erros + B.erros}')
shutil.rmtree(tmp)
