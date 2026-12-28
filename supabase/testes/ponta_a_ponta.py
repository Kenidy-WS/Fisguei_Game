#!/usr/bin/env python3
"""Teste da nuvem de ponta a ponta: o jogo de verdade em aparelhos simulados, um Supabase de mentira e um Postgres de verdade.
Precisa de: um banco vazio já com base.sql e as migrações (PGHOST/PGPORT/PGUSER/PGDATABASE), playwright, psycopg2, npm ci em web/.
Mais fácil: supabase/testes/rodar.sh 1, 2 ou 3 prepara tudo.
Uso: python3 supabase/testes/ponta_a_ponta.py [pasta para capturas]. PARTE=1 (progresso) ou PARTE=2 (hora, formas de entrar, presentes) roda só uma. PARTE=3: amigos."""
import json, os, re, shutil, subprocess, sys, tempfile, threading, time, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import psycopg2
from playwright.sync_api import sync_playwright, Locator
# sem placa de vídeo os botões nunca "param quietos" para o Playwright: o toque vai direto ao elemento (espera aparecer e estar habilitado)
def _toque(l, **k):
    l.wait_for(state='visible', timeout=30000)
    for _ in range(120):
        if l.is_enabled(): break
        time.sleep(.25)
    l.evaluate('(e) => e.click()')
Locator.click = _toque
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); FOTOS = sys.argv[1] if len(sys.argv) > 1 else None
S = {'renova': {}, 'acesso': {}, 'fora': False, 'perde': 0, 'pedidos': [], 'externas': {'apple': True, 'google': False, 'email': False}, 'ident': {}, 'correio': [], 'hora': 0}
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
        for a, b in (('Access-Control-Allow-Origin', '*'), ('Access-Control-Allow-Headers', 'apikey,authorization,content-type'), ('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE'), ('Content-Type', 'application/json')): self.send_header(a, b)
        self.end_headers()
        if j is not None: self.wfile.write(json.dumps(j).encode())
    do_OPTIONS = lambda self: self.manda(200)
    def pessoa(self, u): I = S['ident'].setdefault(u, {}); return {'id': u, 'email': next(iter([v for v in I.values() if v]), ''), 'email_confirmed_at': 'sim', 'app_metadata': {'providers': list(I)}, 'identities': [{'provider': k, 'identity_id': f'{k}-{u}'} for k in I]}
    def sessao(self, u):
        a, r = uuid.uuid4().hex, uuid.uuid4().hex; S['acesso'][a] = u; S['renova'][r] = u
        self.manda(200, {'access_token': a, 'refresh_token': r, 'expires_in': 3600, 'user': self.pessoa(u)})
    def atende(self):
        corpo = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or '{}'); S['pedidos'].append(self.path)
        if S['fora']: return self.connection.close() # sem internet
        if self.headers.get('apikey') != 'chave-de-teste': return self.manda(401, {})
        if 'grant_type=id_token' in self.path:
            assert corpo['nonce'] == 'segredo'; forma, email = corpo['provider'], corpo['id_token'] + ('@privaterelay.appleid.com' if corpo['provider'] == 'apple' else '@gmail.com')
            dono = next((k for k, I in S['ident'].items() if I.get(forma) == email), None)
            if corpo.get('link_identity'):
                u = S['acesso'][self.headers['Authorization'][7:]]
                if dono: return self.manda(422, {'error_code': 'identity_already_exists'})
            else: u = dono or next((k for k, I in S['ident'].items() if email in I.values()), None) or eu(corpo['id_token'])
            S['ident'].setdefault(u, {})[forma] = email
            banco('insert into auth.users values (%s) on conflict do nothing', (u,)); return self.sessao(u)
        if self.path == '/auth/v1/settings': return self.manda(200, {'external': S['externas']})
        if 'hora_do_servidor' in self.path: return self.manda(200, int(time.time() * 1000) + S['hora'])
        if 'situacao_do_jogo' in self.path: return self.manda(200, banco('select public.situacao_do_jogo()')[0][0])
        if self.path == '/auth/v1/otp':
            if corpo['email'].startswith('cheio'): return self.manda(429, {'error_code': 'over_email_send_rate_limit', 'msg': 'For security purposes, you can only request this after 37 seconds.'})
            S['correio'].append((corpo['email'], '123456', None)); return self.manda(200, {})
        if self.path == '/auth/v1/verify':
            q = next((m for m in reversed(S['correio']) if m[0] == corpo['email']), None)
            if not q or q[1] != corpo['token'] or (corpo['type'] == 'email_change') != bool(q[2]): return self.manda(403, {'error_code': 'otp_expired', 'msg': 'Token has expired or is invalid'})
            S['correio'].remove(q); u = q[2] or next((k for k, I in S['ident'].items() if corpo['email'] in I.values()), None) or eu(corpo['email'])
            if q[2] or not S['ident'].get(u): S['ident'].setdefault(u, {})['email'] = corpo['email']
            banco('insert into auth.users values (%s) on conflict do nothing', (u,)); return self.sessao(u)
        if 'grant_type=refresh_token' in self.path:
            u = S['renova'].pop(corpo['refresh_token'], None); return self.sessao(u) if u else self.manda(400, {'error_code': 'refresh_token_not_found'})
        u = S['acesso'].get((self.headers.get('Authorization') or '')[7:])
        if not u: return self.manda(401, {'code': 'PGRST301'})
        try:
            if 'logout' in self.path: return self.manda(204)
            if '/user/identities/' in self.path:
                if len(S['ident'][u]) < 2: return self.manda(422, {'error_code': 'single_identity_not_deletable'})
                S['ident'][u].pop(self.path.split('/')[-1].split('-')[0]); return self.manda(200, {})
            if self.path == '/auth/v1/user':
                if self.command == 'PUT':
                    if any(corpo['email'] in I.values() for I in S['ident'].values()): return self.manda(422, {'error_code': 'email_exists'})
                    S['correio'].append((corpo['email'], '654321', u))
                return self.manda(200, self.pessoa(u))
            for f, a in (('meus_presentes', ()), ('receber_presente', ('p_id',)), ('resgatar_codigo', ('p_codigo',)), ('meus_amigos', ()), ('pedir_amizade', ('p_codigo',)), ('responder_amizade', ('p_id', 'p_aceita')), ('enviar_marca', ('p_regiao', 'p_peixe', 'p_kg', 'p_semana')), ('classificacao', ('p_regiao',)), ('remover_amigo', ('p_id',)), ('bloquear_jogador', ('p_id',)), ('desbloquear_jogador', ('p_id',)), ('denunciar_jogador', ('p_id', 'p_motivo')), ('perfil_do_amigo', ('p_id',)), ('meu_nome', ()), ('definir_nome', ('p_nome',)), ('marcar_presenca', ()), ('definir_mostrar_online', ('p',))):
                if S.get('semAmigos') and f in self.path and 'ami' in f: return self.manda(404, {'code': 'PGRST202'})
                if f in self.path:
                    v = banco(f"select public.{f}({','.join(['%s' + ('::uuid' if x == 'p_id' else '') for x in a])})", [corpo[x] for x in a], u)[0][0]
                    if S['perde']: S['perde'] -= 1; return self.connection.close()
                    return self.manda(200, v)
            if 'guardar_progresso' in self.path:
                r = banco('select public.guardar_progresso(%s,%s,%s,%s)', (json.dumps(corpo['p_dados']), corpo['p_base'], corpo['p_aparelho'], corpo['p_copiar']), u)[0][0]
                if S['perde']: S['perde'] -= 1; return self.connection.close() # gravou, mas a resposta não chega
                return self.manda(200, r)
            if 'apagar_conta' in self.path: banco('select public.apagar_conta()', eu=u); return self.manda(204)
            campos = re.search(r'select=([\w,]+)', self.path)[1].split(',')
            return self.manda(200, [dict(zip(campos, l)) for l in banco(f"select {','.join(campos)} from public.progresso", eu=u)])
        except psycopg2.Error as e: return self.manda(400, {'code': e.pgcode})
    do_GET = do_POST = do_PUT = do_DELETE = atende
