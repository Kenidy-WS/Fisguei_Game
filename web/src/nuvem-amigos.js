// Amigos: contrato com o servidor na seção 10 de docs/NUVEM.md. O servidor lê o progresso de quem é amigo e devolve só o que pode ser visto.
// Enquanto as funções não existirem no banco, existe() é falso e nada disto aparece no jogo.
import { CATEGORIAS, TRAJES, ROUPA_PADRAO } from './roupas.js';
import { MOLDURAS, TITULOS_MAESTRIA } from './regras.js';
import { PEIXES } from './peixes.js';
import { anotar } from './registro.js';

const CHAVE = 'fisguei-amigos', num = (v, teto = 1e9) => (typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(teto, v)) : 0), COR = /^#[0-9a-f]{6}$/i;
/** O que vem de outra pessoa nunca é usado cru: só valem os itens que esta versão conhece. */
export function roupaSegura(r) {
  const s = { ...ROUPA_PADRAO }; if (!r || typeof r !== 'object') return s;
  for (const [cat, , itens] of CATEGORIAS) if (!['traje', 'acessorio'].includes(cat) && itens.some((i) => i[0] === r[cat])) s[cat] = r[cat];
  const t = Object.values(TRAJES).find((q) => q[0] === r.camisa && q[1] === r.colete && q[2] === r.calca); if (t) [s.camisa, s.colete, s.calca] = t;
  const ac = CATEGORIAS.find((c) => c[0] === 'acessorio')[2].map((i) => i[0]), l = (Array.isArray(r.acessorios) ? r.acessorios : [r.acessorio]).filter((a) => a !== 'nenhum' && ac.includes(a)).slice(0, 4);
  s.acessorios = l; s.acessorio = l.at(-1) || 'nenhum'; s.polarizado = !!r.polarizado && !l.includes('oculos'); if (!COR.test(s.boia)) s.boia = ROUPA_PADRAO.boia;
  return s;
}
const pessoa = (p) => ({ id: String(p?.id || ''), codigo: /^[A-Z0-9]{8}$/.test(p?.codigo) ? p.codigo : '', nome: String(p?.nome || 'Pescador').slice(0, 16), nivel: Math.max(1, Math.floor(num(p?.nivel, 999))), titulo: TITULOS_MAESTRIA.find((t) => t.id === p?.titulo)?.nome || '', moldura: MOLDURAS.some((m) => m.id === p?.moldura) ? p.moldura : 'madeira', roupa: roupaSegura(p?.roupa), especies: Math.floor(num(p?.especies, PEIXES.length)), total: Math.floor(num(p?.total)) });
function perfil(p) {
  const album = {}; for (const q of PEIXES) { const r = p?.album?.[q.id]; if (r && num(r.qtd) > 0) album[q.id] = { qtd: Math.floor(num(r.qtd)), recorde: num(r.recorde, 2000), dourado: !!r.dourado, trofeu: !!r.trofeu }; }
  return { ...pessoa(p), album, especies: Object.keys(album).length };
}

/** rede: { pedir(funcao, corpo), pronto(), mudou() } */
export function criarAmigos(rede) {
  let dados = { codigo: '', amigos: [], pedidos: [], enviados: [], bloqueados: [], mostrar_online: true }, tem = false, visto = 0, buscando = null, semPresenca = false; const fichas = new Map();
  try { tem = localStorage.getItem(CHAVE) === '1'; } catch {}
  const existe = (v) => { if (v === tem) return; tem = v; try { localStorage.setItem(CHAVE, v ? '1' : '0'); } catch {} };
  const falha = (e) => { if (e.status === 404) existe(false); anotar('amigos: falhou', e.status || 0, e.message); return { erro: e.status ? 'recusou' : 'semInternet' }; };
  /** Toda ação responde já com a lista nova. */
  const guardar = (r) => { if (!r || typeof r !== 'object') return; const l = r.lista || r; if (typeof l.codigo !== 'string') return; existe(true); visto = Date.now(); const q = (v) => (Array.isArray(v) ? v : []).slice(0, 100).map(pessoa).filter((p) => p.id); dados = { codigo: l.codigo.slice(0, 12), amigos: (Array.isArray(l.amigos) ? l.amigos : []).slice(0, 100).map((p) => ({ ...pessoa(p), online: p?.online === true })).filter((p) => p.id), pedidos: q(l.pedidos), enviados: q(l.enviados), mostrar_online: l.mostrar_online !== false, bloqueados: (Array.isArray(l.bloqueados) ? l.bloqueados : []).slice(0, 100).map((p) => ({ id: String(p?.id || ''), nome: String(p?.nome || 'Pescador').slice(0, 16) })).filter((p) => p.id) }; rede.mudou(); };
  const agir = async (nome, corpo) => { try { const r = await rede.pedir(nome, corpo); guardar(r); return r?.ok ? { ok: true, ja: !!r.ja } : { erro: r?.erro || 'recusou' }; } catch (e) { return falha(e); } };
  return {
    existe: () => tem,
    /** "online" vale o que o servidor disse há menos de 2 minutos; depois disso, ninguém é dado como online. */
    lista: () => (Date.now() - visto < 12e4 ? dados : { ...dados, amigos: dados.amigos.map((p) => ({ ...p, online: false })) }),
    /** "Estou aqui." Sem resposta, fica para a próxima vez. Um 404 aqui não esconde os Amigos: só falta a função no banco. */
    presenca() { if (!tem || semPresenca || !rede.pronto()) return Promise.resolve(); return rede.pedir('marcar_presenca').then(() => {}, (e) => { if (e.status === 404) semPresenca = true; }); },
    mostrarOnline: (v) => agir('definir_mostrar_online', { p: !!v }),
    /** Pergunta ao servidor, no máximo a cada 5 minutos. "ja" = agora. Nunca lança erro. */
    buscar(ja = false) {
      if (!rede.pronto() || (!ja && Date.now() - visto < 3e5 && Date.now() >= visto)) return Promise.resolve(false);
      return (buscando ||= rede.pedir('meus_amigos').then((r) => { guardar(r); return true; }, (e) => { falha(e); return false; }).finally(() => { buscando = null; }));
    },
    /** erros: codigo, voce, ja, cheio, espera, semInternet, recusou */
    pedir: (codigo) => agir('pedir_amizade', { p_codigo: codigo.replace(/[^a-z0-9]/gi, '').toUpperCase() }),
    responder: (id, aceita) => agir('responder_amizade', { p_id: id, p_aceita: aceita }),
    remover: (id) => { fichas.delete(id); return agir('remover_amigo', { p_id: id }); },
    bloquear: (id) => { fichas.delete(id); return agir('bloquear_jogador', { p_id: id }); },
    desbloquear: (id) => agir('desbloquear_jogador', { p_id: id }),
    denunciar: (id, motivo) => agir('denunciar_jogador', { p_id: id, p_motivo: motivo }),
    /** Perfil e álbum de um amigo. Sem internet, vale o último visto com o jogo aberto. */
    async ver(id) { try { const r = await rede.pedir('perfil_do_amigo', { p_id: id }); if (!r?.ok) { fichas.delete(id); this.buscar(true); return { erro: r?.erro || 'recusou' }; } const p = perfil(r.perfil); fichas.set(id, p); return { ok: true, perfil: p }; } catch (e) { const f = falha(e); return fichas.has(id) ? { ok: true, perfil: fichas.get(id), antigo: true } : f; } },
  };
}
