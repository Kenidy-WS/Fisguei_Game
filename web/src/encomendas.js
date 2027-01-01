// Encomendas do armazém e samburá (0.30.0). Só regra: sem tela e sem cena.
// estado.encomendas = { dia, semana, lista: [3 do dia], grande: {da semana}, cesto: [{ id, kg, o, i }] }
import { PEIXES, REGIOES, doMapa, moraEm } from './peixes.js';
import { valorDe } from './regras.js';
import { hoje, numeroDaSemana, sorte } from './relogio.js';

export const VAGAS_CESTO = 3;
export const GRANDE_BRINDE = { isca: 'especial', qtd: 3 };
const DE_MAPA = { lago: 'do Lago da Fazenda', jauru: 'do Rio Jauru', pantanal: 'do Pantanal', amazonia: 'da Amazônia', litoral: 'do Litoral' };
const porId = Object.fromEntries(PEIXES.map((p) => [p.id, p]));
const medio = (p) => valorDe(p, (p.min + p.max) / 2);
const redondo = (v) => Math.round(v / 10) * 10;
const quilos = (kg) => `${kg.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} kg`;

/** Só se encomenda peixe que o jogador já conhece (está no álbum) e de mapa que ele já abriu. */
function conhecidos(estado, maxRaro) {
  const vistos = new Set();
  for (const r of REGIOES) if (r.nivel <= estado.nivel) for (const p of doMapa(r.id)) if (estado.album[p.id] && p.nivel <= estado.nivel && p.raridade <= (p.ponto ? Math.min(2, maxRaro) : maxRaro)) vistos.add(p.id);
  return [...vistos].map((id) => porId[id]);
}
const escolher = (l, q) => l[Math.floor(sorte(q) * l.length)];
const regioesAbertas = (estado) => REGIOES.filter((r) => r.nivel <= estado.nivel);

function pedidoDoDia(estado, k, dia, fora) {
  const q = (t) => `encomenda ${dia} ${k} ${t}`, l = conhecidos(estado, 3).filter((p) => !fora.has(p.id));
  const r = escolher(regioesAbertas(estado), q('mapa'));
  // três feitios: uma espécie, um peso mínimo e um pedido de qualquer peixe de um tipo
  const feitio = l.length < 2 ? 2 : (k + Math.floor(sorte(q('feitio')) * 3)) % 3;
  if (feitio === 2) {
    const couro = sorte(q('couro')) < 0.6, n = 2;
    return { id: `${dia}-${k}`, texto: couro ? `${n} peixes de couro ${DE_MAPA[r.id]}` : `${n} peixes ${DE_MAPA[r.id]}`, itens: Array.from({ length: n }, () => ({ regiao: r.id, couro: couro || undefined })), premio: couro ? 190 : 120 };
  }
  const p = escolher(l, q('peixe'));
  fora.add(p.id);
  if (feitio === 1 && p.max >= 1) {
    const kg = +(p.min + (p.max - p.min) * 0.35).toFixed(p.max < 2 ? 2 : 1);
    return { id: `${dia}-${k}`, texto: `1 ${p.nome} de ${quilos(kg)} ou mais`, itens: [{ id: p.id, kg }], premio: redondo(medio(p) * 3.5 + 60) };
  }
  const n = p.raridade === 1 ? 2 + (sorte(q('n')) < 0.5 ? 1 : 0) : p.raridade === 2 ? 2 : 1;
  return { id: `${dia}-${k}`, texto: `${n} × ${p.nome}`, itens: Array.from({ length: n }, () => ({ id: p.id })), premio: redondo(medio(p) * n * 2.5 + 40) };
}
function pedidoDaSemana(estado, semana) {
  const q = (t) => `encomenda grande ${semana} ${t}`, l = conhecidos(estado, 3), itens = [];
  for (let k = 0; k < 3; k++) {
    const livres = l.filter((p) => !itens.some((i) => i.id === p.id));
    if (livres.length) itens.push({ id: escolher(livres, q(k)).id });
    else itens.push({ regiao: escolher(regioesAbertas(estado), q(`r${k}`)).id });
  }
  const premio = redondo(itens.reduce((s, i) => s + (i.id ? medio(porId[i.id]) : 60), 0) * 3 + 300);
  return { id: `s${semana}`, semana, texto: itens.map((i) => (i.id ? porId[i.id].nome : `1 peixe ${DE_MAPA[i.regiao]}`)).join(', '), itens, premio };
}