eu = lambda quem: str(uuid.uuid5(uuid.NAMESPACE_DNS, quem))
srv = ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
tmp = tempfile.mkdtemp(); web = f'{tmp}/web'; shutil.copytree(f'{RAIZ}/web', web, symlinks=True)
open(f'{web}/src/nuvem-config.js', 'w').write(f"export const URL_NUVEM = 'http://127.0.0.1:{srv.server_port}'; export const CHAVE_NUVEM = 'chave-de-teste'; export const ID_GOOGLE = 'teste.apps.googleusercontent.com';")
def ligar(arquivo, antes, depois):
    """Duas linhas que são do Chat Jogo. Enquanto ele não as põe no código, o teste põe na cópia."""
    t = open(f'{web}/src/{arquivo}').read()
    if depois not in t: assert antes in t, f'{arquivo}: mudou, rever {antes}'; open(f'{web}/src/{arquivo}', 'w').write(t.replace(antes, depois, 1))
ligar('ui.js', '...telas.atalhoConta(),', '...telas.atalhoConta(), ...telas.atalhoPresentes(),')
ligar('main.js', 'mudou: () => ui.contaMudou() });', 'mudou: () => ui.contaMudou(), virou: () => { recado = renovarMissoes() || recado; } });')
subprocess.run(['npm', 'run', 'build'], cwd=web, check=True, capture_output=True)
IPHONE = """(() => { const D = Date, real = D.now.bind(D), L = localStorage, salto = () => +(L.salto || 0); D.now = () => real() + salto(); // data do aparelho mexida: localStorage.salto
  window.Date = new Proxy(D, { construct: (T, a) => (a.length ? new T(...a) : new T(D.now())), apply: () => new D(D.now()).toString() });
  window.lerContador = () => { window.fisgueiContinuo = { c: real() - 1.7e12, d: D.now() }; }; window.lerContador(); })();
window.__semDesenho = __SEM__; // o 3D só é desenhado quando há capturas a tirar
window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 150); // menos quadros: a máquina de teste não tem placa de vídeo
(() => { const L = localStorage, conta = (r) => setTimeout(() => window.fisgueiConta(r), 20);
  if (!L.apar) L.apar = 'aparelho-' + Math.random(); if (L.ud) window.fisgueiSalvo = L.ud; if (L.nuv) window.fisgueiNuvem = L.nuv;
  window.webkit = { messageHandlers: { fisguei: { postMessage(m) {
    if (m.tipo === 'salvar') L.ud = m.dados; if (m.tipo === 'nuvemGuardar') L.nuv = m.dados; if (m.tipo === 'reabrir') { L.reabriu = +(L.reabriu || 0) + 1; location.reload(); }
    if (m.tipo === 'contaLer') conta({ de: m.tipo, chave: L.chave || '', aparelho: L.apar }); if (m.tipo === 'contaGuardar') L.chave = m.dados;
    if (m.tipo === 'contaApple' || m.tipo === 'contaGoogle') conta(L.quem === 'cancela' ? { de: m.tipo, erro: 'cancelou' } : { de: m.tipo, token: L.quem || 'ana', nonce: 'segredo' });
  } } } }; })();"""
