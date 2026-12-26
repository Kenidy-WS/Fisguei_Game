// A espera: o que o peixe acha da isca. Função pura, usada pelo jogo e por ferramentas/pesca.js.
// Com boia: calma e um toque de vez em quando. Beliscou, mãos paradas. Afundou, fisgar.
// Artificial: sem boia, a mordida vem de como se recolhe. Cada predador prefere um jeito.
import { iscaDe } from './regras.js';
import { naHora } from './peixes.js';

export const TECNICAS = {
  toques: { nome: 'Toques curtos', texto: 'Dê toques curtos e seguidos no botão.' },
  continuo: { nome: 'Recolhida contínua', texto: 'Segure o botão sem parar.' },
  pausado: { nome: 'Puxa e para', texto: 'Segure por um segundo, solte e repita.' },
};
const JEITO = { toques: 'tucunare blackbass traira jeju aruana tucunareazul borboleta trairao', continuo: 'dourado cachorra bicuda anchova xareu saicanga pirarucu apapa cachorralarga cavala douradomar atum marlim' };
/** Como cada predador gosta de ver a artificial passar. */
export const tecnicaDe = (p) => Object.keys(JEITO).find((t) => JEITO[t].split(' ').includes(p.id)) || 'pausado';

/** Chances do arremesso. Lugar pesa mais; longe das sombras, a isca e a hora decidem. */
export const CHANCE = { sombra: 0.86, cardume: 0.92, base: 0.36, isca: 0.2, hora: 0.12, achado: 0.1, roubo: 0.35, vazios: 2, tranquila: 0.93 };
const PESO = [0, 100, 45, 18, 4];
/** Quanto dos peixes dali quer esta isca, e quantos estão na hora deles (0 a 1). */
export function apelo(peixes, isca, hora) {
  let tudo = 0, quer = 0, vivos = 0;
  for (const p of peixes) { const w = PESO[p.raridade]; tudo += w; if (isca === 'especial' || iscaDe(p) === isca) quer += w; if (naHora(p, hora)) vivos += w; }
  return tudo ? { isca: quer / tudo, hora: vivos / tudo } : { isca: 0, hora: 0 };
}
export function chanceDe({ sombra, cardume, peixes, isca, hora, tranquila }) {
  const a = apelo(peixes, isca, hora), c = cardume ? CHANCE.cardume : sombra ? CHANCE.sombra : CHANCE.base + CHANCE.isca * Math.min(1, a.isca * 2) + CHANCE.hora * Math.min(1, a.hora * 1.5);
  return tranquila ? Math.max(CHANCE.tranquila, c) : c;
}
/** A isca que mais agrada ali, para o aviso dizer algo útil. */
export function melhorIsca(peixes, tem) {
  const n = {}; for (const p of peixes) { const i = iscaDe(p); if (tem(i)) n[i] = (n[i] || 0) + PESO[p.raridade]; }
  return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0];
}

/** Começa uma espera. sorte: 'mordida', 'achado', 'nada' ou 'roubo'. ritmo: acima de 1, morde antes. */
export function abrirEspera({ sorte, artificial = false, tecnica = 'pausado', ritmo = 1, tranquila = false, sorteio = Math.random }) {
  const vem = sorte === 'mordida', dura = (vem ? 5 + sorteio() * 4 : 3.6 + sorteio() * 1.6) / ritmo;
  return { sorte, vem, artificial, tecnica, tranquila, t: 0, interesse: 0, cresce: 1 / dura, dura, bons: 0, pressa: 0, cedo: 0, ultimo: -9, belisca: 0, fazendo: '',
    marcas: artificial ? [] : vem ? (sorteio() < 0.5 ? [0.62] : [0.45, 0.78]) : sorte === 'roubo' ? [0.8] : [], seg: false, desde: 0, curtos: [], pausou: -9 };
}
const BELISCA = 0.85, REAGE = 0.2;
/** Toque na isca com boia. Devolve 'bom', 'neutro', 'pressa', 'cedo' ou 'fugiu'. */
export function tocar(e) {
  const intervalo = e.t - e.ultimo; e.ultimo = e.t;
  if (e.belisca > 0) { // mexeu com o peixe provando
    if (e.tranquila || BELISCA - e.belisca < REAGE) return 'neutro';
    e.belisca = 0; e.interesse = Math.max(0.1, e.interesse - 0.3); return ++e.cedo >= 2 ? fugir(e, 'cedo') : 'cedo';
  }
  if (intervalo < 0.75) { if (e.tranquila) return 'neutro'; e.interesse = Math.max(0, e.interesse - 0.035); return ++e.pressa >= 10 ? fugir(e, 'pressa') : 'pressa'; }
  if (intervalo < 1.2) return 'neutro';
  e.bons++; if (e.vem || e.sorte === 'achado') e.interesse += 0.09;
  return 'bom';
}
function fugir(e, motivo) { e.vem = false; e.sorte = 'fugiu'; e.motivo = motivo; return 'fugiu'; }
/** Um instante da espera. Devolve 'beliscou', 'mordeu', 'vazio' ou ''. */
export function esperar(e, dt, segurando = false) {
  e.t += dt;
  if (e.sorte === 'fugiu') return 'vazio';
  if (e.artificial) return recolher(e, dt, segurando);
  e.pressa = Math.max(0, e.pressa - dt * 0.7);
  if (e.belisca > 0) e.belisca -= dt;
  e.interesse += e.cresce * dt;
  if (e.marcas.length && e.interesse >= e.marcas[0]) { e.marcas.shift(); e.belisca = BELISCA; return 'beliscou'; }
  if (e.interesse < 1 || e.belisca > 0) return '';
  return e.vem || e.sorte === 'achado' ? 'mordeu' : 'vazio';
}
/** O que a mão está fazendo com a artificial. */
function movimento(e, segurando) {
  if (segurando && !e.seg) e.desde = e.t;
  if (!segurando && e.seg) { const d = e.t - e.desde; if (d < 0.34) e.curtos.push(e.t); else if (d < 1.9) e.pausou = e.t; }
  e.seg = segurando; while (e.curtos.length && e.t - e.curtos[0] > 1.7) e.curtos.shift();
  if (e.curtos.length >= 2) return 'toques';
  const ha = e.t - e.desde;
  if (e.t - e.pausou < (segurando ? 3.6 : 1.7) && (!segurando || ha < 1.9)) return 'pausado';
  return segurando && ha > 0.6 ? 'continuo' : '';
}
function recolher(e, dt, segurando) {
  e.fazendo = movimento(e, segurando);
  const certo = e.fazendo === e.tecnica;
  if (certo) e.bons += dt;
  e.interesse = Math.max(0, e.interesse + dt * (certo ? 0.3 : e.fazendo ? (e.tranquila ? 0.2 : 0.085) : -0.05) * (e.vem || e.sorte === 'achado' ? 1 : 0.6));
  if (!e.vem && e.sorte !== 'achado') { e.interesse = Math.min(e.interesse, 0.7); return ''; } // segue, mas não morde
  return e.interesse >= 1 ? 'mordeu' : '';
}
