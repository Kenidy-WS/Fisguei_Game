// O tempo do jogo: um lugar só. Enquanto não há servidor, o dia só anda para a frente:
// quem adianta o relógio do aparelho para pegar prêmio e volta fica parado até o tempo real alcançar.
let visto = 0, guardar = () => {};
export function iniciarRelogio(estado, salvar) { visto = estado.relogio || 0; guardar = (v) => { estado.relogio = v; salvar?.(); }; agora(); }
/** Milissegundos de agora, nunca antes do último instante já visto. */
export function agora() {
  const t = Date.now();
  if (t > visto + 6e4) { visto = t; guardar(t); }
  return Math.max(t, visto);
}
const data = () => new Date(agora());
export const hoje = () => data().toLocaleDateString('sv'); // aaaa-mm-dd
export const numeroDoDia = () => Math.floor(Date.parse(hoje()) / 864e5);
/** Semana de segunda a domingo. */
export const numeroDaSemana = () => Math.floor((numeroDoDia() + 3) / 7);
export const faltaDaSemana = () => 7 - ((numeroDoDia() + 3) % 7);
/** Hora do aparelho: peixe, luz e clima seguem o sol de verdade. */
export const horaCerta = () => new Date().getHours();
/** Número de 0 a 1, sempre igual para a mesma semente. */
export function sorte(semente) {
  let h = 2166136261; for (const c of String(semente)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