def vale(ok, nome):
    print(('ok     ' if ok else 'FALHOU ') + nome, flush=True)
    if not ok: raise SystemExit(1)
def espera(fn, nome, s=90):
    t = time.time()
    while time.time() - t < s:
        try:
            if fn(): return vale(True, nome) if nome else None
        except Exception: pass
        time.sleep(.25)
    vale(False, nome or 'espera')
class Aparelho:
    vez = 0
    def __init__(self, nav): self.c = nav.new_context(viewport={'width': 390, 'height': 844}); self.c.add_init_script(IPHONE.replace('__SEM__', 'false' if FOTOS else 'true')); self.p = self.c.new_page(); self.erros = []; self.p.on('pageerror', lambda e: 'denied for this document' in str(e) or self.erros.append(str(e))); self.abrir()
    def abrir(self): self.p.goto(f'file://{web}/dist/index.html'); self.pronto()
    def fechar(self): self.u = self.ud(); self.p.goto('about:blank')
    def pronto(self):
        self.p.wait_for_selector('.naPlaca, .forma, button:has-text("Já tenho uma conta")', timeout=180000)
        ja = self.p.get_by_role('button', name='Já tenho uma conta') # sem conta, o jogo começa direto no tutorial
        if ja.count() and ja.first.is_visible(): ja.first.click(); self.p.wait_for_selector('.forma', timeout=30000)
        self.p.wait_for_function("!document.querySelector('#abertura').classList.contains('carregando')", timeout=180000)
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
    def entrar(self, quem='ana'):
        self.p.evaluate(f"localStorage.quem='{quem}'")
        if not self.p.locator('.forma.apple').count(): # quem já jogou sem conta entra pelos Ajustes
            self.ajustes(); self.p.evaluate("document.querySelector('button.donoConta').click()"); self.p.wait_for_selector('.forma.apple', state='attached', timeout=30000); self.p.evaluate("document.querySelector('.forma.apple').click()"); return
        self.p.locator('.forma.apple').click()
    def ajustes(self): self.p.evaluate("document.querySelector('#btAjustes').click()"); self.p.wait_for_timeout(350)
    def conta(self): self.p.evaluate("document.querySelector('#btAjustes').click()"); self.p.locator('button.donoConta').click()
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
def parte1(nav):
    # testador antigo, com progresso só no celular
    A = Aparelho(nav); A.foto('1-entrada'); vale(A.p.locator('.forma').count() == 1 and not A.p.locator('.naPlaca').count(), 'sem conta: só a entrada, com a Apple'); vale(all('hora_do_servidor' in q or 'situacao_do_jogo' in q or q.endswith('/settings') for q in S['pedidos']), 'antes de entrar, só pergunta a hora e as formas de entrar')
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
    A.abrir(); A.p.wait_for_timeout(1500); vale(A.p.locator('.naPlaca').count() == 1 and A.p.evaluate('__fisguei.nuvem.situacao()') not in ('salvo', 'conferindo', 'expirou'), 'sem servidor: abre na capa e segue no celular'); A.foto('4-sem-internet'); A.p.locator('.naPlaca').click(); A.p.wait_for_timeout(1500); A.conta(); A.p.wait_for_timeout(400); vale(A.p.get_by_text('1 captura será enviada').count() == 1, 'conta mostra a captura por subir'); A.foto('5-conta-pendente'); A.fechar()
    S['fora'] = False; B.abrir(); espera(lambda: soma(linha()[1]) == (7, 257, 7), 'B volta primeiro e sobe o dele'); B.fechar()
    A.abrir(); espera(lambda: soma(linha()[1]) == (8, 357, 8) and soma(A.ud()) == (8, 357, 8), 'A volta depois: tudo somado, sem perguntar'); vale({'dourado', 'pintado', 'lambari'} == set(linha()[1]['album']) and linha()[1]['album']['lambari']['recorde'] == .09, 'álbum com os peixes dos dois')
    vale(banco('select count(*) from public.progresso_copias')[0][0] >= 1, 'antes de juntar, guardou cópia'); B.abrir(); espera(lambda: soma(B.ud()) == (8, 357, 8), 'B recebe a soma')
    # resposta perdida, com outro aparelho gravando em seguida
    B.pronto(); B.p.wait_for_timeout(1500); B.mexe(pesca('tilapia', 2, 5)); S['perde'] = 2; B.abrir(); espera(lambda: soma(linha()[1])[0] == 9 and S['perde'] < 2, 'B gravou, a resposta se perdeu'); B.p.wait_for_timeout(800); B.fechar(); S['perde'] = 0
    A.pronto(); A.mexe(pesca('dourado', 11, 20)); A.abrir(); espera(lambda: soma(linha()[1])[0] == 10 and soma(A.ud())[0] == 10, 'A grava por cima'); A.fechar()
    B.abrir(); espera(lambda: soma(B.ud()) == (10, 382, 10) and B.nuv()['versao'] == linha()[0], 'B volta: a captura dele conta uma vez só'); vale(soma(linha()[1]) == (10, 382, 10), 'e o servidor também')
    # no meio da pesca nada reabre
    B.p.wait_for_timeout(500); B.pronto(); B.p.locator('.naPlaca').click(); B.p.wait_for_timeout(1500); B.conta(); r0 = B.p.evaluate('localStorage.reabriu')
    A.mexe(pesca('dourado', 3, 1)); A.abrir(); espera(lambda: soma(linha()[1])[0] == 11, 'A pesca mais um'); A.fechar()
    B.p.evaluate('window.fisgueiPausa(true)'); B.p.evaluate('window.fisgueiPausa(false)'); B.p.wait_for_timeout(5000); vale(B.p.evaluate('localStorage.reabriu') == r0 and soma(B.ud())[0] == 10, 'com janela aberta, espera'); B.p.locator('#folha .fechar').click(); espera(lambda: soma(B.ud())[0] == 11, 'fechou a janela: entra o progresso novo')
    # sessão vencida
    B.pronto(); espera(lambda: B.p.evaluate('localStorage.chave') in S['renova'], 'a chave guardada é a que o servidor aceita'); S['renova'].pop(B.p.evaluate('localStorage.chave')); S['acesso'].clear(); B.fechar(); B.abrir(); espera(lambda: B.p.locator('.naPlaca').count() and B.p.evaluate('__fisguei.nuvem.situacao()') == 'expirou', 'sessão recusada: continua jogando'); B.p.locator('.naPlaca').click(); B.p.wait_for_timeout(1500); B.conta(); B.p.wait_for_timeout(300); B.foto('6-expirou')
    B.entrar('bia'); espera(lambda: B.p.get_by_text('vinculado a outra conta').count(), 'entrar com outra conta não mistura'); vale(linha('bia')[0] == 0 and soma(B.ud())[0] == 11, 'nada mudou')
    B.entrar('ana'); espera(lambda: B.p.get_by_text('Salvo', exact=True).count() or B.p.get_by_text('Sincronizando').count(), 'entra de novo na mesma conta')
    # sair com algo por subir, outra conta, apagar
    antes = linha()[1]['total']; A.fechar(); A.abrir(); A.p.wait_for_timeout(2500); A.pronto(); A.mexe(lambda d: (d.update(licao=9), pesca('tilapia', 1, 40)(d))); A.abrir(); espera(lambda: linha()[1]['total'] == antes + 1, 'A volta a pescar'); A.p.locator('.naPlaca').click(); A.p.wait_for_timeout(1800); A.p.evaluate("document.querySelector('#btAjustes').click()"); A.p.evaluate("document.querySelector('button.donoConta').click()"); A.p.wait_for_timeout(500); A.p.evaluate("[...document.querySelectorAll('#folha button')].find((e) => e.textContent.includes('Sair ou trocar de conta')).click()"); A.p.wait_for_timeout(300); A.foto('7-sair'); A.p.locator('.principal', has_text='Sair').click()
    espera(lambda: A.ud().get('total', 0) == 0 and not A.nuv(), 'sair limpa o aparelho'); A.pronto(); vale(A.p.locator('.forma.apple').count() == 1, 'volta à entrada'); vale(A.p.evaluate('localStorage.chave') == '' and linha()[1]['total'] == antes + 1, 'a chave some, a conta fica'); A.pronto()
    A.entrar('bia'); espera(lambda: linha('bia')[0] >= 1 and A.p.get_by_text('Como quer ser chamado?').count(), 'conta nova pede o nome'); A.foto('8-nome'); A.p.locator('.campo').fill('Bia'); A.p.get_by_text('Começar', exact=True).click(); espera(lambda: linha('bia')[1].get('nome') == 'Bia', 'o nome sobe'); vale(linha('bia')[1]['total'] == 0, 'conta nova começa do zero')
    # apagar não tem botão (decisão do Kenidy, volta antes da loja): testa a função
    A.p.wait_for_timeout(500); vale(A.p.get_by_text('Apagar').count() == 0, 'nenhuma opção de apagar à vista'); S['fora'] = True; vale(A.p.evaluate('__fisguei.nuvem.apagar()') is False and A.ud()['nome'] == 'Bia', 'apagar sem servidor: nada muda'); S['fora'] = False
    A.p.evaluate('void __fisguei.nuvem.apagar()'); espera(lambda: linha('bia')[0] == 0 and not A.nuv(), 'apagar remove tudo'); A.pronto(); vale(A.p.locator('.forma.apple').count() == 1, 'volta à entrada')
    # este aparelho saiu da conta: o que ganhar jogando sem ela não soma moedas de novo, o peixe soma
    moedas = linha()[1]['moedas']; A.mexe(lambda d: (d.update(licao=9), pesca('tilapia', 1, 999)(d))); A.abrir()
    A.entrar('ana'); espera(lambda: A.ud()['total'] == antes + 2 and linha()[1]['total'] == antes + 2, 'e dá para voltar com a primeira conta'); vale(linha()[1]['moedas'] == moedas == A.ud()['moedas'], 'sem somar as moedas do jogo sem conta')
    nomes_e_avisos(A)
    vale(not A.erros and not B.erros, f'sem erros na página {A.erros + B.erros}')

