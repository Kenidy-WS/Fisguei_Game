import { PEIXES, REGIOES, textoHora } from './peixes.js';
import { FESTAS, diaDaFesta } from './regras.js';
import { agora } from './relogio.js';

// Avisos no celular. Regra de ouro: poucos e úteis. No máximo um por dia, só entre 9h e 20h, e cada vez mais raros para quem sumiu.
// Tudo é remarcado a cada saída do jogo: quem jogou hoje não recebe nada hoje.
export const TIPOS = [
  ['brinde', 'Brinde e missões do dia', 'Quando há prêmio esperando'],
  ['peixe', 'Peixe na hora dele', 'Um que ainda falta no seu álbum'],
  ['torneio', 'Fim do torneio', 'No domingo, para dar tempo de um último lance'],
  ['festa', 'Festas e eventos', 'No dia em que a decoração chega'],
];
const DIAS = 864e5, meiaNoite = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
/** Lista do que marcar daqui para a frente: [{ quando, titulo, texto }], um por dia. */
export function planejar(estado) {
  const A = estado.avisos; if (!A?.ligado) return [];
  const t0 = agora(), hoje = meiaNoite(t0), em = (n, h, m = 0) => { const d = new Date(hoje); d.setDate(d.getDate() + n); d.setHours(h, m, 0, 0); return d.getTime(); }, dias = new Map(), por = (n, h, titulo, texto, m = 0) => { if (!dias.has(n)) dias.set(n, { quando: em(n, Math.max(9, Math.min(20, h)), m), titulo, texto }); };
  const costume = Math.max(9, Math.min(20, new Date(t0).getHours())), nome = estado.nome ? `, ${estado.nome}` : '';
  // festas: só no primeiro dia de cada uma, nos próximos dois meses
  if (A.festa) for (let n = 1; n <= 60; n++) { const d = new Date(hoje); d.setDate(d.getDate() + n); const f = FESTAS.find((q) => diaDaFesta(q.de, d.getFullYear()) === (d.getMonth() + 1) * 100 + d.getDate()); if (f) por(n, 10, `${f.nome} começou`, `O rio está todo enfeitado, e tem ${f.brinde[2]} que só sai agora.`); }
  const fimDaSemana = (7 - new Date(t0).getDay()) % 7;
  if (A.torneio && fimDaSemana > 0 && estado.torneio?.kg) por(fimDaSemana, 11, 'Último dia do torneio', 'Ainda dá tempo de um lance daqueles para subir na tabela.');
  // brinde: amanhã; depois, só lembretes espaçados
  if (A.brinde) { const b = estado.brinde || {}, d = b.inicio ? Math.floor((Date.parse(new Date(t0).toLocaleDateString('sv')) / DIAS)) - b.inicio + 1 : 99; por(1, costume, d < 7 ? `Brinde do dia ${d + 1} chegou` : 'Missões novas no rio', d < 7 ? 'Um por dia, e o de hoje não volta. É só passar para pegar.' : `Três missões e o peixe do dia esperando${nome}.`, 5); por(6, costume, 'O rio sentiu sua falta', 'O peixe do dia paga em dobro. Que tal um lance rápido?', 5); }
  // peixe que falta, na hora em que ele morde
  if (A.peixe) {
    const falta = PEIXES.filter((p) => p.nivel <= estado.nivel && !estado.album[p.id] && p.raridade < 4 && p.horas[0] >= 8 && p.horas[0] <= 19), base = Math.floor(hoje / DIAS);
    for (const [i, n] of [3, 10].entries()) { const p = falta[(base + i * 7) % (falta.length || 1)]; if (p) por(n, p.horas[0], `Hora do peixe: ${p.nome}`, `Morde melhor ${textoHora(p)}, ${p.regiao === 'amazonia' ? 'na' : 'no'} ${REGIOES.find((r) => r.id === p.regiao).nome}. Esse ainda falta no seu álbum.`); }
  }
  return [...dias.values()].filter((a) => a.quando > t0 + 6e5).sort((a, b) => a.quando - b.quando).slice(0, 12);
}
const nativo = () => window.webkit?.messageHandlers?.fisguei;
export function marcar(estado) { nativo()?.postMessage({ tipo: 'avisos', lista: planejar(estado) }); }
/** Pergunta ao iPhone. Responde 'sim', 'nao' (recusado nos Ajustes do iPhone) ou 'indefinido'. */
export function perguntar(pedir) {
  if (!nativo()) return Promise.resolve('indefinido');
  return new Promise((ok) => { const t = setTimeout(() => ok('indefinido'), pedir ? 6e4 : 1500); window.fisgueiAvisos = (r) => { clearTimeout(t); ok(r); }; nativo().postMessage({ tipo: pedir ? 'avisosPedir' : 'avisosEstado' }); });
}
export const abrirAjustesDoIphone = () => nativo()?.postMessage({ tipo: 'avisosAbrir' });
