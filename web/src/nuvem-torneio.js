// Torneio da semana com jogadores reais: contrato na seção 13 de docs/NUVEM.md (supabase/migrations/0008).
// O jogo guarda a maior marca da semana em estado.torneio. Aqui ela sobe quando há internet; o prêmio volta como presente.
// estado.torneio.servidor = a marca entrou no torneio: o jogo não paga o prêmio das marcas, quem paga é o servidor.
import { torneio, MOLDURAS } from './regras.js';
import { PEIXES, REGIOES } from './peixes.js';
import { salvar } from './sistema.js';
import { anotar } from './registro.js';

const num = (v, teto = 1e9) => (typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(teto, v)) : 0);
const marca = (p) => ({ lugar: Math.max(1, Math.floor(num(p?.lugar))), peixe: PEIXES.some((q) => q.id === p?.peixe) ? p.peixe : '', kg: num(p?.kg, 2000) });
const pessoa = (p) => ({ ...marca(p), id: String(p?.id || ''), nome: String(p?.nome || 'Pescador').slice(0, 16), nivel: Math.max(1, Math.floor(num(p?.nivel, 999))), moldura: MOLDURAS.some((m) => m.id === p?.moldura) ? p.moldura : 'madeira', eu: p?.eu === true });

/** rede: { pedir(funcao, corpo), pronto(), mudou() } */
export function criarTorneio(estado, rede) {
  let enviando = null, recusada = '', semServidor = false; const vistas = new Map();
  async function mandar(t, chave) {
    const r = await rede.pedir('enviar_marca', { p_regiao: torneio(estado).regiao.id, p_peixe: t.peixe, p_kg: t.kg, p_semana: t.semana });
    if (!r?.ok) { if (r?.erro !== 'espera') recusada = chave; anotar('torneio: recusou', r?.erro || ''); return false; }
    const agora = estado.torneio; if (agora?.semana !== t.semana) return false;
    agora.servidor = true; agora.enviado = chave; salvar(estado); rede.mudou(); return true;
  }
  return {
    /** Sobe a maior marca da semana, se ainda não subiu. Nunca lança erro. */
    enviar() {
      const t = estado.torneio; if (semServidor || !t?.kg || !t.peixe || !rede.pronto()) return Promise.resolve(false);
      const chave = `${t.semana}:${t.kg}`; if (t.enviado === chave || recusada === chave) return Promise.resolve(false);
      return (enviando ||= mandar({ ...t }, chave).catch((e) => { if (e.status === 404) semServidor = true; anotar('torneio: falhou', e.status || 0, e.message); return false; }).finally(() => { enviando = null; }));
    },
    /** { ok, semana, regiao, termina_em, participantes, primeiros, eu } ou { erro }: semInternet, recusou. Sem resposta, vale a última vista (antigo). */
    async classificacao(regiao = torneio(estado).regiao.id) {
      if (!REGIOES.some((x) => x.id === regiao)) return { erro: 'recusou' };
      try {
        if (!rede.pronto()) return vistas.has(regiao) ? { ...vistas.get(regiao), antigo: true } : { erro: 'semInternet' };
        await this.enviar(); const r = await rede.pedir('classificacao', { p_regiao: regiao }); if (!r?.ok) return { erro: 'recusou' };
        const v = { ok: true, semana: num(r.semana), regiao, termina_em: num(r.termina_em, 1e14), participantes: Math.floor(num(r.participantes)), primeiros: (Array.isArray(r.primeiros) ? r.primeiros : []).slice(0, 20).map(pessoa).filter((p) => p.id), eu: r.eu ? marca(r.eu) : null };
        vistas.set(regiao, v); return v;
      } catch (e) { anotar('torneio: falhou', e.status || 0, e.message); return vistas.has(regiao) ? { ...vistas.get(regiao), antigo: true } : { erro: e.status ? 'recusou' : 'semInternet' }; }
    },
  };
}
