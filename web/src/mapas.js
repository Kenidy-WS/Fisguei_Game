import * as THREE from 'three';

// Cada região descreve a água por uma distância até a margem: d > 0 é água.
const onda = (x, z) => 0.22 * Math.sin(x * 1.3 + z * 0.7) + 0.16 * Math.cos(z * 1.9 - x * 0.8);

function trecho(x, z, pts) {
  let melhor = -1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az, aw] = pts[i], [bx, bz, bw] = pts[i + 1];
    const dx = bx - ax, dz = bz - az;
    const k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    melhor = Math.max(melhor, aw + (bw - aw) * k - Math.hypot(x - ax - dx * k, z - az - dz * k));
  }
  return melhor;
}
const oval = (x, z, cx, cz, rx, rz) => (1 - Math.hypot((x - cx) / rx, (z - cz) / rz)) * Math.min(rx, rz);

export const MAPAS = {
  lago: {
    // córrego que desce a fazenda e se abre num poço
    d: (x, z) => Math.max(trecho(x, z, [[9, -26, 2], [4, -13, 2], [-3, -8, 2.3], [0, -2, 4.2], [0, 1, 4.4], [-4, 7, 2.6], [-6, 16, 2.4], [-5, 26, 2.4]]), oval(x, z, 1.2, -0.8, 4.6, 5)) + onda(x, z),
    doca: [1.6, 1.6], dirDoca: [0.28, 1], fundo: 2.3,
  },
  jauru: {
    // rio de curvas largas com bancos de areia
    d: (x, z) => Math.max(trecho(x, z, [[-3, -28, 2.4], [6, -17, 2.6], [3, -9, 3], [-4, -5, 3.6], [-1, 1, 4.3], [6, 6, 3], [14, 8, 2.8]]), oval(x, z, -1.4, -1.6, 4.4, 4.6)) - Math.max(0, oval(x, z, -3.6, -7.2, 1.9, 1.3)) * 2 + onda(x, z),
    doca: [1.3, 1.9], dirDoca: [0.38, 1], fundo: 2.4,
  },
  pantanal: {
    // baía larga ligada a um rio
    d: (x, z) => Math.max(oval(x, z, -1.6, -3.6, 6.4, 6.6), oval(x, z, 2.4, 0.6, 3.6, 3.8), trecho(x, z, [[-4, -6, 2], [3, -12, 1.8], [-1, -19, 1.8], [2, -28, 1.8]]), trecho(x, z, [[3, 1, 1.8], [10, 3, 1.6], [18, 1, 1.6]])) + onda(x, z) * 1.6,
    doca: [0.4, 1.9], dirDoca: [-0.15, 1], fundo: 2.6,
  },
  amazonia: {
    // rio escuro em curvas, com um furo lateral
    d: (x, z) => Math.max(trecho(x, z, [[-9, -26, 3], [-2, -16, 3], [-4.5, -8, 3.2], [2, -2, 3.9], [1, 3, 3.4], [-6, 8, 3.2], [-14, 10, 3]]), trecho(x, z, [[2, -3, 1.4], [8, -8, 1.3], [15, -9, 1.3]])) + onda(x, z),
    doca: [1.2, 1.8], dirDoca: [0.55, 1], fundo: 2.0,
  },
  litoral: {
    // mar em cima, areia embaixo
    d: (x, z) => 2.9 + 1.1 * Math.sin(x * 0.42 + 1.4) + 0.7 * Math.sin(x * 0.17) - z + onda(x, z) * 0.6,
    doca: [0.7, -0.1], dirDoca: [0.08, 1], fundo: 5.5, mar: true,
  },
};

export const doca = (m) => ({ ponta: new THREE.Vector3(m.doca[0], 0.3, m.doca[1]), dir: new THREE.Vector3(m.dirDoca[0], 0, m.dirDoca[1]).normalize() });
/** Comprimento do trapiche: vai da ponta até passar da margem. */
export function comprimentoDoca(m) {
  const { ponta, dir } = doca(m);
  let L = 0;
  while (L < 12 && m.d(ponta.x + dir.x * L, ponta.z + dir.z * L) > -0.9) L += 0.25;
  return L;
}
export function naDoca(m, x, z) {
  const { ponta, dir } = doca(m);
  const dx = x - ponta.x, dz = z - ponta.z;
  return dx * dir.x + dz * dir.z > -0.8 && Math.abs(dz * dir.x - dx * dir.z) < 1.1;
}
/** Ponto sorteado dentro da área jogável. */
export function pontoNaAgua(m, minimo = 0.6) {
  for (let i = 0; i < 400; i++) {
    const x = -5.2 + Math.random() * 10.4, z = -8 + Math.random() * 12;
    if (m.d(x, z) > minimo && !naDoca(m, x, z)) return new THREE.Vector3(x, 0, z);
  }
  return new THREE.Vector3(-1, 0, -3);
}
