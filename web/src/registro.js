// Registro do que acontece no jogo, para copiar dos ajustes e analisar falhas.
const CHAVE = 'fisguei-registro', MAXIMO = 300;
let linhas = [];
try { linhas = JSON.parse(localStorage.getItem(CHAVE) || '[]'); } catch {}
let pendente = 0;
export function anotar(...partes) {
  const d = new Date(), hora = `${d.toLocaleDateString('sv')} ${d.toLocaleTimeString('pt-BR')}`;
  linhas.push(`${hora} ${partes.map((p) => (typeof p === 'string' ? p : JSON.stringify(p))).join(' ')}`.slice(0, 300));
  if (linhas.length > MAXIMO) linhas = linhas.slice(-MAXIMO);
  clearTimeout(pendente);
  pendente = setTimeout(() => { try { localStorage.setItem(CHAVE, JSON.stringify(linhas)); } catch {} }, 400);
}
export const texto = () => linhas.join('\n');
addEventListener('error', (e) => anotar('ERRO', e.message, `${(e.filename || '').split('/').pop()}:${e.lineno}`));
addEventListener('unhandledrejection', (e) => anotar('ERRO promessa', String(e.reason)));
