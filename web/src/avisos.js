import { PEIXES, REGIOES, textoHora } from './peixes.js';
import { FESTAS, diaDaFesta } from './regras.js';
import { agora } from './relogio.js';

// Avisos no celular. Regra de ouro: poucos e úteis. No máximo dois por dia, de assuntos diferentes e com pelo menos 4 horas entre eles, só entre 9h e 20h, e cada vez mais raros para quem sumiu.
// Tudo é remarcado a cada saída do jogo: quem jogou hoje não recebe nada hoje.
export const TIPOS = [
  ['brinde', 'Prêmio diário e missões', 'Quando há algo para receber'],
  ['peixe', 'Horário dos peixes', 'Espécies que faltam no seu álbum'],
  ['torneio', 'Fim do torneio', 'No último dia, antes de encerrar'],
  ['festa', 'Eventos', 'Quando um evento começa'],
];
const DIAS = 864e5, meiaNoite = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
/** Lista do que marcar daqui para a frente: [{ quando, titulo, texto }], até dois por dia. */
export function planejar(estado) {
  const A = estado.avisos; if (!A?.ligado) return [];
  const t0 = agora(), hoje = meiaNoite(t0), em = (n, h, m = 0) => { const d = new Date(hoje); d.setDate(d.getDate() + n); d.setHours(h, m, 0, 0); return d.getTime(); }, dias = new Map(), por = (n, h, titulo, texto, m = 0, fixo = false) => { const l = dias.get(n) || [], o = l[0] && new Date(l[0].quando).getHours(); if (l.length > 1) return; h = Math.max(9, Math.min(20, h)); if (l[0] && Math.abs(o - h) < 5) { if (fixo) return; h = o <= 14 ? o + 5 : o - 5; } const quando = em(n, h, m); dias.set(n, [...l, { quando, titulo, texto }]); };
  const costume = Math.max(9, Math.min(20, new Date(t0).getHours())), nome = estado.nome ? `, ${estado.nome}` : '';
  // brinde: amanhã; depois, só lembretes espaçados
  if (A.brinde) { const b = estado.brinde || {}, d = b.inicio ? Math.floor((Date.parse(new Date(t0).toLocaleDateString('sv')) / DIAS)) - b.inicio + 1 : 99; por(1, costume, d < 7 ? `Prêmio do dia ${d + 1} disponível` : 'Novas missões disponíveis', d < 7 ? 'Entre hoje para receber.' : `Três missões e o peixe do dia esperam por você${nome}.`, 5); por(2, costume, 'Missões do dia disponíveis', 'Conclua as três para ganhar moedas.', 5); por(6, costume, 'Que tal uma pescaria?', 'O peixe do dia vale moedas em dobro.', 5); }
  // festas: só no primeiro dia de cada uma, nos próximos dois meses
  if (A.festa) for (let n = 1; n <= 60; n++) { const d = new Date(hoje); d.setDate(d.getDate() + n); const f = FESTAS.find((q) => diaDaFesta(q.de, d.getFullYear()) === (d.getMonth() + 1) * 100 + d.getDate()); if (f) por(n, 10, `${f.nome} começou`, `Participe do evento e ganhe um item exclusivo: ${f.brinde[2]}.`); }
  const fimDaSemana = (7 - new Date(t0).getDay()) % 7;
  if (A.torneio && fimDaSemana > 0 && estado.torneio?.kg) por(fimDaSemana, 11, 'Último dia do torneio', 'Ainda dá tempo de alcançar a próxima marca.');
  // peixe que falta, na hora em que ele morde
  if (A.peixe) {
    const falta = PEIXES.filter((p) => p.nivel <= estado.nivel && !estado.album[p.id] && p.raridade < 4 && p.horas[0] >= 8 && p.horas[0] <= 19), base = Math.floor(hoje / DIAS);
    for (const [i, n] of [1, 4, 10].entries()) { const p = falta[(base + i * 7) % (falta.length || 1)]; if (p) por(n, p.horas[0], 'Um peixe que falta está no horário', `Morde melhor ${textoHora(p)}, ${p.regiao === 'amazonia' ? 'na' : 'no'} ${REGIOES.find((r) => r.id === p.regiao).nome}. Ainda falta no seu álbum.`, 0, true); }
  }
  return [...dias.values()].flat().filter((a) => a.quando > t0 + 6e5).sort((a, b) => a.quando - b.quando).slice(0, 14);
}
const nativo = () => window.webkit?.messageHandlers?.fisguei;
export function marcar(estado) { nativo()?.postMessage({ tipo: 'avisos', lista: planejar(estado) }); }
/** Pergunta ao iPhone. Responde 'sim', 'nao' (recusado nos Ajustes do iPhone) ou 'indefinido'. */
export function perguntar(pedir) {
  if (!nativo()) return Promise.resolve('indefinido');
  return new Promise((ok) => { const t = setTimeout(() => ok('indefinido'), pedir ? 6e4 : 1500); window.fisgueiAvisos = (r) => { clearTimeout(t); ok(r); }; nativo().postMessage({ tipo: pedir ? 'avisosPedir' : 'avisosEstado' }); });
}
export const abrirAjustesDoIphone = () => nativo()?.postMessage({ tipo: 'avisosAbrir' });
