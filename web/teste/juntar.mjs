// Testes da junção de progresso. Uso, em web/: npm run teste-juntar
import assert from 'node:assert/strict';
import { juntar, retrato } from '../src/nuvem-juntar.js';
import { xpNecessario } from '../src/regras.js';
import { PEIXES } from '../src/peixes.js';
const c = structuredClone;
const novo = () => ({ nivel: 1, xp: 0, moedas: 0, album: {}, vara: 0, varas: [0], isca: 'minhoca', iscas: { massa: 0, especial: 0 }, missoes: null, total: 0, regiao: 'lago', premios: [], dicas: {}, licao: 0, achados: {}, fugas: 0, conta: { desde: null, ultimoDia: null, dias: 0, lances: 0, moedas: 0 }, nome: '', roupa: {}, guardaRoupa: [], tralha: {}, medalhas: {}, viveiro: { peixes: [], vagas: 3, dia: null }, moldura: 'madeira', semanal: null, carimbos: null, torneio: null, brinde: null, evento: null, relogio: 0, som: true });
let semente = 7; const r = (n) => { semente = (semente * 1103515245 + 12345) & 0x7fffffff; return (semente >> 8) % n; };
const tot = (p) => { let t = p.xp; for (let i = 1; i < p.nivel; i++) t += xpNecessario(i); return t; };
function pesca(p, conta) {
  const id = PEIXES[r(20)].id, kg = (1 + r(5000)) / 1000, q = p.album[id] || { qtd: 0, recorde: 0, dourado: false };
  q.top = [...(q.top || []), { kg, dia: '2026-12-25' }].sort((a, b) => b.kg - a.kg).slice(0, 5); q.qtd++; q.recorde = Math.max(q.recorde, kg); q.dourado ||= r(9) === 0; p.album[id] = q;
  const m = 5 + r(40), x = 10 + r(40); p.total++; p.moedas += m; p.conta.moedas += m; p.conta.lances++; p.xp += x; while (p.xp >= xpNecessario(p.nivel)) p.xp -= xpNecessario(p.nivel++);
  conta.peixes++; conta.moedas += m; conta.xp += x; conta.ids.add(id); conta.maior[id] = Math.max(conta.maior[id] || 0, kg);
  if (r(12) === 0 && p.moedas > 60) { p.moedas -= 50; conta.moedas -= 50; const k = `camisa:${r(1000)}`; if (!p.guardaRoupa.includes(k)) p.guardaRoupa.push(k); conta.itens.add(k); }
}
// dois e três aparelhos pescando sem internet e voltando em ordem qualquer
for (let vez = 0; vez < 400; vez++) {
  const conta = { peixes: 0, moedas: 0, xp: 0, ids: new Set(), maior: {}, itens: new Set() }; let servidor = novo(); const N = 2 + r(2);
  const ap = Array.from({ length: N }, () => ({ p: novo(), base: novo() }));
  const acerta = (q) => { servidor = juntar(q.base, q.p, servidor); q.p = c(servidor); q.base = c(servidor); };
  for (let i = 0; i < 40; i++) { const q = ap[r(N)]; if (r(5)) pesca(q.p, conta); else acerta(q); }
  for (const q of ap) acerta(q); for (const q of ap) acerta(q);
  assert.equal(servidor.total, conta.peixes); assert.equal(servidor.moedas, conta.moedas); assert.equal(tot(servidor), conta.xp);
  assert.deepEqual(new Set(Object.keys(servidor.album)), conta.ids); assert.equal(Object.values(servidor.album).reduce((n, q) => n + q.qtd, 0), conta.peixes);
  for (const id of conta.ids) assert.equal(servidor.album[id].recorde, conta.maior[id]);
  for (const k of conta.itens) assert(servidor.guardaRoupa.includes(k));
  for (const q of ap) assert.equal(retrato(q.p), retrato(servidor));
}
const lixo = () => ({ peixes: 0, moedas: 0, xp: 0, ids: new Set(), maior: {}, itens: new Set() });
const com = (p, m) => Object.assign(c(p), m), base = novo(); for (let i = 0; i < 30; i++) pesca(base, lixo());
const a = c(base), s = c(base); for (let i = 0; i < 9; i++) { pesca(a, lixo()); pesca(s, lixo()); }
const testes = {
  'nada mudou aqui: vale o servidor': () => assert.equal(retrato(juntar(base, base, s)), retrato(s)),
  'nada mudou lá: vale o aparelho': () => assert.equal(retrato(juntar(base, a, base)), retrato(a)),
  'repetir não muda nada': () => { const m = juntar(base, a, s); assert.equal(retrato(juntar(m, m, m)), retrato(m)); assert.equal(retrato(juntar(a, a, m)), retrato(m)); },
  'a ordem dos aparelhos não muda somas': () => { const x = juntar(base, a, s), y = juntar(base, s, a); for (const k of ['moedas', 'total', 'nivel', 'xp']) assert.equal(x[k], y[k]); assert.deepEqual(Object.keys(x.album).sort(), Object.keys(y.album).sort()); },
  'não altera as entradas': () => { const x = [base, a, s].map((v) => JSON.stringify(v)); juntar(base, a, s); assert.deepEqual([base, a, s].map((v) => JSON.stringify(v)), x); },
  'moeda gasta nos dois não fica negativa': () => assert.equal(juntar(com(base, { moedas: 100 }), com(a, { moedas: 0 }), com(s, { moedas: 10 })).moedas, 0),
  'nome e roupa: a escolha feita aqui': () => { const m = juntar(base, com(a, { nome: 'Zé' }), com(s, { roupa: { chapeu: 'x' } })); assert.equal(m.nome, 'Zé'); assert.deepEqual(m.roupa, { chapeu: 'x' }); },
  'isca que acabou volta para minhoca': () => assert.equal(juntar(com(base, { iscas: { massa: 2 }, isca: 'massa' }), com(a, { iscas: { massa: 1 }, isca: 'massa' }), com(s, { iscas: { massa: 1 }, isca: 'massa' })).isca, 'minhoca'),
  'campo que este jogo não conhece não some': () => { const m = juntar(base, a, com(s, { doFuturo: { x: 1 } })); assert.deepEqual(m.doFuturo, { x: 1 }); },
  'ajustes do aparelho não sobem': () => assert(!('som' in juntar(base, a, s))),
  'recomeçar vence o que veio antes': () => { const z = com(novo(), { recomeco: 1 }); assert.equal(juntar(base, z, s).total, 0); assert.equal(juntar(base, a, z).total, 0); },
  'missão do mesmo dia: maior avanço e pago': () => { const M = (f, p) => ({ dia: 'd', lista: [{ tipo: 'qualquer', total: 6, feito: f, pago: p }] }); assert.deepEqual(juntar(base, com(a, { missoes: M(6, true) }), com(s, { missoes: M(2, false) })).missoes, M(6, true)); },
  'evento soma, brinde une': () => { const m = juntar(com(base, { evento: { chave: 'n', feito: 3 }, brinde: { inicio: 9, pegos: [0] } }), com(a, { evento: { chave: 'n', feito: 5 }, brinde: { inicio: 9, pegos: [0, 1] } }), com(s, { evento: { chave: 'n', feito: 4 }, brinde: { inicio: 8, pegos: [0, 1] } })); assert.equal(m.evento.feito, 6); assert.deepEqual(m.brinde.pegos.sort(), [0, 1, 2]); assert.equal(m.brinde.inicio, 8); },
  'mesmo presente nos dois aparelhos conta uma vez': () => { const P = { moedas: 300, isca: 'massa', qtd: 5 }, dar = (p) => { const q = c(p); q.moedas += 300; q.conta.moedas += 300; q.iscas.massa += 5; q.presentes = { x: P }; return q; }; const m = juntar(base, dar(a), dar(s)), u = juntar(base, dar(a), s); assert.equal(m.moedas, u.moedas); assert.equal(m.conta.moedas, u.conta.moedas); assert.equal(m.iscas.massa, u.iscas.massa); assert.deepEqual(m.presentes, { x: P }); },
  'óculos ligado de um lado, cadeira comprada do outro': () => assert.deepEqual(juntar(com(base, { equip: {} }), com(a, { equip: { polarizado: false } }), com(s, { equip: { cadeira: true } })).equip, { cadeira: true, polarizado: false }),
};
for (const [nome, fn] of Object.entries(testes)) { fn(); console.log('ok  ', nome); }
console.log('ok   400 sorteios com 2 e 3 aparelhos: nenhum peixe, moeda, XP ou item sumiu nem dobrou');