def nomes_e_avisos(A):
    nv = lambda e: A.p.evaluate(f'async () => await window.__fisguei.nuvem.{e}')
    estado = lambda k: A.p.evaluate(f'window.__fisguei.estado.{k}')
    A.abrir(); espera(lambda: nv('nome.situacao()')['nome'] == 'Kenidy' and nv('situacao()') == 'salvo', 'nome registrado chega ao aparelho')
    r = nv("nome.definir('Remanso')"); vale(r == {'erro': 'moedas', 'custo': 3000} and estado('nome') == 'Kenidy', f'sem moedas não troca {r}')
    A.mexe(pesca('pacu', 2, 5000)); A.abrir(); espera(lambda: nv('situacao()') == 'salvo' and linha()[1]['moedas'] == A.ud()['moedas'], 'moedas no servidor')
    antes, vezes = estado('moedas'), A.p.evaluate('localStorage.reabriu || 0')
    r = nv("nome.definir('Remanso')"); A.p.wait_for_timeout(1500)
    vale(r == {'ok': True, 'nome': 'Remanso', 'cobrado': 3000} and estado('nome') == 'Remanso' and estado('moedas') == antes - 3000, f'troca paga aparece na hora {r}')
    vale(linha()[1]['moedas'] == antes - 3000 and linha()[1]['nome'] == 'Remanso' and A.p.evaluate('localStorage.reabriu || 0') == vezes and A.nuv()['versao'] == linha()[0], 'igual no servidor, sem reabrir')
    A.mexe(pesca('piau', 1, 4000)); A.abrir(); espera(lambda: nv('situacao()') == 'salvo' and linha()[1]['moedas'] == A.ud()['moedas'], 'ganha mais moedas')
    antes = estado('moedas'); S['perde'] = 1; r = nv("nome.definir('Cacique')"); vale(r == {'erro': 'semInternet'}, f'resposta perdida {r}'); S['perde'] = 0
    nv('agora()'); A.p.wait_for_timeout(4000); A.pronto()
    espera(lambda: A.ud()['nome'] == 'Cacique' and A.ud()['moedas'] == antes - 3000 == linha()[1]['moedas'], 'o acerto seguinte traz nome e cobrança, uma vez só')
    r = nv("nome.definir('Cacique')"); vale(r['ok'] and r['cobrado'] == 0 and linha()[1]['moedas'] == antes - 3000, 'repetir não cobra')
    vale(nv("aviso.precisaAtualizar('0.27.0')") is False and nv('aviso.manutencao()') is None, 'sem aviso')
    banco("update public.ajustes_do_jogo set versao_minima='0.28.0', manutencao_em=now() + interval '15 minutes'")
    nv('aviso.consultar()'); vale(nv("aviso.precisaAtualizar('0.27.0')") and not nv("aviso.precisaAtualizar('0.28.0')") and nv('aviso.manutencao()') == 15, 'versão mínima e manutenção chegam')
    S['fora'] = True; nv('aviso.consultar()'); vale(nv('aviso.manutencao()') == 15, 'sem resposta, mantém o aviso'); S['fora'] = False
    banco('update public.ajustes_do_jogo set versao_minima=null, manutencao_em=null'); nv('aviso.consultar()'); vale(nv('aviso.manutencao()') is None and not nv("aviso.precisaAtualizar('0.27.0')"), 'desligado pelo painel')

