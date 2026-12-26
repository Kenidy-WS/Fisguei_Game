import * as THREE from 'three';

// Bichos de cada região. Todos olham para +X, com corpo e cabeça separados para respirar, pastar e olhar em volta.
export function criarAnimais({ solto, giram, bate, G, V, E, caixa, cil, rnd }) {
  const b = (a, hex, x, y, z, sx, sy, sz, r = null) => a(G.bola, hex, V(x, y, z), r && E(...r), V(sx, sy, sz));
  const c = (a, hex, x, y, z, sx, sy, sz, r = null) => a(G.bolinha, hex, V(x, y, z), r && E(...r), V(sx, sy, sz));
  const pau = (a, hex, de, ate, r1, r2, s = 8) => { const p = V(...de), q = V(...ate), d = q.clone().sub(p); a(cil(r2, r1, d.length(), s), hex, p.clone().addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); };
  const olhos = (a, x, y, z, r, cor = '#1c120b') => { for (const k of [-1, 1]) { c(a, cor, x, y, z * k, r, r * 1.15, r * 0.6); c(a, '#ffffff', x + r * 0.45, y + r * 0.45, (z + r * 0.35) * k, r * 0.34, r * 0.34, r * 0.25); } };
  /** Monta: corpo parado, cabeça que mexe. pivo: onde o pescoço dobra. */
  const bicho = (x, z, ang, s, raio, corpo, pivo, cabeca, mexe, y = 0) => {
    if (raio) bate(x, z, raio * s);
    const alto = pivo[1] > 0.6 ? pivo[1] * 1.05 : 0, g = solto(corpo, [...pivo, alto]), h = solto(cabeca, [0, 0, 0, alto]); // corpo e cabeça somem juntos: a mesma esfera, no pescoço
    g.add(h); h.position.set(...pivo); g.position.set(x, y, z); g.rotation.y = ang; g.scale.setScalar(s); const f = rnd(0, 9); giram.push((t) => mexe(h, t + f, g)); return g;
  };
  const olhar = (h, t) => { h.rotation.y = Math.sin(t * 0.37) * 0.45 * Math.max(0, Math.sin(t * 0.21)); h.rotation.z = Math.sin(t * 0.9) * 0.03; };
  const pastar = (fundo) => (h, t) => { const k = Math.max(0, Math.min(1, Math.sin(t * 0.28) * 3 + 0.4)); h.rotation.z = -fundo * k + Math.sin(t * 5) * 0.035 * k; h.rotation.y = Math.sin(t * 0.33) * 0.3 * (1 - k); };
  return {
    vaca(x, z, a, s = 1, cor = '#4a352b') {
      bicho(x, z, a, s, 0.95, (d) => {
        b(d, '#f7f2e8', 0, 0.78, 0, 0.74, 0.42, 0.42); b(d, '#f7f2e8', 0.42, 0.86, 0, 0.36, 0.38, 0.37); b(d, '#f7f2e8', -0.45, 0.82, 0, 0.36, 0.4, 0.4); b(d, '#eec1b4', -0.3, 0.42, 0, 0.2, 0.13, 0.17);
        for (const [i, j, k, r, q] of [[0.28, 0.98, 0.3, 0.26, 0.2], [-0.32, 0.9, 0.36, 0.24, 0.2], [-0.5, 1.02, -0.26, 0.26, 0.2], [0.18, 0.92, -0.36, 0.28, 0.2], [0.52, 0.72, 0.3, 0.15, 0.13]]) b(d, cor, i, j, k, r, q, 0.11, [k > 0 ? -0.5 : 0.5, 0, 0]);
        for (const [i, k] of [[-0.46, 0.22], [0.44, 0.22], [-0.46, -0.22], [0.44, -0.22]]) { pau(d, '#f1eadc', [i, 0.55, k], [i, 0.1, k], 0.1, 0.075); d(cil(0.085, 0.095, 0.11), '#3a2b24', V(i, 0.055, k)); }
        pau(d, '#e9e0d0', [-0.78, 1.0, 0], [-0.88, 0.5, 0], 0.035, 0.025, 6); b(d, cor, -0.89, 0.44, 0, 0.055, 0.11, 0.055);
      }, [0.68, 1.02, 0], (d) => {
        pau(d, '#f7f2e8', [-0.12, -0.08, 0], [0.18, 0.08, 0], 0.24, 0.19); b(d, '#f7f2e8', 0.28, 0.1, 0, 0.25, 0.22, 0.2, [0, 0, -0.3]); b(d, cor, 0.24, 0.17, 0.12, 0.17, 0.15, 0.1); b(d, '#efb0a6', 0.48, -0.01, 0, 0.13, 0.12, 0.17);
        for (const k of [-1, 1]) { c(d, '#8a5249', 0.59, 0.02, 0.07 * k, 0.02, 0.028, 0.02); b(d, k > 0 ? cor : '#f7f2e8', 0.13, 0.2, 0.27 * k, 0.07, 0.055, 0.15, [0.35 * k, 0, 0]); pau(d, '#efe3c4', [0.16, 0.27, 0.11 * k], [0.18, 0.42, 0.19 * k], 0.034, 0.01, 6); }
        olhos(d, 0.4, 0.16, 0.155, 0.034); d(new THREE.TorusGeometry(0.2, 0.026, 6, 16), '#c23b3b', V(0, -0.02, 0), E(0, 1.2, 0)); b(d, '#f2b441', 0.09, -0.24, 0, 0.055, 0.07, 0.055);
      }, pastar(0.85));
    },
    capivara(x, z, s, a) {
      bicho(x, z, a, s, 0.8, (d) => {
        b(d, '#a06f44', 0, 0.5, 0, 0.62, 0.36, 0.34); b(d, '#a06f44', -0.3, 0.52, 0, 0.38, 0.38, 0.36); b(d, '#b5855a', 0.05, 0.33, 0, 0.5, 0.2, 0.27); b(d, '#875b36', -0.05, 0.75, 0, 0.5, 0.14, 0.2);
        for (let i = 0; i < 16; i++) { const q = i * 2.4; c(d, i % 2 ? '#8a5d38' : '#b98a5c', -0.42 + ((i * 0.13) % 0.85), 0.62 + Math.cos(q) * 0.17, Math.sin(q) * 0.31, 0.1, 0.014, 0.022, [0, 0, 0.15]); }
        for (const [i, k] of [[-0.35, -0.2], [-0.35, 0.2], [0.35, -0.2], [0.35, 0.2]]) { pau(d, '#7c5232', [i, 0.35, k], [i + 0.02, 0.06, k], 0.09, 0.07); b(d, '#5b3b25', i + 0.05, 0.04, k, 0.1, 0.045, 0.075); }
      }, [0.5, 0.66, 0], (d) => {
        b(d, '#a06f44', 0.06, 0.06, 0, 0.27, 0.24, 0.22); d(caixa(0.44, 0.3, 0.3, 0.13), '#a87649', V(0.32, 0.08, 0)); d(caixa(0.14, 0.27, 0.27, 0.06), '#6f4a2e', V(0.52, 0.05, 0));
        for (const k of [-1, 1]) { b(d, '#7c5232', 0.02, 0.29, 0.15 * k, 0.05, 0.075, 0.045); c(d, '#2a1a10', 0.6, 0.11, 0.06 * k, 0.016, 0.026, 0.022); }
        pau(d, '#4a2e1c', [0.585, 0.02, -0.07], [0.585, 0.02, 0.07], 0.008, 0.008, 5); olhos(d, 0.3, 0.2, 0.145, 0.032);
      }, olhar);
    },
    tuiuiu(x, z, a) {
      bicho(x, z, a, 1, 0.4, (d) => {
        for (const k of [-0.13, 0.13]) { pau(d, '#2b2b2b', [0, 1.1, k], [0.03, 0.55, k], 0.035, 0.028); b(d, '#2b2b2b', 0.03, 0.55, k, 0.042, 0.05, 0.042); pau(d, '#2b2b2b', [0.03, 0.55, k], [0, -0.1, k], 0.026, 0.026); }
        b(d, '#fbf9f4', 0, 1.34, 0, 0.5, 0.33, 0.31, [0, 0, 0.22]);
        for (const k of [-1, 1]) for (let i = 0; i < 4; i++) b(d, ['#f1ede3', '#fbf9f4', '#e6e1d5', '#d9d3c5'][i], -0.16 - i * 0.13, 1.36 - i * 0.045, (0.25 - i * 0.022) * k, 0.3 - i * 0.03, 0.12 - i * 0.014, 0.06, [0, 0, 0.3]);
        b(d, '#e8e3d7', -0.55, 1.2, 0, 0.2, 0.06, 0.13, [0, 0, 0.35]);
      }, [0.36, 1.48, 0], (d) => {
        pau(d, '#fbf9f4', [-0.08, -0.1, 0], [0.1, 0.14, 0], 0.19, 0.13); pau(d, '#d8352c', [0.08, 0.1, 0], [0.17, 0.34, 0], 0.145, 0.115); pau(d, '#1d1d1f', [0.16, 0.32, 0], [0.24, 0.72, 0], 0.1, 0.085); b(d, '#1d1d1f', 0.27, 0.78, 0, 0.14, 0.115, 0.11);
        pau(d, '#2a2a2e', [0.36, 0.78, 0], [0.95, 0.62, 0], 0.075, 0.012); olhos(d, 0.32, 0.82, 0.085, 0.024, '#f2efe6');
      }, (h, t) => { const k = Math.max(0, Math.sin(t * 0.3) - 0.72) / 0.28; h.rotation.z = -1.35 * Math.sin(k * 1.57) + Math.sin(t * 0.8) * 0.03; h.rotation.y = Math.sin(t * 0.24) * 0.4 * (1 - k); });
    },
    jacare(x, z, a, s = 1) {
      bicho(x, z, a, s, 1, (d) => {
        b(d, '#5f7a3c', 0, 0.2, 0, 0.75, 0.19, 0.31); b(d, '#c9c48a', 0.02, 0.1, 0, 0.7, 0.1, 0.27);
        for (let i = 0; i < 9; i++) { const r = 0.24 - i * 0.025; b(d, i % 2 ? '#557036' : '#648040', -0.62 - i * 0.16, 0.17 - i * 0.008, Math.sin(i * 0.42) * 0.17, 0.14, r * 0.72, r); }
        for (let i = 0; i < 9; i++) for (const k of [-0.1, 0.1]) d(new THREE.ConeGeometry(0.05, 0.11, 4), '#46602c', V(0.55 - i * 0.16, 0.38 - Math.abs(i - 3) * 0.014, k * (1 - i * 0.05)));
        for (const [i, k] of [[0.42, 1], [0.42, -1], [-0.42, 1], [-0.42, -1]]) { b(d, '#587238', i, 0.13, 0.32 * k, 0.16, 0.08, 0.1, [0, -0.5 * k, 0]); b(d, '#4c6430', i + 0.13, 0.035, 0.42 * k, 0.1, 0.03, 0.08); }
      }, [0.62, 0.17, 0], (d) => {
        b(d, '#648040', 0.1, 0.04, 0, 0.26, 0.14, 0.22); b(d, '#688444', 0.45, 0.02, 0, 0.36, 0.08, 0.14); b(d, '#d9d4a0', 0.42, -0.05, 0, 0.36, 0.045, 0.125); b(d, '#5b7538', 0.76, 0.05, 0, 0.07, 0.05, 0.07);
        for (const k of [-1, 1]) { b(d, '#5f7a3c', 0.12, 0.16, 0.11 * k, 0.075, 0.07, 0.06); c(d, '#f2d34a', 0.17, 0.18, 0.13 * k, 0.04, 0.042, 0.03); c(d, '#1c120b', 0.195, 0.18, 0.145 * k, 0.014, 0.035, 0.018); for (let i = 0; i < 6; i++) d(new THREE.ConeGeometry(0.014, 0.045, 4), '#fffdf2', V(0.24 + i * 0.09, -0.02, (0.135 - i * 0.012) * k), E(Math.PI, 0, 0)); }
      }, (h, t) => { h.rotation.z = Math.max(0, Math.sin(t * 0.25) - 0.8) * 0.6; });
    },
    /** Galinha d'angola ou caipira, ciscando. */
    galinha(x, z, a, cor = '#c9743a') {
      bicho(x, z, a, 1, 0, (d) => { b(d, cor, 0, 0.27, 0, 0.21, 0.17, 0.15, [0, 0, 0.2]); for (let i = 0; i < 4; i++) b(d, i % 2 ? '#2f3a34' : '#7a3f22', -0.2 - i * 0.015, 0.36 + i * 0.035, (i - 1.5) * 0.035, 0.13, 0.04, 0.03, [0, 0, -0.7 - i * 0.15]); for (const k of [-1, 1]) { b(d, '#a9592a', -0.02, 0.28, 0.135 * k, 0.13, 0.09, 0.035, [0, 0, 0.2]); pau(d, '#e8a53a', [0, 0.14, 0.06 * k], [0.02, 0.01, 0.06 * k], 0.014, 0.012, 5); c(d, '#e8a53a', 0.05, 0.012, 0.06 * k, 0.05, 0.012, 0.035); } },
        [0.15, 0.36, 0], (d) => { pau(d, cor, [-0.03, -0.05, 0], [0.05, 0.1, 0], 0.085, 0.055); b(d, cor, 0.07, 0.13, 0, 0.068, 0.068, 0.06); d(new THREE.ConeGeometry(0.026, 0.07, 6), '#f2b441', V(0.155, 0.12, 0), E(0, 0, -Math.PI / 2)); for (let i = 0; i < 3; i++) c(d, '#d43a26', 0.03 + i * 0.035, 0.205, 0, 0.024, 0.03, 0.014); c(d, '#d43a26', 0.12, 0.065, 0, 0.018, 0.032, 0.018); olhos(d, 0.1, 0.145, 0.05, 0.013); },
        (h, t) => { const k = Math.max(0, Math.sin(t * 0.9)) ** 0.5; h.rotation.z = -1.25 * k * (0.7 + 0.3 * Math.abs(Math.sin(t * 7))); });
    },
    garca(x, z, a, y = 0) {
      bicho(x, z, a, 1, 0.25, (d) => { for (const k of [-0.05, 0.05]) pau(d, '#3a3a34', [0, 0.62, k], [0.02, -0.15, k], 0.017, 0.014, 6); b(d, '#ffffff', 0, 0.74, 0, 0.28, 0.16, 0.14, [0, 0, 0.35]); for (const k of [-1, 1]) b(d, '#eef3f4', -0.1, 0.72, 0.1 * k, 0.24, 0.1, 0.035, [0, 0, 0.45]); b(d, '#e3ebec', -0.3, 0.6, 0, 0.13, 0.03, 0.06, [0, 0, 0.6]); },
        [0.17, 0.84, 0], (d) => { const p = [[-0.03, -0.05], [0.08, 0.06], [0.05, 0.2], [0.1, 0.34]]; for (let i = 0; i < 3; i++) pau(d, '#ffffff', [...p[i], 0], [...p[i + 1], 0], 0.05 - i * 0.008, 0.043 - i * 0.008); b(d, '#ffffff', 0.13, 0.36, 0, 0.075, 0.05, 0.045); pau(d, '#f0b13a', [0.18, 0.36, 0], [0.4, 0.32, 0], 0.022, 0.005, 6); olhos(d, 0.16, 0.375, 0.035, 0.011); },
        (h, t) => { const k = Math.max(0, Math.sin(t * 0.35) - 0.85) / 0.15; h.rotation.z = -1.5 * k; h.rotation.y = Math.sin(t * 0.3) * 0.5; }, y);
    },
    /** Arara ou tucano pousado. */
    pousado(x, y, z, a, tipo = 'arara') {
      const T = tipo === 'tucano', [c1, c2, c3] = T ? ['#1d1d22', '#ffffff', '#1d1d22'] : tipo === 'azul' ? ['#2456c4', '#f5c52a', '#1b3f96'] : ['#d9322a', '#f2b92e', '#2456c4'];
      bicho(x, z, a, 1, 0, (d) => { b(d, c1, 0, 0.18, 0, 0.13, 0.2, 0.12, [0, 0, 0.3]); b(d, c2, 0.075, 0.22, 0, 0.075, 0.13, 0.085); for (const k of [-1, 1]) { b(d, c1, -0.05, 0.17, 0.1 * k, 0.09, 0.17, 0.035, [0, 0, 0.35]); b(d, c2, -0.085, 0.08, 0.112 * k, 0.05, 0.1, 0.025, [0, 0, 0.4]); b(d, c3, -0.12, 0, 0.1 * k, 0.045, 0.13, 0.022, [0, 0, 0.35]); } b(d, c3, -0.15, -0.13, 0, 0.04, T ? 0.12 : 0.27, 0.05, [0, 0, 0.18]); for (const k of [-0.04, 0.04]) c(d, '#3a3a3c', 0.03, 0.0, k, 0.035, 0.025, 0.025); },
        [0.05, 0.36, 0], (d) => { b(d, c1, 0, 0.05, 0, 0.1, 0.1, 0.095); if (T) { b(d, '#f39a1e', 0.19, 0.035, 0, 0.18, 0.062, 0.045, [0, 0, -0.12]); b(d, '#1d1d22', 0.34, 0, 0, 0.04, 0.035, 0.03); b(d, '#ffffff', 0.05, 0, 0, 0.07, 0.07, 0.082); } else { b(d, '#fbf3e6', 0.045, 0.04, 0, 0.065, 0.055, 0.092); b(d, '#2a2a2e', 0.11, 0.03, 0, 0.045, 0.06, 0.035, [0, 0, 0.3]); } olhos(d, 0.055, 0.075, 0.085, 0.018); },
        (h, t) => { h.rotation.y = Math.sin(t * 0.7) * 0.8 * Math.max(0, Math.sin(t * 0.31)); h.rotation.x = Math.sin(t * 1.3) * 0.12; }, y);
    },
    tartaruga(x, z, a, s = 1) {
      bicho(x, z, a, s, 0.4, (d) => { b(d, '#6b7d3a', 0, 0.16, 0, 0.34, 0.19, 0.28); b(d, '#d9c98a', 0, 0.09, 0, 0.35, 0.06, 0.29); for (const [i, k] of [[0, 0], [0.16, 0.12], [0.16, -0.12], [-0.16, 0.12], [-0.16, -0.12], [0, 0.19], [0, -0.19]]) b(d, '#4f5f28', i, 0.33 - Math.hypot(i, k) * 0.42, k, 0.075, 0.035, 0.065); for (const [i, k] of [[0.22, 0.24], [0.22, -0.24], [-0.24, 0.2], [-0.24, -0.2]]) b(d, '#8f9a56', i, 0.05, k, 0.12, 0.035, 0.07, [0, k > 0 ? -0.5 : 0.5, 0]); },
        [0.32, 0.13, 0], (d) => { b(d, '#98a45e', 0.07, 0.04, 0, 0.12, 0.075, 0.075); olhos(d, 0.13, 0.065, 0.05, 0.015); }, (h, t) => { h.position.x = 0.28 + Math.sin(t * 0.5) * 0.05; h.rotation.y = Math.sin(t * 0.4) * 0.3; });
    },
    cachorro(x, z, a) {
      const g = bicho(x, z, a, 1, 0.35, (d) => { b(d, '#d9a05c', 0, 0.3, 0, 0.28, 0.16, 0.14); b(d, '#f5e4c4', 0.12, 0.24, 0, 0.14, 0.12, 0.11); for (const [i, k] of [[-0.17, 0.08], [0.17, 0.08], [-0.17, -0.08], [0.17, -0.08]]) { pau(d, '#d9a05c', [i, 0.24, k], [i, 0.05, k], 0.045, 0.036); b(d, '#f5e4c4', i + 0.02, 0.03, k, 0.055, 0.03, 0.04); } },
        [0.24, 0.42, 0], (d) => { b(d, '#d9a05c', 0.03, 0.06, 0, 0.14, 0.13, 0.12); b(d, '#f5e4c4', 0.15, 0.02, 0, 0.09, 0.062, 0.065); c(d, '#2a1a10', 0.235, 0.04, 0, 0.026, 0.022, 0.028); for (const k of [-1, 1]) b(d, '#9a6532', -0.01, 0.08, 0.12 * k, 0.05, 0.1, 0.03, [0.35 * k, 0, 0.2]); olhos(d, 0.13, 0.095, 0.065, 0.02); d(new THREE.TorusGeometry(0.1, 0.02, 6, 14), '#2f7d8c', V(-0.05, -0.05, 0), E(0, 1.2, 0)); }, olhar);
      const rabo = solto((d) => { pau(d, '#d9a05c', [0, 0, 0], [-0.16, 0.16, 0], 0.035, 0.022, 6); b(d, '#f5e4c4', -0.17, 0.17, 0, 0.03, 0.035, 0.03); }); rabo.position.set(-0.26, 0.36, 0); g.add(rabo); giram.push((t) => { rabo.rotation.x = Math.sin(t * 9) * 0.5 * Math.max(0.15, Math.sin(t * 0.6)); });
    },
    caranguejo(x, z) {
      const g = solto((d) => { b(d, '#e0552f', 0, 0.11, 0, 0.12, 0.075, 0.16); b(d, '#f58a55', 0, 0.15, 0, 0.08, 0.04, 0.11); for (const k of [-1, 1]) { for (let i = 0; i < 3; i++) pau(d, '#c94424', [-0.05 + i * 0.05, 0.1, 0.12 * k], [-0.09 + i * 0.09, 0.01, 0.25 * k], 0.016, 0.01, 5); pau(d, '#e0552f', [0.08, 0.11, 0.12 * k], [0.19, 0.14, 0.14 * k], 0.022, 0.022, 6); b(d, '#e0552f', 0.23, 0.15, 0.12 * k, 0.062, 0.045, 0.045); pau(d, '#e0552f', [0.06, 0.15, 0.05 * k], [0.09, 0.23, 0.05 * k], 0.01, 0.01, 5); c(d, '#1c120b', 0.09, 0.24, 0.05 * k, 0.022, 0.024, 0.022); } });
      const f = rnd(0, 6); g.position.set(x, 0, z); giram.push((t) => { const u = t * 0.35 + f, k = Math.sin(u); g.position.z = z + k * 0.8; g.position.y = Math.abs(Math.sin(t * 9)) * 0.012 * Math.abs(Math.cos(u)); });
    },
  };
}

