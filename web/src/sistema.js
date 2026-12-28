import { migrarIscas } from './regras.js';
import { migrarBarba } from './roupas.js';
// Ponte com o iPhone, salvamento e sons (sintetizados, sem arquivos).
import { anotar } from './registro.js';
import { trilha, prepararTrilha } from './trilha.js';
import { tocar, fundo, laco, preparar, pedirSons } from './sons.js';

export const nativo = () => window.webkit?.messageHandlers?.fisguei;
export function abrirSite(pagina) { if (nativo()) nativo().postMessage({ tipo: 'abrirSite', dados: pagina }); else window.open(`https://fisguei.pages.dev/${pagina}`, '_blank'); }
/** Guarda uma imagem nas Fotos, ou abre a folha de compartilhar do iPhone. */
export function foto(dados, como) {
  if (nativo()) nativo().postMessage({ tipo: 'foto', dados, como });
  else { const a = document.createElement('a'); a.href = dados; a.download = 'fisguei.jpg'; a.click(); }
}
/** Copia um texto pela área de transferência do iPhone (ou do navegador). */
export function copiar(dados) {
  if (nativo()) nativo().postMessage({ tipo: 'copiar', dados });
  else navigator.clipboard?.writeText(dados);
}

let comVibracao = true;
export function vibracaoLigada(v) { comVibracao = v; }
export function vibrar(forca = 'leve', intensidade = 1) { if (comVibracao) nativo()?.postMessage({ tipo: 'vibrar', forca, intensidade }); }

const CHAVE = 'fisguei-v1';
const PADRAO = { nivel: 1, xp: 0, moedas: 0, album: {}, vara: 0, varas: [0], isca: 'minhoca', modelo: 'popper', iscas: { massa: 0, fruta: 0, especial: 0, stick: 0, popper: 0, sapo: 0 }, som: true, missoes: null, total: 0, regiao: 'lago', premios: [], dicas: {}, luz: 'auto', volEfeitos: 0.5, volAmbiente: 0.5, volMusica: 0.5, mesa: 2, assistida: false, licao: 0, achados: {}, vibracao: true, fugas: 0, conta: { desde: null, ultimoDia: null, dias: 0, lances: 0, perfeitos: 0, fugiram: 0, moedas: 0 }, nome: '', roupa: {}, guardaRoupa: [], tralha: {}, medalhas: {}, viveiro: { peixes: [], vagas: 3, dia: null }, moldura: 'madeira', molduraFoto: 'retrato', titulo: '', minimapa: true, temaFesta: true, avisos: { ligado: false, convidado: false, brinde: true, peixe: true, torneio: true, festa: true }, semanal: null, carimbos: null, torneio: null, brinde: null, evento: null, relogio: 0, recomeco: 0 };
export const novoEstado = () => structuredClone(PADRAO);

export function carregar() {
  let bruto = window.fisgueiSalvo;
  if (!bruto) try { bruto = localStorage.getItem(CHAVE); } catch {}
  try { const p = structuredClone(PADRAO), lido = JSON.parse(bruto || '{}'); if (lido.total && lido.licao === undefined) lido.licao = 9; delete lido.modo; if (lido.mesa !== 2) { delete lido.volEfeitos; delete lido.volAmbiente; delete lido.mesa; } lido.volMusica ??= lido.volAmbiente ?? 0.5; migrarIscas(lido.iscas); const naAgua = lido.iscaNaAgua; delete lido.iscaNaAgua; if (naAgua && lido.iscas && naAgua in lido.iscas) { lido.iscas[naAgua]++; lido.isca = naAgua; } return migrarBarba({ ...p, ...lido, conta: { ...p.conta, ...lido.conta }, iscas: { ...p.iscas, ...lido.iscas }, avisos: { ...p.avisos, ...lido.avisos }, viveiro: { ...p.viveiro, ...lido.viveiro } }); } catch { return structuredClone(PADRAO); }
}
let avisarNuvem = () => {}, trocando = false;
export const aoSalvar = (fn) => { avisarNuvem = fn; };
export function salvar(estado, quieto = false) {
  if (trocando) return; // a página vai reabrir com outro progresso: o antigo não pode passar por cima
  const dados = JSON.stringify(estado);
  try { localStorage.setItem(CHAVE, dados); } catch {}
  nativo()?.postMessage({ tipo: 'salvar', dados });
  if (!quieto) avisarNuvem();
}
/** Troca todo o progresso (veio da nuvem) e reabre o jogo. Sem "novo", começa do zero e mantém os ajustes do aparelho. */
export function trocarProgresso(novo, atual) {
  if (!novo) { novo = novoEstado(); for (const k of ['som', 'volEfeitos', 'volAmbiente', 'volMusica', 'mesa', 'vibracao', 'luz', 'minimapa', 'temaFesta', 'avisos', 'assistida', 'molduraFoto', 'relogio']) novo[k] = atual[k]; }
  salvar(novo, true); trocando = true;
  if (nativo()) nativo().postMessage({ tipo: 'reabrir' }); else location.reload();
}

