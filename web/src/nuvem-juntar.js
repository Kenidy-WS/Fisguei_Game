// Junta o progresso de dois aparelhos sem perguntar nada. Regras por campo: seção 5 de docs/NUVEM.md.
// base = a última cópia que os dois lados tinham em comum. O que este aparelho fez = aparelho - base; isso se soma ao servidor.
import { xpNecessario, migrarIscas, estoque } from './regras.js';
import { repetidos, DO_SERVIDOR } from './nuvem-repetidos.js';

/** Ajustes de cada aparelho: não sobem nem descem. */
export const DAQUI = ['som', 'volEfeitos', 'volAmbiente', 'volMusica', 'mesa', 'vibracao', 'luz', 'minimapa', 'temaFesta', 'avisos', 'assistida', 'molduraFoto', 'conviteConta', 'iscaNaAgua'];
const ordenado = (v) => (v && typeof v === 'object' ? (Array.isArray(v) ? v.map(ordenado) : Object.fromEntries(Object.keys(v).sort().filter((k) => v[k] != null).map((k) => [k, ordenado(v[k])]))) : v);
/** Texto que só muda se o progresso mudou: não liga para ordem dos campos, relógio nem ajustes do aparelho. */
export const retrato = (p) => { const d = { ...p }; for (const k of [...DAQUI, 'relogio', 'relogioDia', 'recebidos']) delete d[k]; return JSON.stringify(ordenado(d)); };

const n = (v) => (typeof v === 'number' && isFinite(v) ? v : 0), igual = (a, b) => JSON.stringify(ordenado(a ?? null)) === JSON.stringify(ordenado(b ?? null));
const soma = (b, a, s) => Math.max(0, +(n(s) + n(a) - n(b)).toFixed(4));
const maior = (a, s) => (a == null ? s : s == null ? a : a > s ? a : s), menor = (a, s) => (a == null ? s : s == null ? a : a < s ? a : s);
const une = (a, s) => { const r = [...(s || [])]; for (const x of a || []) if (!r.some((y) => igual(x, y))) r.push(x); return r; };
/** Escolha do jogador: a mais nova que este aparelho fez, senão a do servidor. */
const escolha = (b, a, s) => (a === undefined || igual(a, b) ? s ?? a : a);
const porChave = (a, s, fn) => Object.fromEntries([...new Set([...Object.keys(s || {}), ...Object.keys(a || {})])].map((k) => [k, fn(k)]).filter(([, v]) => v !== undefined));
const xpTotal = (p) => { let t = n(p?.xp); for (let i = 1; i < (p?.nivel || 1); i++) t += xpNecessario(i); return t; };
/** Entre dois registros com data ou semana: o mais recente; na mesma, junta. */
const recente = (a, s, campo, fn) => (!a ? s : !s ? a : a[campo] > s[campo] ? a : a[campo] < s[campo] ? s : fn());

function peixe(b, a, s) {
  if (!a) return s; if (!s) return a; // capturado de um lado só
  const r = { ...s, ...a, qtd: soma(b?.qtd, a.qtd, s.qtd), recorde: Math.max(n(a.recorde), n(s.recorde)), dourado: !!(a.dourado || s.dourado) };
  if (a.trofeu || s.trofeu) r.trofeu = true;
  if (a.premiado || s.premiado) r.premiado = maior(a.premiado, s.premiado); // maestria já paga
  if (a.top || s.top) r.top = une(a.top, s.top).sort((x, y) => y.kg - x.kg).slice(0, 5);
  if (a.mapas && s.mapas) r.mapas = une(a.mapas, s.mapas); else delete r.mapas; // sem "mapas" vale em todos
  return r;
}
const tarefa = (a, s) => { const r = { ...s, feito: Math.max(n(a.feito), n(s.feito)), pago: !!(a.pago || s.pago) }; if (a.ja || s.ja) r.ja = une(a.ja, s.ja); return r; };
const andamento = (m) => (m.pago ? 2 : n(m.feito) / (m.total || 1));
const missoes = (a, s) => ({ ...s, lista: (s.lista || []).map((m, i) => { const q = a.lista?.[i]; return !q ? m : q.tipo === m.tipo && q.alvo === m.alvo ? tarefa(q, m) : andamento(q) > andamento(m) ? q : m; }) });
const CONTA = { desde: (b, a, s) => menor(a, s), ultimoDia: (b, a, s) => maior(a, s), dias: (b, a, s) => maior(a, s), melhorSerie: (b, a, s) => maior(a, s), serie: (b, a, s) => a ?? s };
const REGRA = {
  moedas: soma, total: soma,
  iscas: (b, a, s) => porChave(a, s, (k) => soma(b?.[k], a?.[k], s?.[k])), achados: (b, a, s) => porChave(a, s, (k) => soma(b?.[k], a?.[k], s?.[k])),
  album: (b, a, s) => porChave(a, s, (k) => peixe(b?.[k], a?.[k], s?.[k])),
  varas: (b, a, s) => une(a, s), guardaRoupa: (b, a, s) => une(a, s), premios: (b, a, s) => une(a, s),
  equip: (b, a, s) => porChave(a, s, (k) => escolha(b?.[k], a?.[k], s?.[k])),
  tralha: (b, a, s) => porChave(a, s, (k) => maior(a?.[k], s?.[k])), medalhas: (b, a, s) => porChave(a, s, (k) => maior(a?.[k], s?.[k])), dicas: (b, a, s) => porChave(a, s, (k) => maior(a?.[k], s?.[k])),
  licao: (b, a, s) => maior(a, s), relogio: (b, a, s) => maior(a, s), relogioDia: (b, a, s) => maior(a, s), ofertaDia: (b, a, s) => maior(a, s), fugas: (b, a, s) => a ?? s,
  conta: (b, a, s) => porChave(a, s, (k) => (CONTA[k] || (typeof (a?.[k] ?? s?.[k]) === 'number' ? soma : escolha))(b?.[k], a?.[k], s?.[k])),
  missoes: (b, a, s) => recente(a, s, 'dia', () => missoes(a, s)), semanal: (b, a, s) => recente(a, s, 'semana', () => tarefa(a, s)),
  carimbos: (b, a, s) => recente(a, s, 'semana', () => ({ ...s, dias: une(a.dias, s.dias), pago: !!(a.pago || s.pago) })),
  torneio: (b, a, s) => recente(a, s, 'semana', () => { const m = n(a.kg) > n(s.kg) ? a : s; return a.servidor || s.servidor ? { ...m, servidor: true } : m; }),
  evento: (b, a, s) => (!a ? s : !s ? a : a.chave === s.chave ? { ...s, feito: soma(b?.chave === a.chave ? b.feito : 0, a.feito, s.feito), pago: !!(a.pago || s.pago) } : a.chave === b?.chave ? s : a),
  brinde: (b, a, s) => (!a ? s : !s ? a : { ...s, inicio: menor(a.inicio, s.inicio), pegos: une(...[a, s].map((q) => (q.pegos || []).map((d) => d + q.inicio - menor(a.inicio, s.inicio)))) }),
  presentes: (b, a, s) => ({ ...s, ...a }),
  viveiro: (b, a, s) => { const vagas = maior(a?.vagas, s?.vagas); return { ...s, ...a, vagas, dia: maior(a?.dia, s?.dia), peixes: (escolha(b?.peixes, a?.peixes, s?.peixes) || []).slice(0, vagas) }; },
};

