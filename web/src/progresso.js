// Tudo que acontece na pescaria passa por aqui e vira missão, conquista, torneio, brinde.
import { PEIXES } from './peixes.js';
import { MISSOES, SEMANAIS, missoesDoDia, missaoDaSemana, PREMIO_SEMANAL, BRINDES, CARIMBO, CONQUISTAS, PREMIO_MEDALHA, grauDe, torneio, PREMIO_TORNEIO, lugarPorPeso, eventoDeHoje, premioDoEvento, META_EVENTO, hoje } from './regras.js';
import { numeroDoDia, numeroDaSemana } from './relogio.js';

/** Dá um prêmio: { moedas, isca e qtd, item: [categoria, valor] }. Usado pelas regras do jogo e pelos presentes do servidor. */
export function darPremio(estado, b) {
  if (b.moedas) { estado.moedas += b.moedas; estado.conta.moedas += b.moedas; }
  if (b.isca) estado.iscas[b.isca] = (estado.iscas[b.isca] || 0) + b.qtd;
  if (b.item) { const k = `${b.item[0]}:${b.item[1]}`; if (!estado.guardaRoupa.includes(k)) estado.guardaRoupa.push(k); }
}
export function criarProgresso(estado, salvar) {
  const pagar = (n) => darPremio(estado, { moedas: n }), dar = (b) => darPremio(estado, b);
  /** Vira o dia e a semana. O que ficou por receber é pago, nunca se perde. Devolve o recado, se houver. */
  function virar() {
    const avisos = [];
    let sobrou = 0;
    if (!estado.missoes || estado.missoes.dia !== hoje()) {
      for (const m of estado.missoes?.lista || []) if (m.feito >= m.total && !m.pago) { sobrou += m.premio; estado.conta.missoes = (estado.conta.missoes || 0) + 1; }
      estado.missoes = missoesDoDia(estado.nivel, estado);
    }
    if (!estado.semanal || estado.semanal.semana !== numeroDaSemana()) {
      if (estado.semanal && estado.semanal.feito >= estado.semanal.total && !estado.semanal.pago) { dar(PREMIO_SEMANAL); avisos.push('Prêmio da semana passada recebido.'); }
      const c = estado.carimbos; if (c && !c.pago && c.dias.length >= CARIMBO.dias) { dar(CARIMBO); avisos.push('Prêmio de presença da semana passada recebido.'); }
      estado.semanal = missaoDaSemana(); estado.carimbos = { semana: numeroDaSemana(), dias: [], pago: false };
    }
    if (sobrou) { pagar(sobrou); avisos.push(`Prêmios de ontem: +${sobrou} moedas.`); }
    // fecha o torneio que passou
    const t = estado.torneio;
    if (t && t.semana !== numeroDaSemana()) {
      if (t.kg && t.lugar) { const m = PREMIO_TORNEIO[t.lugar - 1] || 0; if (t.lugar <= 3) estado.conta.podios = (estado.conta.podios || 0) + 1; if (t.servidor) avisos.push('Torneio da semana encerrado. O prêmio da classificação chega em Presentes.'); else { pagar(m); avisos.push(`Torneio da semana: ${['medalha de ouro', 'medalha de prata', 'medalha de bronze', 'participação'][t.lugar - 1]}, +${m} moedas.`); } }
      estado.torneio = null;
    }
    if (!estado.torneio) { estado.torneio = { semana: numeroDaSemana(), nivel: estado.nivel, kg: 0, peixe: null, lugar: 0 }; }
    estado.brinde ||= { inicio: numeroDoDia(), pegos: [] };
    const ev = eventoDeHoje(), q = estado.evento;
    if (q && q.chave !== ev.chave && !q.pago && q.feito >= META_EVENTO) { darEvento(q.chave); avisos.push('Prêmio do evento anterior recebido.'); }
    if (q?.chave !== ev.chave) estado.evento = { chave: ev.chave, feito: 0, pago: false };
    salvar();
    return avisos.join(' ');
  }
  function darEvento(chave) { const p = premioDoEvento(chave); pagar(p.moedas); dar(p.item ? { item: p.item } : { isca: p.isca, qtd: p.qtd }); }
  const contaMissao = (m, regra, e) => {
    if (m.feito >= m.total) return false;
    if (regra.zera?.(e)) { m.feito = 0; return false; }
    if (!regra.conta(e, m)) return false;
    if (regra.unico) { const k = regra.unico(e); m.ja ||= []; if (m.ja.includes(k)) return false; m.ja.push(k); }
    m.feito = Math.min(m.total, +(m.feito + (regra.quanto ? regra.quanto(e) : 1)).toFixed(2));
    return m.feito >= m.total;
  };
  const medalhasAntes = () => Object.fromEntries(CONQUISTAS.map((c) => [c.id, grauDe(c, estado)]));
  /** e: { tipo: 'peixe' | 'perfeito' | 'achado' | 'fugiu', ... }. Devolve o que ficou pronto. */
  function registrar(e, antes = medalhasAntes()) {
    const c = estado.conta, prontos = [];
    if (e.tipo === 'fugiu') c.serie = 0;
    if (e.tipo === 'peixe') {
      c.serie = (c.serie || 0) + 1; c.melhorSerie = Math.max(c.melhorSerie || 0, c.serie);
      if (e.zona === 'fundo') c.fundo = (c.fundo || 0) + 1;
      if (e.iscaCerta) c.iscaCerta = (c.iscaCerta || 0) + 1;
      if (e.clima === 'chuva') c.chuva = (c.chuva || 0) + 1;
      if (e.noite) c.noite = (c.noite || 0) + 1;
      if (e.doEvento) estado.evento.feito++;
      const d = numeroDoDia(); if (!estado.carimbos.dias.includes(d)) estado.carimbos.dias.push(d);
      const t = estado.torneio, T = torneio(estado); if (T.liberado && !e.p.ponto && T.regiao.id === e.regiao && e.kg > t.kg) { t.kg = +e.kg.toFixed(2); t.peixe = e.p.id; }
      lugarNoTorneio();
    }
    for (const m of estado.missoes.lista) if (MISSOES[m.tipo] && contaMissao(m, MISSOES[m.tipo], e)) prontos.push({ titulo: 'Missão cumprida', texto: m.texto });
    if (SEMANAIS[estado.semanal.tipo] && contaMissao(estado.semanal, SEMANAIS[estado.semanal.tipo], e)) prontos.push({ titulo: 'Missão da semana', texto: estado.semanal.texto });
    for (const q of CONQUISTAS) { const g = grauDe(q, estado); if (g > (antes[q.id] || 0)) prontos.push({ titulo: 'Conquista', texto: `${q.nome}: ${['bronze', 'prata', 'ouro'][g - 1]}` }); }
    return prontos;
  }
  function lugarNoTorneio() { estado.torneio.lugar = lugarPorPeso(torneio(estado), estado.torneio.kg); return estado.torneio.lugar; }
  // ----- receber -----
  const receber = {
    missao(m) { if (m.pago || m.feito < m.total) return 0; m.pago = true; pagar(m.premio); estado.conta.missoes = (estado.conta.missoes || 0) + 1; salvar(); return m.premio; },
    semanal() { const m = estado.semanal; if (m.pago || m.feito < m.total) return; m.pago = true; dar(PREMIO_SEMANAL); estado.conta.missoes = (estado.conta.missoes || 0) + 1; salvar(); },
    carimbo() { const c = estado.carimbos; if (c.pago || c.dias.length < CARIMBO.dias) return; c.pago = true; dar(CARIMBO); salvar(); },
    conquista(c) { const g = estado.medalhas[c.id] || 0; if (grauDe(c, estado) <= g) return 0; estado.medalhas[c.id] = g + 1; pagar(PREMIO_MEDALHA[g]); salvar(); return PREMIO_MEDALHA[g]; },
    brinde() { const d = diaDoBrinde(); if (d === null || estado.brinde.pegos.includes(d)) return null; estado.brinde.pegos.push(d); dar(BRINDES[d]); salvar(); return BRINDES[d]; },
    evento() { const q = estado.evento; if (q.pago || q.feito < META_EVENTO) return; q.pago = true; darEvento(q.chave); salvar(); },
    viveiro() { const v = estado.viveiro; if (v.dia === hoje()) return 0; const n = visitas(); if (!n) return 0; v.dia = hoje(); pagar(n); salvar(); return n; },
  };
  /** 0 a 6 nos sete primeiros dias; depois disso, null. */
  const diaDoBrinde = () => { const d = numeroDoDia() - estado.brinde.inicio; return d >= 0 && d < 7 ? d : null; };
  const temBrinde = () => { const d = diaDoBrinde(); return d !== null && !estado.brinde.pegos.includes(d); };
  const visitas = () => visitasDe(estado);
  /** Quantas coisas esperam ser recebidas, por aba. */
  function pendentes() {
    return { hoje: estado.missoes.lista.filter((m) => m.feito >= m.total && !m.pago).length + (temBrinde() ? 1 : 0),
      semana: (estado.semanal.feito >= estado.semanal.total && !estado.semanal.pago ? 1 : 0) + (estado.carimbos.dias.length >= CARIMBO.dias && !estado.carimbos.pago ? 1 : 0),
      conquistas: CONQUISTAS.filter((c) => grauDe(c, estado) > (estado.medalhas[c.id] || 0)).length, evento: estado.evento.feito >= META_EVENTO && !estado.evento.pago ? 1 : 0 };
  }
  return { virar, registrar, medalhasAntes, receber, diaDoBrinde, temBrinde, visitas, pendentes, lugarNoTorneio };
}
/** Moedas que o viveiro rende por dia. */
export const visitasDe = (p) => (p.viveiro?.peixes || []).reduce((n, id) => n + (PEIXES.find((q) => q.id === id)?.raridade || 0) * 2 + (p.album?.[id]?.dourado ? 2 : 0), 0);
export { META_EVENTO };
export const totalMedalhas = (estado) => CONQUISTAS.reduce((n, c) => n + grauDe(c, estado), 0);