/** Deixa os pedidos em dia. Os aceitos ficam até a entrega; os outros trocam a cada dia. O da semana vale até domingo. */
export function encomendas(estado) {
  const E = (estado.encomendas ||= { dia: '', semana: 0, lista: [], grande: null, cesto: [] });
  const dia = hoje(), semana = numeroDaSemana();
  if (E.dia !== dia) {
    const fora = new Set();
    for (const o of E.lista) if (o.aceita && !o.paga) for (const i of o.itens) if (i.id) fora.add(i.id);
    E.lista = [0, 1, 2].map((k) => { const o = E.lista[k]; return o?.aceita && !o.paga ? o : pedidoDoDia(estado, k, dia, fora); });
    E.dia = dia;
  }
  if (E.semana !== semana) { E.grande = pedidoDaSemana(estado, semana); E.semana = semana; }
  const vivos = new Set([...E.lista, E.grande].filter((o) => o && !o.paga).map((o) => o.id));
  E.cesto = E.cesto.filter((c) => vivos.has(c.o));
  return E;
}
export const todas = (E) => [...E.lista, E.grande].filter(Boolean);
export const noCesto = (E, o, i) => E.cesto.some((c) => c.o === o.id && c.i === i);
export function aceitar(estado, id) { const o = todas(encomendas(estado)).find((q) => q.id === id); if (o && !o.paga) o.aceita = true; return o; }
export function desistir(estado, id) {
  const E = encomendas(estado), o = todas(E).find((q) => q.id === id);
  if (!o || o.paga) return;
  o.aceita = false; for (const i of o.itens) delete i.entregue; E.cesto = E.cesto.filter((c) => c.o !== id);
}
const serve = (item, p, kg, regiao) => (item.id ? item.id === p.id && (!item.kg || kg >= item.kg) : item.regiao === regiao && moraEm(p, regiao) && (!item.couro || !!p.arte.bigode));

/** O peixe acabou de sair da água: se alguma encomenda aceita pede, vai uma cópia para o samburá. Devolve a encomenda. */
export function pescou(estado, p, kg, regiao) {
  const E = encomendas(estado);
  if (E.cesto.length >= VAGAS_CESTO) return null;
  for (const o of todas(E)) {
    if (!o.aceita || o.paga) continue;
    // primeiro o pedido mais exigente (espécie), depois o genérico
    const i = o.itens.findIndex((item, k) => !item.entregue && !noCesto(E, o, k) && serve(item, p, kg, regiao));
    if (i >= 0) { E.cesto.push({ id: p.id, kg: +kg.toFixed(3), o: o.id, i }); return o; }
  }
  return null;
}
/** Entrega no balcão tudo o que está no samburá e paga as encomendas completas. */
export function entregar(estado) {
  const E = encomendas(estado), r = { peixes: E.cesto.length, moedas: 0, prontas: [], grande: false };
  for (const c of E.cesto) { const o = todas(E).find((q) => q.id === c.o); if (o?.itens[c.i]) o.itens[c.i].entregue = true; }
  E.cesto = [];
  for (const o of todas(E)) {
    if (o.paga || !o.itens.every((i) => i.entregue)) continue;
    o.paga = true; r.moedas += o.premio; r.prontas.push(o);
    const c = (estado.conta ||= {});
    c.entregas = (c.entregas || 0) + 1;
    if (o === E.grande) { r.grande = true; c.grandes = (c.grandes || 0) + 1; estado.iscas[GRANDE_BRINDE.isca] = (estado.iscas[GRANDE_BRINDE.isca] || 0) + GRANDE_BRINDE.qtd; }
  }
  estado.moedas += r.moedas; if (estado.conta) estado.conta.moedas = (estado.conta.moedas || 0) + r.moedas;
  return r;
}
