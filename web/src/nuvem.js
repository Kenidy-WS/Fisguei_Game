// Conta e nuvem. Contrato com as telas: seção 4 de docs/NUVEM.md. O jogo nunca espera a rede: o celular é a cópia de trabalho.
// "guarda" é o que este aparelho sabe da nuvem, fora do progresso e só dele:
//   usuario, formas  de quem é
//   hora             marco da hora do servidor (relogio.js)
//   versao           número da última gravação do servidor que este aparelho JÁ TEM; 0 = há algo lá para trazer
//   base             foto do progresso daqui que o servidor já contou. O que falta subir = estado - base
//   envios           [{ num, aparelho, dados }] sem resposta ainda. Qualquer um pode ter chegado: o servidor diz qual em dados.recebidos.
//                    Só saem da lista quando a versão do servidor muda, porque aí nenhum dos velhos entra mais
import { URL_NUVEM, CHAVE_NUVEM, ID_GOOGLE } from './nuvem-config.js';
import { nativo, aoSalvar, salvar, trocarProgresso, novoEstado } from './sistema.js';
import { juntar, retrato, DAQUI } from './nuvem-juntar.js';
import { anotar } from './registro.js';
import { ROUPA_PADRAO } from './roupas.js';
import { acertarHora, semHora, sairDoRelogio, voltarAoRelogio, hoje } from './relogio.js';
import { criarPresentes } from './nuvem-presentes.js';
import { criarTorneio } from './nuvem-torneio.js';
import { criarAmigos } from './nuvem-amigos.js';
import { criarNome } from './nuvem-nome.js';
import { criarAvisos } from './nuvem-avisos.js';

const ESPERA = 8e3, copia = (v) => JSON.parse(JSON.stringify(v));
/** Mudanças que valem o aviso ao sair da conta. Passo dado, relógio e missão nova do dia não contam. */
const IMPORTA = ['nivel', 'xp', 'moedas', 'total', 'varas', 'iscas', 'guardaRoupa', 'tralha', 'equip', 'medalhas', 'achados', 'nome', 'roupa', 'moldura', 'titulo'];
const importa = (p) => retrato(Object.fromEntries(IMPORTA.map((k) => [k, p[k]])));

