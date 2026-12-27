// Lugares montados (curral, horta, mirante, feira...) que ocupam as áreas vazias dos mapas.
import * as THREE from 'three';
import { naDoca, extensao, armazem } from './mapas.js';

export function povoar(id, c) {
  const { mapa, add, caixa, cil, V, E, G, bate, rnd, um, animais, solidos, marcar, reservas, portas } = c;
  const MADEIRA = '#8a5f3a', ESCURA = '#6b4a2e', CLARA = '#c99a62', PALHA = '#c9a352';
  /** Peças num lugar girado: (lado, altura, frente). */
  const em = (x, z, a) => {
    const q = new THREE.Quaternion().setFromEuler(E(0, a, 0));
    const p = (i, j, k) => V(i, j, k).applyQuaternion(q).add(V(x, 0, z));
    return { p, q, por: (geo, cor, i, j, k, giro, esc) => add(geo, cor, p(i, j, k), giro ? q.clone().multiply(new THREE.Quaternion().setFromEuler(giro)) : q, esc), solido: (i, k, r) => { const v = p(i, 0, k); bate(v.x, v.z, r); }, ponto: (i, k) => p(i, 0, k) };
  };
  const cerca = (l, larg, comp, aberto = true) => {
    for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [1, -1, 1, 1], [-1, -1, -1, 1], [-1, 1, 1, 1]]) {
      if (aberto && az === 1 && bz === 1) continue;
      const x0 = ax * larg / 2, z0 = az * comp / 2, x1 = bx * larg / 2, z1 = bz * comp / 2, L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 0.9));
      for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; l.por(cil(0.06, 0.07, 0.75, 6), ESCURA, x, 0.37, z); l.solido(x, z, 0.3); }
      for (const y of [0.34, 0.6]) l.por(caixa(z0 === z1 ? L : 0.06, 0.08, z0 === z1 ? 0.06 : L), CLARA, (x0 + x1) / 2, y, (z0 + z1) / 2);
    }
  };
  const pilares = (l, larg, comp, alt, cor = ESCURA) => { for (const i of [-1, 1]) for (const k of [-1, 1]) l.por(cil(0.07, 0.09, alt, 7), cor, i * larg / 2, alt / 2, k * comp / 2); };
  const barril = (l, i, k, s = 1) => { l.por(cil(0.25 * s, 0.25 * s, 0.6 * s, 12), MADEIRA, i, 0.3 * s, k); for (const y of [0.12, 0.48]) l.por(cil(0.265 * s, 0.265 * s, 0.05 * s, 12), '#4a4f55', i, y * s, k); };
  const caixote = (l, i, k, y = 0, s = 0.5) => { l.por(caixa(s, s, s, 0.04), CLARA, i, y + s / 2, k, E(0, rnd(-0.2, 0.2), 0)); l.por(caixa(s * 1.04, 0.06, s * 1.04), ESCURA, i, y + s * 0.5, k); };
  const peixinho = (l, i, y, k, cor) => { l.por(G.bolinha, cor, i, y, k, null, V(0.17, 0.05, 0.075)); l.por(new THREE.ConeGeometry(0.07, 0.11, 4), cor, i + 0.2, y, k, E(0, 0, Math.PI / 2), V(1, 1, 0.3)); };

  const TIPOS = {
    curral(l) { cerca(l, 4, 3); l.por(caixa(1.2, 0.22, 0.45), MADEIRA, -1.1, 0.24, -0.9); l.por(caixa(1.05, 0.05, 0.3), '#5aa9c4', -1.1, 0.34, -0.9); const a = l.ponto(0.5, -0.1), b = l.ponto(-0.8, 0.5); animais.vaca(a.x, a.z, rnd(0, 6)); animais.vaca(b.x, b.z, rnd(0, 6), 0.75, '#8a4f2c'); },
    horta(l) {
      cerca(l, 3.4, 2.8);
      for (let f = 0; f < 4; f++) { const i = -1.2 + f * 0.8; l.por(caixa(0.5, 0.12, 2.2, 0.05), '#7a5234', i, 0.06, 0); for (let n = 0; n < 6; n++) { const k = -0.9 + n * 0.36; if (f % 2) l.por(G.bolinha, um(['#4f9a3d', '#6ab04c']), i, 0.2, k, null, V(0.14, 0.11, 0.14)); else { l.por(cil(0.015, 0.02, 0.3, 4), '#4d8b3a', i, 0.27, k); l.por(G.bolinha, um(['#e8473f', '#f2a12a']), i, 0.36, k, null, V(0.07, 0.07, 0.07)); } } }
    },
    poco(l) {
      for (let n = 0; n < 12; n++) { const a = n * 0.5236; l.por(caixa(0.36, 0.55, 0.22, 0.06), n % 2 ? '#a8a79a' : '#96958a', Math.cos(a) * 0.62, 0.27, Math.sin(a) * 0.62, E(0, -a + Math.PI / 2, 0)); }
      l.por(cil(0.55, 0.55, 0.06, 16), '#2f7f9a', 0, 0.4, 0); for (const i of [-0.62, 0.62]) l.por(cil(0.06, 0.06, 1.7, 7), ESCURA, i, 0.85, 0);
      for (const s of [-1, 1]) l.por(caixa(1.7, 0.1, 0.62), '#a8543c', 0, 1.82, s * 0.24, E(s * 0.55, 0, 0));
      l.por(cil(0.04, 0.04, 1.3, 6), MADEIRA, 0, 1.45, 0, E(0, 0, Math.PI / 2)); l.por(cil(0.13, 0.1, 0.2, 9), MADEIRA, 0.1, 0.95, 0); l.solido(0, 0, 0.85);
    },
    mirante(l) {
      pilares(l, 1.5, 1.5, 2.3);
      for (const k of [-0.75, 0.75]) for (const s of [-1, 1]) l.por(caixa(0.08, 2.1, 0.06), MADEIRA, 0, 1.05, k, E(0, 0, s * 0.62));
      l.por(caixa(1.95, 0.14, 1.95), CLARA, 0, 2.36, 0);
      for (const s of [-1, 1]) { l.por(caixa(1.95, 0.08, 0.08), ESCURA, 0, 2.95, s * 0.93); l.por(caixa(0.08, 0.08, 1.95), ESCURA, s * 0.93, 2.95, 0); }
      for (const i of [-0.9, 0.9]) for (const k of [-0.9, 0.9]) l.por(cil(0.05, 0.05, 1.4, 6), ESCURA, i, 3.1, k);
      l.por(new THREE.ConeGeometry(1.6, 0.75, 4), PALHA, 0, 4.15, 0, E(0, Math.PI / 4, 0));
      for (const i of [-0.26, 0.26]) l.por(caixa(0.07, 2.6, 0.07), MADEIRA, i, 1.2, 1.18, E(-0.2, 0, 0));
      for (let n = 0; n < 7; n++) l.por(caixa(0.55, 0.06, 0.08), CLARA, 0, 0.25 + n * 0.32, 1.42 - n * 0.065);
      l.solido(0, 0, 1.25); l.solido(0, 1.3, 0.4);
    },
    feira(l) {
      pilares(l, 2.2, 1.3, 1.6);
      for (let n = 0; n < 6; n++) l.por(caixa(0.43, 0.08, 1.75), n % 2 ? '#f8f3e8' : um(['#d9603f', '#2f8fa3', '#57ad63']), -1.075 + n * 0.43, 1.66, 0.05, E(0.16, 0, 0));
      l.por(caixa(2.1, 0.55, 0.7, 0.05), MADEIRA, 0, 0.3, 0.2); l.por(caixa(2.2, 0.08, 0.8), CLARA, 0, 0.62, 0.2);
      for (let n = 0; n < 4; n++) peixinho(l, -0.78 + n * 0.5, 0.72, 0.2 + rnd(-0.15, 0.15), um(['#8fb8c9', '#e9a23b', '#c9705a', '#7f9f6a']));
      barril(l, 1.5, 0.3); caixote(l, -1.55, -0.2); l.solido(-0.6, 0.1, 0.75); l.solido(0.6, 0.1, 0.75); l.solido(1.5, 0.3, 0.35); l.solido(-1.55, -0.2, 0.4);
    },
    carga(l) {
      caixote(l, 0, 0, 0, 0.62); caixote(l, 0.7, 0.1, 0, 0.5); caixote(l, 0.1, 0.02, 0.62, 0.46); barril(l, -0.65, 0.2); barril(l, -0.35, 0.75, 0.85); barril(l, 0.55, 0.75, 0.7);
      for (let n = 0; n < 5; n++) l.por(cil(0.09, 0.09, 1.3, 8), n % 2 ? MADEIRA : '#9a7048', -0.2 + (n % 3) * 0.19 + (n > 2 ? 0.1 : 0), n > 2 ? 0.26 : 0.1, -0.85, E(Math.PI / 2, 0, 0));
      l.solido(0.2, 0.2, 1.0); l.solido(-0.1, -0.8, 0.55);
    },
    redes(l) {
      for (const i of [-1.4, 1.4]) l.por(cil(0.06, 0.07, 1.6, 7), ESCURA, i, 0.8, -0.6);
      l.por(cil(0.03, 0.03, 2.9, 6), MADEIRA, 0, 1.55, -0.6, E(0, 0, Math.PI / 2));
      for (let n = 0; n <= 12; n++) l.por(caixa(0.02, 0.95, 0.02), '#d8d2bd', -1.2 + n * 0.2, 1.05, -0.6, E(0, 0, n % 2 ? 0.12 : -0.12));
      for (let n = 0; n < 4; n++) { l.por(caixa(2.5, 0.02, 0.02), '#d8d2bd', 0, 0.68 + n * 0.22, -0.6); l.por(G.bolinha, um(['#e8473f', '#f2b441']), -1 + n * 0.66, 0.6, -0.58, null, V(0.09, 0.09, 0.09)); }
      for (const i of [-0.7, 0.7]) l.por(caixa(0.12, 0.45, 0.9), ESCURA, i, 0.22, 0.7); // canoa virada nos cavaletes
      const casco = new THREE.LatheGeometry([[0.01, -0.3], [0.5, -0.22], [0.72, 0], [0.8, 0.22], [0.6, 0.2], [0.01, 0.1]].map(([i, j]) => new THREE.Vector2(i, j)), 20);
      l.por(casco, um(['#9a5b34', '#3f7f9a', '#a8543c']), 0, 0.68, 0.7, E(Math.PI, 0, 0), V(1.75, 0.85, 0.55));
      l.solido(-1.4, -0.6, 0.3); l.solido(1.4, -0.6, 0.3); l.solido(-0.6, 0.7, 0.6); l.solido(0.6, 0.7, 0.6);
    },
    fogueira(l) {
      for (let n = 0; n < 9; n++) { const a = n * 0.698; l.por(G.bolinha, n % 2 ? '#8f8f84' : '#a8a79a', Math.cos(a) * 0.45, 0.09, Math.sin(a) * 0.45, null, V(0.16, 0.12, 0.16)); }
      for (const a of [0.2, 1.3, 2.4]) l.por(cil(0.06, 0.06, 0.8, 6), ESCURA, 0, 0.12, 0, E(0, a, Math.PI / 2 - 0.15));
      l.por(new THREE.ConeGeometry(0.22, 0.55, 7), '#f08a2c', 0, 0.38, 0); l.por(new THREE.ConeGeometry(0.12, 0.34, 7), '#ffd447', 0, 0.36, 0.09);
      for (const [i, k, a] of [[-1.3, 0.2, Math.PI / 2], [1.3, 0.1, Math.PI / 2], [0, -1.3, 0]]) { l.por(cil(0.2, 0.2, 1.15, 10), MADEIRA, i, 0.2, k, E(0, a, Math.PI / 2)); l.solido(i, k, 0.5); }
      l.solido(0, 0, 0.55);
    },
    quiosque(l) {
      l.por(cil(0.12, 0.15, 2.0, 9), MADEIRA, 0, 1.0, 0); l.por(new THREE.ConeGeometry(1.75, 0.85, 12), PALHA, 0, 2.35, 0); l.por(new THREE.ConeGeometry(1.1, 0.6, 12), '#d9b766', 0, 2.75, 0);
      l.por(cil(0.85, 0.85, 0.09, 16), CLARA, 0, 0.85, 0);
      for (let n = 0; n < 4; n++) { const a = n * 1.571 + 0.4, i = Math.cos(a) * 1.25, k = Math.sin(a) * 1.25; l.por(cil(0.2, 0.2, 0.09, 10), '#d9603f', i, 0.55, k); l.por(cil(0.05, 0.07, 0.52, 6), ESCURA, i, 0.27, k); }
      for (let n = 0; n < 3; n++) l.por(G.bolinha, um(['#57ad63', '#8a5a34']), -0.3 + n * 0.3, 1.0, rnd(-0.2, 0.2), null, V(0.13, 0.14, 0.13));
      l.solido(0, 0, 1.0);
    },
    oca(l) { // casa redonda de palha
      l.por(cil(1.25, 1.35, 1.15, 14), '#a5774b', 0, 0.57, 0); l.por(new THREE.ConeGeometry(1.9, 1.35, 14), PALHA, 0, 1.8, 0); l.por(new THREE.ConeGeometry(0.85, 0.7, 14), '#b8923f', 0, 2.45, 0);
      l.por(caixa(0.55, 0.9, 0.1), '#4f3522', 0, 0.45, 1.3); for (let n = 0; n < 14; n++) { const a = n * 0.449; l.por(cil(0.04, 0.04, 1.2, 5), ESCURA, Math.cos(a) * 1.33, 0.6, Math.sin(a) * 1.33); }
      l.solido(0, 0, 1.55);
    },
    capela(l) {
      l.por(caixa(1.8, 1.7, 2.6, 0.06), '#f4efe2', 0, 0.85, 0); for (const s of [-1, 1]) l.por(caixa(1.4, 0.13, 2.9), '#a8543c', s * 0.5, 2.1, 0, E(0, 0, -s * 0.68));
      l.por(caixa(1.45, 0.55, 2.55), '#f4efe2', 0, 1.82, 0); l.por(caixa(0.75, 1.1, 0.75, 0.05), '#f4efe2', 0, 2.6, 0.9); l.por(new THREE.ConeGeometry(0.65, 0.75, 4), '#a8543c', 0, 3.5, 0.9, E(0, Math.PI / 4, 0));
      l.por(caixa(0.07, 0.5, 0.07), ESCURA, 0, 4.1, 0.9); l.por(caixa(0.3, 0.07, 0.07), ESCURA, 0, 4.17, 0.9);
      l.por(caixa(0.55, 0.95, 0.08), '#5d3f28', 0, 0.48, 1.31); l.por(cil(0.18, 0.18, 0.08, 12), '#5a93a6', 0, 2.65, 1.29, E(Math.PI / 2, 0, 0));
      for (const s of [-1, 1]) l.por(caixa(0.08, 0.6, 0.35), '#5a93a6', s * 0.9, 1.0, 0);
      l.solido(0, -0.55, 1.25); l.solido(0, 0.65, 1.25);
    },
    catavento(l) {
      for (const i of [-1, 1]) for (const k of [-1, 1]) l.por(cil(0.05, 0.07, 3.3, 6), '#7d8790', i * 0.36, 1.6, k * 0.36, E(k * 0.14, 0, -i * 0.14));
      for (const y of [0.9, 2.0]) for (const s of [-1, 1]) { const m = 0.55 - y * 0.14; l.por(caixa(m * 2, 0.05, 0.05), '#7d8790', 0, y, s * m); l.por(caixa(0.05, 0.05, m * 2), '#7d8790', s * m, y, 0); }
      for (let n = 0; n < 10; n++) { const a = n * 0.628; l.por(caixa(0.17, 0.75, 0.04), n % 2 ? '#e9eef0' : '#c9d3d8', Math.sin(a) * 0.52, 3.45 + Math.cos(a) * 0.52, 0.25, E(0, 0, -a)); }
      l.por(cil(0.14, 0.14, 0.2, 10), '#4a4f55', 0, 3.45, 0.22, E(Math.PI / 2, 0, 0)); l.por(caixa(0.05, 0.4, 0.85), '#d9603f', 0, 3.45, -0.55);
      l.por(cil(0.7, 0.7, 0.7, 14), '#9aa7ad', 1.45, 0.35, 0.1); l.por(cil(0.62, 0.62, 0.05, 14), '#3f8fa3', 1.45, 0.71, 0.1); l.solido(0, 0, 0.65); l.solido(1.45, 0.1, 0.75);
    },
    farol(l) {
      l.por(cil(1.05, 1.2, 0.4, 16), '#a8a79a', 0, 0.2, 0);
      for (let n = 0; n < 5; n++) l.por(cil(0.72 - (n + 1) * 0.06, 0.72 - n * 0.06, 0.75, 16), n % 2 ? '#d9503f' : '#f8f3e8', 0, 0.75 + n * 0.75, 0);
      l.por(cil(0.62, 0.62, 0.12, 16), '#3a3f45', 0, 4.18, 0); l.por(cil(0.34, 0.34, 0.55, 12), '#ffe27a', 0, 4.5, 0); for (let n = 0; n < 8; n++) l.por(caixa(0.04, 0.55, 0.04), '#3a3f45', Math.cos(n * 0.785) * 0.37, 4.5, Math.sin(n * 0.785) * 0.37);
      l.por(new THREE.ConeGeometry(0.55, 0.5, 14), '#d9503f', 0, 5.03, 0); l.por(caixa(0.42, 0.7, 0.1), '#5d3f28', 0, 0.75, 0.74);
      l.solido(0, 0, 1.3);
    },
  };

  // o que cada região tem, em ordem de importância (o primeiro pega o melhor lugar)
  const PLANO = {
    lago: ['capela', 'curral', 'catavento', 'horta', 'feira', 'redes'],
    jauru: ['mirante', 'oca', 'horta', 'redes', 'poco', 'fogueira'],
    pantanal: ['curral', 'catavento', 'mirante', 'redes', 'poco', 'carga'],
    amazonia: ['oca', 'feira', 'oca', 'redes', 'mirante', 'fogueira'],
    litoral: ['farol', 'quiosque', 'redes', 'quiosque', 'carga', 'fogueira'],
  };
  const MATAS = { lago: 3, jauru: 6, pantanal: 6, amazonia: 6, litoral: 3 };
  TIPOS.mata = null;
  const RAIO = { curral: 2.6, horta: 2.3, poco: 1.2, mirante: 1.8, feira: 1.9, carga: 1.3, redes: 1.8, fogueira: 1.6, quiosque: 1.8, oca: 2.0, capela: 2.0, catavento: 2.2, farol: 1.7, mata: 2.8 };
  const X = extensao(mapa), A = armazem(mapa), postos = [];
  const cabe = (x, z, r, recuo, afasta) => {
    if (mapa.d(x, z) > -(r * 0.8 + recuo) || naDoca(mapa, x, z, r + 0.6)) return false;
    for (let a = 0; a < 6.28; a += 0.5236) if (mapa.d(x + Math.cos(a) * r, z + Math.sin(a) * r) > -0.5) return false;
    if (Math.hypot(x - A.x, z - A.z) < r + 4 || portas.some((p) => Math.hypot(x - p[0], z - p[1]) < r + 1)) return false;
    if (reservas.some((q) => Math.hypot(x - q[0], z - q[1]) < r + q[2])) return false; // o rancho já tem dono
    return !solidos.some((s) => Math.hypot(x - s[0], z - s[1]) < r + s[2] + 0.5) && !postos.some((p) => Math.hypot(x - p[0], z - p[1]) < r + p[2] + afasta);
  };
  for (const tipo of [...(PLANO[id] || []), ...Array(MATAS[id] || 0).fill('mata')]) {
    const r = RAIO[tipo]; let melhor = null, nota = -1e9;
    for (let z = X.z0 + 4; z <= X.z1 - 3; z += 0.9) for (let x = -X.x + 3; x <= X.x - 3; x += 0.9) {
      if (!cabe(x, z, r, tipo === 'redes' || tipo === 'farol' ? 0.5 : tipo === 'mata' ? 0.3 : 2, tipo === 'mata' ? 1 : 6)) continue;
      // longe do que já existe, sem ir para o canto do mapa
      const folga = Math.min(12, ...postos.map((p) => Math.hypot(x - p[0], z - p[1])), ...solidos.map((s) => Math.hypot(x - s[0], z - s[1]) + 3));
      let n = folga - Math.hypot(x, z + 3) * 0.12 + rnd(0, 1.2);
      if (tipo === 'farol') n = x * 0.6 - z * 0.3 + rnd(0, 0.2); // no cabo, sobre o mar
      if (n > nota) { nota = n; melhor = [x, z]; }
    }
    if (!melhor) continue;
    const [x, z] = melhor;
    if (tipo === 'mata') { // bosque fechado: a mata também é paisagem
      postos.push([x, z, r]); reservas.push([x, z, r]); const usados = [];
      for (let t = 0; t < 200 && usados.length < 9; t++) { const a = rnd(0, 6.283), q = Math.sqrt(rnd()) * r, u = x + Math.cos(a) * q, w = z + Math.sin(a) * q; if (mapa.d(u, w) < -0.9 && !naDoca(mapa, u, w, 1) && !usados.some((p) => Math.hypot(p[0] - u, p[1] - w) < 1.3)) { usados.push([u, w]); c.arvore(u, w); } }
      continue;
    }
    const a = tipo === 'farol' ? -1.2 : Math.max(-0.7, Math.min(0.7, -x * 0.04 + rnd(-0.25, 0.25))); // a frente fica para a câmera
    postos.push([x, z, r]); reservas.push([x, z, r + 0.5]); portas.push([x + Math.sin(a) * (r + 0.4), z + Math.cos(a) * (r + 0.4)]);
    marcar([x, 1.2, z, r + 0.4]); TIPOS[tipo](em(x, z, a)); marcar(null);
  }
  return postos;
}
