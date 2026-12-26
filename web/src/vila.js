import * as THREE from 'three';

// O armazém da beira, com o balconista, e os enfeites das festas.

const PINTURA = {
  lago: ['#c9543a', '#fbe9c6', '#7a3a26'], jauru: ['#d99a3c', '#fbeecb', '#8a5a26'], pantanal: ['#3f8a6a', '#fbeecb', '#245a44'], amazonia: ['#a5673a', '#ffe9b8', '#5f3a20'], litoral: ['#2f8fb0', '#fff6e2', '#1c5a74'],
};
/** Casa de tábuas com varanda, balcão, toldo listrado, placa de peixe e o vendedor. */
export function erguerArmazem({ add, V, E, caixa, cil, bate, haste, G, inteiro, solto, giram }, { x, z, a }, id) {
  const [cor, claro, escuro] = PINTURA[id], rot = E(0, a, 0), c = Math.cos(a), s = Math.sin(a);
  const em = (i, j, k) => V(x + i * c + k * s, j, z - i * s + k * c), p = (geo, hex, i, j, k, r = null, esc = null) => add(geo, hex, em(i, j, k), r ? new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], a + r[1], r[2], 'YXZ')) : rot, esc);
  for (const [i, k] of [[-1.1, -0.5], [0, -0.5], [1.1, -0.5], [-1.2, 0.8], [1.2, 0.8], [0, 0.8]]) { const q = em(i, 0, k); bate(q.x, q.z, 0.75); }
  inteiro([x, 1.5, z, 2.5]);
  // piso, paredes de tábua, telhado de duas águas
  p(caixa(3.9, 0.18, 3.5), '#a8794a', 0, 0.09, 0.25); for (let i = 0; i < 9; i++) p(caixa(0.4, 0.03, 1.35), i % 2 ? '#c2905a' : '#b5834f', -1.72 + i * 0.43, 0.19, 1.25);
  for (let i = 0; i < 9; i++) p(caixa(0.41, 1.75, 0.1, 0.02), i % 2 ? cor : claroDe(cor), -1.66 + i * 0.415, 1.05, -1.25); // fundo
  for (const l of [-1, 1]) for (let i = 0; i < 5; i++) p(caixa(0.1, 1.75, 0.41, 0.02), i % 2 ? cor : claroDe(cor), l * 1.82, 1.05, -1.02 + i * 0.4);
  p(caixa(3.6, 1.7, 0.08), '#5a3a26', 0, 1.05, 0.2); // vão escuro, atrás do balcão
  for (const l of [-1, 1]) p(caixa(4.3, 0.12, 1.62), escuro, 0, 2.42, -0.42 + l * 0.66, [l * 0.52, 0, 0]);
  for (const l of [-1, 1]) for (let i = 0; i < 6; i++) p(caixa(0.05, 0.05, 1.6), claroDe(escuro), -1.95 + i * 0.78, 2.5, -0.42 + l * 0.66, [l * 0.52, 0, 0]);
  p(caixa(4.35, 0.12, 0.18), claro, 0, 2.8, -0.42);
  // toldo listrado
  for (let i = 0; i < 8; i++) { p(caixa(0.5, 0.06, 1.15, 0.02), i % 2 ? claro : cor, -1.75 + i * 0.5, 1.98, 1.2, [0.3, 0, 0]); p(cil(0.25, 0.25, 0.05, 14), i % 2 ? claro : cor, -1.75 + i * 0.5, 1.8, 1.77, [Math.PI / 2, 0, 0], V(1, 1, 0.8)); }
  for (const l of [-1.85, 1.85]) p(cil(0.06, 0.07, 1.85), '#e9d6ac', l, 1.0, 1.7);
  // balcão com balança, peixe e baleiro
  p(caixa(2.5, 0.78, 0.5), '#9a6238', 0, 0.56, 0.72); p(caixa(2.7, 0.09, 0.66), '#d8a96c', 0, 0.98, 0.74); for (let i = 0; i < 5; i++) p(caixa(0.42, 0.6, 0.04), i % 2 ? '#a96f42' : '#8a5530', -0.96 + i * 0.48, 0.55, 0.98);
  p(cil(0.13, 0.13, 0.26, 14), '#bfe3df', -0.95, 1.16, 0.72); p(cil(0.14, 0.14, 0.05, 14), '#d43a26', -0.95, 1.31, 0.72);
  p(caixa(0.3, 0.1, 0.24), '#e9eef0', 0.9, 1.07, 0.72); p(cil(0.17, 0.12, 0.04, 14), '#c9d2d4', 0.9, 1.16, 0.72);
  // vendedor
  const b = (sx, sy, sz, hex, i, j, k) => p(G.bola, hex, i, j, k, null, V(sx, sy, sz));
  b(0.3, 0.42, 0.24, '#e9b949', 0, 1.18, 0.38); b(0.22, 0.34, 0.06, '#fbf3e2', 0, 1.12, 0.58); b(0.23, 0.25, 0.23, '#c98a5e', 0, 1.72, 0.4); b(0.035, 0.05, 0.03, '#2a1a10', -0.08, 1.74, 0.62); b(0.035, 0.05, 0.03, '#2a1a10', 0.08, 1.74, 0.62); b(0.11, 0.045, 0.05, '#e9e4d8', 0, 1.64, 0.62);
  p(cil(0.36, 0.38, 0.04, 20), '#e3bd6a', 0, 1.9, 0.4, [-0.1, 0, 0]); p(cil(0.18, 0.22, 0.18, 18), '#e3bd6a', 0, 1.99, 0.38, [-0.1, 0, 0]); p(cil(0.223, 0.226, 0.05, 18), cor, 0, 1.94, 0.385, [-0.1, 0, 0]);
  // varas encostadas, barril de minhoca, caixotes
  for (const [i, h, hex] of [[-1.62, 0.12, '#a8823c'], [-1.5, 0.05, '#8a3b24'], [-1.38, -0.02, '#2f7d8c']]) haste(em(i, 0.2, 1.42), em(i + h, 2.1, 0.62), 0.03, 0.012, hex);
  p(cil(0.3, 0.26, 0.62, 16), '#8f5c31', 1.55, 0.49, 1.3); for (const y of [0.32, 0.66]) p(cil(0.31, 0.31, 0.05, 16), '#5b6a70', 1.55, y, 1.3); p(cil(0.26, 0.26, 0.04, 16), '#4a3322', 1.55, 0.8, 1.3);
  p(caixa(0.62, 0.42, 0.5), '#c2905a', 2.25, 0.21, 0.4, [0, 0.3, 0]); p(caixa(0.46, 0.34, 0.4), '#a96f42', 2.2, 0.59, 0.38, [0, -0.2, 0]); { const q = em(2.25, 0, 0.4); bate(q.x, q.z, 0.4); }
  inteiro(null);
  // placa: um peixe de madeira que balança
  const placa = solto((ad) => {
    ad(caixa(1.5, 0.72, 0.1, 0.1), '#8a5530', V(0, -0.42, 0)); ad(caixa(1.36, 0.58, 0.12, 0.08), '#fbe9c6', V(0, -0.42, 0));
    ad(G.bola, cor, V(-0.06, -0.42, 0.05), null, V(0.38, 0.19, 0.06)); ad(new G.cone(0.2, 0.26, 4), cor, V(0.4, -0.42, 0.05), E(0, 0, Math.PI / 2), V(1, 1, 0.3)); ad(G.bola, '#fffaf0', V(-0.27, -0.38, 0.1), null, V(0.05, 0.05, 0.02)); ad(G.bola, '#1c120b', V(-0.28, -0.38, 0.115), null, V(0.025, 0.025, 0.015));
    for (const l of [-0.55, 0.55]) ad(cil(0.015, 0.015, 0.16, 6), '#5b6a70', V(l, 0, 0));
  }, [0, -1.88, -0.62, 2.5]); // some junto com o armazém
  placa.position.copy(em(0, 3.38, 0.62)); placa.rotation.y = a; giram.push((t) => { placa.rotation.z = Math.sin(t * 1.1) * 0.03; });
  for (const l of [-0.62, 0.62]) add(cil(0.05, 0.05, 1.05), '#6f4c30', em(l, 2.95, 0.56), rot);
}
function claroDe(hex) { const n = parseInt(hex.slice(1), 16), f = (v) => Math.min(255, Math.round(v * 1.1 + 6)); return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('')}`; }
