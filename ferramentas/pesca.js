// Mede a pescaria com jogadores de mentira: do lançamento à captura. Uso, dentro de web/:
//   npx esbuild ../ferramentas/pesca.js --bundle --format=esm --platform=node --outfile=/tmp/pesca.mjs && node /tmp/pesca.mjs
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
const N = 6000, pc = (x, y) => `${Math.round((100 * x) / Math.max(1, y))}%`;
for (const [titulo, art, calma] of [['BOIA', false, false], ['ARTIFICIAL', true, false], ['TRANQUILA', false, true]]) {
  console.log(titulo); for (const [nome, j] of Object.entries(JOGA)) { const s = {}, seq = { v: 0 }; for (let i = 0; i < N; i++) { const r = lancar(j, art, calma, seq); for (const k in r) s[k] = (s[k] || 0) + r[k]; }
    const ciclo = (s.t + (s.tb || 0) + N * 2.5 + (s.pegou || 0) * 7) / N; console.log(' ', nome.padEnd(11), 'mordida', pc(s.mordeu, N), 'objeto', pc(s.achado || 0, N), 'vazio', pc(s.vazio || 0, N), '| espera', (s.t / N).toFixed(1), 's | não fisgou', pc(s.dormiu || 0, s.mordeu), '| briga ganha', pc(s.pegou, s.pegou + s.perdeu), '| peixes em 15 min', Math.round((900 / ciclo) * (s.pegou / N))); }
}
for (const [nome, j] of Object.entries(JOGA)) { console.log(`BRIGA, ${nome}, vara de fibra: ganha, duração`); for (const [n, r, z] of [['comum no raso', 1, 'raso'], ['comum no fundo', 1, 'fundo'], ['incomum no raso', 2, 'raso'], ['incomum no fundo', 2, 'fundo'], ['raro no fundo', 3, 'fundo'], ['lendário', 4, 'fundo']]) { let g = 0, k = 0; const d = []; for (const p of PEIXES.filter((q) => q.raridade === r && q.zona !== (z === 'raso' ? 'fundo' : 'raso'))) for (let i = 0; i < 150; i++) { const [q, s] = briga(p, z, 1, j); g += q; k++; if (q) d.push(s); } d.sort((a, b) => a - b); console.log('  ' + n.padEnd(17), pc(g, k), `${Math.round(d[d.length >> 1])} s (${Math.round(d[Math.floor(d.length * 0.1)])} a ${Math.round(d[Math.floor(d.length * 0.9)])})`); } }
