// Simula semanas de jogo com as regras de verdade. Uso, dentro de web/:
//   npx esbuild ../ferramentas/economia.js --bundle --format=esm --platform=node --outfile=/tmp/eco.mjs && node /tmp/eco.mjs   (MIN=45 antes de node: minutos por dia)
import { PEIXES, REGIOES, naHora } from '../web/src/peixes.js';
import { VARAS, ISCAS, TRALHA, GRAUS, RISCO, xpNecessario, valorDe, porteDe, iscaDe, CONQUISTAS, PREMIO_MEDALHA } from '../web/src/regras.js';
import { CATEGORIAS } from '../web/src/roupas.js';

const BRIGA = [0, 14, 23, 36, 56], FUGA = { raso: 0.04, fundo: 0.12 }, MIN = +process.env.MIN || 15, MORDE = 0.7;
function vida(dias) {
  const e = { nivel: 1, xp: 0, moedas: 50, album: {}, tralha: {}, varas: [0], total: 0, regiao: 'lago', premios: [] }, marcos = {}, foto = {}; let ganho = 0, gasto = 0;
  const paga = (n) => { e.moedas += n; ganho += n; }, marca = (k, d) => { marcos[k] ??= d; };
  for (let dia = 1; dia <= dias; dia++) {
    let t = 0; const hora = [7, 12, 18, 20, 21][Math.floor(Math.random() * 5)]; let iscas = {};
    while (t < MIN * 60) {
      const falta = (r) => PEIXES.filter((p) => p.regiao === r.id && p.nivel <= e.nivel && !e.album[p.id]).length;
      if (!falta(REGIOES.find((r) => r.id === e.regiao)) || Math.random() < 0.02) e.regiao = REGIOES.filter((r) => r.nivel <= e.nivel).sort((a, b) => falta(b) - falta(a))[0].id;
      const zona = Math.random() < 0.5 ? 'fundo' : 'raso'; t += 2.5 + 5.3 * (1 - 0.06 * (e.tralha.boia || 0)); // espera e mordida medidas por pesca.js, jogador entre atento e comum
      if (Math.random() > MORDE) continue;
      let isca = 'minhoca'; if (e.moedas > 150 && Math.random() < 0.35) { isca = e.nivel >= 3 && Math.random() < 0.5 ? 'especial' : 'massa'; const c = ISCAS[isca].preco / 5 * (1 - 0.09 * (e.tralha.caixa || 0)); e.moedas -= c; gasto += c; }
      const ok = PEIXES.filter((p) => p.regiao === e.regiao && p.nivel <= e.nivel && (zona === 'fundo' || p.raridade < 4) && (p.zona === zona || p.zona === 'ambos')); if (!ok.length) continue;
      const w = ok.map((p) => [0, 100, 45, 18, 4][p.raridade] * (e.album[p.id] ? 1 : 1.6) * (naHora(p, hora) ? 2.5 : 1) * (iscaDe(p) === isca ? (isca === 'minhoca' ? 1.5 : 2.8) : 1) * (isca === 'especial' ? (p.raridade >= 3 ? 4 : p.raridade === 1 ? 0.3 : 1) : 1));
      let r = Math.random() * w.reduce((a, b) => a + b), i = 0; while ((r -= w[i]) > 0) i++; const p = ok[Math.min(i, ok.length - 1)];
      t += BRIGA[p.raridade] * (1 - 0.05 * (e.tralha.molinete || 0)) + 9; if (Math.random() < FUGA[zona] * p.raridade * 0.7 * (1 - 0.1 * (e.tralha.linha || 0))) continue;
      const kg = p.min + (p.max - p.min) * Math.random() ** 1.8, novo = !e.album[p.id]; let m = valorDe(p, kg), x = 16 + p.raridade * 11 + (novo ? 28 : 0);
      if (porteDe(p, kg) === 2) m *= 1.4; if (Math.random() < 0.04) m *= 5; if (zona === 'fundo') { m *= RISCO.fundo; x *= RISCO.fundo; }
      paga(m); e.xp += x; e.total++; e.album[p.id] = 1;
      while (e.xp >= xpNecessario(e.nivel)) { e.xp -= xpNecessario(e.nivel); e.nivel++; const q = REGIOES.find((z) => z.nivel === e.nivel); if (q) marca(q.nome, dia); }
      for (const q of REGIOES) if (!e.premios.includes(q.id) && PEIXES.every((z) => z.regiao !== q.id || e.album[z.id])) { e.premios.push(q.id); paga(q.premio); marca(`${q.nome} completa`, dia); }
      for (const n of [30, 45, 60]) if (Object.keys(e.album).length >= n) marca(`${n} espécies`, dia);
    }
    paga(170 + Math.min(60, e.nivel * 4) * 3 * 0.8); if (dia % 7 === 0) paga(350 + 200 + 180); if (dia <= 7) paga(60); if (dia % 7 === 0) paga(200);
    if (dia % 3 === 0) paga(PREMIO_MEDALHA[0] * 1.6);
    // compra a peça mais barata que puder, e vara nova quando sobra
    for (let k = 0; k < 6; k++) {
      const op = TRALHA.map((q) => ({ q, g: (e.tralha[q.id] || 0) + 1 })).filter((o) => o.g < 6 && GRAUS.nivel[o.g] <= e.nivel).map((o) => ({ preco: GRAUS.preco[o.g], faz: () => { e.tralha[o.q.id] = o.g; } }));
      VARAS.forEach((v, i) => { if (!e.varas.includes(i) && v.nivel <= e.nivel) op.push({ preco: v.preco, faz: () => e.varas.push(i) }); });
      const m = op.sort((a, b) => a.preco - b.preco)[0]; if (!m || m.preco > e.moedas) break; e.moedas -= m.preco; gasto += m.preco; m.faz();
    }
    const cheia = Object.values(e.tralha).reduce((a, b) => a + b, 0); if (cheia >= 25) marca('tralha no máximo', dia);
    if ([1, 2, 7, 14, 21, 30, 60].includes(dia)) foto[dia] = [e.nivel, Math.round(e.moedas), Object.keys(e.album).length, cheia, Math.round(ganho / dia)];
  }
  return { marcos, foto };
}
const med = (a) => { a = a.filter((x) => x != null).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : '-'; }, R = Array.from({ length: 80 }, () => vida(60));
console.log(`${MIN} min por dia. Dia em que acontece (mediana):`); for (const k of [...new Set(R.flatMap((r) => Object.keys(r.marcos)))]) console.log(' ', k, med(R.map((r) => r.marcos[k] ?? 99)));
console.log('Dia: nível, moedas na mão, espécies, melhorias (de 25), moedas ganhas por dia'); for (const d of [1, 2, 7, 14, 21, 30, 60]) console.log(' ', d, [0, 1, 2, 3, 4].map((i) => med(R.map((r) => r.foto[d][i]))).join(', '));
console.log('Tralha', GRAUS.preco.reduce((a, b) => a + b, 0) * 5, 'varas', VARAS.reduce((a, v) => a + v.preco, 0), 'roupas', CATEGORIAS.flatMap((c) => c[2]).reduce((a, i) => a + Math.max(0, i[2]), 0), 'conquistas', CONQUISTAS.length * PREMIO_MEDALHA.reduce((a, b) => a + b, 0));
