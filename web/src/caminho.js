import { sobreTabua, naDoca, noCorrimao, abertura, extensao } from './mapas.js';

// Caminhada: grade de meio metro sobre a terra e as passarelas, desviando do que é sólido.
const P = 0.5;
// o corrimão só depende do mapa: cada passo da grade é conferido uma vez e vale até fechar o jogo (conferir a cada toque travava)
const passos = new WeakMap(); // mapa -> 0 por conferir, 1 cortado, 2 livre

export function criarCaminho(mapa, solidos) {
  const E = extensao(mapa), X0 = 0.5 - E.x, Z0 = E.z0 + 0.5, NX = (E.x - 0.5) * 4 + 1, NZ = (E.z1 - E.z0 - 1) * 2 + 1;
  const livreEm = (x, z) => {
    if (x < X0 || x > -X0 || z < Z0 || z > E.z1 - 0.5) return false;
    if (noCorrimao(mapa, x, z)) return false;
    if (abertura(mapa, x, z)) return true;
    if (sobreTabua(mapa, x, z, -0.3)) return true; // sem a sobra redonda da ponta: ele não passa do fim da tábua
    return mapa.d(x, z) < -0.4 && !solidos.some(([a, b, r]) => (a - x) ** 2 + (b - z) ** 2 < (r + 0.25) ** 2);
  };
  const grade = new Uint8Array(NX * NZ);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) grade[j * NX + i] = livreEm(X0 + i * P, Z0 + j * P) ? 1 : 0;
  const celula = (x, z) => {
    const i = Math.round((x - X0) / P), j = Math.round((z - Z0) / P);
    return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i;
  };
  const px = (c) => X0 + (c % NX) * P, pz = (c) => Z0 + Math.floor(c / NX) * P;
  const perto = (x, z, raio = 6) => {
    const c = celula(x, z);
    if (c >= 0 && grade[c]) return c;
    let m = -1, md = raio * raio;
    for (let k = 0; k < grade.length; k++) if (grade[k]) { const d = (px(k) - x) ** 2 + (pz(k) - z) ** 2; if (d < md) { md = d; m = k; } }
    return m;
  };
  const vistos = passos.get(mapa) || passos.set(mapa, new Uint8Array(NX * NZ * 9)).get(mapa), ao = []; // ao: vizinhos já achados nesta grade
  // terras ligadas entre si: saber na hora se dá para chegar
  const ilha = new Int16Array(NX * NZ);
  let n = 0;
  for (let k = 0; k < grade.length; k++) {
    if (!grade[k] || ilha[k]) continue;
    n++; const fila = [k]; ilha[k] = n;
    while (fila.length) { const c = fila.pop(); for (const v of vizinhos(c)) if (!ilha[v]) { ilha[v] = n; fila.push(v); } }
  }
  function vizinhos(c) { return (ao[c] ||= acharVizinhos(c)); }
  /** O passo de c para o lado (di, dj) atravessa um corrimão? */
  function corta(c, di, dj) {
    const k = c * 9 + (dj + 1) * 3 + di + 1;
    if (!vistos[k]) { const i = c % NX, j = Math.floor(c / NX); vistos[k] = [0.25, 0.5, 0.75].some((f) => noCorrimao(mapa, X0 + (i + di * f) * P, Z0 + (j + dj * f) * P)) ? 1 : 2; }
    return vistos[k] === 1;
  }
  function acharVizinhos(c) {
    const i = c % NX, r = [], pode = (di, dj) => { const a = i + di, b = Math.floor(c / NX) + dj; return a >= 0 && b >= 0 && a < NX && b < NZ && grade[b * NX + a] && !corta(c, di, dj); }; // nem o passo corta o corrimão
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (pode(di, dj)) r.push(c + di + dj * NX);
    for (const [di, dj] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) if (pode(di, dj) && pode(di, 0) && pode(0, dj)) r.push(c + di + dj * NX);
    return r;
  }
  /** Dijkstra a partir de uma célula. */
  function espalhar(ini) {
    const custo = new Float64Array(NX * NZ).fill(1e9), veio = new Int32Array(NX * NZ).fill(-1), aberto = [[0, ini]]; custo[ini] = 0;
    while (aberto.length) {
      const [g0, c] = tira(aberto); if (g0 > custo[c]) continue;
      for (const v of vizinhos(c)) { const g = g0 + (Math.abs(v - c) === 1 || Math.abs(v - c) === NX ? P : P * 1.4142); if (g < custo[v] - 1e-4) { custo[v] = g; veio[v] = c; poe(aberto, [g, v]); } }
    }
    return { custo, veio };
  }
  const reto = (a, b) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.ceil(d / 0.2);
    for (let i = 1; i < q; i++) { const x = a[0] + ((b[0] - a[0]) * i) / q, z = a[1] + ((b[1] - a[1]) * i) / q, c = celula(x, z); if (c < 0 || !grade[c] || noCorrimao(mapa, x, z)) return false; }
    return true;
  };
  return {
    livre: livreEm, ilha: (x, z) => { const c = perto(x, z, 1.2); return c < 0 ? 0 : ilha[c]; },
    grade: { livres: () => grade.reduce((a, b) => a + b, 0), ilhas: () => { const t = {}; ilha.forEach((v) => { if (v) t[v] = (t[v] || 0) + 1; }); return Object.values(t).sort((a, b) => b - a); } },
    /** Distância a pé de um ponto até cada lugar do mapa. */
    distancias(de) { const ini = perto(de.x, de.z, 3); if (ini < 0) return () => Infinity; const { custo } = espalhar(ini); return (x, z) => { const c = celula(x, z); return c < 0 || custo[c] > 1e8 ? Infinity : custo[c]; }; },
    /** Pontos do caminho até o lugar pedido, ou null se não há como chegar. */
    rota(de, ate) {
      const ini = perto(de.x, de.z, 3); if (ini < 0) return null;
      const { custo, veio } = espalhar(ini);
      // se tocou em algo sólido, para no ponto livre ali do lado que for mais fácil de alcançar, e não do outro lado do rio
      let fim = celula(ate.x, ate.z);
      if (fim < 0 || !grade[fim] || custo[fim] > 1e8) {
        fim = -1; let melhor = Infinity;
        for (let k = 0; k < grade.length; k++) if (grade[k] && custo[k] < 1e8) { const d = Math.hypot(px(k) - ate.x, pz(k) - ate.z); if (d < 4) { const n = d * 3 + custo[k] * 0.4; if (n < melhor) { melhor = n; fim = k; } } }
        if (fim < 0) return null;
      }
      const pts = [];
      for (let c = fim; c >= 0; c = veio[c]) pts.unshift([px(c), pz(c)]);
      if (celula(ate.x, ate.z) === fim && livreEm(ate.x, ate.z)) pts[pts.length - 1] = [ate.x, ate.z];
      pts[0] = [de.x, de.z];
      // corta as quinas da grade
      const liso = [pts[0]];
      for (let i = 0; i < pts.length - 1;) { let j = pts.length - 1; while (j > i + 1 && !reto(pts[i], pts[j])) j--; liso.push(pts[j]); i = j; }
      // arredonda as curvas: ele vira andando, sem quebrar o corpo
      const curva = [liso[0]];
      for (let i = 1; i < liso.length - 1; i++) {
        const [a, p, b] = [liso[i - 1], liso[i], liso[i + 1]], da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]);
        let novo = null;
        for (const t of [1.6, 0.9, 0.45]) {
          const u = Math.min(t, da * 0.48) / da, w = Math.min(t, db * 0.48) / db, i0 = [p[0] + (a[0] - p[0]) * u, p[1] + (a[1] - p[1]) * u], i1 = [p[0] + (b[0] - p[0]) * w, p[1] + (b[1] - p[1]) * w];
          const q = Array.from({ length: 9 }, (_, k) => { const f = k / 8, g = 1 - f; return [0, 1].map((e) => g * g * i0[e] + 2 * g * f * p[e] + f * f * i1[e]); });
          if (q.every(([x, z]) => livreEm(x, z))) { novo = q; break; }
        }
        curva.push(...(novo || [p]));
      }
      curva.push(liso.at(-1));
      return curva.slice(1);
    },
  };
}
// fila de prioridade mínima
function poe(h, v) { let i = h.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } }
function tira(h) {
  const r = h[0], u = h.pop();
  if (h.length) { h[0] = u; for (let i = 0; ;) { let m = i; for (const f of [2 * i + 1, 2 * i + 2]) if (f < h.length && h[f][0] < h[m][0]) m = f; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } }
  return r;
}
