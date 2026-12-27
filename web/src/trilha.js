// Música de cada mapa: toca o tema gravado, dá um respiro, passa pela música calma (sistema.js), que é de todos os mapas, e volta. À noite, a calma toca quase o tempo todo.
// Só a do mapa atual fica na memória, e nada disso segura a abertura.
const GANHO = 0.009, SILENCIO = 12, CALMA = 62, CALMA_NOITE = 170; // no meio do controle; segundos
let toca = null, pronto = null, pedido = '', espera = 0, calmaAte = 0, pediuEm = 0;
function pedir(ctx, id) {
  if (pedido === id) return; pedido = id; pronto = null;
  const s = document.createElement('script'); s.src = `musica-${id}.js`; s.async = true;
  s.onload = () => { const b = window.FISGUEI_MUSICA?.[id]; s.remove(); if (!b) return; delete window.FISGUEI_MUSICA[id]; if (pedido === id) ctx.decodeAudioData(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)).then((x) => { if (pedido === id) pronto = x; }, () => {}); };
  s.onerror = () => { s.remove(); }; document.head.append(s);
}
/** No carregamento: a música do mapa já fica lida, para tocar logo depois do toque na placa. */
export function prepararTrilha(ctx, id) { pedir(ctx, id); }
/** Chamado de tempos em tempos. Devolve true quando o tema (ou o respiro) está no ar; false abre espaço para a música calma. */
export function trilha(ctx, saida, id, noite) {
  const t = ctx.currentTime;
  if (t < 2.6 && !toca && pedido !== id) return 'carregando'; // a câmera ainda está entrando: não ler arquivo agora
  if (toca && toca.ctx !== ctx) { toca = null; espera = calmaAte = 0; } // o áudio foi refeito
  if (toca && toca.id !== id) { toca.g.gain.setTargetAtTime(0, t, 0.6); toca.s.stop(t + 3); toca = null; espera = t + 2; calmaAte = 0; }
  if (pedido !== id) { calmaAte = 0; pediuEm = t; } // quem abre o mapa é o tema, de dia e de noite
  pedir(ctx, id);
  if (toca) { if (t < toca.fim) return true; toca = null; espera = t + SILENCIO; calmaAte = espera + (noite ? CALMA_NOITE : CALMA); }
  if (t < espera) return true;
  if (t < calmaAte) return false;
  if (!pronto) return t - pediuEm < 6 ? 'carregando' : false;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = pronto; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(GANHO, t + 1.2);
  s.connect(g).connect(saida); s.start(t + 0.05); toca = { ctx, id, s, g, fim: t + pronto.duration }; return true;
}
