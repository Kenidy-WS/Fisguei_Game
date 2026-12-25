// Ponte com o iPhone, salvamento e sons (sintetizados, sem arquivos).
import { anotar } from './registro.js';

const nativo = () => window.webkit?.messageHandlers?.fisguei;
/** Copia um texto pela área de transferência do iPhone (ou do navegador). */
export function copiar(dados) {
  if (nativo()) nativo().postMessage({ tipo: 'copiar', dados });
  else navigator.clipboard?.writeText(dados);
}

let comVibracao = true;
export function vibracaoLigada(v) { comVibracao = v; }
export function vibrar(forca = 'leve', intensidade = 1) { if (comVibracao) nativo()?.postMessage({ tipo: 'vibrar', forca, intensidade }); }

const CHAVE = 'fisguei-v1';
const PADRAO = { nivel: 1, xp: 0, moedas: 0, album: {}, vara: 0, varas: [0], isca: 'minhoca', iscas: { massa: 0, especial: 0 }, som: true, missoes: null, total: 0, regiao: 'lago', premios: [], dicas: {}, luz: 'auto', volEfeitos: 0.8, volAmbiente: 0.6, assistida: false, licao: 0, achados: {}, vibracao: true, fugas: 0, conta: { desde: null, ultimoDia: null, dias: 0, lances: 0, perfeitos: 0, fugiram: 0, moedas: 0 }, nome: '', roupa: {}, guardaRoupa: [] };
export const novoEstado = () => structuredClone(PADRAO);

export function carregar() {
  let bruto = window.fisgueiSalvo;
  if (!bruto) try { bruto = localStorage.getItem(CHAVE); } catch {}
  try { const p = structuredClone(PADRAO), lido = JSON.parse(bruto || '{}'); if (lido.total && lido.licao === undefined) lido.licao = 9; delete lido.modo; return { ...p, ...lido, conta: { ...p.conta, ...lido.conta } }; } catch { return structuredClone(PADRAO); }
}
export function salvar(estado) {
  const dados = JSON.stringify(estado);
  try { localStorage.setItem(CHAVE, dados); } catch {}
  nativo()?.postMessage({ tipo: 'salvar', dados });
}

let ctx = null, ligado = true, pausado = false, saidaEfeitos = null, saidaAmbiente = null;
const volumes = { efeitos: 0.8, ambiente: 0.6 };
function aplicarVolumes() {
  if (!ctx) return;
  saidaEfeitos.gain.value = volumes.efeitos;
  saidaAmbiente.gain.value = volumes.ambiente;
}
export function ajustarVolumes(efeitos, amb) { volumes.efeitos = efeitos; volumes.ambiente = amb; aplicarVolumes(); }
export function somLigado(v) { ligado = v; if (ctx) v && !pausado ? ctx.resume() : ctx.suspend(); }
/** O som só toca com o jogo na tela: para ao minimizar, trocar de app ou bloquear. */
export function pausarSom(v) {
  pausado = v;
  if (!v) return acordarSom();
  clearTimeout(conferindo);
  ctx?.suspend().catch(() => {});
}
export function iniciarSom() {
  if (ctx) { acordarSom(); return; }
  // toca mesmo com o iPhone no silencioso; quem desliga é o jogador, nos ajustes
  try { navigator.audioSession.type = 'playback'; } catch {}
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  ctx = new C();
  saidaEfeitos = ctx.createGain(); saidaEfeitos.connect(ctx.destination);
  saidaAmbiente = ctx.createGain(); saidaAmbiente.connect(ctx.destination);
  aplicarVolumes();
  ctx.onstatechange = () => anotar('som:', ctx.state);
  anotar('som: criado', ctx.state);
  if (!ligado || pausado) ctx.suspend();
  iniciarAmbiente();
}

/** O iPhone interrompe o áudio (ligação, outro app, tela bloqueada). Retoma; se travar, refaz. */
let conferindo = 0;
export function acordarSom() {
  if (!ctx || !ligado || pausado || ctx.state === 'running') return;
  ctx.resume().catch((e) => anotar('som: falhou ao retomar', String(e)));
  clearTimeout(conferindo);
  conferindo = setTimeout(() => {
    if (!ligado || pausado || !ctx || ctx.state === 'running' || document.hidden) return;
    anotar('som: travado em', ctx.state, '- recriando');
    const velho = ctx; ctx = null; filtro = null; velho.onstatechange = null; velho.close().catch(() => {});
    iniciarSom();
  }, 700);
}

