// Briga ganha por espécie, para achar peixe injusto. Uso, dentro de web/:
//   npx esbuild ../ferramentas/pesca-especie.js --bundle --format=esm --platform=node --outfile=/tmp/pesca-especie.mjs && node /tmp/pesca-especie.mjs
// A espera e a briga são as do jogo (isca.js e briga.js). Robô não é gente: serve para comparar versões.
import { PEIXES, REGIOES } from '../web/src/peixes.js';
import { VARAS, RISCO, DUREZA, iscaDe } from '../web/src/regras.js';
import { abrirBriga, passoDaBriga } from '../web/src/briga.js';
import { abrirEspera, esperar, tocar, chanceDe, tecnicaDe, CHANCE } from '../web/src/isca.js';
const dt = 1 / 60;
/** O jogador: segura até perto do vermelho, alivia, solta na corrida. j: reage (s), erra (truque), distrai (demora a soltar), 0 a 1. */
function briga(peixe, zona, vara, j) {
  const rel = Math.random() ** 1.8, b = abrirBriga({ peixe, kg: peixe.min + (peixe.max - peixe.min) * rel, rel, zona, vara: VARAS[vara], dureza: DUREZA[peixe.regiao], risco: RISCO });
  let seg = true, quer = true, mudou = 0, atraso = j.reage, bate = 0, ruim = false;
  while (b.t < 200) {
    const l = b.lance; let desejo = l ? (l.tipo === 'salta' ? ruim : l.tipo === 'trava' ? !ruim && (bate += dt) % 0.28 < 0.14 : !ruim) : b.arranco <= 0 && b.tensao < (quer ? j.ate : j.ate - 0.22);
    if (l?.tipo === 'trava') seg = l.t > j.reage && desejo; else { if (desejo !== quer) { quer = desejo; mudou = 0; } mudou += dt; if (mudou >= (b.arranco > 0 ? atraso : j.reage * 0.6)) seg = quer; }
    const fatos = passoDaBriga(b, dt, { segurando: seg, inclina: l?.tipo === 'enrosca' && !ruim && l.t > j.reage + 0.25 ? -l.lado : 0 });
    if (fatos.includes('truque')) ruim = Math.random() < j.erra;
    if (fatos.some((q) => ['corre', 'primeira', 'ultima'].includes(q))) atraso = j.reage * (0.7 + Math.random() * 0.6) + (Math.random() < j.distrai ? 0.7 : 0);
    if (fatos.includes('pego')) return [1, b.t]; if (fatos.some((q) => ['soltou', 'arrebentou', 'fugiu'].includes(q))) return [0, b.t];
  }
  return [0, b.t];
}
const JOGA = {
  atento: { sombra: 0.6, certa: 0.7, toca: 1.7, para: 0.92, tecnica: 0.75, reage: 0.28, erra: 0.08, distrai: 0.03, dorme: 0.03, ate: 0.76 },
  comum: { sombra: 0.4, certa: 0.4, toca: 1.3, para: 0.7, tecnica: 0.45, reage: 0.4, erra: 0.25, distrai: 0.15, dorme: 0.08, ate: 0.68 },
  automatico: { sombra: 0.15, certa: 0.2, toca: 0.6, para: 0.2, tecnica: 0.33, reage: 0.5, erra: 0.4, distrai: 0.3, dorme: 0.12, ate: 0.6 },
};
function lancar(j, artificial, tranquila, seq) {
  const reg = REGIOES[Math.floor(Math.random() * 5)].id, zona = Math.random() < 0.5 ? 'fundo' : 'raso', hora = Math.floor(Math.random() * 24), aqui = PEIXES.filter((p) => p.regiao === reg && (p.zona === zona || p.zona === 'ambos') && (zona === 'fundo' || p.raridade < 4));
  const boas = aqui.filter((p) => (iscaDe(p) === 'artificial') === artificial), p = (artificial && boas.length ? boas : aqui)[Math.floor(Math.random() * (artificial && boas.length ? boas : aqui).length)], isca = artificial ? 'artificial' : Math.random() < j.certa ? iscaDe(p) : 'minhoca';
  const sombra = Math.random() < j.sombra, q = Math.random(), c = seq.v >= CHANCE.vazios ? 1 : chanceDe({ sombra, cardume: false, peixes: aqui, isca, hora, tranquila }), sorte = q < c ? 'mordida' : !sombra && q < c + CHANCE.achado ? 'achado' : 'nada';
  const tec = tecnicaDe(p), e = abrirEspera({ sorte, artificial, tecnica: tec, tranquila }), faz = Math.random() < j.tecnica ? tec : ['toques', 'continuo', 'pausado'][Math.floor(Math.random() * 3)]; let prox = j.toca, anda = 0, fim = '', vaiParar = false;
  while (!fim && e.t < 40) {
    let seg = false;
    if (artificial) { seg = faz === 'continuo' || (faz === 'toques' ? e.t % 0.5 < 0.2 : e.t % 2.2 < 1.1); if (seg) anda += dt / 6.5; if (anda >= 1) { fim = e.vem && e.interesse > 0.7 ? 'mordeu' : 'vazio'; break; } }
    else if (e.t >= prox) { prox = e.t + j.toca * (0.8 + Math.random() * 0.5); if (!(e.belisca > 0 && vaiParar)) tocar(e); }
    const s = esperar(e, dt, seg); if (s === 'beliscou') vaiParar = Math.random() < j.para; if (s === 'mordeu' || s === 'vazio') fim = s;
  }
  if (e.sorte === 'achado' && fim === 'mordeu') { seq.v = 0; return { achado: 1, t: e.t }; }
  if (fim !== 'mordeu') { seq.v++; return { vazio: 1, t: e.t }; }
  seq.v = 0; if (Math.random() < j.dorme) return { mordeu: 1, dormiu: 1, t: e.t };
  const [g, tb] = briga(p, zona, 1, j); return { mordeu: 1, pegou: g, perdeu: 1 - g, t: e.t, tb };
}
const media = {}; const l = PEIXES.map((p, i) => { const r = {}; for (const n of ['atento', 'comum']) { let g = 0; for (let k = 0; k < 400; k++) g += briga(p, p.zona === 'raso' ? 'raso' : 'fundo', p.nivel >= 9 ? 2 : 1, JOGA[n])[0]; r[n] = g / 4; } return { p, novo: i >= 60, ...r }; });
for (const q of l) for (const n of ['atento', 'comum']) (media[`${q.p.regiao} r${q.p.raridade} ${q.p.zona === 'raso' ? 'raso' : 'fundo'} ${q.novo ? 'novo' : 'antigo'}`] ||= { atento: [], comum: [] })[n].push(q[n]);
const m = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length); for (const k of Object.keys(media).sort()) console.log(k.padEnd(28), 'atento', m(media[k].atento), 'comum', m(media[k].comum));
console.log('Mais difíceis:', l.filter((q) => q.comum < 45).sort((a, b) => a.comum - b.comum).map((q) => `${q.p.id}${q.novo ? '*' : ''} ${Math.round(q.atento)}/${Math.round(q.comum)}`).join(', '));
