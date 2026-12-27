// Sons gravados (CC0), num arquivo à parte que só carrega depois da abertura.
// Volumes escolhidos pelo Kenidy em 25/12 e corrigidos por ele em 26/12, depois de ouvir no iPhone. Às 17:16 ele pediu arremesso um pouco mais alto e o toque na isca e na boia mais alto. Os de 26/12 (12:30) saem de arte/sons/gravados.py.
// Para voltar um som ao antigo, feito por código, basta tirar a linha dele de MESA.
export const MESA = {
  passoMadeira: [16, 'passo_wood_1', 'passo_wood_2', 'passo_wood_3'], passoGrama: [8, 'passo_grass_1', 'passo_grass_2', 'passo_grass_3'],
  arremesso: [6.6, 'vara3'], molinete: [5.5, 'clique1'], beliscou: [13, 'ploc_grave'], artificial: [9, 'ploc_duplo'], salto: [8, 'peixe1'], perdeu: [10, 'arrebenta1'],
  rio: [2, 'rio1'], passaro: [2, 'passaro3', 'passaro5'], noite: [1.3, 'noite1'], sapo: [1.3, 'sapo3'], chuva: [4, 'chuva2'], onda: [2, 'onda1', 'onda4'], gaivota: [8, 'gaivota1'],
};
const ganho = (v) => (v / 100) ** 1.5;
const crus = {}, prontos = {}, vez = {}, fundos = {};
let pedido = false;
/** Carrega o arquivo dos sons sem segurar a abertura. */
export function pedirSons() {
  if (pedido) return; pedido = true;
  const s = document.createElement('script'); s.src = 'sons.js'; s.async = true; s.onload = () => { Object.assign(crus, window.FISGUEI_SONS); delete window.FISGUEI_SONS; }; document.head.append(s);
}
function ler(ctx, nome) {
  if (prontos[nome] || !crus[nome]) return prontos[nome];
  const b = crus[nome]; delete crus[nome];
  ctx.decodeAudioData(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)).then((x) => { prontos[nome] = x; }, () => {});
}
/** Decodifica um por vez, para não pesar num quadro só. Diz se ainda falta. */
export function preparar(ctx) { const n = Object.keys(crus)[0]; if (n) ler(ctx, n); return !!n; }
/** Toca um som gravado. Devolve false quando ele não existe ou ainda não carregou: aí vale o antigo. */
export function tocar(ctx, saida, id, forca = 1, tom = 1) {
  const m = MESA[id]; if (!m) return false;
  const b = ler(ctx, m[1 + (vez[id] = ((vez[id] ?? -1) + 1) % (m.length - 1))]); if (!b) return false;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = tom * (0.95 + Math.random() * 0.1); g.gain.value = ganho(m[0]) * forca; s.connect(g).connect(saida); s.start(); return true;
}
/** Som contínuo: cópias que se cruzam, sem emenda. Chamado de tempos em tempos com a força desejada (0 apaga). */
export function fundo(ctx, saida, id, forca) {
  const m = MESA[id], b = m && (forca > 0 || fundos[id]) && ler(ctx, m[1]); if (!b) return false;
  let f = fundos[id]; if (f && f.ctx !== ctx) f = null; // o áudio foi refeito
  if (!f) { f = fundos[id] = { ctx, g: ctx.createGain(), fim: 0 }; f.g.gain.value = 0; f.g.connect(saida); }
  f.g.gain.setTargetAtTime(ganho(m[0]) * forca, ctx.currentTime, 0.9);
  const x = Math.min(2, b.duration / 4), t = Math.max(ctx.currentTime, f.fim - x);
  if (forca > 0 && f.fim - x < ctx.currentTime + 1.6) {
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + x); g.gain.setValueAtTime(1, t + b.duration - x); g.gain.linearRampToValueAtTime(0.0001, t + b.duration);
    s.connect(g).connect(f.g); s.start(t); f.fim = t + b.duration;
  }
  return true;
}

/** Laço que liga e desliga na hora, com o esforço (0 a 1) no volume e na velocidade. */
const lacos = {};
export function laco(ctx, saida, id, forca) {
  let f = lacos[id]; if (f && f.ctx !== ctx) f = lacos[id] = null;
  if (!f) { const m = MESA[id], b = forca && m && ler(ctx, m[1]); if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(saida); s.start(); f = lacos[id] = { ctx, s, g, v: 0 }; }
  if (Math.abs(f.v - forca) < 0.03 && !(forca === 0 && f.v)) return; f.v = forca;
  f.g.gain.setTargetAtTime(ganho(MESA[id][0]) * forca, ctx.currentTime, 0.1); if (forca) f.s.playbackRate.setTargetAtTime(0.85 + forca * 0.25, ctx.currentTime, 0.2);
}
