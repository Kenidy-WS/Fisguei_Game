// A mesma compra ou o mesmo prêmio feito nos dois lados (dois aparelhos sem sincronizar) conta uma vez.
// Devolve o acerto do saldo: compra repetida devolve o preço; prêmio repetido é descontado. Função pura, usada por nuvem-juntar.js.
import { VARAS, GRAUS, EQUIPAMENTO, VAGAS, BRINDES, CARIMBO, PREMIO_SEMANAL, PREMIO_MEDALHA, PREMIO_MAESTRIA, PREMIO_TORNEIO, FESTAS, META_EVENTO, premioDoEvento, maestriaDe } from './regras.js';
import { PEIXES, REGIOES } from './peixes.js';
import { CATEGORIAS } from './roupas.js';
import { ACHADOS, PREMIO_ACHADOS } from './achados.js';
import { visitasDe } from './progresso.js';

/** O que envolve moeda: num jogo sem conta repetido, fica o que a conta já tinha. */
export const DO_SERVIDOR = ['moedas', 'iscas', 'isca', 'varas', 'vara', 'guardaRoupa', 'tralha', 'equip', 'medalhas', 'premios', 'viveiro', 'achados', 'missoes', 'semanal', 'carimbos', 'evento', 'brinde', 'torneio', 'ofertaDia'];

const n = (v) => (typeof v === 'number' && isFinite(v) ? v : 0);
/** O que os dois lados têm e a base não tinha. */
const nosDois = (b, a, s) => (a || []).filter((x) => (s || []).includes(x) && !(b || []).includes(x));
const preco = (chave) => { const [cat, v] = chave.split(':'); return CATEGORIAS.find((c) => c[0] === cat)?.[2].find((i) => i[0] === v)?.[2] || 0; };

export function repetidos(b, a, s) {
  const d = { moedas: 0, ganhas: 0, iscas: {} };
  const devolve = (m) => { d.moedas += n(m); };
  const desconta = (p) => { if (!p) return; d.moedas -= n(p.moedas); d.ganhas += n(p.moedas); if (p.isca) d.iscas[p.isca] = (d.iscas[p.isca] || 0) + p.qtd; };

  // ----- compras -----
  for (const i of nosDois(b.varas, a.varas, s.varas)) devolve(VARAS[i]?.preco);
  // peça que também se ganha de graça não devolve dinheiro
  const dados = new Set([...BRINDES.map((x) => x.item), ...FESTAS.map((f) => f.brinde), ...Object.values({ ...a.presentes, ...s.presentes }).map((p) => p?.item)].filter(Boolean).map((i) => `${i[0]}:${i[1]}`));
  const pecas = nosDois(b.guardaRoupa, a.guardaRoupa, s.guardaRoupa).filter((k) => !dados.has(k)).map(preco);
  for (const p of pecas) devolve(p);
  if (pecas.length && (a.ofertaDia !== b.ofertaDia || s.ofertaDia !== b.ofertaDia)) devolve(-Math.round(Math.max(...pecas) * 0.4)); // uma delas pode ter saído com o desconto do dia
  for (const e of EQUIPAMENTO) if (e.id in (a.equip || {}) && e.id in (s.equip || {}) && !(e.id in (b.equip || {}))) devolve(e.preco);
  for (const [id, g] of Object.entries(a.tralha || {})) for (let q = n(b.tralha?.[id]) + 1; q <= Math.min(g, n(s.tralha?.[id])); q++) devolve(GRAUS.preco[q]);
  for (let v = b.viveiro?.vagas || 3; v < Math.min(n(a.viveiro?.vagas), n(s.viveiro?.vagas)); v++) devolve(VAGAS[v + 1]);

  // ----- prêmios de uma vez só -----
  for (const id of nosDois(b.premios, a.premios, s.premios)) desconta({ moedas: REGIOES.find((r) => r.id === id)?.premio });
  for (const [id, g] of Object.entries(a.medalhas || {})) for (let q = n(b.medalhas?.[id]); q < Math.min(g, n(s.medalhas?.[id])); q++) desconta({ moedas: PREMIO_MEDALHA[q] });
  // maestria: só o que o jogo anotou como pago (a soma dos peixes pode passar do grau sem ter pago)
  for (const [id, y] of Object.entries(a.album || {})) for (let g = Math.max(n(b.album?.[id]?.premiado), maestriaDe(PEIXES.find((p) => p.id === id), b.album?.[id])); g < Math.min(n(y.premiado), n(s.album?.[id]?.premiado)); g++) desconta({ moedas: PREMIO_MAESTRIA[g].moedas });
  const completa = (x) => ACHADOS.every((q) => x.achados?.[q.id]);
  if (completa(a) && completa(s) && !completa(b)) desconta({ moedas: PREMIO_ACHADOS });
  if (n(b.licao) < 9 && n(a.licao) >= 9 && n(s.licao) >= 9) desconta({ moedas: 50 }); // primeira pescaria

  // ----- prêmios do dia e da semana: recebidos no mesmo período, ou pagos sozinhos quando ele virou -----
  /** campo com período; pronto(x) = podia receber e não recebeu; valor(x) = o prêmio */
  const periodo = (campo, chave, pronto, valor) => {
    const x = b[campo], y = a[campo], z = s[campo]; if (!y || !z) return;
    if (y[chave] === z[chave] && y.pago && z.pago && !(x?.[chave] === y[chave] && x.pago)) desconta(valor(y));
    if (x && y[chave] !== x[chave] && z[chave] !== x[chave] && !x.pago && pronto(x)) desconta(valor(x));
  };
  periodo('semanal', 'semana', (x) => x.feito >= x.total, () => PREMIO_SEMANAL);
  periodo('carimbos', 'semana', (x) => x.dias?.length >= CARIMBO.dias, () => CARIMBO);
  periodo('evento', 'chave', (x) => x.feito >= META_EVENTO, (x) => { const p = premioDoEvento(x.chave); return { moedas: p.moedas, isca: p.isca, qtd: p.qtd }; });
  const bm = b.missoes, am = a.missoes, sm = s.missoes;
  if (am && sm && am.dia === sm.dia) am.lista?.forEach((m, i) => { const o = sm.lista?.[i]; if (m.pago && o?.pago && o.tipo === m.tipo && o.alvo === m.alvo && !(bm?.dia === am.dia && bm.lista?.[i]?.pago)) desconta({ moedas: m.premio }); });
  if (bm && am && sm && am.dia !== bm.dia && sm.dia !== bm.dia) for (const m of bm.lista || []) if (m.feito >= m.total && !m.pago) desconta({ moedas: m.premio });
  const t = b.torneio;
  if (t?.kg && t.lugar && !t.servidor && a.torneio?.semana !== t.semana && s.torneio?.semana !== t.semana && !a.torneio?.servidor && !s.torneio?.servidor) desconta({ moedas: PREMIO_TORNEIO[t.lugar - 1] });
  // brinde dos primeiros dias (mesmo calendário) e viveiro do mesmo dia
  const bb = a.brinde, sb = s.brinde;
  if (bb && sb && bb.inicio === sb.inicio) for (const dia of nosDois(b.brinde?.pegos, bb.pegos, sb.pegos)) { const p = BRINDES[dia]; desconta(p && { moedas: p.moedas, isca: p.isca, qtd: p.qtd }); }
  if (a.viveiro?.dia && a.viveiro.dia === s.viveiro?.dia && b.viveiro?.dia !== a.viveiro.dia) desconta({ moedas: Math.min(visitasDe(a), visitasDe(s)) });
  return d;
}