/** Ave no ar, com corpo e asas que batem e planam. cores: corpo, asa, ponta da asa. */
export function criarAve([corpo, asa, ponta], s = 1) {
  const g = new THREE.Group(), m = (hex) => new THREE.MeshLambertMaterial({ color: hex, side: THREE.DoubleSide, emissive: hex, emissiveIntensity: 0.25 });
  const c = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), m(corpo)); c.scale.set(0.07, 0.06, 0.2); const cab = new THREE.Mesh(c.geometry, c.material); cab.scale.set(0.05, 0.05, 0.065); cab.position.set(0, 0.025, 0.2);
  const bico = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.09, 6).rotateX(Math.PI / 2), m('#f0a93a')); bico.position.set(0, 0.02, 0.29);
  const cauda = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([[0, 0, -0.14], [0.07, 0, -0.36], [-0.07, 0, -0.36]].map((p) => new THREE.Vector3(...p))), m(asa)); cauda.geometry.computeVertexNormals(); g.add(c, cab, bico, cauda);
  const pena = (pts) => { const q = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...p))); q.computeVertexNormals(); return q; };
  // raiz larga e mão com as penas abertas
  const raiz = pena([[0, 0, 0.09], [0.24, 0.01, 0.12], [0, 0, -0.09], [0, 0, -0.09], [0.24, 0.01, 0.12], [0.25, 0, -0.08]]), mao = pena([[0, 0, 0.12], [0.3, 0, 0.0], [0, 0, 0.0], [0, 0, 0.02], [0.27, 0, -0.07], [0, 0, -0.05], [0, 0, -0.02], [0.2, 0, -0.12], [0, 0, -0.08]]);
  const lados = [1, -1].map((l) => { const a = new THREE.Group(), r = new THREE.Mesh(raiz, m(asa)), h = new THREE.Group(), q = new THREE.Mesh(mao, m(ponta)); h.position.x = 0.24; h.add(q); a.add(r, h); a.scale.x = l; a.position.y = 0.02; g.add(a); return [a, h, l]; });
  g.scale.setScalar(s);
  return { grupo: g, bater(t) { const plana = Math.max(0, Math.sin(t * 0.5)) > 0.75 ? 0.15 : 1, k = Math.sin(t * 8) * plana; for (const [a, h, l] of lados) { a.rotation.z = (k * 0.55 + 0.08) * l; h.rotation.z = Math.sin(t * 8 - 0.9) * 0.45 * plana; } } };
}
/** Borboleta: quatro asas arredondadas com pinta. */
export function criarBorboleta(cor, pinta = '#2a1a10') {
  const g = new THREE.Group(), corpo = new THREE.Mesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshBasicMaterial({ color: '#2a1a10' })); corpo.scale.set(0.016, 0.016, 0.09); g.add(corpo);
  const lados = [1, -1].map((l) => { const a = new THREE.Group(); for (const [r, x, z, e, hex, y] of [[0.12, 0.12, 0.05, 0.8, pinta, 0], [0.095, 0.115, 0.05, 0.8, cor, 0.003], [0.09, 0.09, -0.08, 0.9, pinta, 0], [0.068, 0.085, -0.075, 0.9, cor, 0.003], [0.022, 0.15, 0.065, 1, '#fffaf0', 0.006]]) { const q = new THREE.Mesh(new THREE.CircleGeometry(r, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide })); q.scale.z = e; q.position.set(x, y, z); a.add(q); } a.scale.x = l; g.add(a); return [a, l]; });
  return { grupo: g, bater(t) { for (const [a, l] of lados) a.rotation.z = (0.55 + Math.sin(t * 11) * 0.65) * l; } };
}
