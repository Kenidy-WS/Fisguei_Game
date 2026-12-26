// O tempo do jogo: um lugar só. Quem manda é a hora do servidor; sem ela, vale a do aparelho, que só anda para a frente.
// O iPhone tem um contador que corre até com a tela bloqueada e não muda quando se troca a data (window.fisgueiContinuo, posto pelo app).
// A cada resposta do servidor guardamos os dois juntos ("marco"). Depois disso, contador + marco dizem a hora certa até sem internet.
// O contador zera quando o iPhone é religado: aí a conta não fecha com a data, e pedimos a hora de novo.
let visto = 0, dia = '', desvio = 0, marco = null, segura = 0, estado = {}, guardar = () => {};
const FOLGA = 12e4, ESPERA = 4000, agoraNaTela = () => performance.now();
export function iniciarRelogio(e, salvar) {
  estado = e; visto = e.relogio || 0; dia = e.relogioDia || ''; guardar = () => { estado.relogio = visto; if (dia) estado.relogioDia = dia; salvar?.(); };
  try { marco = JSON.parse(window.fisgueiNuvem || 'null')?.hora || null; } catch {}
  conferirContador(); agora();
}
/** Contador do iPhone neste instante, ou null fora do app. */
const contador = () => { const q = window.fisgueiContinuo; return q ? q.c + (Date.now() - q.d) : null; };
/** A data do aparelho bate com o contador? Se não bate, foi mexida ou o iPhone foi religado: o dia espera a resposta do servidor, por pouco tempo. */
function conferirContador() {
  segura = 0; const c = contador(); if (!marco || c === null) return;
  const falta = marco.s + (c - marco.c) - Date.now();
  if (Math.abs(falta - marco.v) < FOLGA) desvio = falta; else if (navigator.onLine !== false) segura = agoraNaTela() + ESPERA; else desvio = 0;
}
/** O jogo saiu da tela: a data só muda lá fora. O dia fica parado até a volta ser conferida. */
export const sairDoRelogio = () => { segura = Infinity; };
export const voltarAoRelogio = () => conferirContador();
/** Sem resposta do servidor: segue com a hora do aparelho. */
export function semHora() { if (segura) { segura = 0; desvio = 0; } }
/** Chegou a hora do servidor. Devolve o marco para guardar. */
export function acertarHora(servidor) {
  desvio = servidor - Date.now(); segura = 0; const c = contador(); marco = c === null ? null : { s: servidor, c, v: desvio };
  if (visto > servidor + FOLGA) voltarNoTempo(servidor); else agora();
  return marco;
}
/** Este aparelho já viveu dias que ainda não chegaram. Volta para hoje sem dar nada de novo: o que foi feito "amanhã" passa a contar como de hoje. */
function voltarNoTempo(servidor) {
  visto = servidor; dia = diaDe(servidor); const n = numeroDe(dia), semana = Math.floor((n + 3) / 7), e = estado;
  if (e.missoes?.dia > dia) e.missoes.dia = dia;
  for (const k of ['semanal', 'carimbos', 'torneio']) if (e[k]?.semana > semana) e[k].semana = semana;
  if (e.carimbos?.dias) e.carimbos.dias = [...new Set(e.carimbos.dias.map((d) => Math.min(d, n)))];
  if (e.brinde?.inicio > n) e.brinde.inicio = n;
  if (e.viveiro?.dia > dia) e.viveiro.dia = dia;
  if (typeof e.ofertaDia === 'string' && e.ofertaDia > dia) e.ofertaDia = dia;
  guardar();
}
const parado = () => segura && agoraNaTela() < segura;
/** Milissegundos de agora, nunca antes do último instante já visto. */
export function agora() {
  if (visto && parado()) return visto;
  if (segura) semHora(); // o servidor não respondeu a tempo
  const t = Date.now() + desvio;
  if (t > visto + 6e4) { visto = t; guardar(); }
  return Math.max(t, visto);
}
const diaDe = (t) => new Date(t).toLocaleDateString('sv'), numeroDe = (d) => Math.floor(Date.parse(d) / 864e5);
/** aaaa-mm-dd. Também não volta: trocar o fuso horário não repete o dia. */
export function hoje() { const d = diaDe(agora()); if (d > dia) { dia = d; if (estado.relogioDia !== d) guardar(); } return dia; }
export const numeroDoDia = () => numeroDe(hoje());
/** Semana de segunda a domingo. */
export const numeroDaSemana = () => Math.floor((numeroDoDia() + 3) / 7);
export const faltaDaSemana = () => 7 - ((numeroDoDia() + 3) % 7);
/** Hora de agora, no fuso do aparelho: peixe, luz e clima seguem o sol de verdade. */
export const horaCerta = () => new Date(Date.now() + desvio).getHours();
/** Número de 0 a 1, sempre igual para a mesma semente. */
export function sorte(semente) {
  let h = 2166136261; for (const c of String(semente)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
