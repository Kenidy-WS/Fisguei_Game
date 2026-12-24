// Ponte com o iPhone, salvamento e sons (sintetizados, sem arquivos).
const nativo = () => window.webkit?.messageHandlers?.fisguei;

export function vibrar(forca = 'leve') { nativo()?.postMessage({ tipo: 'vibrar', forca }); }

const CHAVE = 'fisguei-v1';
const PADRAO = { nivel: 1, xp: 0, moedas: 0, album: {}, vara: 0, varas: [0], isca: 'minhoca', iscas: { massa: 0, especial: 0 }, som: true, missoes: null, total: 0, regiao: 'lago', premios: [] };

export function carregar() {
  let bruto = window.fisgueiSalvo;
  if (!bruto) try { bruto = localStorage.getItem(CHAVE); } catch {}
  try { return { ...structuredClone(PADRAO), ...JSON.parse(bruto || '{}') }; } catch { return structuredClone(PADRAO); }
}
export function salvar(estado) {
  const dados = JSON.stringify(estado);
  try { localStorage.setItem(CHAVE, dados); } catch {}
  nativo()?.postMessage({ tipo: 'salvar', dados });
}

let ctx = null, ligado = true;
export function somLigado(v) { ligado = v; if (ctx) v ? ctx.resume() : ctx.suspend(); }
export function iniciarSom() {
  if (ctx) { if (ligado && ctx.state !== 'running') ctx.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  ctx = new C();
  if (!ligado) ctx.suspend();
  const pio = () => {
    if (ctx.state === 'running') for (let i = 0; i < 2 + Math.random() * 3; i++) tom(2300 + Math.random() * 900, 0.09, 'sine', 0.025, i * 0.13, 500);
    setTimeout(pio, 4000 + Math.random() * 7000);
  };
  setTimeout(pio, 2000);
}
function tom(freq, dur, tipo = 'sine', vol = 0.15, atraso = 0, sobe = 0) {
  if (!ctx || !ligado) return;
  const t = ctx.currentTime + atraso, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(freq, t);
  if (sobe) o.frequency.linearRampToValueAtTime(freq + sobe, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
}
function ruido(dur, freq, vol) {
  if (!ctx || !ligado) return;
  const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f).connect(g).connect(ctx.destination); s.start();
}
export const som = {
  arremesso: () => ruido(0.35, 1800, 0.25),
  agua: () => ruido(0.45, 700, 0.6),
  beliscou: () => tom(500, 0.08, 'sine', 0.12, 0, -200),
  fisgou: () => { tom(660, 0.12, 'triangle', 0.22); tom(990, 0.16, 'triangle', 0.22, 0.09); ruido(0.4, 900, 0.5); },
  molinete: () => tom(190 + Math.random() * 60, 0.03, 'square', 0.035),
  pegou: () => [523, 659, 784, 1047].forEach((f, i) => tom(f, 0.3, 'triangle', 0.18, i * 0.1)),
  perdeu: () => { tom(300, 0.25, 'sawtooth', 0.08, 0, -120); },
  toque: () => tom(700, 0.05, 'sine', 0.07),
};
