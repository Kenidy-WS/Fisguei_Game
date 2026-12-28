// Presentes e códigos. O servidor diz o que cada conta pode receber e marca o resgate, uma vez por conta (supabase/migrations/0004).
// Entregar é aqui: soma o prêmio ao progresso e anota em estado.presentes = { id: premio }. Se a resposta se perder ou o jogo fechar no meio,
// o presente continua na lista de resgatados do servidor e é entregue na próxima vez. Dois aparelhos entregando o mesmo: nuvem-juntar.js desconta.
import { ISCAS, migrarIscas } from './regras.js';
import { CATEGORIAS } from './roupas.js';
import { darPremio } from './progresso.js';
import { salvar } from './sistema.js';
import { anotar } from './registro.js';

const itemDe = (p) => p.item && CATEGORIAS.find((c) => c[0] === p.item[0])?.[2].find((i) => i[0] === p.item[1]);
/** Esta versão do jogo conhece tudo o que vem no prêmio? */
export const cabe = (p) => !!p && (!p.isca || !!ISCAS[p.isca]) && (!p.item || !!itemDe(p));
/** O prêmio em palavras: ['300 moedas', '5 Isca especial', 'Gorro de Natal']. */
export const emPalavras = (p) => [p.moedas && `${p.moedas.toLocaleString('pt-BR')} ${p.moedas === 1 ? 'moeda' : 'moedas'}`, p.isca && `${p.qtd} × ${ISCAS[p.isca]?.nome || 'isca'}`, p.item && (itemDe(p)?.[1] || 'item novo')].filter(Boolean);

/** rede: { pedir(funcao, corpo), pronto(): sincronizado e com sessão?, mudou() } */
export function criarPresentes(estado, rede) {
  let abertos = [], visto = 0, buscando = null;
  function entregar(p) {
    if (estado.presentes?.[p.id] || !cabe(p.premio)) return false;
    darPremio(estado, p.premio); migrarIscas(estado.iscas); estado.presentes = { ...estado.presentes, [p.id]: p.premio }; anotar('presente:', p.titulo); salvar(estado); return true;
  }
  const falha = (e) => { anotar('presentes: falhou', e.status || 0, e.message); return { erro: e.status ? 'recusou' : 'semInternet' }; };
  /** Resposta de um resgate. "ja" também passa por aqui: se a entrega anterior se perdeu, acontece agora. */
  function receber(r) {
    const p = r?.presente; if (p) { abertos = abertos.filter((q) => q.id !== p.id); const deu = entregar(p); rede.mudou(); if (deu) return { ok: true, presente: p }; if (!cabe(p.premio)) return { erro: 'versao' }; }
    return { erro: r?.erro || (p ? 'ja' : 'recusou') };
  }
  return {
    /** Presentes à espera: [{ id, titulo, mensagem, premio, fim }]. */
    lista: () => abertos.filter((p) => cabe(p.premio)),
    /** Pergunta ao servidor, no máximo a cada 10 minutos. "ja" = agora mesmo, ao abrir a tela. Nunca lança erro. */
    buscar(ja = false) {
      if (!rede.pronto() || (!ja && Date.now() - visto < 6e5 && Date.now() >= visto)) return Promise.resolve(false);
      return (buscando ||= (async () => {
        const r = await rede.pedir('meus_presentes'); if (!rede.pronto()) return false; visto = Date.now(); abertos = r?.abertos || [];
        for (const p of r?.recebidos || []) entregar(p); rede.mudou(); return true;
      })().catch((e) => { falha(e); return false; }).finally(() => { buscando = null; }));
    },
    async receber(id) { try { return receber(await rede.pedir('receber_presente', { p_id: id })); } catch (e) { return falha(e); } },
    /** { ok, presente } ou { erro }: codigo, vencido, esgotado, ja, espera, versao, semInternet, recusou. */
    async resgatar(codigo) { try { return receber(await rede.pedir('resgatar_codigo', { p_codigo: codigo })); } catch (e) { return falha(e); } },
  };
}