let ctx = null, ligado = true, pausado = false, saidaEfeitos = null, saidaAmbiente = null;
const volumes = { efeitos: 0.5, ambiente: 0.5, musica: 0.5 };
const nivel = (v) => (v * 2) ** 1.5; // o meio do controle é o volume aprovado
let entradaAmb = null, entradaEf = null;
/** O som nunca entra de uma vez: o ambiente cresce do silêncio e os efeitos chegam um pouco antes. */
function crescer(amb = 9, efeitos = 3) {
  if (!ctx) return; const t = ctx.currentTime;
  for (const [g, s, de] of [[entradaAmb.gain, amb, 0.004], [entradaEf.gain, efeitos, 0.12]]) { g.cancelScheduledValues(t); g.setValueAtTime(de, t); g.exponentialRampToValueAtTime(1, t + s); }
}
let feitos = null, musicaSai = null, saidaMusica = null; // sons feitos por código passam por aqui, para combinar com os gravados
function aplicarVolumes() {
  if (!ctx) return;
  saidaEfeitos.gain.value = nivel(volumes.efeitos);
  saidaAmbiente.gain.value = nivel(volumes.ambiente); saidaMusica.gain.value = nivel(volumes.musica);
}
export function ajustarVolumes(efeitos, amb, mus) { volumes.efeitos = efeitos; volumes.ambiente = amb; volumes.musica = mus; aplicarVolumes(); }
export function somLigado(v) { ligado = v; if (!ctx) return; if (!v || pausado || !liberado) ctx.suspend(); else if (ctx.state !== 'running') ctx.resume().then(() => crescer(5, 1), () => {}); }
/** O som só toca com o jogo na tela: para ao minimizar, trocar de app ou bloquear. */
export function pausarSom(v) {
  pausado = v;
  if (!v) return acordarSom();
  clearTimeout(conferindo);
  ctx?.suspend().catch(() => {});
}
let liberado = false; // só toca depois do primeiro toque
/** No carregamento: monta o sistema de som, mudo. Ligar o áudio do aparelho no toque da placa travava a entrada. */
export function prepararSom(regiao) { if (!ctx) montarSom(); if (ctx) prepararTrilha(ctx, regiao); }
export function iniciarSom() { liberado = true; if (ctx) acordarSom(); else montarSom(); }
function montarSom() {
  // toca mesmo com o iPhone no silencioso; quem desliga é o jogador, nos ajustes
  try { navigator.audioSession.type = 'playback'; } catch {}
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  ctx = new C();
  entradaEf = ctx.createGain(); entradaEf.connect(ctx.destination); saidaEfeitos = ctx.createGain(); saidaEfeitos.connect(entradaEf);
  entradaAmb = ctx.createGain(); entradaAmb.connect(ctx.destination); saidaAmbiente = ctx.createGain(); saidaAmbiente.connect(entradaAmb);
  feitos = ctx.createGain(); feitos.gain.value = 0.3; feitos.connect(saidaEfeitos); musicaSai = ctx.createGain(); musicaSai.gain.value = 0.06; saidaMusica = ctx.createGain(); saidaMusica.connect(entradaAmb); musicaSai.connect(saidaMusica);
  aplicarVolumes();
  ctx.onstatechange = () => anotar('som:', ctx.state);
  anotar('som: criado', ctx.state);
  crescer();
  if (!ligado || pausado || !liberado) ctx.suspend().catch(() => {});
  iniciarAmbiente();
}

