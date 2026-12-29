// Registro do que acontece no jogo, para copiar dos ajustes e analisar falhas.
const CHAVE = 'fisguei-registro', MAXIMO = 600;
let linhas = [];
try { linhas = JSON.parse(localStorage.getItem(CHAVE) || '[]'); } catch {}
let pendente = 0;
export function anotar(...partes) {
  const d = new Date(), hora = `${d.toLocaleDateString('sv')} ${d.toLocaleTimeString('pt-BR')}`;
  linhas.push(`${hora} ${partes.map((p) => (typeof p === 'string' ? p : JSON.stringify(p))).join(' ')}`.slice(0, 600));
  if (linhas.length > MAXIMO) linhas = linhas.slice(-MAXIMO);
  clearTimeout(pendente);
  pendente = setTimeout(() => { try { localStorage.setItem(CHAVE, JSON.stringify(linhas)); } catch {} }, 400);
}
/** Roda `fn` e anota quanto ela segurou o jogo, quando passa de `minimo` milissegundos. */
export function cronometrar(nome, fn, minimo = 0, ...extra) {
  const t0 = performance.now(), r = fn(), ms = Math.round(performance.now() - t0);
  if (ms >= minimo) anotar('tempo', nome, ms, 'ms', ...extra);
  return r;
}
export const texto = () => linhas.join('\n');
globalThis.addEventListener?.('error', (e) => anotar('ERRO', e.message, `${(e.filename || '').split('/').pop()}:${e.lineno}`));
globalThis.addEventListener?.('unhandledrejection', (e) => anotar('ERRO promessa', String(e.reason)));
