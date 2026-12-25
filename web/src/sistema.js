// Ponte com o iPhone, salvamento e sons (sintetizados, sem arquivos).
const nativo = () => window.webkit?.messageHandlers?.fisguei;

let comVibracao = true;
export function vibracaoLigada(v) { comVibracao = v; }
export function vibrar(forca = 'leve', intensidade = 1) { if (comVibracao) nativo()?.postMessage({ tipo: 'vibrar', forca, intensidade }); }

const CHAVE = 'fisguei-v1';
const PADRAO = { nivel: 1, xp: 0, moedas: 0, album: {}, vara: 0, varas: [0], isca: 'minhoca', iscas: { massa: 0, especial: 0 }, som: true, missoes: null, total: 0, regiao: 'lago', premios: [], modo: 'tranquilo', vibracao: true, fugas: 0, roupa: {}, guardaRoupa: [] };
export const novoEstado = () => structuredClone(PADRAO);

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
  iniciarAmbiente();
}

// ----- ambiente: água, bichos e, no modo relaxante, um acorde suave -----
let cena = { regiao: 'lago', noite: false, modo: 'tranquilo' }, filtro = null, volume = null;
export function ambiente(novo) { cena = { ...cena, ...novo }; ajustarAgua(); }
function ajustarAgua() {
  if (!filtro) return;
  const [freq, vol] = { lago: [620, 0.05], pantanal: [380, 0.035], amazonia: [500, 0.05], litoral: [460, 0.09] }[cena.regiao];
  filtro.frequency.value = freq; volume.gain.value = vol;
}
function iniciarAmbiente() {
  const n = ctx.sampleRate * 4, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0, v = 0; i < n; i++) { v = v * 0.96 + (Math.random() * 2 - 1) * 0.2; d[i] = v; }
  const fonte = ctx.createBufferSource(), mare = ctx.createGain(), lfo = ctx.createOscillator(), fundo = ctx.createGain();
  fonte.buffer = buf; fonte.loop = true;
  filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass';
  volume = ctx.createGain();
  lfo.frequency.value = 0.13; fundo.gain.value = 0.45; lfo.connect(fundo).connect(mare.gain);
  fonte.connect(filtro).connect(mare).connect(volume).connect(ctx.destination);
  fonte.start(); lfo.start(); ajustarAgua();
  const bichos = () => {
    if (ctx.state === 'running' && ligado) {
      if (cena.noite) for (let i = 0; i < 6; i++) tom(4100, 0.03, 'sine', 0.012, i * 0.06);
      else if (cena.regiao === 'litoral') tom(1500, 0.35, 'triangle', 0.018, 0, -500);
      else for (let i = 0; i < 2 + Math.random() * 3; i++) tom((cena.regiao === 'amazonia' ? 1500 : 2300) + Math.random() * 900, 0.09, 'sine', 0.022, i * 0.13, 500);
    }
    setTimeout(bichos, 2500 + Math.random() * (cena.regiao === 'amazonia' ? 3000 : 6500));
  };
  const ACORDES = [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]];
  let passo = 0;
  const musica = () => {
    if (ctx.state === 'running' && ligado && cena.modo === 'tranquilo') ACORDES[passo++ % 4].forEach((f, i) => nota(f, i * 0.45, 4.5, 0.028));
    setTimeout(musica, 5200);
  };
  setTimeout(bichos, 1500); setTimeout(musica, 800);
}
function nota(freq, atraso, dur, vol) {
  const t = ctx.currentTime + atraso, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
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