// jogou sem conta e entrou numa que já existia: soma o que fez, e o nome e a aparência da conta ficam
{
  const conta = { ...novo(), nome: 'Ana', roupa: { chapeu: 'palha' }, moedas: 500, total: 40, nivel: 3 }; conta.conta.lances = 60;
  const visita = { ...novo(), nome: 'Teste', roupa: { chapeu: 'bone' }, moedas: 80, total: 2 }; visita.conta.lances = 3;
  const j = juntar({ ...novo(), roupa: { chapeu: 'bone' } }, visita, conta);
  assert.equal(j.nome, 'Ana'); assert.deepEqual(j.roupa, { chapeu: 'palha' }); assert.equal(j.moedas, 580); assert.equal(j.total, 42);
  console.log('ok   jogou sem conta e entrou numa conta antiga');
}

// a mesma compra ou o mesmo prêmio nos dois lados conta uma vez
{
  const b = { ...novo(), moedas: 1000, total: 10, equip: {} }; b.conta.lances = 10; b.conta.moedas = 1000;
  const dois = (fa, fs = fa) => { const x = c(b), y = c(b); fa(x); fs(y); return juntar(b, x, y); };
  const gasta = (v, f) => (p) => { p.moedas -= v; f(p); }, ganha = (v, f) => (p) => { p.moedas += v; p.conta.moedas += v; f(p); };
  let j = dois(gasta(600, (p) => p.varas.push(1))); assert.equal(j.moedas, 400);
  assert.equal(dois(gasta(390, (p) => { p.tralha.linha = 2; })).moedas, 610);
  assert.equal(dois(gasta(390, (p) => { p.tralha.linha = 2; }), gasta(90, (p) => { p.tralha.linha = 1; })).moedas, 610);
  assert.equal(dois(gasta(650, (p) => { p.equip.polarizado = true; })).moedas, 350);
  assert.equal(dois(gasta(200, (p) => { p.viveiro.vagas = 4; })).moedas, 800);
  assert.equal(dois(gasta(160, (p) => p.guardaRoupa.push('chapeu:palha'))).moedas, 840);
  j = dois(ganha(300, (p) => p.premios.push('lago'))); assert.equal(j.moedas, 1300); assert.equal(j.conta.moedas, 1300);
  assert.equal(dois(ganha(60, (p) => { p.medalhas.x = 1; })).moedas, 1060);
  assert.equal(dois(ganha(40, (p) => { p.viveiro = { peixes: [PEIXES[0].id], vagas: 3, dia: 'd' }; })).moedas, 1000 + 80 - PEIXES[0].raridade * 2);
  j = dois(ganha(200, (p) => { p.carimbos = { semana: 5, dias: [1, 2, 3, 4, 5], pago: true }; p.iscas.especial += 3; })); assert.equal(j.moedas, 1200); assert.equal(j.iscas.especial, 3);
  assert.equal(dois(ganha(50, (p) => { p.brinde = { inicio: 9, pegos: [0] }; })).moedas, 1050);
  assert.equal(dois(ganha(90, (p) => { p.missoes = { dia: 'd', lista: [{ tipo: 'q', feito: 6, total: 6, pago: true, premio: 90 }] }; })).moedas, 1090);
  const antes = { ...c(b), missoes: { dia: 'd', lista: [{ tipo: 'q', feito: 6, total: 6, pago: false, premio: 90 }] } }, virou = c(antes); virou.moedas += 90; virou.missoes = { dia: 'e', lista: [] };
  assert.equal(juntar(antes, virou, c(virou)).moedas, 1090);
  assert.equal(dois(ganha(40, (p) => { p.album[PEIXES[0].id] = { qtd: 9, recorde: 1, premiado: 1 }; })).moedas, 1040);
  assert.equal(dois(gasta(600, (p) => p.varas.push(1)), gasta(160, (p) => p.guardaRoupa.push('chapeu:palha'))).moedas, 240); // compras diferentes: as duas valem
  console.log('ok   mesma compra ou mesmo prêmio nos dois lados conta uma vez');
}
// saiu da conta, jogou sem ela e voltou: peixes somam, moedas e prêmios não
{
  const conta = { ...novo(), moedas: 500, total: 40, nivel: 3, iscas: { massa: 4, especial: 0 } }; conta.conta.lances = 60; conta.conta.moedas = 900;
  const visita = { ...novo(), moedas: 800, total: 2, varas: [0, 1], iscas: { massa: 9, especial: 5 }, premios: ['lago'] }; visita.conta.lances = 3; visita.conta.moedas = 800;
  const j = juntar(novo(), visita, conta, { jaEsteve: true });
  assert.equal(j.moedas, 500); assert.equal(j.conta.moedas, 900); assert.deepEqual(j.iscas, conta.iscas); assert.deepEqual(j.varas, [0]); assert.deepEqual(j.premios, []); assert.equal(j.total, 42); assert.equal(j.conta.lances, 63);
  console.log('ok   voltou à conta depois de jogar sem ela: moedas não somam de novo');
}
// artificial por tipo: estoque antigo no servidor, novo no aparelho
{
  const velho = { ...novo(), total: 10, iscas: { massa: 0, especial: 0, artificial: 2 } }, aqui = { ...c(velho), iscas: { massa: 0, especial: 0, popper: 3, stick: 1 }, isca: 'artificial', modelo: 'stick' };
  const j = juntar(velho, aqui, c(velho)); assert.equal(j.iscas.popper, 3); assert.equal(j.iscas.stick, 1); assert(!('artificial' in j.iscas)); assert.equal(j.isca, 'artificial');
  const k = juntar(velho, aqui, { ...c(velho), total: 11 }); assert.equal(k.iscas.popper, 3); assert.equal(k.iscas.stick, 1); assert.equal(k.isca, 'artificial');
  console.log('ok   artificial por tipo: estoque antigo e novo se juntam');
}