/** jogo: { reabrir(): dá para trocar o progresso e reabrir agora?, mudou(), virou(): o dia mudou com o jogo aberto } */
export function criarNuvem(estado, jogo) {
  let guarda = null; try { guarda = JSON.parse(window.fisgueiNuvem || 'null'); } catch {}
  let sessao = null, aparelho = '', ocupado = null, relogio = 0, trazer = 0, falhas = 0, renovando = null, parado = false, saindo = false, ultimo = 0;
  let situacao = guarda?.usuario ? 'conferindo' : 'fora';
  const disponivel = () => !!URL_NUVEM && !!nativo();
  const por = (s) => { if (s !== situacao) { situacao = s; anotar('nuvem:', s); } jogo.mudou?.(); };
  const guardar = (g) => { guarda = g; nativo()?.postMessage({ tipo: 'nuvemGuardar', dados: g ? JSON.stringify(g) : '' }); };
  const daqui = () => { const d = copia(estado); for (const k of DAQUI) delete d[k]; return d; };
  /** Antes da primeira cópia: um jogo novo é o ponto de partida. Aparelho em que ninguém pescou não tem nada a somar. */
  const partida = (foto) => guarda.base || (!foto.total && !foto.conta?.lances ? foto : { ...novoEstado(), roupa: { ...ROUPA_PADRAO }, equip: {} });
  const andou = () => !guarda?.base || retrato(estado) !== retrato(guarda.base);

  // ----- conversa com o iPhone: Entrar com a Apple e a chave da sessão, nas Chaves (Keychain) -----
  const pedir = (tipo, prazo = 5000, dados = '') => new Promise((ok) => {
    const t = setTimeout(() => ok({ erro: 'tempo' }), prazo);
    window.fisgueiConta = (r) => { if (r.de !== tipo) return; clearTimeout(t); ok(r); };
    nativo().postMessage({ tipo, dados });
  });
  const guardarChave = (dados) => nativo()?.postMessage({ tipo: 'contaGuardar', dados });

  // ----- rede -----
  class Falha extends Error { constructor(status, texto, detalhe) { super(texto); this.status = status; this.detalhe = detalhe; } }
  async function chamar(caminho, { corpo, metodo, acesso, manter } = {}) {
    const abortar = new AbortController(), t = setTimeout(() => abortar.abort(), 15e3), texto = corpo ? JSON.stringify(corpo) : undefined;
    try {
      const r = await fetch(URL_NUVEM + caminho, { method: metodo || (corpo ? 'POST' : 'GET'), signal: abortar.signal, keepalive: !!manter && texto.length < 6e4, // em segundo plano, só até 64 KB
        headers: { apikey: CHAVE_NUVEM, ...(corpo ? { 'Content-Type': 'application/json' } : {}), ...(acesso ? { Authorization: `Bearer ${acesso}` } : {}) }, body: texto });
      const veio = await r.text(); let j = null; try { j = veio ? JSON.parse(veio) : null; } catch {}
      if (!r.ok) throw new Falha(r.status, j?.error_code || j?.code || j?.error || `http ${r.status}`, j?.msg || j?.message || j?.error_description || '');
      return j;
    } catch (e) { if (e instanceof Falha) throw e; throw new Falha(0, 'sem internet'); } finally { clearTimeout(t); }
  }
  /** 'email+' = o código no e-mail já entra nesta conta, porque é o mesmo endereço da Apple ou do Google. O endereço não fica guardado. */
  const formasDe = (u) => { const f = u.app_metadata?.providers || []; return f.includes('email') || !u.email || !u.email_confirmed_at || /@privaterelay\.appleid\.com$/i.test(u.email) ? f : [...f, 'email+']; };
  const lerSessao = (r) => {
    if (!r?.access_token || !r.refresh_token || !r.user?.id) throw new Falha(500, 'resposta sem sessão');
    return { acesso: r.access_token, chave: r.refresh_token, vence: Date.now() + (r.expires_in || 3600) * 1000, usuario: r.user.id, formas: formasDe(r.user) };
  };
  function abrirSessao(s) { sessao = s; guardarChave(s.chave); if (guarda && s.formas.length && String(guarda.formas) !== String(s.formas)) guardar({ ...guarda, formas: s.formas }); }
  /** A chave de renovar muda a cada uso: um pedido por vez. Só o servidor dizendo "não" derruba a sessão; falta de rede, nunca. */
  const renovar = () => (renovando ||= (async () => {
    try { abrirSessao(lerSessao(await chamar('/auth/v1/token?grant_type=refresh_token', { corpo: { refresh_token: sessao.chave } }))); }
    catch (e) { if (e.status === 400 || e.status === 401 || e.status === 403) { sessao = null; guardarChave(''); por('expirou'); } throw e; }
  })().finally(() => { renovando = null; }));
  async function comSessao(caminho, opc) {
    if (!sessao) throw new Falha(401, 'sem sessão');
    if (!sessao.acesso || Date.now() > sessao.vence - 60e3) await renovar();
    try { return await chamar(caminho, { ...opc, acesso: sessao.acesso }); } catch (e) { if (e.status !== 401) throw e; await renovar(); return chamar(caminho, { ...opc, acesso: sessao.acesso }); }
  }
  const ler = async (campos) => (await comSessao(`/rest/v1/progresso?select=${campos}`))?.[0] || null;

  // ----- hora certa e formas de entrar -----
  async function pegarHora() {
    const antes = hoje(), t = performance.now();
    try { const s = await chamar('/rest/v1/rpc/hora_do_servidor', { corpo: {} }); if (typeof s !== 'number') throw new Falha(500, 'hora ilegível'); const hora = acertarHora(s + (performance.now() - t) / 2); if (guarda?.usuario) guardar({ ...guarda, hora }); }
    catch (e) { semHora(); anotar('nuvem: sem a hora do servidor', e.status || 0); }
    if (hoje() !== antes) jogo.virou?.();
  }
  /** Os botões aparecem sozinhos quando a forma é ligada no Supabase. Sem resposta, valem os da última vez. */
  const CHAVE_FORMAS = 'fisguei-formas'; let aceitas = ['apple'];
  try { const q = JSON.parse(localStorage.getItem(CHAVE_FORMAS)); if (Array.isArray(q) && q.length) aceitas = q; } catch {}
  async function pegarFormas() {
    try {
      const e = (await chamar('/auth/v1/settings')).external, q = [e.apple && 'apple', e.google && ID_GOOGLE && 'google', e.email && 'email'].filter(Boolean);
      if (q.length && String(q) !== String(aceitas)) { aceitas = q; try { localStorage.setItem(CHAVE_FORMAS, JSON.stringify(q)); } catch {} jogo.mudou?.(); }
    } catch {}
  }

  // ----- acertar com o servidor -----
  /** Grava "dados", que já contam tudo o que está em "foto". Devolve a versão nova, ou 0 se outro aparelho gravou antes. */
  async function gravar(dados, foto, lida, recebidos, { juntou, manter } = {}) {
    const envios = guarda.envios || [], igual = envios.find((e) => e.aparelho === aparelho && retrato(e.dados) === retrato(foto)), num = igual?.num || Math.floor(Math.random() * 1e12) + 1;
    if (!igual) guardar({ ...guarda, envios: [...envios, { num, aparelho, dados: foto }].slice(-6) });
    const outros = Object.entries(recebidos || {}).filter(([k]) => k !== aparelho).slice(-7);
    const r = await comSessao('/rest/v1/rpc/guardar_progresso', { corpo: { p_dados: { ...dados, recebidos: Object.fromEntries([...outros, [aparelho, num]]) }, p_base: lida, p_aparelho: aparelho, p_copiar: !!juntou }, manter });
    return r?.ok ? r.versao : 0;
  }
  const emDia = (versao, base) => { guardar({ ...guarda, versao, base, envios: [] }); ultimo = Date.now(); falhas = 0; por('salvo'); };
  /** Traz para o jogo o que está no servidor, somado ao que se fez aqui desde a base. Troca e reabre. */
  function aplicar(dados, versao) {
    const agora = daqui(), novo = juntar(partida(agora), agora, dados); if (retrato(novo) === retrato(agora)) return emDia(versao, dados);
    for (const k of DAQUI) novo[k] = estado[k];
    guardar({ ...guarda, versao, base: dados, envios: [] }); parado = true; anotar('nuvem: trouxe a versão', versao); trocarProgresso(novo);
  }
  /** Um acerto completo. Devolve se a conta era nova no servidor. */
  async function acertar(manter) {
    let nova = false;
    for (let vez = 0; vez < 5; vez++) {
      const cab = manter && guarda.versao ? { versao: guarda.versao } : await ler('versao'); // saindo do app: arrisca direto, o servidor recusa se estiver velho
      if (parado) return nova;
      if (!cab) { // conta sem progresso
        nova = true; const foto = daqui(), v = await gravar(foto, foto, 0, {}); if (v) { emDia(v, foto); return nova; } continue;
      }
      if (cab.versao === guarda.versao) {
        if (!andou()) { ultimo ||= Date.now(); falhas = 0; por('salvo'); return nova; }
        const foto = daqui(), v = await gravar(foto, foto, cab.versao, guarda.recebidos, { manter }); if (v) { emDia(v, foto); return nova; } manter = false; continue;
      }
      const linha = await ler('versao,dados'); if (parado) return nova; if (!linha?.dados || typeof linha.dados.nivel !== 'number') throw new Falha(500, 'progresso ilegível');
      const { recebidos = {}, ...la } = linha.dados;
      const chegou = guarda.envios?.find((e) => recebidos[e.aparelho] === e.num); // a resposta se perdeu, mas ele tinha contado
      if (guarda.envios?.length) guardar({ ...guarda, base: chegou ? chegou.dados : guarda.base, envios: [] });
      if (JSON.stringify(guarda.recebidos) !== JSON.stringify(recebidos)) guardar({ ...guarda, recebidos });
      const jaEsteve = !guarda.base && !!recebidos[aparelho]; // saiu da conta e voltou depois de jogar sem ela
      const foto = daqui(), junto = juntar(partida(foto), foto, la, { jaEsteve });
      let versao = linha.versao;
      if (retrato(junto) !== retrato(la)) { // há algo daqui que ele não tem
        versao = await gravar(junto, foto, linha.versao, recebidos, { juntou: true }); if (!versao) continue;
        guardar({ ...guarda, versao: 0, base: foto, envios: [] }); // contado lá, mas o jogo ainda não tem o que veio de lá
      }
      if (saindo) return nova;
      if (jogo.reabrir()) aplicar(junto, versao); else esperarVez();
      return nova;
    }
    throw new Falha(409, 'servidor ocupado');
  }
  /** O jogador está no meio de algo: espera a linha sair da água, sem consultar a rede enquanto isso. */
  function esperarVez() { por('pendente'); clearTimeout(trazer); trazer = setTimeout(() => (jogo.reabrir() ? conferir() : esperarVez()), 1500); }
  function falhou(e) {
    anotar('nuvem: falhou', e.status || 0, e.message); if (situacao !== 'expirou') por(e.status ? 'erro' : 'semInternet');
    if (sessao) { clearTimeout(relogio); relogio = setTimeout(() => { relogio = 0; conferir(); }, 60e3 * Math.min(10, 2 ** falhas++)); }
  }
  /** Um acerto por vez. Nunca lança erro. */
  function conferir(manter = false) {
    if (!sessao || !guarda?.usuario || parado || saindo) return Promise.resolve(); clearTimeout(trazer); clearTimeout(relogio); relogio = 0;
    return (ocupado ||= acertar(manter).catch(falhou).finally(() => { ocupado = null; if (guarda?.base && !parado && situacao === 'salvo') { if (andou()) agendar(); disputa.enviar(); } }));
  }
  function agendar() { if (sessao && !parado && !relogio) relogio = setTimeout(() => { relogio = 0; if (situacao !== 'pendente') conferir(); }, ESPERA); }
  aoSalvar(() => { if (situacao === 'salvo' && andou()) agendar(); });
  addEventListener('online', () => conferir());

  const lerAparelho = async () => { const r = await pedir('contaLer'); aparelho = r.aparelho || ''; return r; };
  const limpar = () => { parado = true; clearTimeout(relogio); clearTimeout(trazer); sessao = null; guardarChave(''); guardar(null); trocarProgresso(null, estado); };
  // ----- entrar e vincular -----
  /** Erro do servidor no vocabulário das telas. */
  const nomeDoErro = (e) => (!e.status ? 'semInternet' : ['identity_already_exists', 'email_exists', 'user_already_exists', 'email_conflict_identity_not_deletable'].includes(e.message) ? 'emUso' : e.message === 'single_identity_not_deletable' ? 'ultima' : ['email_address_invalid', 'validation_failed'].includes(e.message) ? 'email' : 'recusou');
  const recusa = (o, e) => { anotar(`nuvem: ${o} falhou`, e.status || 0, e.message); return { erro: nomeDoErro(e) }; };
  /** Janela da Apple ou do Google. Devolve { corpo } para o servidor, ou { erro }. */
  async function provar(forma) {
    if (!aceitas.includes(forma) || forma === 'email') return { erro: 'recusou' };
    if (!aparelho) await lerAparelho(); if (!aparelho) return { erro: 'iphone' };
    const r = await pedir(forma === 'apple' ? 'contaApple' : 'contaGoogle', 5 * 60e3, forma === 'google' ? ID_GOOGLE : '');
    if (r.erro) { anotar('nuvem:', forma, r.erro); return { erro: ['cancelou', 'semInternet'].includes(r.erro) ? r.erro : 'recusou' }; }
    return { corpo: { provider: forma, id_token: r.token, nonce: r.nonce } };
  }
  /** Sessão nova na mão: traz ou sobe o progresso. Se ele veio do servidor, o jogo reabre e não há resposta. */
  async function assumir(s) {
    const voltou = guarda?.usuario === s.usuario;
    if (guarda?.usuario && !voltou) { chamar('/auth/v1/logout?scope=local', { metodo: 'POST', acesso: s.acesso }).catch(() => {}); return { erro: 'emUso' }; } // o progresso daqui é de outra conta: não mistura
    abrirSessao(s); if (!voltou) guardar({ versao: 0, base: null, envios: [], ...(guarda?.tentou === s.usuario ? guarda : {}), usuario: s.usuario, formas: s.formas }); por('conferindo');
    const acerto = acertar(); ocupado = acerto.catch(() => {}).finally(() => { ocupado = null; });
    try { const nova = await acerto; if (parado) await new Promise(() => {}); pegarHora(); await nomes.buscar(); presentes.buscar(); amigos.buscar(true).then(presenca); return { ok: true, nova }; }
    catch (e) { // sem o progresso resolvido a conta não entra neste aparelho; o que há nele fica como estava
      falhou(e); if (!voltou) { clearTimeout(relogio); relogio = 0; sessao = null; guardarChave(''); guardar({ ...guarda, usuario: '', tentou: s.usuario }); por('fora'); } return voltou ? { ok: true, nova: false } : { erro: e.status ? 'recusou' : 'semInternet' };
    }
  }
  /** Manda um código. Um por minuto para cada endereço: a contagem vale mesmo se a tela for fechada. */
  const mandados = new Map();
  async function mandarCodigo(email, mandar) {
    const k = email.trim().toLowerCase(), falta = Math.ceil(60 - (Date.now() - (mandados.get(k) || 0)) / 1000); if (falta > 0 && falta <= 60) return { erro: 'espera', segundos: falta };
    try { await mandar(k); mandados.set(k, Date.now()); return { ok: true }; }
    catch (e) { if (e.status !== 429) return recusa('pedir código', e); anotar('nuvem: pedir código, limite', e.message); return { erro: 'espera', segundos: +(/(\d+) second/.exec(e.detalhe)?.[1] || 60) }; }
  }
  /** O servidor não separa código errado de vencido: quem separa é o tempo desde o envio. */
  const codigoRuim = (email, e) => (e.message === 'otp_expired' ? { erro: Date.now() - (mandados.get(email.trim().toLowerCase()) || 0) > 60 * 6e4 ? 'vencido' : 'codigo' } : e.status === 429 ? { erro: 'espera', segundos: 60 } : recusa('conferir código', e));
  const conferirCodigo = async (type, email, token, opc) => lerSessao(await chamar('/auth/v1/verify', { corpo: { type, email: email.trim().toLowerCase(), token }, ...opc }));
  const trocarFormas = (s) => { if (guarda) guardar({ ...guarda, formas: s.formas }); abrirSessao(s); jogo.mudou?.(); return { ok: true }; };

  const presentes = criarPresentes(estado, { pedir: async (nome, corpo = {}) => { const r = await comSessao(`/rest/v1/rpc/${nome}`, { corpo }); if (['semInternet', 'erro'].includes(situacao)) conferir(); return r; }, pronto: () => !!sessao && !parado && !saindo && !!guarda?.base && situacao === 'salvo', mudou: () => jogo.mudou?.() });
  const amigos = criarAmigos({ pedir: (nome, corpo = {}) => comSessao(`/rest/v1/rpc/${nome}`, { corpo }), pronto: () => !!sessao && !parado && !saindo && !!guarda?.base, mudou: () => jogo.mudou?.() });
  const disputa = criarTorneio(estado, { pedir: (nome, corpo = {}) => comSessao(`/rest/v1/rpc/${nome}`, { corpo }), pronto: () => !!sessao && !parado && !saindo && !!guarda?.base && situacao === 'salvo', mudou: () => jogo.mudou?.() });
  // ----- nome e avisos do jogo -----
  /** Troca de nome no servidor, na mesma fila dos acertos. Espelha aqui a cobrança, sem reabrir o jogo. */
  async function trocarNome(texto) {
    while (ocupado) await ocupado;
    const pedido = (async () => {
      const r = await comSessao('/rest/v1/rpc/definir_nome', { corpo: { p_nome: texto } });
      if (r?.ok && r.versao === guarda.versao + 1) { // só a nossa gravação entrou desde o último acerto
        const tira = (v) => Math.max(0, (v || 0) - r.cobrado);
        guardar({ ...guarda, versao: r.versao, base: { ...guarda.base, nome: r.nome, moedas: tira(guarda.base.moedas) }, envios: [] });
        estado.nome = r.nome; estado.moedas = tira(estado.moedas); salvar(estado);
      }
      return r;
    })();
    ocupado = pedido.catch(() => {}).finally(() => { ocupado = null; });
    const r = await pedido; await ocupado; if (r?.ok && r.versao > guarda.versao) conferir(); return r; // outro aparelho gravou no meio: traz
  }
  const nomes = criarNome(estado, { pedir: (nome, corpo = {}) => comSessao(`/rest/v1/rpc/${nome}`, { corpo }), pronto: () => !!sessao && !parado && !saindo && !!guarda?.base && situacao === 'salvo', comConta: () => !!guarda?.usuario, acertar: () => conferir(), trocar: trocarNome, mudou: () => jogo.mudou?.() });
  const avisos = criarAvisos({ pedir: (nome) => chamar(`/rest/v1/rpc/${nome}`, { corpo: {} }), mudou: () => jogo.mudou?.() });
  // ----- status online: ao abrir, ao voltar e a cada 60 s, só com o jogo na frente e sem insistir sem internet -----
  let naFrente = true;
  const presenca = () => { if (naFrente && navigator.onLine !== false && !['semInternet', 'expirou', 'fora'].includes(situacao)) amigos.presenca(); };
  setInterval(presenca, 60e3);
  setInterval(() => { if (naFrente && disponivel() && navigator.onLine !== false) avisos.consultar(); }, 60e3);
  return {
    disponivel, precisaEntrar: () => disponivel() && !guarda?.usuario, formasDisponiveis: () => [...aceitas],
    situacao: () => (situacao === 'salvo' && importa(estado) !== importa(guarda.base) ? 'conferindo' : situacao), ultimo: () => ultimo,
    pendentes: () => { const b = guarda?.base; return { capturas: b ? Math.max(0, estado.total - (b.total || 0)) : 0, algo: !!b && importa(estado) !== importa(b) }; },
    formas: () => { const f = guarda?.formas || []; return { apple: f.includes('apple'), google: f.includes('google'), email: f.includes('email') || (f.includes('email+') ? 'junto' : false) }; },
    agora: () => conferir(),
    /** Ao abrir o jogo: retoma a sessão guardada, sem perguntar nada. */
    async iniciar() {
      if (!disponivel()) return; pegarHora(); pegarFormas(); avisos.consultar(); const r = await lerAparelho();
      if (!guarda?.usuario) { if (r.chave) guardarChave(''); return; } // jogo reinstalado: as Chaves do iPhone sobrevivem, a conta entra de novo
      if (!aparelho) { anotar('nuvem: o iPhone não respondeu', r.erro || ''); return por('erro'); }
      if (!r.chave) return por('expirou');
      if (!sessao) sessao = { chave: r.chave, acesso: '', vence: 0, usuario: guarda.usuario, formas: [] }; await conferir(); nomes.buscar(); presentes.buscar(); amigos.buscar().then(presenca);
    },
    presentes, amigos, torneio: disputa, nome: nomes, aviso: avisos,
    /** { ok, nova } ou { erro }. Só responde com o progresso resolvido. */
    async entrar(forma) {
      const p = await provar(forma); if (p.erro) return p;
      let s; try { s = lerSessao(await chamar('/auth/v1/token?grant_type=id_token', { corpo: p.corpo })); } catch (e) { return recusa('entrar', e); }
      return assumir(s);
    },
    pedirCodigo: (email) => mandarCodigo(email, (k) => chamar('/auth/v1/otp', { corpo: { email: k, create_user: true } })),
    async confirmarCodigo(email, codigo) {
      if (!aparelho) await lerAparelho(); if (!aparelho) return { erro: 'iphone' };
      let s; try { s = await conferirCodigo('email', email, codigo); } catch (e) { return codigoRuim(email, e); }
      return assumir(s);
    },
    /** Outra forma de entrar na mesma conta. Se ela já é de outra conta, o servidor recusa: contas nunca se fundem. */
    async ligar(forma) {
      const p = await provar(forma); if (p.erro) return p;
      try { if (Date.now() > (sessao?.vence || 0) - 60e3) await renovar(); return trocarFormas(lerSessao(await chamar('/auth/v1/token?grant_type=id_token', { corpo: { ...p.corpo, link_identity: true }, acesso: sessao.acesso }))); } catch (e) { return recusa('vincular', e); }
    },
    ligarEmail: (email) => mandarCodigo(email, (k) => comSessao('/auth/v1/user', { corpo: { email: k }, metodo: 'PUT' })),
    async confirmarEmail(email, codigo) {
      try { const s = await conferirCodigo('email_change', email, codigo); return s.usuario === guarda?.usuario ? trocarFormas(s) : { erro: 'emUso' }; } catch (e) { return codigoRuim(email, e); }
    },
    async desligar(forma) {
      try {
        const eu = await comSessao('/auth/v1/user'), q = eu.identities || [], i = q.find((x) => x.provider === forma); if (q.length < 2) return { erro: 'ultima' };
        if (i) await comSessao(`/auth/v1/user/identities/${i.identity_id}`, { metodo: 'DELETE' });
      } catch (e) { return recusa('desvincular', e); }
      try { await renovar(); } catch {} // só para reler as formas; a próxima abertura relê de novo
      jogo.mudou?.(); return { ok: true };
    },
    /** Envia o que falta, se der, e limpa este aparelho. O jogo reabre na entrada. */
    async sair() {
      if (ocupado) await ocupado; if (parado) return;
      saindo = true; try { if (sessao && andou()) await acertar(); } catch (e) { anotar('nuvem: saiu sem enviar', e.status, e.message); }
      try { if (sessao?.acesso) await chamar('/auth/v1/logout?scope=local', { metodo: 'POST', acesso: sessao.acesso }); } catch {}
      limpar();
    },
    /** O iPhone confirma que é o dono (Face ID, Touch ID ou código) antes de uma ação sem volta. */
    confirmarDono: async () => !nativo() || (await pedir('confirmarDono', 120e3)).ok === 'sim',
    /** Apaga conta, progresso e cópias no servidor e limpa este aparelho. Falso = nada foi apagado. */
    /** Exclusão em duas etapas: código no e-mail da conta. O endereço oculto da Apple não recebe o nosso e-mail: aí a segunda etapa é entrar de novo com a Apple. */
    async pedirExclusao() {
      let u; try { u = await comSessao('/auth/v1/user'); } catch (e) { return recusa('pedir exclusão', e); }
      if (!u?.email || /@privaterelay\.appleid\.com$/i.test(u.email)) return { forma: 'apple' };
      const r = await mandarCodigo(u.email, (k) => chamar('/auth/v1/otp', { corpo: { email: k, create_user: false } }));
      return r.ok ? { forma: 'email', email: u.email } : r;
    },
    /** Só apaga com a segunda prova, e se ela for da mesma conta. Com e-mail, `prova` é { email, codigo }; sem, é a janela da Apple. */
    async excluir(prova) {
      let s;
      if (prova) { try { s = await conferirCodigo('email', prova.email, prova.codigo); } catch (e) { return codigoRuim(prova.email, e); } }
      else { const p = await provar('apple'); if (p.erro) return p; try { s = lerSessao(await chamar('/auth/v1/token?grant_type=id_token', { corpo: p.corpo })); } catch (e) { return recusa('confirmar exclusão', e); } }
      if (s.usuario !== guarda?.usuario) return { erro: 'outraConta' };
      abrirSessao(s); return (await this.apagar()) ? { ok: true } : { erro: 'apagar' };
    },
    async apagar() {
      if (ocupado) await ocupado; if (parado) return false;
      try { await comSessao('/rest/v1/rpc/apagar_conta', { corpo: {} }); } catch (e) { anotar('nuvem: apagar falhou', e.status, e.message); return false; }
      limpar(); return true;
    },
    /** Saiu da tela: manda já, antes de o iPhone congelar o app. Voltou: vê se outro aparelho jogou. */
    tela(fora) { if (!disponivel()) return; naFrente = !fora; if (!fora) { voltarAoRelogio(); pegarHora(); avisos.consultar(); conferir().then(() => { nomes.buscar(); presentes.buscar(); amigos.buscar(); presenca(); }); return; } sairDoRelogio(); if (situacao !== 'pendente' && guarda?.base && andou()) conferir(true); },
  };
}