def parte2(nav):
    # e-mail e Google aparecem sozinhos quando são ligados no servidor
    S['ident'].clear(); C = Aparelho(nav); C.p.wait_for_timeout(800); vale(C.p.locator('.forma').count() == 1, 'servidor só com a Apple: um botão')
    S['externas'].update(google=True, email=True); C.abrir(); espera(lambda: C.p.locator('.forma').count() == 3, 'ligou no servidor: três botões, sem versão nova'); C.foto('20-tres-formas')
    # entrar com e-mail
    C.p.locator('.forma.email').click(); C.p.locator('.campo').fill('cheio@x.com'); C.p.locator('.principal').click(); espera(lambda: C.p.get_by_text('Aguarde 37 segundos').count(), 'limite do servidor: diz quanto falta')
    C.p.locator('.campo').fill('Zeca@Rio.com '); C.p.locator('.principal').click(); espera(lambda: C.p.locator('.codigo').count() == 1, 'código enviado'); vale(S['correio'][-1][0] == 'zeca@rio.com', 'endereço limpo'); C.foto('21-codigo')
    C.p.locator('.codigo').fill('999999'); espera(lambda: C.p.get_by_text('Código incorreto').count(), 'código errado avisa'); C.p.locator('.codigo').fill('123456')
    espera(lambda: C.p.get_by_text('Como quer ser chamado').count() and linha('zeca@rio.com')[0] >= 1, 'código certo: conta nova pede o nome'); C.p.locator('.campo').fill('Zeca'); C.p.get_by_text('Começar', exact=True).click(); C.p.wait_for_timeout(2500)
    u = eu('zeca@rio.com'); nuvem = lambda e: C.p.evaluate('async (e) => await eval(e)(window.__fisguei.nuvem)', e)
    # vincular, recusar o que é de outro, desvincular
    vale(nuvem('(n) => n.desligar("email")') == {'erro': 'ultima'}, 'a última forma não sai'); C.p.evaluate("localStorage.quem='zeca'"); C.p.keyboard.press('Escape'); C.conta(); C.foto('22-conta-email')
    C.p.get_by_label('Vincular Google', exact=True).click(); espera(lambda: C.p.get_by_label('Desvincular Google', exact=True).count() == 1, 'vincula o Google'); vale(set(S['ident'][u]) == {'email', 'google'}, 'na mesma conta')
    S['ident']['outra'] = {'apple': 'zeca@privaterelay.appleid.com'}; C.p.get_by_label('Vincular Apple', exact=True).click(); espera(lambda: C.p.get_by_text('já está vinculado a outra conta').count(), 'Apple de outra conta é recusada'); vale('apple' not in S['ident'][u], 'nada se fundiu'); C.foto('23-em-uso')
    C.p.get_by_label('Desvincular E-mail', exact=True).click(); espera(lambda: C.p.get_by_label('Vincular E-mail', exact=True).count() == 1 or C.p.locator('.vinculado').count() == 2, 'desvincula o e-mail'); vale(set(S['ident'][u]) == {'google'}, 'só o Google fica')
    vale(nuvem('(n) => n.formas()')['email'] == 'junto', 'o e-mail do Google também serve para entrar')
    # vincular e-mail numa conta que oculta o endereço
    S['ident'][u] = {'apple': 'novo@privaterelay.appleid.com'}; C.abrir(); espera(lambda: nuvem('(n) => n.formas()') == {'apple': True, 'google': False, 'email': False}, 'conta com e-mail oculto'); C.p.locator('.naPlaca').click(); C.p.wait_for_timeout(1800); C.conta()
    C.p.get_by_label('Vincular E-mail', exact=True).click(); C.p.wait_for_timeout(400); C.p.locator('.campo').fill('zeca@casa.com'); C.foto('24-vincular-email'); C.p.locator('.principal').click(); espera(lambda: C.p.locator('.codigo').count() == 1, 'manda código para vincular'); C.p.wait_for_timeout(400); C.foto('25-codigo-na-conta'); C.p.locator('.codigo').fill('654321')
    espera(lambda: S['ident'][u].get('email') == 'zeca@casa.com' and C.p.get_by_label('Desvincular E-mail', exact=True).count() == 1, 'vincula o e-mail')
    # sessão vencida, voltar pelo e-mail
    S['ident'][u] = {'email': 'zeca@casa.com'}; C.mexe(pesca('lambari', .05)); C.abrir(); espera(lambda: C.p.evaluate('localStorage.chave') in S['renova'] and linha('zeca@rio.com')[1]['total'] == 1, 'pescou e subiu'); S['renova'].clear(); S['acesso'].clear(); C.abrir(); espera(lambda: C.p.evaluate('__fisguei.nuvem.situacao()') == 'expirou', 'sessão recusada'); C.p.locator('.naPlaca').click(); C.p.wait_for_timeout(1500); C.conta()
    C.p.locator('.forma.email').click(); C.p.wait_for_timeout(300); C.p.locator('.campo').fill('zeca@casa.com'); C.p.locator('.principal').click(); espera(lambda: C.p.locator('.codigo').count() == 1, 'pede código para voltar'); C.p.locator('.codigo').fill('123456'); espera(lambda: nuvem('(n) => n.situacao()') in ('salvo', 'conferindo'), 'volta à conta pelo e-mail'); vale(C.ud()['nome'] == 'Zeca', 'com o progresso no lugar')
    # presentes
    banco("insert into public.presentes (id, titulo, mensagem, premio, para_todos) values ('00000000-0000-0000-0002-000000000001', 'Presente de Natal', 'Boas festas e boa pescaria!', '{\"moedas\":300,\"isca\":\"especial\",\"qtd\":5,\"item\":[\"chapeu\",\"gorro\"]}', true), ('00000000-0000-0000-0002-000000000002', 'Do canal', '', '{\"moedas\":50}', false), ('00000000-0000-0000-0002-000000000003', 'Do futuro', '', '{\"item\":[\"chapeu\",\"inexistente\"]}', false)")
    banco("insert into public.codigos (codigo, presente) values ('PESCA2026', '00000000-0000-0000-0002-000000000002'), ('NOVO', '00000000-0000-0000-0002-000000000003')")
    m0 = C.ud()['moedas']; C.p.locator('#folha .fechar').click(); C.p.wait_for_timeout(600); C.ajustes(); C.foto('26-ajustes'); C.linha('Presentes'); espera(lambda: C.p.locator('.cartaoPresente').count() == 1, 'presente do painel aparece no jogo'); C.p.wait_for_timeout(400); C.foto('27-presentes')
    C.p.locator('.cartaoPresente .menor').click(); espera(lambda: C.p.get_by_text('Presente recebido').count(), 'recebe'); C.p.wait_for_timeout(700); C.foto('28-ganhou'); d = C.ud(); vale(d['moedas'] == m0 + 300 and d['iscas']['especial'] == 5 and 'chapeu:gorro' in d['guardaRoupa'], 'moedas, iscas e roupa no progresso')
    C.p.get_by_text('Continuar', exact=True).click(); C.p.wait_for_timeout(500); vale(C.p.locator('.cartaoPresente').count() == 0, 'uma vez só')
    resgata = lambda t: (C.p.locator('.resgate .campo').fill(t), C.p.locator('.resgate .principal').click())
    resgata('nada'); espera(lambda: C.p.get_by_text('Código não encontrado').count(), 'código que não existe')
    S['perde'] = 9; resgata('pesca-2026'); espera(lambda: C.p.get_by_text('Conecte-se à internet').count(), 'resgatou, mas a resposta se perdeu'); S['perde'] = 0; vale(C.ud()['moedas'] == m0 + 300, 'ainda não entregue')
    resgata('PESCA2026'); espera(lambda: C.ud()['moedas'] == m0 + 350, 'tenta de novo e recebe'); C.p.get_by_text('Continuar', exact=True).click(); C.p.wait_for_timeout(500)
    resgata('pesca2026'); espera(lambda: C.p.get_by_text('já resgatou').count(), 'segunda vez é recusada'); vale(C.ud()['moedas'] == m0 + 350, 'sem moeda a mais'); C.foto('29-ja-resgatou')
    resgata('NOVO'); espera(lambda: C.p.get_by_text('Atualize o jogo').count(), 'item que esta versão não tem: fica guardado')
    espera(lambda: linha('zeca@rio.com')[1].get('moedas') == m0 + 350, 'subiu com o progresso')
    # outro aparelho com a mesma conta não recebe de novo
    E = Aparelho(nav); E.p.wait_for_timeout(600); E.p.locator('.forma.email').click(); E.p.locator('.campo').fill('zeca@casa.com'); E.p.locator('.principal').click(); espera(lambda: E.p.locator('.codigo').count() == 1, None); E.p.locator('.codigo').fill('123456'); espera(lambda: E.ud()['moedas'] == m0 + 350, 'outro aparelho traz tudo'); E.pronto(); E.p.wait_for_timeout(2500); vale(E.ud()['moedas'] == m0 + 350 and E.ud()['iscas']['especial'] == 5, 'sem entregar de novo'); E.fechar()
    # hora: adiantar a data não rende
    C.abrir(); C.p.wait_for_timeout(2000); hoje = C.ud()['missoes']['dia']; marco = C.nuv()['hora']; vale(abs(marco['v']) < 5000, 'guarda a hora do servidor')
    pago = lambda d: d['missoes'].update(lista=[{**m, 'feito': m['total'], 'pago': True} for m in d['missoes']['lista']]); C.mexe(pago); C.abrir(); C.p.wait_for_timeout(1000)
    C.p.evaluate("localStorage.salto = 3 * 864e5"); C.abrir(); C.p.wait_for_timeout(1500); d = C.ud(); vale(d['missoes']['dia'] == hoje and all(m['pago'] for m in d['missoes']['lista']), 'data adiantada com internet: nenhuma missão nova')
    S['fora'] = True; C.abrir(); C.p.wait_for_timeout(1500); vale(C.ud()['missoes']['dia'] == hoje, 'nem sem internet'); S['fora'] = False
    C.p.locator('.naPlaca').click(); C.p.wait_for_timeout(1500); C.p.evaluate("window.fisgueiPausa(true); localStorage.salto = 9 * 864e5; window.lerContador(); window.fisgueiPausa(false)"); C.p.wait_for_timeout(1500); vale(C.ud()['missoes']['dia'] == hoje, 'nem trocando com o jogo aberto')
    C.p.evaluate("localStorage.salto = 0"); S['hora'] = int(864e5); C.p.evaluate("window.fisgueiPausa(true); window.lerContador(); window.fisgueiPausa(false)"); espera(lambda: C.ud()['missoes']['dia'] > hoje and not any(m['pago'] for m in C.ud()['missoes']['lista']), 'o dia do servidor virou com o jogo aberto: missões novas'); S['hora'] = 0
    vale(not C.erros and not E.erros, f'sem erros na página {C.erros + E.erros}')

