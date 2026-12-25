// Conta e nuvem. Contrato com as telas: seção 4 de docs/NUVEM.md. O jogo nunca espera a rede: o celular é a cópia de trabalho.
// "guarda" é o que este aparelho sabe da nuvem, fora do progresso e só dele:
//   usuario, formas  de quem é
//   versao           número da última gravação do servidor que este aparelho JÁ TEM; 0 = há algo lá para trazer
//   base             foto do progresso daqui que o servidor já contou. O que falta subir = estado - base
//   envios           [{ num, aparelho, dados }] sem resposta ainda. Qualquer um pode ter chegado: o servidor diz qual em dados.recebidos.
//                    Só saem da lista quando a versão do servidor muda, porque aí nenhum dos velhos entra mais
import { URL_NUVEM, CHAVE_NUVEM } from './nuvem-config.js';
import { nativo, salvar, aoSalvar, trocarProgresso, novoEstado } from './sistema.js';
import { juntar, retrato, DAQUI } from './nuvem-juntar.js';
import { anotar } from './registro.js';
import { ROUPA_PADRAO } from './roupas.js';

const ESPERA = 8e3, copia = (v) => JSON.parse(JSON.stringify(v));
/** Mudanças que valem o aviso ao sair da conta. Passo dado, relógio e missão nova do dia não contam. */
const IMPORTA = ['nivel', 'xp', 'moedas', 'total', 'varas', 'iscas', 'guardaRoupa', 'tralha', 'equip', 'medalhas', 'achados', 'nome', 'roupa', 'moldura'];
const importa = (p) => retrato(Object.fromEntries(IMPORTA.map((k) => [k, p[k]])));

