// Conta e nuvem. O jogo é sempre jogável sem conta e sem internet: o iPhone é a cópia de trabalho, a nuvem é a de segurança.
// Funciona assim: cada gravação na nuvem tem um número (versao). O aparelho lembra o último que viu, em estado.nuvem.
// Se a nuvem andou e aqui não, baixa. Se aqui andou e a nuvem não, envia. Se os dois andaram, o jogador escolhe.
import { URL_NUVEM, CHAVE_NUVEM } from './nuvem-config.js';
import { nativo, salvar, aoSalvar, trocarProgresso } from './sistema.js';
import { anotar } from './registro.js';

export const temNuvem = () => !!URL_NUVEM && !!nativo();
const ESPERA = 15e3; // junta as gravações: no máximo um envio a cada 15 s
/** Ajustes de cada aparelho: não sobem nem descem. */
const DAQUI = ['som', 'volEfeitos', 'volAmbiente', 'vibracao', 'luz', 'minimapa', 'avisos', 'dicas', 'assistida', 'nuvem', 'conviteNuvem'];
/** O que conta como progresso, para saber se algo andou. Missão do dia, relógio e região não contam. */
const CONTA = ['nivel', 'xp', 'moedas', 'album', 'varas', 'iscas', 'premios', 'total', 'achados', 'conta', 'nome', 'roupa', 'guardaRoupa', 'tralha', 'equip', 'medalhas', 'viveiro', 'moldura'];

const ordenado = (v) => (v && typeof v === 'object' ? (Array.isArray(v) ? v.map(ordenado) : Object.fromEntries(Object.keys(v).sort().map((k) => [k, ordenado(v[k])]))) : v);
/** Impressão digital do progresso: igual se nada andou, mesmo que o banco devolva os campos em outra ordem. */
export function marcaDe(estado) {
  const t = JSON.stringify(ordenado(Object.fromEntries(CONTA.map((k) => [k, estado[k]]))));
  let a = 2166136261, b = 5381;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = (Math.imul(b, 33) + c) | 0; }
  return `${(a >>> 0).toString(36)}-${(b >>> 0).toString(36)}`;
}
/** O que entrou no álbum nunca se perde: junta as espécies dos dois lados. */
export function juntarAlbuns(a = {}, b = {}) {
  const r = structuredClone(a);
  for (const [id, y] of Object.entries(b)) {
    const x = r[id]; if (!x) { r[id] = structuredClone(y); continue; }
    x.qtd = Math.max(x.qtd || 0, y.qtd || 0); x.recorde = Math.max(x.recorde || 0, y.recorde || 0); x.dourado ||= y.dourado; if (y.trofeu) x.trofeu = true;
    const vistos = new Set(); x.top = [...(x.top || []), ...(y.top || [])].filter((q) => { const k = `${q.kg}|${q.dia || ''}`; return !vistos.has(k) && vistos.add(k); }).sort((p, q) => q.kg - p.kg).slice(0, 5);
  }
  return r;
}
const resumo = (d, quando) => ({ nivel: d.nivel, especies: Object.keys(d.album || {}).length, moedas: d.moedas || 0, quando });