/** O iPhone interrompe o áudio (ligação, outro app, tela bloqueada). Retoma; se travar, refaz. */
let conferindo = 0;
export function acordarSom() {
  if (!ctx || !ligado || pausado || !liberado || ctx.state === 'running') return;
  ctx.resume().then(() => crescer(5, 1)).catch((e) => anotar('som: falhou ao retomar', String(e)));
  clearTimeout(conferindo);
  conferindo = setTimeout(() => {
    if (!ligado || pausado || !ctx || ctx.state === 'running' || document.hidden) return;
    anotar('som: travado em', ctx.state, '- recriando');
    const velho = ctx; ctx = null; velho.onstatechange = null; velho.close().catch(() => {});
    iniciarSom();
  }, 700);
}

// ----- ambiente: água, bichos (gravados, em sons.js) e um acorde suave -----
let relogios = false;
let cena = { regiao: 'lago', noite: false };
export function ambiente(novo) { const viajou = novo.regiao && novo.regiao !== cena.regiao; cena = { ...cena, ...novo }; if (viajou) crescer(6, 1.5); }
/** Água sempre, grilos à noite, chuva quando chove. Cada região muda só um pouco a força da água. */
function fundos() {
  const agua = { lago: 0.8, jauru: 1.2, pantanal: 0.7, amazonia: 1, litoral: 0.7 }[cena.regiao] || 1;
  fundo(ctx, saidaAmbiente, 'rio', agua); fundo(ctx, saidaAmbiente, 'noite', cena.noite && !cena.chuva ? 1 : 0); fundo(ctx, saidaAmbiente, 'chuva', cena.chuva ? 1 : 0);
}
function iniciarAmbiente() {
  if (relogios) return; // os ciclos de bichos e música são criados uma vez só
  relogios = true;
  const bichos = () => {
    if (ctx?.state === 'running' && ligado) {
      const mar = cena.regiao === 'litoral', q = Math.random();
      if (mar && q < 0.6) tocar(ctx, saidaAmbiente, 'onda');
      else if (cena.noite || cena.chuva) { if (!mar) tocar(ctx, saidaAmbiente, 'sapo', 0.6 + Math.random() * 0.4); }
      else tocar(ctx, saidaAmbiente, mar ? 'gaivota' : 'passaro', 0.6 + Math.random() * 0.4, cena.regiao === 'amazonia' ? 0.8 : 1);
    }
    setTimeout(bichos, cena.regiao === 'litoral' ? 3000 + Math.random() * 3500 : cena.noite ? 11000 + Math.random() * 14000 : 3500 + Math.random() * 6000);
  };
  // cada região tem os seus acordes e uma melodia dedilhada, sorteada sobre eles, que nunca se repete igual
  const TEMA = { lago: [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]], jauru: [[196, 247, 294], [165, 196, 247], [262, 330, 392], [147, 185, 220]], pantanal: [[220, 277, 330], [147, 185, 220], [165, 208, 247], [220, 277, 330]], amazonia: [[165, 196, 247], [131, 165, 196], [147, 185, 220], [165, 196, 247]], litoral: [[175, 220, 262], [233, 294, 349], [131, 165, 196], [196, 233, 294]] };
  let passo = 0;
  const musica = () => {
    const tema = ctx?.state === 'running' && ligado && trilha(ctx, saidaMusica, cena.regiao, cena.noite);
    if (ctx?.state === 'running' && ligado && !tema) { const a = TEMA[cena.regiao][passo++ % 4]; a.forEach((f, i) => nota(f, i * 0.45, 4.5, 0.026)); if (passo % 8 > 1) for (let k = 0; k < 7; k++) if (Math.random() < 0.55) dedilha(a[Math.floor(Math.random() * 3)] * (Math.random() < 0.3 ? 4 : 2), 0.3 + k * 0.65, cena.noite ? 0.02 : 0.034); }
    setTimeout(musica, tema === 'carregando' || ctx?.state !== 'running' ? 400 : 5200);
  };
  pedirSons();
  const roda = () => { let falta = false; if (ctx && ligado) { falta = (liberado && ctx.currentTime < 2.6) || preparar(ctx); if (ctx.state === 'running') fundos(); } setTimeout(roda, falta ? 120 : 800); };
  setTimeout(roda, 600); setTimeout(bichos, 6500); setTimeout(musica, 900);
}
/** Corda dedilhada: ataque seco, que some logo. */
function dedilha(freq, atraso, vol) {
  const t = ctx.currentTime + atraso, g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3); g.connect(musicaSai);
  for (const [m, v] of [[1, 1], [2, 0.3], [3, 0.12]]) { const o = ctx.createOscillator(), q = ctx.createGain(); o.frequency.value = freq * m; q.gain.value = v; o.connect(q).connect(g); o.start(t); o.stop(t + 1.35); }
}
function nota(freq, atraso, dur, vol) {
  const t = ctx.currentTime + atraso, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(musicaSai); o.start(t); o.stop(t + dur + 0.05);
}
function tom(freq, dur, tipo = 'sine', vol = 0.15, atraso = 0, sobe = 0, saida = feitos) {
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
  s.connect(f).connect(g).connect(feitos); s.start(t);
}
const grava = (id, forca, tom_) => !ctx || !ligado || pausado || tocar(ctx, saidaEfeitos, id, forca, tom_);
/** A isca na água e as moedas continuam feitas por código, no volume aprovado (1,8 e 1,2 vezes o dos outros). */
export const som = {
  // nada de rajadas de ruído (soavam como palma): arremesso é um vento leve, a água é um "ploc"
  arremesso: () => grava('arremesso') || sopro(0.6, 350, 900, 0.07, 0.32, 0.22),
  agua: () => { tom(330, 0.2, 'sine', 0.46, 0, -200); tom(520, 0.1, 'sine', 0.18, 0.11, -230); tom(700, 0.07, 'sine', 0.09, 0.2, -250); sopro(0.4, 600, 220, 0.09, 0.12); },
  /** Artificial andando na água. */
  artificial: () => grava('artificial'),
  beliscou: () => grava('beliscou') || tom(520, 0.11, 'sine', 0.16, 0, -230),
  fisgou: () => som.salto(), // a mordida é só visual e vibração, por escolha dele; quem fisga ouve a água
  molinete: (tensao = 0) => grava('molinete', 1 + tensao * 0.25, 0.94 + tensao * 0.3) || tom(300 + tensao * 420, 0.035, 'triangle', 0.045 + tensao * 0.03),
  puxao: () => grava('salto', 0.8, 0.82) || tom(170, 0.28, 'sine', 0.2, 0, -70), // o peixe arranca: a mesma água, mais grave
  alerta: () => tom(880, 0.09, 'triangle', 0.09),
  /** Mirando: estalo baixo do molinete, mais grave quanto mais longe. No ponto certo, um toque macio. */
  mira: (longe = 5) => grava('molinete', 0.65, 0.95 - Math.min(0.35, longe * 0.028)) || tom(260, 0.03, 'sine', 0.04),
  noPonto: () => tom(392, 0.09, 'sine', 0.07),
  /** Recolhendo: laço gravado, mais rápido quanto maior o esforço. Sem o som "recolher" em MESA (sons.js), fica em silêncio, por escolha do Kenidy (26/12): na vida real quase não faz barulho. */
  recolhe(v) { if (ctx && ligado && !pausado) laco(ctx, saidaEfeitos, 'recolher', v); },
  salto: () => grava('salto') || som.agua(), fricao: () => som.molinete(0.15),
  pegou: () => [262, 330, 392].forEach((f, i) => tom(f, 0.5, 'sine', 0.13, i * 0.13)), // três notas graves e curtas: o antigo era agudo e alto
  foto: () => { sopro(0.09, 2600, 1400, 0.12, 0.004, 0, 'bandpass'); sopro(0.12, 1800, 900, 0.1, 0.004, 0.1, 'bandpass'); },
  moeda: () => { tom(740, 0.09, 'triangle', 0.09); tom(988, 0.2, 'triangle', 0.08, 0.08); },
  perdeu: () => { if (!grava('perdeu')) { tom(330, 0.22, 'triangle', 0.16, 0, -90); tom(220, 0.34, 'triangle', 0.14, 0.18, -70); } },
  passo: (madeira) => grava(madeira ? 'passoMadeira' : 'passoGrama') || (madeira ? tom(150, 0.06, 'sine', 0.05, 0, -50) : sopro(0.09, 900, 300, 0.028, 0.01)),
  toque: () => tom(700, 0.06, 'sine', 0.08),
};