def parte3(nav):
    S['semAmigos'] = True; A = Aparelho(nav); A.mexe(lambda d: (testador(d), d.update(nome='Ana'))); A.abrir(); A.entrar('ana'); espera(lambda: linha('ana')[0] >= 1, 'Ana entra'); A.p.wait_for_timeout(2500)
    def tela(q): q.p.evaluate("document.querySelector('#folha .fechar')?.click()"); q.p.wait_for_timeout(700)
    tem = lambda q: q.p.locator('#menu [data-menu=amigos]:not([hidden])').count()
    aba = lambda q, n: (q.p.locator('#folha .abas button', has_text=n).click(), q.p.wait_for_timeout(500))
    def opcoes(q, quem, linha_, botao):
        q.p.get_by_label(f'Opções: {quem}').first.click(); q.p.wait_for_timeout(400); q.linha(linha_); q.p.wait_for_timeout(400); q.p.locator('.acoesSobre button', has_text=botao).click()
    tela(A); vale(tem(A) == 0, 'sem as funções no banco: Amigos escondido'); S['semAmigos'] = False
    A.abrir(); A.p.locator('.naPlaca').click(); espera(lambda: A.p.evaluate("localStorage['fisguei-amigos']") == '1', 'funções no ar: o jogo descobre sozinho'); A.p.wait_for_timeout(1500); tela(A); vale(tem(A) == 1, 'Amigos aparece na tela do jogo')
    B = Aparelho(nav); B.mexe(lambda d: (testador(d), d.update(nome='Beto', nivel=6), pesca('dourado', 9)(d))); B.abrir(); B.entrar('beto'); espera(lambda: linha('beto')[0] >= 1, 'Beto entra'); B.p.wait_for_timeout(3000)
    abre = lambda q, n='Adicionar': (tela(q), q.p.evaluate("document.querySelector('#menu [data-menu=amigos]').click()"), q.p.wait_for_timeout(1500), aba(q, n))
    codigo = lambda u: banco('select codigo from public.jogadores where usuario=%s', (eu(u),))[0][0]
    envia = lambda q, c: (aba(q, 'Adicionar'), q.p.locator('.resgate .campo').fill(c), q.p.locator('.resgate .principal').click())
    abre(A); vale(A.p.locator('.meuCodigo b').inner_text().replace('-', '') == codigo('ana'), 'Ana vê o próprio código'); A.foto('30-amigos-vazio')
    envia(A, 'ZZZZ-ZZZZ'); espera(lambda: A.p.get_by_text('Código não encontrado').count(), 'código errado avisa'); envia(A, codigo('beto').lower()); espera(lambda: A.p.get_by_text('Aguardando resposta').count(), 'Ana pede pelo código')
    abre(B, 'Pedidos'); espera(lambda: B.p.get_by_label('Aceitar: Ana').count(), 'Beto recebe o pedido'); B.foto('31-pedido'); B.p.get_by_label('Recusar: Ana').click(); espera(lambda: not B.p.get_by_label('Aceitar: Ana').count() and not banco('select 1 from public.amizades'), 'recusa')
    abre(A); envia(A, codigo('beto')); espera(lambda: A.p.get_by_text('Aguardando resposta').count(), 'Ana pede de novo'); abre(B, 'Pedidos'); B.p.get_by_label('Aceitar: Ana').click(); B.p.wait_for_timeout(800); aba(B, 'Amigos'); espera(lambda: B.p.locator('#folha .amigo').count() == 1, 'Beto aceita')
    abre(A, 'Amigos'); A.p.locator('.amigo button.meio', has_text='Beto').click(); espera(lambda: A.p.get_by_text('Maior do amigo').count(), 'Ana abre o álbum do Beto'); A.p.wait_for_timeout(800); A.foto('32-album-do-amigo'); vale(A.p.get_by_text('Dourado').count() > 0, 'com o dourado dele')
    opcoes(A, 'Beto', 'Denunciar', 'Nome ofensivo'); espera(lambda: A.p.get_by_text('Denúncia enviada').count() and banco('select motivo, nome from public.denuncias') == [('nome', 'Beto')], 'denúncia chega ao painel')
    abre(A, 'Amigos'); opcoes(A, 'Beto', 'Remover amigo', 'Remover'); espera(lambda: not banco('select 1 from public.amizades'), 'remove')
    B.p.locator('.amigo button.meio', has_text='Ana').click(); espera(lambda: B.p.get_by_text('Não foi possível concluir').count(), 'Beto já não abre o álbum da Ana')
    envia(B, codigo('ana')); espera(lambda: banco('select 1 from public.amizades'), None); abre(A, 'Pedidos'); A.p.get_by_label('Aceitar: Beto').click(); A.p.wait_for_timeout(800); aba(A, 'Amigos'); espera(lambda: A.p.locator('#folha .amigo').count() == 1, 'amigos outra vez'); opcoes(A, 'Beto', 'Bloquear', 'Bloquear'); espera(lambda: banco('select 1 from public.bloqueios') and not banco('select 1 from public.amizades'), 'bloqueia')
    abre(B); envia(B, codigo('ana')); espera(lambda: B.p.get_by_text('Código não encontrado').count(), 'bloqueado: código não encontrado')
    banco('delete from public.bloqueios'); envia(B, codigo('ana')); espera(lambda: B.p.get_by_text('Aguardando resposta').count(), None); abre(A, 'Pedidos'); A.p.get_by_label('Aceitar: Beto').click(); A.p.wait_for_timeout(800); aba(A, 'Amigos'); espera(lambda: A.p.locator('#folha .amigo').count() == 1, None)
    am = "window.__fisguei.nuvem.amigos"
    B.abrir(); espera(lambda: banco('select visto_em is not null from public.jogadores where usuario=%s', (eu('beto'),))[0][0], 'presença chega ao servidor')
    ver = lambda: A.p.evaluate(f"{am}.buscar(true).then(() => {am}.lista().amigos[0].online)")
    vale(ver() is True, 'Ana vê o Beto online')
    B.p.evaluate(f"{am}.mostrarOnline(false)"); vale(ver() is False and B.p.evaluate(f"{am}.lista().mostrar_online") is False, 'escondido: offline para a Ana')
    # torneio: a marca do jogo sobe ao servidor, a classificação volta e o prêmio das marcas deixa de ser pago no aparelho
    tn = "window.__fisguei.nuvem.torneio"
    r = A.p.evaluate(f"{tn}.classificacao()"); peixe = {'lago': 'tilapia', 'jauru': 'pacu'}[r['regiao']]
    A.p.evaluate(f"Object.assign(window.__fisguei.estado.torneio, {{ kg: 2.5, peixe: '{peixe}', lugar: 3 }})")
    r = A.p.evaluate(f"{tn}.classificacao()"); vale(r['ok'] and r['participantes'] == 1 and r['eu']['kg'] == 2.5 and r['primeiros'][0]['eu'], 'torneio: a marca entra e a classificação volta')
    vale(banco('select peixe, kg::float from public.marcas') == [(peixe, 2.5)] and A.p.evaluate('window.__fisguei.estado.torneio.servidor') is True, 'torneio: guardado no servidor, aparelho sabe que o prêmio é de lá')
    B.p.evaluate('window.__fisguei.nuvem.apagar()'); espera(lambda: linha('beto')[0] == 0, 'Beto apaga a conta'); abre(A); espera(lambda: A.p.locator('#folha .amigo').count() == 0, 'e some da lista da Ana')
    vale(not A.erros and not B.erros, f'sem erros na página {A.erros + B.erros}')

with sync_playwright() as pw:
    nav = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'])
    if os.environ.get('PARTE', '1') == '1': parte1(nav)
    if os.environ.get('PARTE', '2') == '2': parte2(nav)
    if os.environ.get('PARTE', '3') == '3': parte3(nav)
shutil.rmtree(tmp)
