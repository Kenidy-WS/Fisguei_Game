// O samburá no píer e o quadro de encomendas do armazém (0.30.0).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { doca, armazem } from './mapas.js';

const cor = new THREE.Color(), MAT = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
function pintar(l, geo, hex, pos = [0, 0, 0], rot = [0, 0, 0], esc = [1, 1, 1]) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.deleteAttribute('uv');
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...esc)));
  cor.set(hex); const n = g.attributes.position.count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.set([cor.r, cor.g, cor.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); l.push(g); geo.dispose();
}
const malha = (l) => { const m = new THREE.Mesh(mergeGeometries(l), MAT); m.castShadow = true; m.receiveShadow = true; for (const g of l) g.dispose(); return m; };
const caixa = (w, h, d) => new THREE.BoxGeometry(w, h, d), cil = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n), aro = (r, t) => new THREE.TorusGeometry(r, t, 6, 22);
const DEITADO = [Math.PI / 2, 0, 0];

/** Cesto de palha trançada: fasquias, cintas em dois tons, boca reforçada, alça de corda. */
function cesto() {
  const l = [], PALHA = '#c9a15c', ESCURA = '#8a6232', CLARA = '#e4c688';
  const perfil = [[0.15, 0], [0.22, 0.07], [0.245, 0.17], [0.22, 0.28], [0.165, 0.37]].map(([x, y]) => new THREE.Vector2(x, y));
  pintar(l, new THREE.LatheGeometry(perfil, 20), PALHA);
  pintar(l, cil(0.15, 0.15, 0.02), ESCURA, [0, 0.012, 0]);
  for (const [y, r, c] of [[0.02, 0.165, ESCURA], [0.08, 0.227, CLARA], [0.125, 0.24, ESCURA], [0.17, 0.25, CLARA], [0.215, 0.24, ESCURA], [0.26, 0.23, CLARA], [0.315, 0.2, ESCURA]]) pintar(l, aro(r, 0.011), c, [0, y, 0], DEITADO);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; for (let k = 0; k < perfil.length - 1; k++) { const p = perfil[k], q = perfil[k + 1], d = new THREE.Vector3(q.x - p.x, q.y - p.y, 0), L = d.length(), m = (p.x + q.x) / 2 + 0.006; pintar(l, caixa(0.014, L * 1.05, 0.016), i % 2 ? CLARA : ESCURA, [Math.cos(a) * m, (p.y + q.y) / 2, Math.sin(a) * m], [0, -a, Math.atan2(-d.x, d.y)]); } }
  pintar(l, aro(0.17, 0.026), ESCURA, [0, 0.375, 0], DEITADO);
  pintar(l, cil(0.155, 0.155, 0.012), '#3a2712', [0, 0.35, 0]);
  pintar(l, new THREE.TorusGeometry(0.185, 0.016, 6, 22, Math.PI), '#d9b77a', [0, 0.37, 0]);
  pintar(l, caixa(0.1, 0.04, 0.05), '#6f4c30', [0, 0.556, 0]);
  return malha(l);
}
/** Um rabo de peixe saindo do cesto. */
function rabo(k) {
  const l = [], tom = ['#9fc0cc', '#d9b45a', '#c98a66'][k];
  pintar(l, new THREE.SphereGeometry(1, 12, 10), tom, [0, 0.055, 0], [0, 0, 0], [0.046, 0.11, 0.027]);
  for (const s of [-1, 1]) pintar(l, new THREE.ConeGeometry(0.04, 0.12, 5), tom, [s * 0.045, 0.19, 0], [0, 0, -s * 0.6], [1, 1, 0.22]);
  pintar(l, new THREE.SphereGeometry(0.012, 6, 5), '#4a6a74', [0, 0.14, 0]);
  const m = malha(l); m.position.set([-0.07, 0.075, 0][k], 0.33, [0.03, 0.045, -0.085][k]); m.rotation.set([0.1, 0.15, -0.4][k], k * 0.9, [0.32, -0.38, 0.06][k]);
  return m;
}
/** Quadro de giz na porta do armazém, com os pedidos presos por tachinhas. */
function quadro() {
  const l = [], MADEIRA = '#8a5f3a', ESCURA = '#5e3f27';
  for (const s of [-1, 1]) { pintar(l, cil(0.045, 0.055, 1.2, 8), ESCURA, [s * 0.5, 0.6, 0]); pintar(l, new THREE.SphereGeometry(0.06, 8, 6), '#e9d6ac', [s * 0.5, 1.23, 0]); }
  pintar(l, caixa(1.08, 0.72, 0.07), MADEIRA, [0, 0.78, 0]);
  pintar(l, caixa(0.96, 0.6, 0.02), '#27453c', [0, 0.78, 0.042]);
  for (const s of [-1, 1]) pintar(l, caixa(0.68, 0.05, 0.22), '#a8543c', [s * 0.3, 1.28 - 0.06, 0.01], [0, 0, -s * 0.18]);
  // título riscado a giz e um peixinho
  for (let i = 0; i < 9; i++) pintar(l, caixa(0.035, 0.05 - (i % 3) * 0.01, 0.006), '#f4efe0', [-0.24 + i * 0.06, 1.02, 0.056]);
  pintar(l, new THREE.CircleGeometry(0.05, 12), '#f4d06a', [0.34, 1.02, 0.058], [0, 0, 0], [1.5, 0.8, 1]); pintar(l, new THREE.CircleGeometry(0.035, 3), '#f4d06a', [0.43, 1.02, 0.058], [0, 0, Math.PI]);
  for (const [k, x, y, g] of [[0, -0.3, 0.76, 0.07], [1, 0, 0.72, -0.05], [2, 0.3, 0.76, 0.04]]) {
    pintar(l, caixa(0.25, 0.33, 0.008), ['#fbf3e2', '#f7e7bd', '#eaf3ee'][k], [x, y, 0.06], [0, 0, g]);
    pintar(l, new THREE.CircleGeometry(0.046, 12), ['#5aa9c4', '#e0903c', '#6f9f4a'][k], [x - 0.012, y + 0.05, 0.068], [0, 0, 0], [1.4, 0.75, 1]); pintar(l, new THREE.CircleGeometry(0.03, 3), ['#5aa9c4', '#e0903c', '#6f9f4a'][k], [x + 0.068, y + 0.05, 0.068], [0, 0, Math.PI]);
    for (let n = 0; n < 3; n++) pintar(l, caixa(0.17 - n * 0.03, 0.014, 0.004), '#7a6a58', [x, y - 0.04 - n * 0.038, 0.067], [0, 0, g]);
    pintar(l, new THREE.SphereGeometry(0.024, 8, 6), '#d8432c', [x, y + 0.14, 0.072]);
  }
  return malha(l);
}

export function criarSambura(cena) {
  const cestoG = new THREE.Group(), quadroG = new THREE.Group(); cena.add(cestoG, quadroG);
  cestoG.add(cesto()); const rabos = [0, 1, 2].map((k) => { const m = rabo(k); cestoG.add(m); return m; });
  quadroG.add(quadro());
  return {
    /** Põe o samburá no começo do píer e o quadro ao lado da porta do armazém. */
    mudarMapa(m) {
      const { ponta, dir } = doca(m), lado = new THREE.Vector3(-dir.z, 0, dir.x);
      cestoG.position.copy(ponta).addScaledVector(dir, 2.45).addScaledVector(lado, -0.44); cestoG.position.y = 0.29; cestoG.scale.setScalar(1.12);
      const a = armazem(m), fx = Math.sin(a.a), fz = Math.cos(a.a);
      quadroG.position.set(a.x + fx * 1.9 + fz * 1.75, 0.02, a.z + fz * 1.9 - fx * 1.75); quadroG.rotation.y = a.a - 0.25;
    },
    peixes(n) { rabos.forEach((r, k) => { r.visible = k < n; }); },
  };
}