// ----- ambiente: água, bichos e um acorde suave -----
let relogios = false;
let cena = { regiao: 'lago', noite: false }, filtro = null, volume = null;
export function ambiente(novo) { cena = { ...cena, ...novo }; ajustarAgua(); }
function ajustarAgua() {
  if (!filtro) return;
  const [freq, vol] = { lago: [620, 0.05], jauru: [560, 0.06], pantanal: [380, 0.035], amazonia: [500, 0.05], litoral: [460, 0.09] }[cena.regiao];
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
  fonte.connect(filtro).connect(mare).connect(volume).connect(saidaAmbiente);
  fonte.start(); lfo.start(); ajustarAgua();
  if (relogios) return; // os ciclos de bichos e música são criados uma vez só
  relogios = true;
  const bichos = () => {
    if (ctx?.state === 'running' && ligado) {
      if (cena.noite) for (let i = 0; i < 6; i++) tom(4100, 0.03, 'sine', 0.012, i * 0.06, 0, saidaAmbiente);
      else if (cena.regiao === 'litoral') tom(1500, 0.35, 'triangle', 0.018, 0, -500, saidaAmbiente);
      else for (let i = 0; i < 2 + Math.random() * 3; i++) tom((cena.regiao === 'amazonia' ? 1500 : 2300) + Math.random() * 900, 0.09, 'sine', 0.022, i * 0.13, 500, saidaAmbiente);
    }
    setTimeout(bichos, 2500 + Math.random() * (cena.regiao === 'amazonia' ? 3000 : 6500));
  };
  const ACORDES = [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]];
  let passo = 0;
  const musica = () => {
    if (ctx?.state === 'running' && ligado) ACORDES[passo++ % 4].forEach((f, i) => nota(f, i * 0.45, 4.5, 0.028));
    setTimeout(musica, 5200);
  };
  setTimeout(bichos, 1500); setTimeout(musica, 800);
}
function nota(freq, atraso, dur, vol) {
  const t = ctx.currentTime + atraso, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(saidaAmbiente); o.start(t); o.stop(t + dur + 0.05);
}
function tom(freq, dur, tipo = 'sine', vol = 0.15, atraso = 0, sobe = 0, saida = saidaEfeitos) {
  if (!ctx || !ligado || pausado) return;
  const t = ctx.currentTime + atraso, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(freq, t);
  if (sobe) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + sobe), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(saida); o.start(t); o.stop(t + dur + 0.02);
}
/** Chiado filtrado com entrada e saída suaves (sem estalo). */
function sopro(dur, de, ate, vol, ataque = 0.02, atraso = 0, tipo = 'lowpass') {
  if (!ctx || !ligado || pausado) return;
  const t = ctx.currentTime + atraso, n = Math.ceil(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0, v = 0; i < n; i++) { v += ((Math.random() * 2 - 1) - v) * 0.5; d[i] = v; }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buf; f.type = tipo; f.Q.value = 0.8;
  f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(saidaEfeitos); s.start(t);
}
export const som = {
  // nada de rajadas de ruído (soavam como palma): arremesso é um vento leve, a água é um "ploc"
  arremesso: () => sopro(0.6, 350, 900, 0.07, 0.32, 0.22),
  agua: () => { tom(330, 0.2, 'sine', 0.26, 0, -200); tom(520, 0.1, 'sine', 0.1, 0.11, -230); tom(700, 0.07, 'sine', 0.05, 0.2, -250); sopro(0.4, 600, 220, 0.05, 0.12); },
  beliscou: () => tom(520, 0.11, 'sine', 0.16, 0, -230),
  fisgou: () => { tom(660, 0.14, 'triangle', 0.24); tom(990, 0.2, 'triangle', 0.24, 0.1); sopro(0.5, 700, 250, 0.08, 0.12); },
  molinete: (tensao = 0) => tom(300 + tensao * 420, 0.035, 'triangle', 0.045 + tensao * 0.03),
  puxao: () => { tom(170, 0.28, 'sine', 0.2, 0, -70); sopro(0.4, 600, 220, 0.06, 0.12); },
  alerta: () => tom(880, 0.09, 'triangle', 0.09),
  pegou: () => [523, 659, 784, 1047].forEach((f, i) => tom(f, 0.34, 'triangle', 0.18, i * 0.1)),
  perdeu: () => { tom(330, 0.22, 'triangle', 0.16, 0, -90); tom(220, 0.34, 'triangle', 0.14, 0.18, -70); },
  passo: (madeira) => (madeira ? tom(150, 0.06, 'sine', 0.05, 0, -50) : sopro(0.09, 900, 300, 0.028, 0.01)),
  toque: () => tom(700, 0.06, 'sine', 0.08),
};
