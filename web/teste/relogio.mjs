// Testes da hora do jogo. Uso, em web/: npm run teste-relogio
import assert from 'node:assert/strict';
process.env.TZ = 'America/Cuiaba';
const DIA = 864e5, H = 36e5; let real = Date.parse('2026-12-28T14:00:00-04:00'), mexida = 0, tela = 0, vez = 0;
Date.now = () => real + mexida; globalThis.window = {}; let rede = true;
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { get onLine() { return rede; } } });
Object.defineProperty(globalThis, 'performance', { configurable: true, value: { now: () => tela } });
let zero = real - 9e6; const passa = (ms) => { real += ms; tela += ms; };
const ler = () => { window.fisgueiContinuo = { c: real - zero, d: Date.now() }; };
const guardado = {};
/** Abre o jogo de novo, como quem fechou o app. */
async function abre(estado) { ler(); window.fisgueiNuvem = JSON.stringify({ hora: guardado.hora }); const R = await import(`../src/relogio.js?${++vez}`); R.iniciarRelogio(estado); return R; }
const responde = (R) => { guardado.hora = R.acertarHora(real); };
const cheio = (R) => ({ missoes: { dia: R.hoje(), lista: [{ pago: true }] }, semanal: { semana: R.numeroDaSemana(), pago: true }, carimbos: { semana: R.numeroDaSemana(), dias: [R.numeroDoDia()], pago: false }, torneio: { semana: R.numeroDaSemana(), kg: 3 }, brinde: { inicio: R.numeroDoDia(), pegos: [0] }, viveiro: { dia: R.hoje() } });
const testes = {
  async 'dia comum: vira sem esperar o servidor'() { const e = {}; let R = await abre(e); responde(R); assert.equal(R.hoje(), '2026-12-28'); passa(DIA); R = await abre(e); assert.equal(R.hoje(), '2026-12-29'); },
  async 'data adiantada com o jogo fechado: o dia não vira'() { const e = {}; let R = await abre(e); responde(R); const h = R.hoje(); mexida = 3 * DIA; R = await abre(e); assert.equal(R.hoje(), h); responde(R); assert.equal(R.hoje(), h); assert.equal(R.horaCerta(), new Date(real).getHours()); R = await abre(e); assert.equal(R.hoje(), h); mexida = 0; },
  async 'depois do primeiro acerto, nem sem internet'() { const e = {}; mexida = 0; let R = await abre(e); responde(R); mexida = DIA; R = await abre(e); responde(R); const h = R.hoje(); rede = false; R = await abre(e); assert.equal(R.hoje(), h); rede = true; mexida = 0; },
  async 'data adiantada com o jogo aberto, indo aos Ajustes'() { const e = {}; const R = await abre(e); responde(R); const h = R.hoje(); R.sairDoRelogio(); passa(20e3); mexida = DIA; assert.equal(R.hoje(), h); ler(); R.voltarAoRelogio(); assert.equal(R.hoje(), h); responde(R); assert.equal(R.hoje(), h); mexida = 0; },
  async 'iPhone religado: espera um pouco e segue'() { const e = {}; let R = await abre(e); responde(R); const h = R.hoje(); passa(DIA); zero = real - 6e4; R = await abre(e); assert.equal(R.hoje(), h); passa(4100); assert.notEqual(R.hoje(), h); responde(R); assert.notEqual(R.hoje(), h); },
  async 'religado e sem internet: vale o aparelho, na hora'() { const e = {}; let R = await abre(e); responde(R); const h = R.hoje(); passa(DIA); zero = real - 6e4; rede = false; R = await abre(e); assert.notEqual(R.hoje(), h); rede = true; },
  async 'relógio do aparelho errado há muito tempo não atrapalha'() { const e = {}; mexida = -40 * 6e4; let R = await abre(e); responde(R); passa(H); R = await abre(e); assert(Math.abs(R.agora() - real) < 1e3); mexida = 0; },
  async 'trocar o fuso não repete o dia'() { const e = {}; const R = await abre(e); responde(R); passa(8 * H); process.env.TZ = 'Asia/Tokyo'; new Date().getTimezoneOffset(); const h = R.hoje(); process.env.TZ = 'America/Los_Angeles'; assert.equal(R.hoje(), h); process.env.TZ = 'America/Cuiaba'; passa(2 * DIA); },
  async 'quem já estava adiantado volta para hoje sem ganhar de novo'() {
    delete guardado.hora; const e = {}; mexida = 9 * DIA; let R = await abre(e); Object.assign(e, cheio(R)); const lista = e.missoes.lista; mexida = 0; R = await abre(e); assert(R.agora() > real + 8 * DIA); responde(R);
    assert.equal(R.agora(), real); assert.equal(e.missoes.dia, R.hoje()); assert.equal(e.missoes.lista, lista); assert.equal(e.semanal.semana, R.numeroDaSemana()); assert(e.semanal.pago); assert.deepEqual(e.carimbos.dias, [R.numeroDoDia()]); assert.equal(e.torneio.semana, R.numeroDaSemana()); assert.equal(e.brinde.inicio, R.numeroDoDia()); assert.equal(e.viveiro.dia, R.hoje());
  },
  async 'fora do app (navegador): como antes'() { const R = await import(`../src/relogio.js?${++vez}`); delete window.fisgueiContinuo; delete window.fisgueiNuvem; R.iniciarRelogio({}); assert.equal(R.agora(), real); passa(DIA); assert.equal(R.agora(), real); assert.equal(R.acertarHora(real), null); },
};
for (const [nome, fn] of Object.entries(testes)) { await fn(); console.log('ok  ', nome); }
