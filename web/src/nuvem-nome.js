// Nome único e troca paga: contrato na seção 14 de docs/NUVEM.md (supabase/migrations/0009).
// Com conta, quem manda no nome é o servidor. Sem conta, o nome é só deste aparelho.
import { salvar } from './sistema.js';
import { anotar } from './registro.js';

const ERROS = ['emUso', 'vetado', 'invalido', 'moedas'];

/** rede: { pedir(funcao, corpo), pronto(), comConta(), acertar(): sobe e traz o que falta, trocar(fn): uma gravação por vez, mudou() } */
export function criarNome(estado, rede) {
  let visto = { nome: null, escolher: null, custo: 3000 }, chegou = false;
  const atual = () => ({ ...visto, chegou });
  /** O servidor respondeu qual é o meu nome: o aparelho fica igual ao que os outros veem. */
  async function buscar() {
    if (!rede.pronto()) return false;
    try {
      const r = await rede.pedir('meu_nome'); if (!r?.ok) return false;
      visto = { nome: typeof r.nome === 'string' ? r.nome.slice(0, 16) : null, escolher: ['emUso', 'vetado'].includes(r.escolher) ? r.escolher : null, custo: Number.isFinite(r.custo) ? r.custo : 3000 }; chegou = true;
      if (visto.nome && estado.nome !== visto.nome) { estado.nome = visto.nome; salvar(estado); }
      rede.mudou(); return true;
    } catch (e) { anotar('nome: falhou', e.status || 0, e.message); return false; }
  }
  return {
    situacao: atual, buscar,
    /** { ok, nome, cobrado } ou { erro }: semConta, semInternet, emUso, vetado, invalido, moedas, recusou. */
    async definir(texto) {
      if (!rede.comConta()) return { erro: 'semConta' };
      await rede.acertar(); // as moedas daqui precisam estar no servidor antes da cobrança
      if (!rede.pronto()) return { erro: 'semInternet' };
      try {
        const r = await rede.trocar(String(texto || ''));
        if (!r?.ok) return { erro: ERROS.includes(r?.erro) ? r.erro : 'recusou', ...(Number.isFinite(r?.custo) ? { custo: r.custo } : {}) };
        visto = { ...visto, nome: r.nome, escolher: null }; chegou = true; rede.mudou();
        return { ok: true, nome: r.nome, cobrado: r.cobrado };
      } catch (e) { anotar('nome: falhou', e.status || 0, e.message); return { erro: e.status ? 'recusou' : 'semInternet' }; }
    },
  };
}