/** jogo: { livre(): dá para abrir uma janela agora?, reabrir(): dá para trocar o progresso agora?, escolher({ aqui, nuvem }): Promise<'aqui' | 'nuvem' | null>, mudou() } */
export function criarNuvem(estado, jogo) {
  let sessao = null, aparelho = '', ocupado = null, relogio = 0, situacao = 'fora', ultimo = 0, renovando = null, parado = false, tentarBaixar = 0, falhas = 0;
  // recém-baixado: a marca é tirada depois de o jogo completar os campos que faltavam
  if (estado.nuvem && !estado.nuvem.marca) estado.nuvem.marca = marcaDe(estado);
  const por = (s) => { if (s !== situacao) { situacao = s; anotar('nuvem:', s); } jogo.mudou?.(); };
  const vinculado = () => !!sessao && estado.nuvem?.usuario === sessao.usuario;
  const andou = () => marcaDe(estado) !== estado.nuvem?.marca;

  // ----- conversa com o iPhone: entrar com a Apple e guardar a chave da sessão nas Chaves (Keychain) -----
  const pedir = (tipo, extra = {}, prazo = 5000) => new Promise((ok) => {
    const t = setTimeout(() => ok({ erro: 'tempo' }), prazo);
    window.fisgueiConta = (r) => { if (r.de !== tipo) return; clearTimeout(t); ok(r); };
    nativo().postMessage({ tipo, ...extra });
  });
  const guardarChave = (dados) => nativo()?.postMessage({ tipo: 'contaGuardar', dados });

  // ----- rede -----
  class Falha extends Error { constructor(status, texto) { super(texto); this.status = status; } }
  async function chamar(caminho, { corpo, metodo, comConta = true, manter } = {}) {
    const abortar = new AbortController(), t = setTimeout(() => abortar.abort(), 15e3);
    try {
      const r = await fetch(URL_NUVEM + caminho, { method: metodo || (corpo ? 'POST' : 'GET'), signal: abortar.signal, keepalive: !!manter,
        headers: { apikey: CHAVE_NUVEM, ...(corpo ? { 'Content-Type': 'application/json' } : {}), ...(comConta ? { Authorization: `Bearer ${sessao.acesso}` } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined });
      const texto = await r.text(); let j = null; try { j = texto ? JSON.parse(texto) : null; } catch {}
      if (!r.ok) throw new Falha(r.status, j?.error_code || j?.code || j?.error || `http ${r.status}`);
      return j;
    } catch (e) { if (e instanceof Falha) throw e; throw new Falha(0, 'sem internet'); } finally { clearTimeout(t); }
  }
  function abrirSessao(r) {
    if (!r?.access_token || !r.refresh_token || !r.user?.id) throw new Falha(500, 'resposta sem sessão');
    sessao = { acesso: r.access_token, chave: r.refresh_token, vence: Date.now() + (r.expires_in || 3600) * 1000, usuario: r.user.id }; guardarChave(sessao.chave);
  }
  function encerrarSessao(s) { sessao = null; clearTimeout(relogio); relogio = 0; guardarChave(''); por(s); }
  /** A chave de renovar muda a cada uso: um pedido por vez. */
  const renovar = () => (renovando ||= (async () => {
    try { abrirSessao(await chamar('/auth/v1/token?grant_type=refresh_token', { corpo: { refresh_token: sessao.chave }, comConta: false })); }
    catch (e) { if (e.status === 400 || e.status === 401 || e.status === 403) encerrarSessao('expirou'); throw e; }
  })().finally(() => { renovando = null; }));
  async function comSessao(caminho, opc) {
    if (!sessao) throw new Falha(401, 'sem sessão');
    if (!sessao.acesso || Date.now() > sessao.vence - 60e3) await renovar();
    try { return await chamar(caminho, opc); } catch (e) { if (e.status !== 401) throw e; await renovar(); return chamar(caminho, opc); }
  }

  // ----- enviar, baixar, escolher -----
  const paraSubir = () => { const d = { ...estado }; for (const k of DAQUI) delete d[k]; return d; };
  async function enviar(base, trocar = false, manter = false) {
    const quem = sessao.usuario, marca = marcaDe(estado), corpo = { p_dados: paraSubir(), p_base: base, p_aparelho: aparelho, p_trocar: trocar };
    if (estado.nuvem?.usuario === quem) { estado.nuvem.tentou = marca; salvar(estado, true); } // se a resposta se perder, reconhece depois que foi ele mesmo
    // o iPhone só deixa terminar em segundo plano envios de até 64 KB
    const r = await comSessao('/rest/v1/rpc/guardar_progresso', { corpo, manter: manter && JSON.stringify(corpo).length < 6e4 });
    if (sessao?.usuario !== quem) return true;
    if (!r?.ok) return false;
    estado.nuvem = { usuario: quem, versao: r.versao, marca }; salvar(estado, true); ultimo = Date.now(); falhas = 0; por('salvo'); return true;
  }
  const naNuvem = async (campos) => (await comSessao(`/rest/v1/progresso?select=${campos}`))?.[0] || null;
  /** Põe no jogo o progresso da nuvem e reabre. Os ajustes deste aparelho ficam. */
  function aplicar(linha, dados = linha.dados) {
    if (!dados || typeof dados.nivel !== 'number' || typeof dados.album !== 'object') throw new Falha(500, 'progresso da nuvem ilegível');
    const novo = { ...dados, relogio: Math.max(dados.relogio || 0, estado.relogio || 0) };
    for (const k of DAQUI) if (k !== 'nuvem' && estado[k] !== undefined) novo[k] = estado[k];
    novo.nuvem = { usuario: sessao.usuario, versao: linha.versao, marca: null };
    parado = true; anotar('nuvem: baixou a versão', linha.versao); trocarProgresso(novo);
  }
  /** O jogador está no meio de algo: espera ele ficar livre, sem consultar a rede enquanto isso. */
  function maisTarde(pode = () => true) { clearTimeout(tentarBaixar); tentarBaixar = setTimeout(() => (pode() ? conferir() : maisTarde(pode)), 1500); }

  async function resolver() {
    const r = await naNuvem('versao,aparelho,atualizado_em'), n = estado.nuvem, meu = vinculado(), vazio = !estado.total && estado.nivel === 1;
    if (!r) {
      if (n && !meu && !vazio) return escolher(null, false); // este celular guardava o progresso de outra conta
      if (!meu) estado.nuvem = { usuario: sessao.usuario, versao: 0, marca: 'nada' }; // se a resposta se perder, já se sabe de quem é
      await enviar(0); return;
    }
    if (meu && (r.versao === n.versao || (r.aparelho === aparelho && r.versao === n.versao + 1))) { if (andou() || r.versao !== n.versao) await enviar(n.versao); else { ultimo = Date.parse(r.atualizado_em); por('salvo'); } return; }
    if (meu ? !andou() : vazio) {
      if (!jogo.reabrir()) { por('esperando'); return maisTarde(jogo.reabrir); }
      const linha = await naNuvem('versao,dados');
      if (meu && andou()) return maisTarde(); // jogou enquanto baixava
      return aplicar(linha);
    }
    return escolher(r, meu);
  }
  async function escolher(r, mesmaConta) {
    const linha = r && await naNuvem('versao,dados,atualizado_em'), quem = sessao.usuario;
    const deLa = mesmaConta && marcaDe(linha.dados);
    if (mesmaConta && (deLa === estado.nuvem.tentou || deLa === marcaDe(estado))) { // o que está lá saiu daqui: não há o que escolher
      estado.nuvem = { usuario: quem, versao: linha.versao, marca: deLa }; salvar(estado, true); por('salvo'); if (andou()) maisTarde(); return;
    }
    por('escolher');
    if (!jogo.livre()) return maisTarde(jogo.livre);
    const fica = await jogo.escolher({ aqui: resumo(estado), nuvem: linha ? resumo(linha.dados, Date.parse(linha.atualizado_em)) : null });
    if (!fica || sessao?.usuario !== quem) return; // fechou sem escolher: nada muda, e a pergunta volta depois
    if (fica === 'nuvem') {
      if (!linha) { parado = true; return trocarProgresso(null, estado); } // conta nova, começar do zero
      const dados = mesmaConta ? { ...linha.dados, album: juntarAlbuns(linha.dados.album, estado.album) } : linha.dados;
      return aplicar(linha, dados);
    }
    if (mesmaConta) estado.album = juntarAlbuns(estado.album, linha.dados.album);
    if (!await enviar(linha ? linha.versao : 0, !!linha)) maisTarde(); // a nuvem andou de novo enquanto ele decidia
    jogo.mudou?.();
  }
  /** Um acerto por vez; pedidos no meio esperam o que está em curso. */
  function conferir() {
    clearTimeout(tentarBaixar);
    if (!sessao || parado) return Promise.resolve();
    return (ocupado ||= resolver().catch(falhou).finally(() => { ocupado = null; }));
  }
  function falhou(e) {
    if (situacao !== 'expirou' && sessao) por(e.status ? 'erro' : 'semInternet');
    anotar('nuvem: falhou', e.status || 0, e.message);
    if (sessao && !relogio) relogio = setTimeout(() => { relogio = 0; conferir(); }, 60e3 * Math.min(10, 2 ** falhas++));
  }
  function agendar() { if (sessao && !parado && !relogio && situacao !== 'escolher') relogio = setTimeout(() => { relogio = 0; subir(); }, ESPERA); }
  /** Envio de rotina: só se algo andou. */
  function subir(saindo = false) {
    if (!sessao || parado || situacao === 'escolher') return Promise.resolve();
    if (!vinculado()) return conferir();
    if (!andou()) return Promise.resolve();
    if (ocupado) { agendar(); return ocupado; }
    let refazer = false;
    return (ocupado = enviar(estado.nuvem.versao, false, saindo).then((ok) => { refazer = !ok; }).catch(falhou).finally(() => { ocupado = null; if (refazer) conferir(); }));
  }
  aoSalvar(agendar);

  return {
    disponivel: temNuvem, conectado: () => !!sessao, situacao: () => situacao, ultimo: () => ultimo, agora: () => (situacao === 'escolher' ? conferir() : vinculado() && andou() ? subir() : conferir()),
    /** Ao abrir o jogo: retoma a sessão guardada, sem perguntar nada. */
    async iniciar() {
      if (!temNuvem()) return;
      const r = await pedir('contaLer'); aparelho = r.aparelho || '';
      if (!aparelho) { por('erro'); return anotar('nuvem: o iPhone não respondeu', r.erro || ''); }
      if (!r.chave) return por('fora');
      sessao = { chave: r.chave, acesso: '', vence: 0, usuario: '' }; por('conferindo');
      try { await renovar(); } catch (e) { return falhou(e); }
      await conferir();
    },
    /** Devolve '' se deu certo, 'cancelou', ou o motivo para mostrar ao jogador. */
    async entrar() {
      if (!aparelho) aparelho = (await pedir('contaLer')).aparelho || '';
      if (!aparelho) return 'O iPhone não respondeu. Feche o jogo, abra de novo e tente outra vez.';
      const r = await pedir('contaApple', {}, 5 * 60e3);
      if (r.erro) { anotar('nuvem: Apple', r.erro); return r.erro === 'cancelou' ? 'cancelou' : 'Não foi possível entrar com a Apple agora. Tente de novo em instantes.'; }
      try { abrirSessao(await chamar('/auth/v1/token?grant_type=id_token', { corpo: { provider: 'apple', id_token: r.token, nonce: r.nonce }, comConta: false })); }
      catch (e) { anotar('nuvem: entrar falhou', e.status, e.message); return e.status ? 'O servidor recusou a entrada. Seu progresso segue salvo neste iPhone.' : 'Sem internet. Conecte-se e tente de novo.'; }
      por('conferindo'); return '';
    },
    conferir,
    async sair() {
      if (vinculado() && andou()) await subir();
      try { if (sessao?.acesso) await chamar('/auth/v1/logout?scope=local', { metodo: 'POST' }); } catch {}
      encerrarSessao('fora');
    },
    /** Apaga conta e cópias na nuvem. O progresso deste iPhone fica. */
    async apagar() {
      if (ocupado) await ocupado;
      try { await comSessao('/rest/v1/rpc/apagar_conta', { corpo: {} }); } catch (e) { anotar('nuvem: apagar falhou', e.status, e.message); return false; }
      estado.nuvem = null; encerrarSessao('fora'); salvar(estado, true); return true;
    },
    /** Saiu da tela: manda já, antes de o iPhone congelar o app. Voltou: vê se outro aparelho jogou. */
    tela(fora) { if (!sessao) return; if (fora) { clearTimeout(relogio); relogio = 0; subir(true); } else conferir(); },
  };
}