/** Função pura. Devolve o progresso junto, sem os ajustes do aparelho. */
export function juntar(base, aparelho, servidor, { jaEsteve = false } = {}) {
  const limpo = (p) => { const d = structuredClone(p || {}); for (const k of [...DAQUI, 'recebidos']) delete d[k]; migrarIscas(d.iscas); return d; }, b = limpo(base), a = limpo(aparelho), s = limpo(servidor);
  // "Começar do zero" vale mais que qualquer soma: quem recomeçou por último fica inteiro
  if (n(a.recomeco) !== n(s.recomeco)) return n(a.recomeco) > n(s.recomeco) ? a : s;
  if (retrato(a) === retrato(b)) return { ...s, relogio: maior(a.relogio, s.relogio) };
  if (retrato(s) === retrato(b)) return { ...a, relogio: maior(a.relogio, s.relogio) };
  const r = porChave(a, s, (k) => (REGRA[k] || escolha)(b[k], a[k], s[k])); // campo desconhecido segue "escolha": nunca some
  let xp = Math.max(0, xpTotal(s) + xpTotal(a) - xpTotal(b)), nivel = 1; while (xp >= xpNecessario(nivel)) xp -= xpNecessario(nivel++);
  r.nivel = nivel; r.xp = xp;
  // jogou sem conta e entrou numa que já existia: o nome e a aparência dela ficam
  const semConta = !n(b.total) && !n(b.conta?.lances) && !!n(s.total);
  if (semConta) { if (s.nome) r.nome = s.nome; if (s.roupa) r.roupa = s.roupa; }
  // este aparelho já esteve na conta, saiu e jogou sem ela: moedas e prêmios desse jogo novo não somam de novo (peixes e experiência somam)
  if (semConta && jaEsteve) {
    for (const k of DO_SERVIDOR) if (s[k] === undefined) delete r[k]; else r[k] = s[k];
    r.conta.moedas = n(s.conta?.moedas);
  } else {
    // a mesma compra ou o mesmo prêmio nos dois lados conta uma vez
    const d = repetidos(b, a, s);
    r.moedas = Math.max(0, n(s.moedas) + n(a.moedas) - n(b.moedas) + d.moedas);
    if (r.conta) r.conta.moedas = Math.max(0, n(r.conta.moedas) - d.ganhas);
    for (const [k, q] of Object.entries(d.iscas)) if (r.iscas) r.iscas[k] = Math.max(0, n(r.iscas[k]) - q);
  }
  // o mesmo presente entregue nos dois aparelhos: a soma contou duas vezes, desconta uma
  for (const [id, p] of Object.entries(a.presentes || {})) if (s.presentes?.[id] && !b.presentes?.[id]) {
    if (p.moedas) { r.moedas = Math.max(0, n(r.moedas) - p.moedas); r.conta.moedas = Math.max(0, n(r.conta.moedas) - p.moedas); }
    const isca = p.isca === 'artificial' ? 'popper' : p.isca; // estoque antigo, um só
    if (isca && r.iscas) r.iscas[isca] = Math.max(0, n(r.iscas[isca]) - p.qtd);
  }
  if (r.isca && r.isca !== 'minhoca' && !(r.iscas && estoque(r) > 0)) r.isca = 'minhoca';
  return r;
}
