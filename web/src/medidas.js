// Uma linha por minuto de jogo no registro: fluidez por fase, peso da cena e estado do iPhone.
import { anotar } from './registro.js';

const zero = () => ({ tempo: 0, quadros: 0, lentos: 0, pior: 0, fases: {} });
let soma = zero();
export let aparelho = null; // o que o iPhone informou por último: { calor, bateria, carregando, economia }

export function doAparelho(a) {
  const antes = aparelho; aparelho = a;
  if (!antes || antes.calor !== a.calor || antes.carregando !== a.carregando || antes.economia !== a.economia) anotar('iPhone:', textoAparelho());
}
const textoAparelho = () => (!aparelho ? 'sem dado do aparelho' : `calor ${aparelho.calor}, bateria ${aparelho.bateria < 0 ? '?' : `${aparelho.bateria}%`}${aparelho.carregando ? ' carregando' : ''}${aparelho.economia ? ', pouca energia' : ''}`);

/** `dt` em segundos desde o quadro anterior; `calculo` e `desenho` em milissegundos dentro dele. */
export function quadro(dt, fase, calculo, desenho) {
  if (dt > 1) return;
  soma.tempo += dt; soma.quadros++;
  if (dt > 0.034) soma.lentos++;
  soma.pior = Math.max(soma.pior, dt);
  const f = soma.fases[fase] || (soma.fases[fase] = { tempo: 0, n: 0, c: 0, d: 0 });
  f.tempo += dt; f.n++; f.c += calculo; f.d += desenho;
}

/** Fecha o minuto quando ele completa (ou já, com `agora`, se houver ao menos 5 s). */
export function fechar(contexto, agora = false) {
  if (soma.tempo < (agora ? 5 : 60)) return false;
  const fases = Object.entries(soma.fases).filter(([, f]) => f.tempo >= 1).sort((a, b) => b[1].tempo - a[1].tempo)
    .map(([nome, f]) => `${nome} ${Math.round(f.n / f.tempo)}q ${(f.c / f.n).toFixed(1)}+${(f.d / f.n).toFixed(1)}ms`);
  anotar('minuto', contexto(), '|', fases.join(', '), `| lentos ${soma.lentos}/${soma.quadros} pior ${Math.round(soma.pior * 1000)}ms |`, textoAparelho());
  soma = zero();
  return true;
}