/** jogo: { reabrir(): dá para trocar o progresso e reabrir agora?, mudou() } */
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
  const pedir = (tipo, prazo = 5000) => new Promise((ok) => {
    const t = setTimeout(() => ok({ erro: 'tempo' }), prazo);
    window.fisgueiConta = (r) => { if (r.de !== tipo) return; clearTimeout(t); ok(r); };
    nativo().postMessage({ tipo });
  });
  const guardarChave = (dados) => nativo()?.postMessage({ tipo: 'contaGuardar', dados });

  // ----- rede -----
  class Falha extends Error { constructor(status, texto) { super(texto); this.status = status; } }
  async function chamar(caminho, { corpo, metodo, acesso, manter } = {}) {
    const abortar = new AbortController(), t = setTimeout(() => abortar.abort(), 15e3), texto = corpo ? JSON.stringify(corpo) : undefined;
    try {
      const r = await fetch(URL_NUVEM + caminho, { method: metodo || (corpo ? 'POST' : 'GET'), signal: abortar.signal, keepalive: !!manter && texto.length < 6e4, // em segundo plano, só até 64 KB
        headers: { apikey: CHAVE_NUVEM, ...(corpo ? { 'Content-Type': 'application/json' } : {}), ...(acesso ? { Authorization: `Bearer ${acesso}` } : {}) }, body: texto });
      const veio = await r.text(); let j = null; try { j = veio ? JSON.parse(veio) : null; } catch {}
      if (!r.ok) throw new Falha(r.status, j?.error_code || j?.code || j?.error || `http ${r.status}`);
      return j;
    } catch (e) { if (e instanceof Falha) throw e; throw new Falha(0, 'sem internet'); } finally { clearTimeout(t); }
  }
  const lerSessao = (r) => {
    if (!r?.access_token || !r.refresh_token || !r.user?.id) throw new Falha(500, 'resposta sem sessão');
    return { acesso: r.access_token, chave: r.refresh_token, vence: Date.now() + (r.expires_in || 3600) * 1000, usuario: r.user.id, formas: r.user.app_metadata?.providers || [] };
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
      const foto = daqui(), junto = juntar(partida(foto), foto, la);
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
    return (ocupado ||= acertar(manter).catch(falhou).finally(() => { ocupado = null; if (guarda?.base && !parado && situacao === 'salvo' && andou()) agendar(); }));
  }
  function agendar() { if (sessao && !parado && !relogio) relogio = setTimeout(() => { relogio = 0; if (situacao !== 'pendente') conferir(); }, ESPERA); }
  aoSalvar(() => { if (situacao === 'salvo' && andou()) agendar(); });
  addEventListener('online', () => conferir());

  const lerAparelho = async () => { const r = await pedir('contaLer'); aparelho = r.aparelho || ''; return r; };
  const limpar = () => { parado = true; clearTimeout(relogio); clearTimeout(trazer); sessao = null; guardarChave(''); guardar(null); trocarProgresso(null, estado); };
  const naoFaz = async () => ({ erro: 'recusou' });
  return {
    disponivel, precisaEntrar: () => disponivel() && !guarda?.usuario, formasDisponiveis: () => ['apple'],
    situacao: () => (situacao === 'salvo' && importa(estado) !== importa(guarda.base) ? 'conferindo' : situacao), ultimo: () => ultimo,
    pendentes: () => { const b = guarda?.base; return { capturas: b ? Math.max(0, estado.total - (b.total || 0)) : 0, algo: !!b && importa(estado) !== importa(b) }; },
    formas: () => { const f = guarda?.formas || []; return { apple: f.includes('apple'), google: f.includes('google'), email: f.includes('email') }; },
    agora: () => conferir(),
    /** Ao abrir o jogo: retoma a sessão guardada, sem perguntar nada. */
    async iniciar() {
      if (!disponivel()) return; const r = await lerAparelho();
      if (!guarda?.usuario) { if (r.chave) guardarChave(''); return; } // jogo reinstalado: as Chaves do iPhone sobrevivem, a conta entra de novo
      if (!aparelho) { anotar('nuvem: o iPhone não respondeu', r.erro || ''); return por('erro'); }
      if (!r.chave) return por('expirou');
      if (!sessao) sessao = { chave: r.chave, acesso: '', vence: 0, usuario: guarda.usuario, formas: [] }; await conferir();
    },
    /** { ok, nova } ou { erro }. Só responde com o progresso resolvido; se ele veio do servidor, o jogo reabre e não há resposta. */
    async entrar(forma) {
      if (forma !== 'apple') return { erro: 'recusou' };
      if (!aparelho) await lerAparelho(); if (!aparelho) return { erro: 'iphone' };
      const r = await pedir('contaApple', 5 * 60e3); if (r.erro) { anotar('nuvem: Apple', r.erro); return { erro: r.erro === 'cancelou' ? 'cancelou' : 'recusou' }; }
      let s; try { s = lerSessao(await chamar('/auth/v1/token?grant_type=id_token', { corpo: { provider: 'apple', id_token: r.token, nonce: r.nonce } })); }
      catch (e) { anotar('nuvem: entrar falhou', e.status, e.message); return { erro: e.status ? 'recusou' : 'semInternet' }; }
      const voltou = guarda?.usuario === s.usuario;
      if (guarda?.usuario && !voltou) { chamar('/auth/v1/logout?scope=local', { metodo: 'POST', acesso: s.acesso }).catch(() => {}); return { erro: 'emUso' }; } // o progresso daqui é de outra conta: não mistura
      abrirSessao(s); if (!voltou) guardar({ versao: 0, base: null, envios: [], ...(guarda?.tentou === s.usuario ? guarda : {}), usuario: s.usuario, formas: s.formas }); por('conferindo');
      const acerto = acertar(); ocupado = acerto.catch(() => {}).finally(() => { ocupado = null; });
      try { const nova = await acerto; if (parado) await new Promise(() => {}); return { ok: true, nova }; }
      catch (e) { // sem o progresso resolvido a conta não entra neste aparelho; o que há nele fica como estava
        falhou(e); if (!voltou) { clearTimeout(relogio); relogio = 0; sessao = null; guardarChave(''); guardar({ ...guarda, usuario: '', tentou: s.usuario }); por('fora'); } return voltou ? { ok: true, nova: false } : { erro: e.status ? 'recusou' : 'semInternet' };
      }
    },
    pedirCodigo: naoFaz, confirmarCodigo: naoFaz, ligar: naoFaz, desligar: naoFaz, // onda 11B
    /** Envia o que falta, se der, e limpa este aparelho. O jogo reabre na entrada. */
    async sair() {
      if (ocupado) await ocupado; if (parado) return;
      saindo = true; try { if (sessao && andou()) await acertar(); } catch (e) { anotar('nuvem: saiu sem enviar', e.status, e.message); }
      try { if (sessao?.acesso) await chamar('/auth/v1/logout?scope=local', { metodo: 'POST', acesso: sessao.acesso }); } catch {}
      limpar();
    },
    /** Apaga conta, progresso e cópias no servidor e limpa este aparelho. Falso = nada foi apagado. */
    async apagar() {
      if (ocupado) await ocupado; if (parado) return false;
      try { await comSessao('/rest/v1/rpc/apagar_conta', { corpo: {} }); } catch (e) { anotar('nuvem: apagar falhou', e.status, e.message); return false; }
      limpar(); return true;
    },
    /** Saiu da tela: manda já, antes de o iPhone congelar o app. Voltou: vê se outro aparelho jogou. */
    tela(fora) { if (!fora) conferir(); else if (situacao !== 'pendente' && guarda?.base && andou()) conferir(true); },
  };
}
