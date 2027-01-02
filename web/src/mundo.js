import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MAPAS, doca, naDoca, naPonte, corrimaoEm, passarelas, extensao, armazem } from './mapas.js';
import { povoar } from './lugares.js';
import { erguerArmazem } from './vila.js';
import { criarRancho, noTerreiro, RANCHO } from './rancho.js';
import { criarPlacaRancho } from './placa-rancho.js';
import { decorar } from './festas.js';
import { anotar, cronometrar } from './registro.js';
import { criarCaminho } from './caminho.js';
import { NL, assarLuz, criarLampioes } from './luzes.js';
import { mapearObstaculos, pegadas } from './obstaculos.js';
import { SOMBRA } from './tons.js';
import { criarAnimais, criarAve, criarBorboleta } from './animais.js';

export const NIVEL_AGUA = -0.16;

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
export const G = {
  bola: new THREE.SphereGeometry(1, 14, 10),
  bolinha: new THREE.SphereGeometry(1, 8, 6),
  pedra: new THREE.IcosahedronGeometry(1, 1),
  capsula: new THREE.CapsuleGeometry(1, 2, 3, 8),
  cone: THREE.ConeGeometry, estrela: class { constructor() { return new THREE.OctahedronGeometry(1); } },
};
/** Moita: bola com tufos de folha, clara em cima e escura embaixo. "tom" é a luz pintada em cada ponto. */
function copa(semente, det = 4, folhas = 0) {
  let q = semente; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const tufos = Array.from({ length: 26 }, () => { const y = r() * 2 - 1, a = r() * 6.283, h = Math.sqrt(1 - y * y); return [new THREE.Vector3(h * Math.cos(a), y, h * Math.sin(a)), 0.13 + r() * 0.12]; });
  const cru = new THREE.IcosahedronGeometry(1, det); cru.deleteAttribute('uv'); cru.deleteAttribute('normal');
  const g = mergeVertices(cru), p = g.attributes.position, tom = new Float32Array(p.count), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let alto = 0; for (const [c, k] of tufos) alto = Math.max(alto, k * Math.exp(-((v.angleTo(c) / 0.36) ** 2)));
    tom[i] = 0.62 + 0.3 * (v.y * 0.5 + 0.5) + alto * 1.35;
    v.multiplyScalar(0.88 + alto); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); g.setAttribute('tom', new THREE.BufferAttribute(tom, 1));
  if (!folhas) return g;
  // folhas de verdade por cima da massa: quebram o contorno liso e pegam luz diferente
  const pos = [], nor = [], cor = [], idx = [], X = new THREE.Vector3(), Y = new THREE.Vector3();
  for (let i = 0; i < folhas; i++) {
    const y = 1 - (i + 0.5) / folhas * 1.72, a = i * 2.39996 + r() * 0.5, h = Math.sqrt(Math.max(0, 1 - y * y)), n = new THREE.Vector3(h * Math.cos(a), y, h * Math.sin(a));
    let alto = 0; for (const [q_, k] of tufos) alto = Math.max(alto, k * Math.exp(-((n.angleTo(q_) / 0.36) ** 2)));
    const o = n.clone().multiplyScalar(0.875 + alto), giro = r() * 6.283, tam = 0.13 + r() * 0.09, abre = 0.35 + r() * 0.5, luz = (0.66 + 0.32 * (n.y * 0.5 + 0.5) + alto * 1.3) * (0.88 + r() * 0.42);
    X.set(-n.z, 0, n.x).normalize(); Y.crossVectors(n, X); const d = X.clone().multiplyScalar(Math.cos(giro)).addScaledVector(Y, Math.sin(giro)), l = new THREE.Vector3().crossVectors(n, d);
    const ponta = o.clone().addScaledVector(d, tam).addScaledVector(n, tam * abre), meio = o.clone().addScaledVector(d, tam * 0.5).addScaledVector(n, tam * abre * 0.72), b0 = pos.length / 3;
    for (const [q_, k] of [[o, 0.86], [meio.clone().addScaledVector(l, tam * 0.36), 1], [ponta, 1.12], [meio.clone().addScaledVector(l, -tam * 0.36), 0.94]]) { pos.push(q_.x, q_.y, q_.z); nor.push(n.x, n.y, n.z); cor.push(luz * k); }
    idx.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3);
  }
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); f.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); f.setAttribute('tom', new THREE.Float32BufferAttribute(cor, 1)); f.setIndex(idx);
  return mergeGeometries([g, f]);
}
/** Saia de pinheiro: cone de ponta recortada, com sombra por baixo. */
function saia(n = 11) {
  const g = new THREE.ConeGeometry(1, 1, n * 2, 3, false), p = g.attributes.position, tom = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 0.5 - y, dente = Math.cos(a * n);
    const e = 1 + dente * 0.16 * k * k; p.setXYZ(i, x * e, y - (1 - dente) * -0.05 * k * k - k * k * 0.06, z * e);
    tom[i] = 0.68 + 0.42 * k * (0.75 + dente * 0.25);
  }
  g.computeVertexNormals(); g.setAttribute('tom', new THREE.BufferAttribute(tom, 1));
  return g;
}
G.moitas = [copa(5, 1, 46), copa(91, 1, 46)]; G.saia = saia(); G.petala = new THREE.SphereGeometry(1, 5, 2);
/** Copa feita de uma vez: a superfície por fora de vários tufos, com fresta escura entre eles e folhas na borda. Meia bola achatada, sem bolas atravessadas. */
function copada(semente, nT, det, nF, raioT, baixo, larga) {
  let q = semente; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, v = new THREE.Vector3(), T = [];
  for (let i = 0; i < nT; i++) { const y = 1 - ((i + 0.5) / nT) * (1 + baixo), a = i * 2.39996 + r() * 0.7, h = Math.sqrt(Math.max(0, 1 - y * y)), R = raioT * (0.82 + r() * 0.4), k = (1 - R) * (0.94 + r() * 0.14); T.push([new THREE.Vector3(h * Math.cos(a) * k, y * k * (y < 0 ? 0.55 : 1), h * Math.sin(a) * k), R]); }
  const sai = (d) => { let a = 0.42, b = 0.42; for (const [c, R] of T) { const m_ = c.dot(d), e = R * R - c.lengthSq() + m_ * m_; if (e <= 0) continue; const t = m_ + Math.sqrt(e); if (t > a) { b = a; a = t; } else if (t > b) b = t; } const k = a - b; return [a + 0.035 * Math.exp(-k * 14), k]; };
  const cru = new THREE.IcosahedronGeometry(1, det); cru.deleteAttribute('uv'); cru.deleteAttribute('normal'); const g = mergeVertices(cru), p = g.attributes.position, tom = new Float32Array(p.count), dirs = [];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); dirs.push(v.clone()); const [t, k] = sai(v), f = Math.min(1, k / 0.16), chato = v.y < 0 ? 0.62 : 1; tom[i] = (0.66 + 0.40 * (v.y * 0.5 + 0.5)) * (0.70 + 0.36 * f * f * (3 - 2 * f)) + 0.10 * Math.max(0, t - 0.85); tom[i] *= 0.72; p.setXYZ(i, v.x * t * 0.92, v.y * t * chato * 0.92, v.z * t * 0.92); }
  g.computeVertexNormals(); const nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(nn, i).lerp(dirs[i], 0.35).normalize(); nn.setXYZ(i, v.x, v.y, v.z); } g.setAttribute('tom', new THREE.BufferAttribute(tom, 1));
  // folhas em telha: nascem viradas para fora e para baixo, uma por cima da outra, escuras no pé e claras na ponta
  const pos = [], nor = [], cor = [], idx = [], X = new THREE.Vector3(), Y = new THREE.Vector3(), CIMA_ = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < nF; i++) { const y = 1 - (i + 0.3) / nF * 1.12, a = i * 2.39996 + r() * 0.5, h = Math.sqrt(Math.max(0, 1 - y * y)), n = new THREE.Vector3(h * Math.cos(a), y, h * Math.sin(a)), [t, k] = sai(n), o = n.clone().multiplyScalar(t * 0.93); if (y < 0) o.y *= 0.62;
    X.crossVectors(CIMA_, n); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); Y.crossVectors(n, X).multiplyScalar(-1).normalize(); if (Y.y > 0) Y.multiplyScalar(-1); // Y desce pela copa
    const g_ = (r() - 0.5) * (y > 0.8 ? 6.28 : 1.5), d = Y.clone().multiplyScalar(Math.cos(g_)).addScaledVector(X, Math.sin(g_)), l = new THREE.Vector3().crossVectors(n, d).normalize(), c_ = larga * (0.82 + r() * 0.42), w = c_ * 0.40, luz = (0.70 + 0.42 * (y * 0.5 + 0.5)) * (0.80 + Math.min(0.2, k) * 1.2) * (0.80 + r() * 0.36), b0 = pos.length / 3;
    for (const [u, z, e, q_] of [[0, 0, 0, 0.42], [0.36, 0.86, 0.07, 0.74], [0.36, -0.86, 0.07, 0.68], [0.80, 0.74, 0.13, 1.06], [0.80, -0.74, 0.13, 0.98], [1.02, 0, 0.12, 1.16]]) { const m_ = o.clone().addScaledVector(d, u * c_).addScaledVector(l, z * w).addScaledVector(n, e * c_ * 1.5); pos.push(m_.x, m_.y, m_.z); const nn_ = n.clone().addScaledVector(X, (g_ * 0.18)).addScaledVector(l, z * 0.35).addScaledVector(d, u * 0.25).normalize(); nor.push(nn_.x, nn_.y, nn_.z); cor.push(luz * q_); }
    idx.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2, b0 + 2, b0 + 3, b0 + 4, b0 + 3, b0 + 5, b0 + 4); }
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); f.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); f.setAttribute('tom', new THREE.Float32BufferAttribute(cor, 1)); f.setIndex(idx); return [g, f];
}
G.copas = [19, 311, 1201].map((s) => copada(s, 7, 2, 58, 0.55, 0.25, 0.52)); // folha verde
G.flores = [19, 311, 1201].map((s) => copada(s, 7, 2, 84, 0.55, 0.25, 0.42)); // ipê: folhas menores
G.longe = [29, 401].map((s) => mergeGeometries(copada(s, 7, 1, 34, 0.52, 0.4, 0.62))); // mata em volta
/** Tufo de capim: lâminas de um triângulo, escuras no pé e claras na ponta, com a luz do chão. */
G.tufos = [3, 41, 90].map((semente) => {
  let q = semente; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, pos = [], nor = [], tom = [];
  for (let i = 0; i < 7; i++) {
    const a = r() * 6.283, d = r() * 0.13, x = Math.cos(a) * d, z = Math.sin(a) * d, g = r() * 6.283, w = 0.026 + r() * 0.016, h = 0.16 + r() * 0.2, k = 0.09 + r() * 0.1;
    pos.push(x - Math.sin(g) * w, 0, z + Math.cos(g) * w, x + Math.sin(g) * w, 0, z - Math.cos(g) * w, x + Math.cos(a) * k, h, z + Math.sin(a) * k);
    for (let j = 0; j < 3; j++) nor.push(0, 1, 0); const c = 0.92 + r() * 0.16; tom.push(0.74 * c, 0.74 * c, 1.22 * c);
  }
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); f.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); f.setAttribute('tom', new THREE.Float32BufferAttribute(tom, 1)); return f;
});
// formas repetidas são montadas uma vez só; os vértices são partilhados, que é o que pesa no aparelho
const feitas = new Map(), guardada = (k, fn) => { if (!feitas.has(k)) feitas.set(k, fn()); return feitas.get(k); };
export const cil = (r1, r2, h, s = 10) => new THREE.CylinderGeometry(r1, r2, h, s);
export const caixa = (x, y, z, r = 0.05) => { const q = Math.min(r, x / 2.2, y / 2.2, z / 2.2), mini = Math.min(x, y, z) < 0.2; return guardada([x, y, z, q].map((n) => n.toFixed(3)).join(), () => { const g = new RoundedBoxGeometry(x, y, z, mini ? 1 : 2, q); g.deleteAttribute('uv'); const m = mergeVertices(g); m.userData.guardar = true; return m; }); };

/** Força da sombra pintada do mapa atual: nas formas repetidas, a conta é feita no desenhista. */
const sombraCopa = { value: 0 };
/**
 * Forma que se repete (copa de árvore, tufo de capim): entra uma vez só, e cada cópia tem posição, tamanho, giro e cor próprios.
 * Nos vértices vai só a luz pintada; a cor vem de cada cópia e a sombra de dentro da copa é calculada por cópia, na mesma conta das peças juntas.
 */
function formaRepetida(forma) {
  const P = forma.attributes.position, tom = forma.attributes.tom, n = P.count, c = new Float32Array(n * 3);
  for (let i = 0, j = 0; i < n; i++, j += 3) { const t = tom.getX(i); c[j] = t; c[j + 1] = t; c[j + 2] = t * 0.96; }
  const g = new THREE.BufferGeometry(); g.setIndex(forma.index || [...Array(n).keys()]);
  g.setAttribute('position', P); g.setAttribute('normal', forma.attributes.normal);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.setAttribute('folha', new THREE.BufferAttribute(new Uint8Array(n).fill(255), 1, true));
  return g;
}

const SOLO = {
  lago: { grama: ['#93bd55', '#a5c862', '#80ad49'], areia: '#dcc287', leito: '#8f8a5a' },
  jauru: { grama: ['#9cb24e', '#b4bc5c', '#7f9a44'], areia: '#e6c583', leito: '#80703f' },
  pantanal: { grama: ['#a8b85a', '#bcc468', '#8ea64c'], areia: '#c9ad78', leito: '#77714a' },
  amazonia: { grama: ['#4f8a45', '#5f9a4c', '#3f7a3c'], areia: '#a87f50', leito: '#4a3822' },
  litoral: { grama: ['#f0d9a0', '#f6e2ae', '#e6cc90'], areia: '#e8cf92', leito: '#c9b177' },
};

/** Monta o cenário de uma região. Devolve animação e descarte. */
function montar(id, festa) {
  const marcas = [], etapa = (nome) => marcas.push([nome, performance.now()]);
  etapa('base');
  const mapa = MAPAS[id], solo = SOLO[id];
  const FX = SOMBRA[id] || 0; // força da sombra pintada
  const grupo = new THREE.Group();
  let semente = { lago: 7, jauru: 613, pantanal: 99, amazonia: 431, litoral: 2024 }[id];
  const rnd = (a = 0, b = 1) => { semente = (semente * 16807) % 2147483647; return a + (b - a) * (semente / 2147483647); };
  const um = (lista) => lista[Math.floor(rnd(0, lista.length - 0.001))];
  const cor = new THREE.Color();
  const fixas = [];
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const firme = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  abrirVista(material); abrirVista(firme, false);
  /** O que é sólido: o pescador desvia. */
  const boiam = []; // [x, z, raio, é folha]: o que a isca contorna na água
  const solidos = [], bate = (x, z, r) => { if (!mudo) solidos.push([x, z, r]); };
  /** Árvore que nasceria bem na frente do armazém ou do trapiche, tapando os dois, não é plantada. */
  let mudo = false; const tapa = (x, z) => [armazem(mapa).porta, { x: doca(mapa).ponta.x, z: doca(mapa).ponta.z }].some((q) => Math.abs(x - q.x) < 3.1 && z > q.z - 0.6 && z < q.z + 6);

  function peca(destino, geo, hex, pos, rot, esc) {
    if (mudo) return;
    // copiar direto: clone() de esfera ou cilindro constrói uma forma padrão inteira antes de sobrescrever
    const g = new THREE.BufferGeometry().copy(geo); if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
    g.deleteAttribute('uv');
    g.applyMatrix4(new THREE.Matrix4().compose(pos || V(0, 0, 0),
      rot instanceof THREE.Quaternion ? rot : new THREE.Quaternion().setFromEuler(rot || E(0, 0, 0)), esc || V(1, 1, 1)));
    cor.set(hex);
    const n = g.attributes.position.count, c = new Float32Array(n * 3), tom = g.attributes.tom, nm = g.attributes.normal;
    // luz pintada: quem olha para baixo fica mais escuro e um pouco mais frio
    for (let i = 0; i < n; i++) { const k = tom ? tom.getX(i) : 0.88 + 0.12 * nm.getY(i); c.set([cor.r * k, cor.g * k, cor.b * (tom ? k * 0.96 : 0.5 + k * 0.5)], i * 3); }
    // sombra pintada: escuro por dentro e embaixo da árvore, na base e no lado das peças
    if (FX) { const P_ = g.attributes.position, L = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
      if (tom && inteiro && inteiro[3] > 0.5) { const [cx, cy, cz, R] = inteiro; for (let i = 0; i < n; i++) { const x = P_.getX(i) - cx, y = P_.getY(i) - cy, z = P_.getZ(i) - cz, fora = Math.hypot(x, y, z) / R, sobe = y / R; const k = 1 + FX * ((0.34 + 0.66 * L(0.38, 1.0, fora)) * (0.52 + 0.66 * L(-0.45, 0.8, sobe)) - 1), q = 1 - k; c[i * 3] *= k; if (cor.r > cor.g * 1.05) { c[i * 3] *= 1 + q * 0.35; c[i * 3 + 1] *= k; c[i * 3 + 2] *= k; } else { c[i * 3 + 1] *= 1 - q * 0.86; c[i * 3 + 2] *= 1 - q * 0.45; } } } /* flor escurece na própria cor; folha, para o azul */
      else if (!tom && !festivo) { g.computeBoundingBox(); const b = g.boundingBox, H = b.max.y - b.min.y; for (let i = 0; i < n; i++) { const y = P_.getY(i), ny = nm.getY(i); let k = ny < -0.3 ? 0.55 : ny < 0.35 ? 0.72 + 0.28 * L(b.min.y, b.min.y + Math.max(0.12, H * 0.8), y) : 1.04; k = 1 + FX * (k - 1); const q = 1 - k; c[i * 3] *= k; c[i * 3 + 1] *= 1 - q * 0.92; c[i * 3 + 2] *= 1 - q * 0.7; } } }
    if (tom) g.deleteAttribute('tom');
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    // a que objeto a peça pertence (centro e raio): quando tapa o pescador, ele some por inteiro
    let e = inteiro;
    if (!e) { g.computeBoundingSphere(); g.computeBoundingBox(); const b = g.boundingSphere; e = festivo || g.boundingBox.max.y > 1.15 ? [b.center.x, b.center.y, b.center.z, b.radius] : [0, 0, 0, 0]; }
    const q = new Int16Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) q[i * 4 + k] = Math.round((e[k] / 40) * 32767);
    g.setAttribute('inteiro', new THREE.BufferAttribute(q, 4, true));
    // planta (balança ao vento e ganha pinceladas): copa e o que é verde
    const planta = !rijo && !festivo && (tom || (cor.g > cor.r * 1.08 && cor.g > cor.b * 1.25)) ? 255 : 0;
    g.setAttribute('folha', new THREE.BufferAttribute(new Uint8Array(n).fill(planta), 1, true));
    g.userData = { quieta }; destino.push(g);
  }
  let quieta = false, rijo = false; // sem sombra; e verde que não é planta (telhado, toldo)
  let inteiro = null, festivo = false; // enfeite: cada peça some sozinha se ficar na frente do peixe
  /** Marca tudo o que fn planta como um objeto só: centro a h de altura e raio r, para tamanho 1. */
  const altos = [];
  const inteira = (h, r, fn) => (x, z, s, ...mais) => { mudo = tapa(x, z); inteiro = [x, h * s, z, r * s]; if (!mudo) altos.push(inteiro); const v = fn(x, z, s, ...mais); inteiro = null; mudo = false; return v; };
  const add = (geo, hex, pos, rot, esc) => peca(fixas, geo, hex, pos, rot, esc);
  /** Junta tudo em blocos do mapa: o que está fora da tela não é desenhado. A tela mostra uns 6 de largura: bloco maior que LADO desenha à toa. */
  const LADO = 4;
  const emBlocos = (lista) => {
    const blocos = new Map();
    for (const g of lista) {
      g.computeBoundingSphere(); const { center: c, radius } = g.boundingSphere, k = `${Math.round(c.x / LADO)},${Math.round(c.z / LADO)},${radius > 0.3 && !g.userData.quieta ? 1 : 0}`;
      if (!blocos.has(k)) blocos.set(k, []); blocos.get(k).push(g);
    }
    for (const [k, l] of blocos) { const [x, z, sombra] = k.split(',').map(Number), m = malhaDe(l, !!sombra); partes.push({ m, x: x * LADO, z: z * LADO }); m.matrixAutoUpdate = false; if (sombra) { m.geometry.computeBoundingSphere(); fazSombra.push(m); } }
  };
  const partes = [], fazSombra = [], soltos = []; // soltos: o que se mexe
  /** Formas que se repetem, agrupadas por trecho do mapa: o que está fora da tela continua sem ser desenhado. */
  const repetidas = new Map(), TRECHO = 12;
  const repetir = (forma, hex, pos, rotY, esc, sombra) => {
    if (mudo) return;
    cor.set(hex); const k = `${forma.id},${sombra ? 1 : 0},${Math.round(pos.x / TRECHO)},${Math.round(pos.z / TRECHO)}`;
    if (!repetidas.has(k)) repetidas.set(k, { forma, sombra, lista: [] });
    repetidas.get(k).lista.push([new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(E(0, rotY, 0)), esc), cor.clone(), inteiro || [0, 0, 0, 0]]);
  };
  const plantarRepetidas = () => {
    const formas = new Map();
    sombraCopa.value = FX;
    for (const { forma, sombra, lista } of repetidas.values()) {
      if (!formas.has(forma)) formas.set(forma, formaRepetida(forma));
      const base = formas.get(forma), g = new THREE.BufferGeometry(), dono = new Float32Array(lista.length * 4);
      g.setIndex(base.index); for (const [nome, a] of Object.entries(base.attributes)) g.setAttribute(nome, a);
      const m = new THREE.InstancedMesh(g, material, lista.length);
      lista.forEach(([onde, c, e], n) => { m.setMatrixAt(n, onde); m.setColorAt(n, c); for (let i = 0; i < 4; i++) dono[n * 4 + i] = e[i] / 40; });
      g.setAttribute('inteiro', new THREE.InstancedBufferAttribute(dono, 4)); // a que objeto cada cópia pertence
      m.computeBoundingSphere(); m.castShadow = sombra; m.receiveShadow = true; m.matrixAutoUpdate = false;
      grupo.add(m); partes.push({ m }); if (sombra) fazSombra.push(m);
    }
  };
  const malhaDe = (lista, sombra = true) => { // miudeza (flor, capim) recebe sombra, mas não faz: metade do trabalho
    const m = new THREE.Mesh(mergeGeometries(lista), material);
    m.castShadow = sombra; m.receiveShadow = true;
    grupo.add(m);
    return m;
  };
  /** Objeto separado, para poder se mexer. Ele some por inteiro ou não some: nunca só um pedaço. esfera: [x, y, z, raio], para partes que somem juntas. */
  const solto = (fn, esfera = null) => {
    const l = []; fn((geo, hex, pos, rot, esc) => peca(l, geo, hex, pos, rot, esc));
    if (!esfera && !inteiro) { const b = new THREE.Box3(); for (const g of l) { g.computeBoundingBox(); b.union(g.boundingBox); } const q = b.getBoundingSphere(new THREE.Sphere()); if (q.radius < 2.5) esfera = festivo || b.max.y > 1.15 ? [...q.center.toArray(), q.radius] : [0, 0, 0, 0]; }
    if (esfera) for (const g of l) { const a = g.attributes.inteiro.array; for (let i = 0; i < a.length; i++) a[i] = Math.round((esfera[i % 4] / 40) * 32767); }
    const m = malhaDe(l); soltos.push(m); return m;
  };
  const elipse = (hex, p, sx, sy, sz, g = G.bola, a = add) => a(g, hex, p, E(0, rnd(0, 6), 0), V(sx, sy, sz));
  /** Copa em camadas: três massas de folhas em alturas diferentes. gasta: quantos sorteios consome, para as árvores continuarem nos mesmos lugares de antes. */
  const copa_ = (folhas, p, sx, sy, sz, gasta) => { let h = 0; for (let i = 0; i < gasta; i++) h = rnd();
    const poe = ([massa, folha], hex, c, x, y, z, g) => { const t = V(x, y, z); repetir(folha, hex, c, g, t, false); repetir(massa, hex, c, g, t, !quieta); }, hex = folhas[Math.floor(h * 97) % folhas.length], i = Math.floor(h * 1013) % 3, k_ = new THREE.Color(hex), A_ = k_.r > k_.g * 1.05 ? G.flores : G.copas;
    const g = h * 40; // de cima para baixo: o que fica tapado é descartado antes de ser pintado
    poe(A_[(i + 2) % 3], hex, p.clone().add(V(Math.sin(g) * sx * 0.12, sy * 0.52, -Math.cos(g) * sz * 0.12)), sx * 0.60, sy * 0.52, sz * 0.60, g + 4); poe(A_[(i + 1) % 3], hex, p.clone().add(V(-Math.cos(g) * sx * 0.56, sy * 0.02, -Math.sin(g) * sz * 0.56)), sx * 0.62, sy * 0.50, sz * 0.62, g + 2); poe(A_[i], hex, p.clone().add(V(Math.cos(g) * sx * 0.46, -sy * 0.30, Math.sin(g) * sz * 0.46)), sx * 0.74, sy * 0.56, sz * 0.74, g); };
  const haste = (a, b, r1, r2, hex, ad = add, s = 8) => {
    const d = b.clone().sub(a);
    ad(cil(r2, r1, d.length(), s), hex, a.clone().addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  };

  etapa('terreno');
  // ----- terreno e água -----
  // miolo jogável com malha fina; em volta, uma faixa de mata com malha larga, para a câmera nunca bater na borda
  const X = extensao(mapa), larg = X.x * 2 + 2, comp = X.z1 - X.z0 + 12, meioZ = (X.z0 + X.z1) / 2 + 5, nx = larg * 4, nz = comp * 4, ALEM = [16.4, 18.4, 21, 24.5, 29, 34.5, 41, 49], RECUOS = [...Array.from({ length: 15 }, (_, i) => i + 1), ...ALEM], FAIXA = RECUOS.length; // além da mata, o chão continua até os morros, com malha cada vez mais larga
  const eixo = (ini, n) => [...RECUOS.map((q) => ini - q).reverse(), ...Array.from({ length: n + 1 }, (_, i) => ini + i * 0.25), ...RECUOS.map((q) => ini + n * 0.25 + q)];
  const xs = eixo(-larg / 2, nx), zs = eixo(meioZ - comp / 2, nz), LX = xs.length;
  const grade_ = (y) => {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(LX * zs.length * 3), idx = new Uint32Array((LX - 1) * (zs.length - 1) * 6);
    zs.forEach((z, j) => xs.forEach((x, i) => pos.set([x, y, z], (j * LX + i) * 3)));
    for (let j = 0, k = 0; j < zs.length - 1; j++) for (let i = 0; i < LX - 1; i++) { const c = j * LX + i, d = c + LX; idx.set([c, d, c + 1, c + 1, d, d + 1], k); k += 6; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
  };
  // fora da borda antiga, a margem segue reta: o rio continua até sumir
  const BX = larg / 2 + 15, BZ0 = meioZ - comp / 2 - 15, BZ1 = meioZ + comp / 2 + 15, prende = THREE.MathUtils.clamp;
  const longeDe = (x, z) => Math.hypot(Math.max(0, Math.abs(x) - BX), Math.max(0, BZ0 - z, z - BZ1)), dFora = (x, z) => { const qx = Math.max(0, Math.abs(x) - BX), qz = Math.max(0, BZ0 - z, z - BZ1), dobra = (q) => 0.034 * q * q; return mapa.d(prende(x + (qx > 0 ? 0 : dobra(qz)), -BX, BX), prende(z + (qz > 0 ? 0 : dobra(qx)), BZ0, BZ1)); }; // e faz a curva, para sumir atrás da mata
  const colina = (x, z, d) => { const q = longeDe(x, z); return q <= 0 || d > -2 ? 0 : THREE.MathUtils.smoothstep(q, 1, 32) * THREE.MathUtils.smoothstep(-d, 2, 9) * (id === 'litoral' ? 0.5 : 1) * (1.5 + 1.1 * Math.sin(x * 0.11 + 1.7) + 0.9 * Math.sin(z * 0.13 + x * 0.05)); };
  const terreno = grade_(0);
  const p = terreno.attributes.position, dist = new Float32Array(p.count);
  const paleta = solo.grama.map((h) => new THREE.Color(h)), areia = new THREE.Color(solo.areia), leito = new THREE.Color(solo.leito);
  const molhada = areia.clone().multiplyScalar(0.82);
  const margem = id === 'litoral' ? 2.6 : id === 'jauru' ? 1.25 : id === 'amazonia' ? 0.45 : 0.75;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = dFora(x, z);
    dist[i] = d;
    p.setY(i, d > 0 ? NIVEL_AGUA - Math.min(0.5, d * 0.35) : d > -0.4 ? NIVEL_AGUA * (1 + d / 0.4) : colina(x, z, d));
  }
  terreno.computeVertexNormals();
  terreno.setAttribute('d', new THREE.BufferAttribute(dist, 1));

  /** Reparte a grade em pedaços: só o que está na tela é desenhado, e o trecho todo igual vira um quadrado grande. */
  const retalhar = (geo, mat, serve, liso, prepara) => {
    const P = 40, Q = 4, W = LX - 1, H = zs.length - 1;
    for (let J = 0; J < H; J += P) for (let I = 0; I < W; I += P) {
      const idx = [], i1 = Math.min(W, I + P), j1 = Math.min(H, J + P);
      for (let j = J; j < j1; j += Q) for (let i = I; i < i1; i += Q) {
        const a = Math.min(i1, i + Q), b = Math.min(j1, j + Q); let tem = false, igual = true;
        for (let y = j; y <= b; y++) for (let x = i; x <= a; x++) { const c = y * LX + x; if (serve(c)) tem = true; if (igual && !liso(c)) igual = false; }
        if (!tem) continue;
        if (igual) { const c = j * LX + i, d = b * LX + i, e = j * LX + a, f = b * LX + a; idx.push(c, d, e, e, d, f); continue; }
        for (let y = j; y < b; y++) for (let x = i; x < a; x++) { const c = y * LX + x, d = c + LX; if (serve(c) || serve(c + 1) || serve(d) || serve(d + 1)) idx.push(c, d, c + 1, c + 1, d, d + 1); }
      }
      if (!idx.length) continue;
      const g = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(geo.attributes)) g.setAttribute(k, v); g.setIndex(idx);
      const x0 = xs[I], x1 = xs[i1], z0 = zs[J], z1 = zs[j1]; g.boundingSphere = new THREE.Sphere(V((x0 + x1) / 2, 0, (z0 + z1) / 2), Math.hypot(x1 - x0, z1 - z0) / 2 + 0.8);
      const m = new THREE.Mesh(g, mat); prepara(m); grupo.add(m);
    }
  };
  const laminaGeo = grade_(NIVEL_AGUA), aguaMat = materialAgua(mapa);
  laminaGeo.setAttribute('d', new THREE.BufferAttribute(dist, 1));
  retalhar(laminaGeo, aguaMat, (c) => dist[c] > -0.2, (c) => dist[c] > 4.5, (m) => { m.renderOrder = -1; }); // sombras, círculos e ondas ficam sempre por cima da água

  etapa('plantio');
  // ----- utilidades de plantio -----
  const A = armazem(mapa);
  const reservas = id === 'jauru' ? [[RANCHO.x - 0.9, RANCHO.z + 2.1, 8]] : []; // o que já tem dono: a mata não nasce em cima
  const livre = (x, z, folga = 0.8) => !reservas.some((q) => Math.hypot(x - q[0], z - q[1]) < q[2]) && !(id === 'jauru' && noTerreiro(x, z)) && mapa.d(x, z) < -folga && !naDoca(mapa, x, z, 0.8) && Math.hypot(x - A.x, z - A.z) > 2.6 + Math.min(1.2, folga) && Math.hypot(x - A.porta.x, z - A.porta.z) > 1.5;
  /** Espalha n objetos em terra, numa caixa. */
  const espalhar = (n, fn, { x0 = -11, x1 = 11, z0 = -20, z1 = 14, folga = 0.9, max = 99, espaco = 0 } = {}) => {
    const usados = [];
    for (let t = 0; t < n * 30 && usados.length < n; t++) {
      const x = rnd(x0, x1), z = rnd(z0, z1), d = mapa.d(x, z);
      if (!livre(x, z, folga) || -d > max || usados.some((u) => Math.hypot(u[0] - x, u[1] - z) < espaco)) continue;
      usados.push([x, z]); fn(x, z);
    }
  };
  const flor = (x, y, z, hex, r, a = add, tipo = Math.floor(rnd(0, 2.99))) => {
    if (tipo === 2) { // tulipa: copo de pétalas em pé
      for (let i = 0; i < 4; i++) { const g = i * 1.57 + 0.4; a(G.petala, i % 2 ? hex : `#${new THREE.Color(hex).multiplyScalar(0.84).getHexString()}`, V(x + Math.cos(g) * r * 0.5, y + r * 0.45, z + Math.sin(g) * r * 0.5), E(0, -g, -0.2), V(r * 0.42, r * 1.05, r * 0.62)); }
      return;
    }
    const n = tipo ? 8 : 5; // margarida de muitas pétalas finas, ou flor de cinco
    for (let i = 0; i < n; i++) { const g = (i / n) * 6.283; a(G.petala, hex, V(x + Math.cos(g) * r, y + r * 0.14, z + Math.sin(g) * r), E(0, -g, 0.3), V(r * 0.8, r * 0.2, tipo ? r * 0.34 : r * 0.62)); }
    a(G.petala, tipo ? '#f0a52a' : '#ffd447', V(x, y + r * 0.22, z), null, V(r * 0.5, r * 0.42, r * 0.5));
  };
  /** Flor do campo com caule e folha, em grupinhos. */
  const canteiro = (x, z, cores, n = 5) => { inteiro = [0, 0, 0, 0]; for (let i = 0; i < n; i++) { const a = x + rnd(-0.45, 0.45), b = z + rnd(-0.35, 0.35), h = rnd(0.2, 0.42), t = rnd(-0.05, 0.05); add(cil(0.012, 0.016, h, 4), '#5c9a3c', V(a, h / 2, b)); add(G.petala, '#6bab45', V(a + 0.05, h * 0.4, b), E(0, rnd(0, 6), 0.6), V(0.075, 0.012, 0.03)); flor(a + t, h, b, um(cores), rnd(0.055, 0.08)); } inteiro = null; };
  /** Pedrinhas, folhas secas e gravetos: o chão deixa de ser vazio. */
  const miudeza = (x, z) => { inteiro = [0, 0, 0, 0]; const q = rnd(); if (q < 0.4) for (let i = 0; i < 3; i++) add(G.petala, um(['#a8a79a', '#8f8f84', '#c0b9a4']), V(x + rnd(-0.2, 0.2), 0.02, z + rnd(-0.2, 0.2)), E(0, rnd(0, 6), 0), V(rnd(0.05, 0.1), 0.045, rnd(0.04, 0.08))); else if (q < 0.75) for (let i = 0; i < 4; i++) add(G.petala, um(['#c98a3c', '#b06a2c', '#d9a94e', '#8f9a3e']), V(x + rnd(-0.35, 0.35), 0.02, z + rnd(-0.35, 0.35)), E(rnd(-0.3, 0.3), rnd(0, 6), 0), V(0.085, 0.008, 0.045)); else haste(V(x, 0.03, z), V(x + rnd(-0.4, 0.4), 0.05, z + rnd(-0.4, 0.4)), 0.022, 0.01, '#7a5a3c', add, 5); inteiro = null; };
  const tufo = (x, z, s, hex) => {
    const pos = [], tom = [];
    for (let i = 0; i < 6; i++) { const a = rnd(0, 6.283), h = rnd(0.28, 0.6) * s, l = 0.045 * s, bx = x + rnd(-0.12, 0.12), bz = z + rnd(-0.12, 0.12), ix = Math.cos(a) * h * 0.45, iz = Math.sin(a) * h * 0.45, cx = -Math.sin(a) * l, cz = Math.cos(a) * l;
      pos.push(bx - cx, 0, bz - cz, bx + cx, 0, bz + cz, bx + ix * 0.4 + cx * 0.7, h * 0.6, bz + iz * 0.4 + cz * 0.7, bx - cx, 0, bz - cz, bx + ix * 0.4 + cx * 0.7, h * 0.6, bz + iz * 0.4 + cz * 0.7, bx + ix, h, bz + iz); tom.push(0.75, 0.75, 1.05, 0.75, 1.05, 1.35); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('tom', new THREE.Float32BufferAttribute(tom, 1));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); add(g, hex);
  };
  const FRUTA = { lago: ['#e2432f', '#f2a02c', '#e2432f'], pantanal: ['#f2c52c'], amazonia: ['#5a2f6e', '#e2742c'] }[id];
  const pedra = (x, z, s, y = 0.04) => (!mudo && mapa.d(x, z) > 0 && boiam.push([x, z, s * 1.05]), elipse)(um(['#a3a9a6', '#878f8c', '#b4b1a4']), V(x, y, z), s * rnd(0.8, 1.3), s * 0.65, s * rnd(0.8, 1.1), G.pedra);
  const redonda = inteira(2.3, 1.5, (x, z, s, folhas) => {
    bate(x, z, 0.26 * s);
    // tronco com curva, galho e raízes
    const inc = rnd(-0.12, 0.12) * s;
    haste(V(x, 0, z), V(x + inc, 0.95 * s, z), 0.25 * s, 0.17 * s, '#7d5232'); haste(V(x + inc, 0.9 * s, z), V(x, 1.85 * s, z), 0.175 * s, 0.13 * s, '#845838');
    haste(V(x + inc, 1.05 * s, z), V(x + 0.62 * s, 1.75 * s, z + 0.1 * s), 0.09 * s, 0.05 * s, '#845838');
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + rnd(0, 0.8); haste(V(x, 0.2 * s, z), V(x + Math.cos(a) * 0.42 * s, -0.03, z + Math.sin(a) * 0.42 * s), 0.12 * s, 0.05 * s, '#74492c', add, 6); }
    for (let i = 0; i < 5; i++) { const a = rnd(0, 6.283), h = rnd(0.25, 1.3) * s; add(G.bolinha, i % 2 ? '#5f3d24' : '#98694a', V(x + inc * h + Math.cos(a) * 0.19 * s, h, z + Math.sin(a) * 0.19 * s), E(0, -a, 0), V(0.025, 0.16 * s, 0.045)); } // casca
    const bolas = [[0, 2.35, 0, 1.12], [-0.78, 2.02, 0.22, 0.78], [0.76, 2.08, 0.05, 0.8], [0.05, 3.0, -0.1, 0.76]];
    copa_(folhas, V(x, 2.38 * s, z), 1.55 * s, 1.32 * s, 1.5 * s, 12);
    if (FRUTA && rnd() < 0.3) { const hex = um(FRUTA); for (let i = 0; i < 11; i++) { const [a, b, c, r] = bolas[i % 4], g = rnd(0, 6.283), y = rnd(-0.35, 0.6), h = Math.sqrt(1 - y * y); add(G.bolinha, hex, V(x + (a + Math.cos(g) * h * r) * s, (b + y * r * 0.9) * s, z + (c + Math.sin(g) * h * r) * s), null, V(0.085 * s, 0.09 * s, 0.085 * s)); } }
  });
  const pinha = inteira(1.75, 1.25, (x, z, s) => { bate(x, z, 0.38 * s); add(cil(0.12 * s, 0.2 * s, 0.9 * s), '#6d4a30', V(x, 0.4 * s, z)); const g0 = rnd(0, 6); for (let i = 0; i < 4; i++) { const r = (1.05 - i * 0.22) * s; add(G.saia, ['#3b7547', '#43814f', '#4d8f58', '#5b9d62'][i], V(x, (1.05 + i * 0.52) * s, z), E(0, g0 + i * 0.4, 0), V(r, (1.05 - i * 0.06) * s, r)); } });
  /** Folha de palmeira: nervura no meio e pontas recortadas, dobrada em telhado. */
  const palma = (curva, larg_, lado_) => {
    const N = 11, pos = [], tom = [], pt = [];
    for (let k = 0; k <= N; k++) { const u = k / N, w = larg_ * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88)) ** 0.6 * (k % 2 ? 1 : 0.62), p = curva.getPoint(u); pt.push([p, p.clone().addScaledVector(lado_, w).add(V(0, -w * 0.45, 0)), p.clone().addScaledVector(lado_, -w).add(V(0, -w * 0.45, 0))]); }
    const tri = (a, b, c, t) => { for (const q of [a, b, c]) pos.push(q.x, q.y, q.z); tom.push(...t); };
    for (let k = 0; k < N; k++) for (const l of [1, 2]) { const A = pt[k], B = pt[k + 1]; tri(A[0], B[0], A[l], [0.78, 0.8, 1.12]); tri(B[0], B[l], A[l], [0.8, 1.12, 1.12]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('tom', new THREE.Float32BufferAttribute(tom, 1)); g.computeVertexNormals();
    const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) if (nn.getY(i) < 0) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i));
    return g;
  };
  const coqueiro = (x, z, s, inclina = 0.8, leque = false) => {
    mudo = tapa(x + inclina * s * 0.5, z); bate(x, z, 0.3 * s); inteiro = [x + inclina * s, 3.5 * s, z, 1.7 * s]; if (!mudo) altos.push(inteiro);
    const curva = new THREE.QuadraticBezierCurve3(V(x, 0, z), V(x + inclina * 0.1 * s, 2 * s, z), V(x + inclina * s, 3.7 * s, z));
    for (let i = 0; i < 10; i++) haste(curva.getPoint(i / 10), curva.getPoint((i + 1) / 10), (0.2 - i * 0.008) * s, (0.17 - i * 0.008) * s, i % 2 ? '#a37446' : '#8d6039');
    const topo = curva.getPoint(1);
    if (leque) for (let i = 0; i < 11; i++) { const a = i * 0.571 * 1.9 + rnd(-0.2, 0.2), e = rnd(-0.25, 1.05), d = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), c = new THREE.QuadraticBezierCurve3(topo, topo.clone().addScaledVector(d, 0.85 * s), topo.clone().addScaledVector(d, 1.55 * s).add(V(0, -0.25 * s, 0))); add(palma(c, 0.3 * s, V(-Math.sin(a), 0, Math.cos(a))), um(['#7ea23f', '#93b54b', '#6b9238'])); }
    else for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283 + 0.3, d = V(Math.cos(a), 0, Math.sin(a));
      const c = new THREE.QuadraticBezierCurve3(topo, topo.clone().addScaledVector(d, 1.1 * s).add(V(0, 0.8 * s, 0)), topo.clone().addScaledVector(d, 2.1 * s).add(V(0, -0.5 * s, 0)));
      add(palma(c, 0.46 * s, V(-d.z, 0, d.x)), i % 2 ? '#3f9a46' : '#5bb04e');
      if (i < 3) elipse('#6f4524', V(topo.x + Math.cos(a) * 0.18, topo.y - 0.22 * s, topo.z + Math.sin(a) * 0.18), 0.17 * s, 0.2 * s, 0.17 * s);
    }
    inteiro = null;
    mudo = false;
  };
  /** Plantas na beira d'água. */
  const naBeira = (n, fn, faixa = [-0.45, 0.1]) => {
    let c = 0;
    for (let t = 0; t < 6000 && c < n; t++) {
      const x = rnd(-7, 7), z = rnd(-13, 9), d = mapa.d(x, z);
      if (d > faixa[0] && d < faixa[1] && !naDoca(mapa, x, z)) { fn(x, z); c++; }
    }
  };
  const juncos = (x, z) => {
    inteiro = [0, 0, 0, 0];
    for (let i = 0; i < 6; i++) {
      const a = x + rnd(-0.3, 0.3), b = z + rnd(-0.3, 0.3), h = rnd(0.6, 1.5), inc = rnd(-0.15, 0.15);
      add(cil(0.022, 0.035, h, 5), '#4d8b3a', V(a, h / 2 - 0.2, b), E(0, 0, inc));
      if (i % 2 === 0) add(G.capsula, '#80492a', V(a - Math.sin(inc) * h / 2, h - 0.22, b), E(0, 0, inc), V(0.065, 0.1, 0.065));
    }
    inteiro = null;
  };
  const moitaFlor = (x, z, s, verdes, flores) => {
    bate(x, z, 0.42 * s);
    for (let i = 0; i < 4; i++) add(um(G.moitas), um(verdes), V(x + rnd(-0.45, 0.45) * s, 0.24 * s, z + rnd(-0.35, 0.35) * s), E(0, rnd(0, 6), 0), V(0.48 * s, 0.4 * s, 0.48 * s));
    if (flores) { const c = um(flores); for (let i = 0; i < 5; i++) flor(x + rnd(-0.5, 0.5) * s, rnd(0.55, 0.7) * s, z + rnd(-0.3, 0.4) * s, c, 0.075 * s); }
  };

  // ----- objetos que flutuam ou se mexem -----
  const flutuam = [], giram = [], aves = [];
  const regia = (x, z, s, comFlor, borda) => {
    if (!mudo) boiam.push([x, z, s * 1.05, true]);
    const m = solto((a) => {
      a(new THREE.CircleGeometry(s, 28, 0.3, 5.9), '#4f9a48', V(0, 0, 0), E(-Math.PI / 2, 0, 0));
      a(new THREE.CircleGeometry(s * 0.72, 28, 0.3, 5.9), '#66b257', V(0, 0.006, 0), E(-Math.PI / 2, 0, 0));
      if (borda) a(new THREE.TorusGeometry(s, 0.045, 6, 36, 5.9), '#8fbf52', V(0, 0.035, 0), E(-Math.PI / 2, 0, 0.3));
      if (comFlor) { for (let i = 0; i < 8; i++) { const g = (i / 8) * 6.283; a(G.bolinha, '#f58fb0', V(Math.cos(g) * s * 0.22, 0.09, Math.sin(g) * s * 0.22), E(0, -g, 0.6), V(s * 0.2, s * 0.06, s * 0.1)); } a(G.bolinha, '#ffd447', V(0, 0.16, 0), null, V(s * 0.11, s * 0.1, s * 0.11)); }
    });
    m.position.set(x, NIVEL_AGUA + 0.03, z); m.rotation.y = rnd(0, 6);
    flutuam.push({ m, y: NIVEL_AGUA + 0.035, amp: 0.012 });
  };
  const regias = (n, s0, s1, borda) => { let c = 0; for (let t = 0; t < 3000 && c < n; t++) { const x = rnd(-5.5, 5.5), z = rnd(-10, 5), d = mapa.d(x, z), s = rnd(s0, s1); if (d > s && d < s + 0.9 && !naDoca(mapa, x, z) && Math.hypot(x, z + 2) > 3) { regia(x, z, s, c % 3 === 0, borda); c++; } } };
  const barco = (x, z, ang, casco, borda, extra) => {
    if (!mudo) for (const [u, r] of [[-1.3, 0.45], [-0.7, 0.62], [0, 0.66], [0.7, 0.62], [1.3, 0.45]]) boiam.push([x + Math.cos(ang) * u, z - Math.sin(ang) * u, r]);
    const m = solto((a) => {
      const forma = new THREE.LatheGeometry([[0.01, -0.3], [0.5, -0.22], [0.72, 0], [0.8, 0.22], [0.7, 0.22], [0.6, 0], [0.01, -0.1]].map(([i, j]) => new THREE.Vector2(i, j)), 26);
      a(forma, casco, V(0, 0, 0), null, V(2.0, 1, 0.68));
      a(new THREE.TorusGeometry(0.76, 0.05, 8, 40), borda, V(0, 0.22, 0), E(Math.PI / 2, 0, 0), V(2.0, 0.68, 1));
      for (const d of [-0.55, 0.45]) a(caixa(0.26, 0.07, 0.95), '#d9a86c', V(d, 0.12, 0));
      extra?.(a);
    });
    m.position.set(x, NIVEL_AGUA + 0.16, z); m.rotation.y = ang;
    flutuam.push({ m, y: NIVEL_AGUA + 0.16, amp: 0.03 });
  };
  const ave = (cores, centro, raio, asas = 0.16) => {
    const b = asas > 0.2 ? criarAve({ '#ffffff': ['#ffffff', '#f4f7f8', '#c9d3d8'], '#2f7fd6': ['#f2b92e', '#2f7fd6', '#1b4fa8'], '#f2b441': ['#d9322a', '#f2b441', '#2456c4'], '#e23b2e': ['#d9322a', '#e2432f', '#2456c4'], '#f29bb5': ['#f7b3c6', '#f29bb5', '#d4527c'] }[cores] || ['#ffffff', cores, cores], asas / 0.2) : criarBorboleta(cores), g = b.grupo;
    grupo.add(g); aves.push(g);
    const f = rnd(0, 6);
    giram.push((t) => {
      if (!g.visible) return;
      const u = t * 0.35 + f;
      g.position.set(centro.x + Math.sin(u) * raio, centro.y + Math.sin(u * 3) * 0.2, centro.z + Math.cos(u) * raio * 0.6);
      g.rotation.set(0, Math.atan2(Math.cos(u), -Math.sin(u) * 0.6), 0); g.rotateZ(asas > 0.2 ? -0.25 : 0);
      b.bater(t + f);
    });
  };
  const animais = criarAnimais({ solto, giram, bate: (x, z, r) => { bate(x, z, r); if (!mudo && mapa.d(x, z) > -0.3) boiam.push([x, z, r * 0.9]); }, G, V, E, caixa, cil, rnd });
  /** O ponto mais próximo em que a distância até a margem é a pedida: garça com o pé na água rasa, tartaruga na areia. */
  const naMargem = (x, z, quer) => { let m = [x, z], n = 1e9; for (let r = 0; r < 5; r += 0.2) for (let i = 0; i < 24; i++) { const a = x + Math.cos(i * 0.2618) * r, b = z + Math.sin(i * 0.2618) * r, e = Math.abs(mapa.d(a, b) - quer) * 4 + r; if (e < n && !naDoca(mapa, a, b, 0.6) && !solidos.some((q) => Math.hypot(q[0] - a, q[1] - b) < q[2] + 0.4)) { n = e; m = [a, b]; } } return m; };
  for (const [nome, quer] of [['garca', 0.12], ['tartaruga', -0.75], ['caranguejo', -1.1]]) { const fn = animais[nome]; animais[nome] = (x, z, ...r) => fn(...naMargem(x, z, quer), ...r); }

  inteiro = [0, 0, 0, 0]; // o que é de pisar nunca some
  etapa('pontes');
  // ----- trapiche, pontes e decks (com cores da região) -----
  const { ponta, dir } = doca(mapa), lado = V(-dir.z, 0, dir.x);
  const madeira = { lago: ['#b97f4c', '#a96f3f', '#c78e58'], jauru: ['#a9774a', '#97673d', '#b98756'], pantanal: ['#8f7a5c', '#7f6b50', '#9c876a'], amazonia: ['#7a5436', '#6b482e', '#87603e'], litoral: ['#d8c39a', '#cbb48a', '#e3d0aa'] }[id];
  const ang = Math.atan2(-dir.z, dir.x);
  const em = (d, s, y) => ponta.clone().addScaledVector(dir, d).addScaledVector(lado, s).setY(y);
  const postos = []; // onde vai cada lampião
  for (const t of passarelas(mapa)) {
    const a = V(t.ax, 0, t.az), u = V(t.bx - t.ax, 0, t.bz - t.az), L = u.length(); u.normalize();
    const v = V(-u.z, 0, u.x), giro = Math.atan2(-u.z, u.x), onde = (d, s, y) => a.clone().addScaledVector(u, d).addScaledVector(v, s).setY(y);
    const prego = cil(0.024, 0.024, 0.014, 6);
    for (let d = 0.1, i = 0; d < L; d += 0.45, i++) { const s0 = rnd(-0.04, 0.04);
      add(caixa(0.42, 0.13, 1.75), madeira[i % 3], onde(d, s0, 0.22), E(0, giro + rnd(-0.02, 0.02), 0));
      for (const s of [-0.7, 0.7]) add(prego, '#4a3a2c', onde(d, s0 + s, 0.288)); }
    for (const s of [-0.9, 0.9]) haste(onde(0.05, s, 0.15), onde(L - 0.05, s, 0.15), 0.06, 0.06, '#5a3f29'); // longarinas dos dois lados
    const alto = t.tipo === 'ponte' ? 1.35 : 1.1, topo = t.tipo === 'ponte' ? 0.92 : 0.66;
    const ultimo = 0.15 + Math.floor((L - 0.16) / 1.6) * 1.6, vao = (d, s) => t.tipo === 'ponte' && !corrimaoEm(mapa, t, d, Math.sign(s));
    const temPoste = (d, s) => !vao(d, s) || ((d < 0.2 || d > ultimo - 0.1) && !passarelas(mapa).some((o) => o !== t && o.tipo === 'ponte' && naPonte({ trechos: [o] }, ...[onde(d, s, 0).x, onde(d, s, 0).z], 0.15))); // nas cabeceiras o mourão fica; no cruzamento, sai
    for (let d = 0.15; d < L; d += 1.6) for (const s of [-0.86, 0.86]) {
      if (!temPoste(d, s)) continue;
      add(cil(0.11, 0.13, alto, 10), '#6f4c30', onde(d, s, topo - alto / 2 - 0.03));
      add(cil(0.14, 0.14, 0.06, 10), '#e9d6ac', onde(d, s, topo - 0.01));
      add(cil(0.075, 0.125, 0.045, 10), '#f4e6c4', onde(d, s, topo + 0.04));
      for (const y of [0.14, 0.19]) add(new THREE.TorusGeometry(0.12, 0.022, 5, 12), '#d9b77a', onde(d, s, topo - y), E(Math.PI / 2, 0, 0)); // corda enrolada
    }
    if (t.tipo === 'ponte') for (const s of [-0.86, 0.86]) { // o corrimão só onde é preciso: trechos abertos na terra e nos cruzamentos
      let de = null;
      for (let d = 0.15; ; d += 0.2) { const q = Math.min(d, L - 0.1), tem = !vao(q, s); if (tem && de === null) de = q; if ((!tem || q >= L - 0.1) && de !== null) { const ate = tem ? q : q - 0.2; if (ate - de > 0.3) haste(onde(de, s, 0.78), onde(ate, s, 0.78), 0.045, 0.045, '#e3c89a'); de = null; } if (q >= L - 0.1) break; }
    }
    // lampião em cima dos mourões: alternando os lados na ponte, nos dois cantos da ponta no deck
    if (t.tipo !== 'doca') { const ds = []; for (let d = 0.15; d < L; d += 1.6) ds.push(d);
      if (t.tipo === 'ponte') ds.filter((_, i) => i % 2 === 0).concat(ds.length % 2 ? [] : [ds.at(-1)]).forEach((d, i) => { const s_ = i % 2 ? 0.86 : -0.86; if (temPoste(d, s_)) postos.push(onde(d, s_, topo + 0.04)); });
      else for (const s of [-0.86, 0.86]) if (temPoste(ds.at(-1), s)) postos.push(onde(ds.at(-1), s, topo + 0.04)); }
  }
  { const q = em(1.6, 0, 0.5); inteiro = [q.x, 0.5, q.z, -0.32]; } // balde e caixa saem inteiros da foto
  { // balde de iscas: aros, borda, água, alça e um rabo de peixe aparecendo
    const c = (y, x = 0, z = 0) => em(1.3, -0.5, y).add(V(x, 0, z)), aro = (r, t) => new THREE.TorusGeometry(r, t, 6, 20), deitado = E(Math.PI / 2, 0, 0);
    add(cil(0.26, 0.2, 0.42, 18), '#e9663c', c(0.5));
    add(cil(0.205, 0.205, 0.04, 18), '#a8431f', c(0.31));
    for (const [y, r] of [[0.39, 0.224], [0.61, 0.251]]) add(aro(r, 0.016), '#8f3a1c', c(y), deitado);
    add(cil(0.245, 0.245, 0.014, 18), '#3c8fa6', c(0.714));
    add(aro(0.258, 0.024), '#fbf3e2', c(0.722), deitado);
    for (const x of [-0.268, 0.268]) add(caixa(0.045, 0.07, 0.06, 0.015), '#56606a', c(0.64, x));
    add(new THREE.TorusGeometry(0.272, 0.012, 6, 20, Math.PI), '#56606a', c(0.64), E(-1.05, 0, 0));
    add(caixa(0.13, 0.04, 0.04, 0.015), '#6f4c30', c(0.64 + 0.272 * Math.cos(1.05), 0, -0.272 * Math.sin(1.05)));
    add(new THREE.ConeGeometry(0.055, 0.17, 6), '#c4d5dc', c(0.78, 0.07, 0.05), E(0, 0, 0.35));
    for (const s of [-1, 1]) add(new THREE.ConeGeometry(0.038, 0.13, 5), '#a9bfca', c(0.9, 0.03 + s * 0.055, 0.05), E(0, 0, s * 0.75 + 0.35));
  }
  { // caixa de pesca: base, cantoneiras, tampa em dois níveis, alça e fechos
    const giro = ang + 0.3, giroE = E(0, giro, 0), m = (w, h, d, hex, x, y, z, r = 0.015) => add(caixa(w, h, d, r), hex, em(1.9, 0.45, y).add(V(x, 0, z).applyAxisAngle(V(0, 1, 0), giro)), giroE);
    m(0.56, 0.23, 0.36, '#2f7d8c', 0, 0.445, 0, 0.05);
    m(0.59, 0.05, 0.39, '#215a66', 0, 0.325, 0);
    m(0.6, 0.075, 0.4, '#f2b441', 0, 0.59, 0, 0.03);
    m(0.47, 0.035, 0.29, '#f7cc6d', 0, 0.642, 0);
    m(0.57, 0.014, 0.37, '#1a434d', 0, 0.555, 0, 0.005);
    for (const x of [-0.272, 0.272]) for (const z of [-0.172, 0.172]) m(0.042, 0.22, 0.042, '#e8e2d2', x, 0.445, z);
    for (const x of [-0.11, 0.11]) m(0.035, 0.07, 0.045, '#2d3c42', x, 0.69, 0);
    m(0.27, 0.035, 0.05, '#2d3c42', 0, 0.735, 0);
    for (const s of [-1, 1]) { for (const x of [-0.16, 0.16]) { m(0.065, 0.095, 0.022, '#e8e2d2', x, 0.545, s * 0.199, 0.008); m(0.028, 0.028, 0.012, '#56606a', x, 0.53, s * 0.213, 0.004); }
      m(0.15, 0.085, 0.012, '#fbf3e2', 0, 0.44, s * 0.183, 0.004); m(0.075, 0.028, 0.008, '#2f7d8c', -0.01, 0.44, s * 0.191, 0.003); m(0.028, 0.05, 0.008, '#2f7d8c', 0.038, 0.44, s * 0.191, 0.003); }
  }
  const poste = em(0.95, 0.82, 0.28);
  inteiro = [poste.x, 1.1, poste.z, -0.32]; // raio negativo: sólido no jogo, fora da foto
  add(cil(0.045, 0.06, 1.3), '#2d3c42', poste.clone().add(V(0, 0.65, 0)));
  add(new THREE.ConeGeometry(0.24, 0.18, 8), '#2d3c42', poste.clone().add(V(0, 1.65, 0)));
  for (const [r1, r2, h, y] of [[0.13, 0.15, 0.08, 0.04], [0.075, 0.09, 0.05, 0.11], [0.072, 0.072, 0.04, 0.72], [0.17, 0.12, 0.05, 1.28], [0.245, 0.245, 0.025, 1.565]]) add(cil(r1, r2, h, 10), '#3d5058', poste.clone().add(V(0, y, 0)));
  for (let i = 0; i < 4; i++) { const g = (i / 4) * 6.283 + 0.785; add(cil(0.012, 0.012, 0.27, 5), '#2d3c42', poste.clone().add(V(Math.cos(g) * 0.15, 1.43, Math.sin(g) * 0.15))); } // hastes do vidro
  add(new THREE.SphereGeometry(0.04, 8, 6), '#e9b949', poste.clone().add(V(0, 1.77, 0))); inteiro = [0, 0, 0, 0];
  const vidro = new THREE.Mesh(cil(0.15, 0.13, 0.26, 8), new THREE.MeshBasicMaterial({ color: '#fff0b0' }));
  vidro.position.copy(poste).add(V(0, 1.43, 0));
  grupo.add(vidro); inteiro = null;

  const vila = { add, solto, em, V, E, caixa, cil, bate, haste, G, giram, inteiro(v) { inteiro = v; if (v && v[3]) altos.push(v); }, passarelas: passarelas(mapa), grupo };
  rijo = true; erguerArmazem(vila, A, id); rijo = false; inteiro = [0, 0, 0, 0]; inteiro = null;

  etapa('paisagem');
  // ----- paisagem de cada região -----
  if (id === 'lago') {
    // celeiro, catavento, cerca, fardos, plantação e vaca
    const C = V(-4.6, 0, -11.2); bate(-5.3, -11.2, 1.4); bate(-3.9, -11.2, 1.4);
    add(caixa(3, 2, 2.4, 0.08), '#b4472f', C.clone().add(V(0, 1, 0)));
    for (const s of [-1, 1]) add(caixa(3.3, 0.14, 1.75), '#5b4a48', C.clone().add(V(0, 2.45, s * 0.66)), E(s * 0.65, 0, 0));
    add(caixa(2.9, 0.7, 0.7), '#b4472f', C.clone().add(V(0, 2.25, 0)));
    add(caixa(0.9, 1.2, 0.08), '#f4e3c0', C.clone().add(V(0, 0.6, 1.22)));
    for (const s of [-1, 1]) add(caixa(0.09, 1.45, 0.05), '#8c3524', C.clone().add(V(0, 0.6, 1.28)), E(0, 0, s * 0.62));
    const T = V(5.6, 0, -8.4); bate(5.6, -8.4, 0.75);
    for (const s of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) haste(T.clone().add(V(s[0], 0, s[1])), T.clone().add(V(0, 3.4, 0)), 0.07, 0.05, '#8a8f94');
    const roda = solto((a) => { a(cil(0.14, 0.14, 0.2), '#56606a', V(0, 0, 0), E(Math.PI / 2, 0, 0)); for (let i = 0; i < 10; i++) { const g = (i / 10) * 6.283; a(caixa(0.22, 0.72, 0.03, 0.01), i % 2 ? '#e9eef2' : '#d24b39', V(-Math.sin(g) * 0.55, Math.cos(g) * 0.55, 0), E(0, 0, g)); } });
    roda.position.copy(T).add(V(0, 3.45, 0.15)); giram.push((t) => { roda.rotation.z = t * 0.9; });
    for (const [a, b] of [[[-7.8, -5.5], [-5.6, 1]], [[3.4, 8.8], [8.4, 6]], [[6, -5.6], [8.2, 0.5]]]) {
      const de = V(a[0], 0, a[1]), ate = V(b[0], 0, b[1]), n = Math.round(de.distanceTo(ate) / 0.9);
      for (let i = 0; i <= n; i++) { const q = de.clone().lerp(ate, i / n); if (livre(q.x, q.z, 0.3)) { bate(q.x, q.z, 0.35); add(caixa(0.13, 0.75, 0.13), '#c79a63', q.setY(0.37)); } }
      for (const y of [0.35, 0.62]) haste(de.clone().setY(y), ate.clone().setY(y), 0.04, 0.04, '#d8ae76');
    }
    for (const [x, z] of [[-6.4, -7.6], [-5.6, -7.1], [-6, -7.3]]) { const y = x === -6 ? 1.0 : 0.42; add(cil(0.42, 0.42, 0.75, 16), '#e3bd55', V(x, y, z), E(0, 0.6, Math.PI / 2)); add(new THREE.TorusGeometry(0.43, 0.025, 6, 20), '#b98f34', V(x, y, z), E(0, 0.6 + 1.57, 0)); }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const x = 4.3 + i * 0.55 + rnd(-0.08, 0.08), z = 6.6 + j * 0.55; if (!livre(x, z, 0.6)) continue; add(cil(0.03, 0.045, 0.8, 5), '#6f9a35', V(x, 0.4, z)); elipse('#f2c94c', V(x + 0.08, 0.55, z), 0.07, 0.17, 0.07, G.bolinha); for (const s of [-1, 1]) add(G.bolinha, '#86b443', V(x + s * 0.14, 0.45, z), E(0, 0, s * 0.6), V(0.22, 0.03, 0.07)); }
    animais.vaca(-6.2, 4.2, 0.3); animais.vaca(-8.6, 5.6, 2.5, 0.92, '#8a4f2c'); bate(-6, -7.3, 0.9);
    animais.galinha(-3.6, -8.6, 0.6); animais.galinha(-4.6, -8.2, 2.4, '#efe3cf'); animais.galinha(-2.9, -9.3, -0.8, '#8a4b2a'); animais.garca(4.5, -2.6, 2.6, -0.05); animais.cachorro(A.porta.x + 1.7, A.porta.z + 0.2, A.a - 1.9);
    espalhar(34, (x, z) => (rnd() < 0.35 ? pinha(x, z, rnd(0.8, 1.15)) : redonda(x, z, rnd(0.75, 1.1), ['#4c9342', '#5ea64a', '#3f8439'])), { espaco: 1.9, folga: 2.2, z0: -22, z1: -12 });
    for (const [x, z, s] of [[-7.6, -2, 1], [7.4, 2.6, 0.95], [-7.4, 9, 1.05], [7.9, -5, 1], [8.8, 11, 1.1], [-2, -13.6, 1]]) if (livre(x, z)) redonda(x, z, s, ['#4c9342', '#5ea64a', '#d9a53a']);
    espalhar(16, (x, z) => moitaFlor(x, z, rnd(0.55, 0.85), ['#4f9a3d', '#5cab45'], ['#ff8fa3', '#ffd24d', '#ffffff']), { x0: -6.5, x1: 6.5, z0: -9, z1: 9, espaco: 1.2 });
    naBeira(16, juncos); naBeira(20, (x, z) => pedra(x, z, rnd(0.1, 0.3)), [-0.5, 0]);
    espalhar(260, (x, z) => tufo(x, z, rnd(0.6, 1), '#6c9f3c'), { folga: 0.9 });
    regias(5, 0.32, 0.52, false);
    ave('#ffb347', V(-3.5, 1.6, -5), 1.6); ave('#c9a4f0', V(3.5, 1.4, 5), 1.3);
  }

  if (id === 'jauru') {
    // cerrado: buritis, ipês, árvores tortas, pedras, rancho de palha e canoa
    const buriti = (x, z, s) => coqueiro(x, z, s, rnd(-0.2, 0.2), true);
    espalhar(26, (x, z) => buriti(x, z, rnd(0.8, 1.15)), { x0: -10, x1: 10, z0: -18, z1: 12, folga: 1.5, max: 3.6, espaco: 1.5 });
    const torta = inteira(1.9, 1.2, (x, z, s, folhas) => {
      bate(x, z, 0.35 * s);
      haste(V(x, 0, z), V(x + 0.35 * s, 0.9 * s, z), 0.2 * s, 0.15 * s, '#6f5138');
      haste(V(x + 0.35 * s, 0.9 * s, z), V(x - 0.1 * s, 1.8 * s, z + 0.1), 0.15 * s, 0.09 * s, '#6f5138');
      copa_(folhas, V(x - 0.1 * s, 2.16 * s, z), 1.4 * s, 0.85 * s, 1.2 * s, 12);
    });
    espalhar(34, (x, z) => torta(x, z, rnd(0.7, 1.1), rnd() < 0.14 ? ['#f7c531', '#ffd94a'] : ['#5f8f3a', '#739f42', '#4f7d34']), { x0: -12, x1: 12, z0: -23, z1: 15, folga: 2.4, espaco: 2 });
    for (let i = 0; i < 40; i++) { const x = rnd(-8, 8), z = rnd(-14, 9), d = mapa.d(x, z); if (d > -1 && d < 0.1 && !naDoca(mapa, x, z)) pedra(x, z, rnd(0.12, 0.45)); }
    // rancho de palha
    const R = V(-5.6, 0, 4.6); bate(-5.6, 4.6, 1.1);
    for (const [x, z] of [[-0.9, -0.7], [0.9, -0.7], [-0.9, 0.7], [0.9, 0.7]]) add(cil(0.08, 0.09, 1.5), '#6b4a2e', R.clone().add(V(x, 0.75, z)));
    add(new THREE.ConeGeometry(1.75, 0.95, 4), '#c9a352', R.clone().add(V(0, 1.95, 0)), E(0, Math.PI / 4, 0));
    add(caixa(0.9, 0.45, 0.5), '#8a5f3a', R.clone().add(V(0.1, 0.22, 0)));
    barco(-3.3, 0.2, 1.35, '#9a5b34', '#d9a86c');
    naBeira(12, juncos);
    espalhar(20, (x, z) => moitaFlor(x, z, rnd(0.5, 0.85), ['#6f9438', '#84a640'], rnd() < 0.4 ? ['#ffffff', '#c98be0'] : null), { x0: -8, x1: 8, z0: -10, z1: 11, espaco: 1.2 });
    espalhar(300, (x, z) => tufo(x, z, rnd(0.7, 1.3), um(['#a9a94a', '#8a9c3e'])), { folga: 1.1 });
    animais.pousado(-5.6, 2.42, 4.6, 0.4); animais.garca(-3.2, -3.4, 0.2, -0.08); animais.tartaruga(3.9, 4.6, 1.2); animais.capivara(-5.4, -3.2, 0.8, 0.3);
    ave('#2f7fd6', V(-2, 3.8, -8), 3.2, 0.26); ave('#f2b441', V(-2.8, 3.5, -7.4), 3.2, 0.24); ave('#ffffff', V(2.5, 1.8, 3), 1.6);
  }

  if (id === 'pantanal') {
    const ipe = inteira(2.6, 1.7, (x, z, s, flores) => {
      bate(x, z, 0.4 * s);
      haste(V(x, 0, z), V(x + 0.15, 1.7 * s, z), 0.22 * s, 0.14 * s, '#6d4c38');
      for (const [a, b, c] of [[-0.9, 2.5, 0], [0.9, 2.6, 0.2], [0, 3.0, -0.3], [0.2, 2.4, 0.8]]) {
        haste(V(x + 0.15, 1.6 * s, z), V(x + a * s, b * s, z + c * s), 0.09 * s, 0.05 * s, '#6d4c38');
        if (a === -0.9) copa_([flores[0]], V(x + 0.08 * s, 2.72 * s, z + 0.15 * s), 1.65 * s, 1.12 * s, 1.5 * s, 3); else for (let i = 0; i < 3; i++) rnd(); // uma copa só, com os sorteios de antes
        for (let i = 0; i < 20; i++) rnd(); // sorteios das antigas bolinhas de flor: sem eles o mapa muda de lugar
      }
      for (let i = 0; i < 22; i++) add(new THREE.CircleGeometry(0.08, 8), um(flores), V(x + rnd(-1.6, 1.6), 0.02, z + rnd(-1.2, 1.6)), E(-Math.PI / 2, 0, 0));
    });
    for (const [x, z, s, c] of [[-7.4, 2.2, 1.1, ['#f7c531', '#ffd94a', '#eaa91c']], [6.8, -7.6, 1.05, ['#e678a8', '#f59ac2', '#d45c93']], [7.6, 8.4, 0.95, ['#f7c531', '#ffd94a', '#eaa91c']], [-7.8, -12, 1.1, ['#f4eef0', '#ffffff', '#e8d8de']], [5.4, -14.5, 1.2, ['#f7c531', '#ffd94a', '#eaa91c']]]) ipe(x, z, s, c);
    espalhar(22, (x, z) => coqueiro(x, z, rnd(0.75, 1.1), rnd(-0.5, 0.5), true), { espaco: 1.8, folga: 1.6, z0: -22, z1: -9 });
    for (const [x, z, s] of [[7.4, -3.4, 0.9], [-7.6, 7.5, 1], [8.6, -1.6, 0.8], [-6, 9.6, 0.85]]) if (livre(x, z)) coqueiro(x, z, s, rnd(-0.6, 0.6), true);
    animais.capivara(-4.4, 4.6, 1, 0.5); animais.capivara(-5.3, 5.7, 0.62, 0.2); animais.capivara(5.6, -4.8, 0.85, 2.6);
    animais.tuiuiu(5.3, 3.4, 2.9); animais.garca(-3.4, -5.6, 0.4, -0.08); animais.garca(3.2, -8.2, 3.4, -0.08);
    barco(-4.3, -0.6, 1.9, '#3f7f9a', '#e9eef0', (a) => { a(caixa(0.3, 0.45, 0.3), '#2d3438', V(1.5, 0.3, 0)); a(caixa(0.34, 0.14, 0.34), '#e9663c', V(1.5, 0.58, 0)); });
    espalhar(14, (x, z) => moitaFlor(x, z, rnd(0.6, 0.9), ['#7c9c3e', '#8fae48'], null), { x0: -8, x1: 8, z0: -10, z1: 11, espaco: 1.3 });
    naBeira(26, juncos); naBeira(8, (x, z) => pedra(x, z, rnd(0.1, 0.22)), [-0.5, 0]);
    espalhar(380, (x, z) => tufo(x, z, rnd(0.8, 1.5), um(['#9aab48', '#b3ae52'])), { folga: 0.8 });
    regias(9, 0.42, 0.85, true);
    for (let i = 0; i < 4; i++) ave(i < 2 ? '#ffffff' : '#f29bb5', V(-2 + i * 0.6, 4 + i * 0.25, -8 - i * 0.5), 4.5, 0.28);
  }

  if (id === 'amazonia') {
    const gigante = inteira(3.4, 2.2, (x, z, s) => {
      bate(x, z, 0.75 * s);
      haste(V(x, 0, z), V(x, 3.4 * s, z), 0.42 * s, 0.3 * s, '#7b6150', add, 10);
      for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + rnd(0, 0.5); add(new THREE.ConeGeometry(0.22 * s, 1.5 * s, 4), '#6f5646', V(x + Math.cos(a) * 0.55 * s, 0.6 * s, z + Math.sin(a) * 0.55 * s), E(Math.sin(a) * 0.4, -a, -Math.cos(a) * 0.4), V(1.6, 1, 0.35)); }
      copa_(['#2f6b35', '#3b7c3d', '#285c30'], V(x, 3.75 * s, z), 2.35 * s, 1.15 * s, 2.05 * s, 63);
    });
    const samambaia = (x, z, s) => { for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + rnd(0, 0.4), d = V(Math.cos(a), rnd(0.35, 0.8), Math.sin(a)).normalize(); add(G.petala, um(['#3f8f44', '#55a44c', '#2f7a3a']), V(x, 0.1, z).addScaledVector(d, 0.45 * s), new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), d), V(0.55 * s, 0.03, 0.15 * s)); } };
    for (const [x, z, s] of [[-7.6, 1.6, 1.15], [7.2, -12.5, 1.2], [8, 6.4, 1.1], [-8.6, -13, 1.1]]) if (livre(x, z, 0.5)) gigante(x, z, s);
    espalhar(60, (x, z) => redonda(x, z, rnd(0.7, 1.1), ['#2f6b35', '#3b7c3d', '#285c30', '#4b8c42']), { espaco: 1.25, folga: 1.8, z0: -23, z1: -6 });
    espalhar(16, (x, z) => redonda(x, z, rnd(0.6, 0.9), ['#3b7c3d', '#285c30']), { espaco: 1.5, folga: 1.6, z0: 7, z1: 15 });
    espalhar(16, (x, z) => coqueiro(x, z, rnd(0.6, 0.9), rnd(-0.4, 0.4)), { x0: -8, x1: 8, z0: -10, z1: 10, folga: 1.4, espaco: 2.4 });
    espalhar(90, (x, z) => samambaia(x, z, rnd(0.6, 1.1)), { x0: -9, x1: 9, z0: -13, z1: 12, folga: 0.5 });
    // palafita
    const H = V(5.6, 0, -2.4); bate(5.6, -2.4, 1.4);
    for (const [x, z] of [[-1, -0.8], [1, -0.8], [-1, 0.8], [1, 0.8]]) add(cil(0.09, 0.1, 1.2), '#5d432d', H.clone().add(V(x, 0.5, z)));
    add(caixa(2.5, 0.16, 2.1), '#8a6440', H.clone().add(V(0, 1.1, 0)));
    add(caixa(1.9, 1.15, 1.5), '#a5774b', H.clone().add(V(0.15, 1.75, -0.1)));
    for (const s of [-1, 1]) add(caixa(2.45, 0.2, 1.2), '#c9a14e', H.clone().add(V(0.1, 2.58, s * 0.45 - 0.1)), E(s * 0.6, 0, 0));
    add(caixa(0.45, 0.8, 0.06), '#4f3522', H.clone().add(V(-0.2, 1.6, 0.68))); add(caixa(0.4, 0.4, 0.06), '#2c5c66', H.clone().add(V(0.6, 1.85, 0.68)));
    barco(-4.2, -1.4, 1.1, '#6e4a2c', '#9c7148');
    animais.pousado(4.75, 1.22, -1.45, 2.4, 'tucano'); animais.pousado(6.6, 2.86, -2.4, 2.2, 'azul'); animais.tartaruga(-3.4, 5.2, 0.6); animais.garca(-3.8, -5, 0.3, -0.08);
    for (const [x, z, a] of [[-2.6, -7.4, 0.4], [3.6, -0.6, -0.9]]) if (mapa.d(x, z) > 0) { add(cil(0.2, 0.24, 2.2), '#5f4632', V(x, NIVEL_AGUA + 0.04, z), E(0, a, Math.PI / 2 + 0.08)); for (const d of [-0.5, 0.4]) add(cil(0.05, 0.08, 0.5), '#5f4632', V(x + Math.cos(a) * d, 0.12, z - Math.sin(a) * d), E(0.3, 0, -0.4)); }
    naBeira(14, juncos); naBeira(30, (x, z) => samambaia(x, z, rnd(0.5, 0.8)), [-0.4, -0.05]);
    regias(7, 0.35, 1.0, true);
    ave('#e03c31', V(-2, 3.6, -7), 3, 0.24); ave('#2f7fd6', V(-1, 3.9, -7.5), 3, 0.24); ave('#8fe0ff', V(3, 1.3, 3), 1.2);
  }

  if (id === 'litoral') {
    for (const [x, z, s, i] of [[-6.4, 6.6, 1.2, 1.3], [6.6, 5.4, 1.1, -1.2], [-7.6, 10, 1, 0.7], [7.8, 10.5, 1.25, -0.8], [5.2, 12.5, 0.9, -0.6], [-4.6, 12.8, 1, 0.9]]) if (livre(x, z)) coqueiro(x, z, s, i);
    // farol sobre pedras
    const F = V(-5.6, 0, -8.6);
    for (let i = 0; i < 16; i++) pedra(F.x + rnd(-1.6, 1.6), F.z + rnd(-1.1, 1.1), rnd(0.4, 0.95), rnd(-0.1, 0.25));
    for (let i = 0; i < 5; i++) add(cil(0.62 - i * 0.07, 0.69 - i * 0.07, 0.7, 20), i % 2 ? '#d8432f' : '#f8f3e8', F.clone().add(V(0, 0.8 + i * 0.7, 0)));
    add(cil(0.52, 0.52, 0.12, 20), '#2d3c42', F.clone().add(V(0, 4.0, 0)));
    add(cil(0.27, 0.27, 0.45, 12), '#ffe58a', F.clone().add(V(0, 4.3, 0)));
    add(new THREE.ConeGeometry(0.45, 0.45, 16), '#d8432f', F.clone().add(V(0, 4.75, 0)));
    for (let i = 0; i < 22; i++) pedra(rnd(5.2, 8.8), rnd(-9.5, -5.5), rnd(0.25, 0.75), rnd(-0.15, 0.2));
    // as duas ilhas e a ponta do cabo: coqueiros, pedras na beira e moitas
    for (const [x, z, s_, i] of [[-20.4, -11.2, 1.15, -0.9], [-15.6, -13.4, 1, 0.8], [-20, -14.2, 0.85, -0.5], [3.6, -25.8, 1.2, -0.8], [8.6, -23.8, 0.95, 0.9], [8, -27, 0.85, 0.5], [21.6, -13.6, 1.1, -0.7], [24, -7.5, 1, 0.9], [24.6, 1.5, 1.2, 0.8], [21.8, 4.8, 0.9, -0.9]]) if (livre(x, z, 0.6)) coqueiro(x, z, s_, i);
    for (const [x0, z0, rx, rz] of [[-18, -12, 5.6, 4.6], [6, -25, 5.2, 4], [20.5, -14, 3, 3]]) {
      for (let i = 0; i < 16; i++) { const a = rnd(0, 6.283), x = x0 + Math.cos(a) * rx * rnd(0.92, 1.1), z = z0 + Math.sin(a) * rz * rnd(0.92, 1.1); if (!naDoca(mapa, x, z, 0.8) && mapa.d(x, z) > -0.5) pedra(x, z, rnd(0.2, 0.6), rnd(-0.15, 0.05)); }
      espalhar(9, (x, z) => (rnd() < 0.6 ? moitaFlor(x, z, rnd(0.55, 0.85), ['#4f9a3d', '#3f8a45'], ['#e8436f', '#ffd24d']) : tufo(x, z, rnd(0.9, 1.4), '#8aa84a')), { x0: x0 - rx, x1: x0 + rx, z0: z0 - rz, z1: z0 + rz, folga: 1, espaco: 1.2 });
    }
    // rochedos no mar aberto, com coroa de mato
    for (const [x, z, k] of [[-27, -27, 1.5], [-9, -36, 1.2], [27, -30, 1.7], [17.5, -34, 0.9], [-28.5, -3, 1.1]]) for (let i = 0; i < 9; i++) { const q = i ? rnd(0.35, 0.8) : 1.15; pedra(x + (i ? rnd(-1.6, 1.6) : 0) * k, z + (i ? rnd(-1.1, 1.1) : 0) * k, q * k, i ? rnd(-0.2, 0.15) : 0.25 * k); if (i === 1 || i === 2) tufo(x + rnd(-0.3, 0.3), z, k * 0.9, '#7f9a46'); }
    // barco antigo encalhado entre as ilhas
    const casco = solto((a) => {
      for (const s_ of [-1, 1]) { for (let i = 0; i < 4; i++) a(caixa(3.4 - i * 0.12, 0.2, 0.09, 0.03), i % 2 ? '#7a5336' : '#8a6140', V(0, i * 0.21, s_ * (0.62 + i * 0.07)), E(s_ * 0.22, 0, 0)); a(caixa(1.05, 0.2, 0.09, 0.03), '#6b4730', V(2.05, 0.6, s_ * 0.46), E(s_ * 0.2, s_ * 0.5, 0)); }
      a(caixa(3.4, 0.1, 1.25, 0.04), '#5d3f2a', V(0, -0.05, 0)); a(caixa(0.16, 0.85, 1.5, 0.05), '#6b4730', V(-1.75, 0.35, 0));
      for (const x of [-0.9, 0.3, 1.2]) a(caixa(0.14, 0.1, 1.55), '#4f3524', V(x, 0.66, 0));
      a(cil(0.07, 0.1, 2.3), '#5d3f2a', V(0.1, 1.5, 0), E(0.12, 0, 0.28)); a(cil(0.04, 0.04, 1.3), '#5d3f2a', V(-0.15, 2.2, 0.08), E(1.57, 0, 0.2));
      a(caixa(0.7, 0.45, 0.04, 0.02), '#e8dcc0', V(-0.2, 1.93, 0.1), E(0.1, 0, 0.3));
    });
    if (!mudo) for (const u of [-1.2, 0, 1.2]) boiam.push([-6.5 + Math.cos(0.55) * u, -27 - Math.sin(0.55) * u, 0.85]); // o casco encalhado
    casco.position.set(-6.5, NIVEL_AGUA + 0.1, -27); casco.rotation.set(0.1, 0.55, -0.16); flutuam.push({ m: casco, y: NIVEL_AGUA + 0.1, amp: 0.02 });
    // jangada com vela
    const j = solto((a) => {
      for (let i = -2; i <= 2; i++) a(cil(0.13, 0.13, 2.1 - Math.abs(i) * 0.15), i % 2 ? '#b98a55' : '#a87945', V(0, 0, i * 0.24), E(0, 0, Math.PI / 2));
      a(cil(0.045, 0.055, 2.5), '#6f4c30', V(-0.2, 1.2, 0));
      const v = new THREE.BufferGeometry();
      v.setAttribute('position', new THREE.Float32BufferAttribute([-0.18, 2.4, 0, -0.18, 0.45, 0, 1.15, 0.55, 0.15], 3));
      v.computeVertexNormals();
      a(v, '#fbf4e4', V(0, 0, 0)); a(cil(0.025, 0.025, 1.35), '#6f4c30', V(0.48, 0.5, 0.07), E(0, -0.11, Math.PI / 2 - 0.07));
    });
    if (!mudo) for (const u of [-0.6, 0.6]) boiam.push([3.8 + Math.cos(0.5) * u, -5.6 - Math.sin(0.5) * u, 0.75]); // a jangada
    j.position.set(3.8, NIVEL_AGUA + 0.1, -5.6); j.rotation.y = 0.5; flutuam.push({ m: j, y: NIVEL_AGUA + 0.1, amp: 0.05 });
    // guarda-sol, toalha, conchas e estrelas
    const g = V(-4.2, 0, 8);
    add(cil(0.04, 0.04, 1.8), '#e9e2d2', g.clone().add(V(0, 0.9, 0)));
    for (let i = 0; i < 8; i++) add(new THREE.ConeGeometry(1.2, 0.5, 6, 1, true, (i / 8) * 6.283, 0.786), i % 2 ? '#f8f3e8' : '#2f8fa3', g.clone().add(V(0, 1.85, 0)));
    add(caixa(1.3, 0.05, 0.8), '#e9663c', g.clone().add(V(1.3, 0.03, 0.6)), E(0, 0.4, 0));
    espalhar(46, (x, z) => elipse(um(['#fff4e6', '#f5c1b0', '#e8d8c0']), V(x, 0.04, z), 0.11, 0.05, 0.09, G.bolinha), { folga: 0.3, z0: 2, z1: 13 });
    espalhar(9, (x, z) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; add(new THREE.ConeGeometry(0.07, 0.28, 5), '#ee7d3b', V(x + Math.cos(a) * 0.12, 0.04, z + Math.sin(a) * 0.12), E(0, -a, -Math.PI / 2), V(0.6, 1, 1)); } }, { folga: 0.3, x0: -6, x1: 6, z0: 3, z1: 10 });
    espalhar(46, (x, z) => (rnd() < 0.5 ? moitaFlor(x, z, rnd(0.7, 1.1), ['#4f9a3d', '#3f8a45'], ['#e8436f', '#ffd24d']) : tufo(x, z, 1.6, '#8aa84a')), { z0: 10, z1: 18, folga: 3 });
    espalhar(40, (x, z) => tufo(x, z, rnd(0.7, 1.2), '#a9b463'), { folga: 3.2, z0: 5, z1: 12 });
    for (let i = 0; i < 4; i++) ave('#ffffff', V(-1 + i, 3.6 + i * 0.3, -7 - i), 3.5, 0.26);
    for (const [x, z] of [[-18, -12], [6, -24]]) ave('#ffffff', V(x, 4.2, z), 3, 0.24);
  }

  etapa('plantas do mapa');
  // ----- o resto do mapa: lugares para descobrir andando -----
  const portas = [];
  const cabana = (x, z, a, parede, telha) => {
    if (!livre(x, z, 1.4)) return;
    portas.push([x + Math.sin(a) * 2.3, z + Math.cos(a) * 2.3]);
    bate(x, z, 1.55); inteiro = [x, 1.4, z, 1.9];
    const q = new THREE.Quaternion().setFromEuler(E(0, a, 0)), em3 = (i, j, k) => V(i, j, k).applyQuaternion(q).add(V(x, 0, z));
    add(caixa(2.3, 1.5, 1.9, 0.08), parede, em3(0, 0.75, 0), q);
    add(caixa(2.5, 0.16, 2.1, 0.05), '#8a6a48', em3(0, 0.08, 0), q);
    for (const s_ of [-1, 1]) add(caixa(2.75, 0.16, 1.5), telha, em3(0, 1.92, s_ * 0.58), q.clone().multiply(new THREE.Quaternion().setFromEuler(E(s_ * 0.62, 0, 0))));
    add(caixa(2.2, 0.6, 0.6), parede, em3(0, 1.75, 0), q);
    add(caixa(0.55, 1.0, 0.08), '#5d3f28', em3(-0.45, 0.6, 0.96), q); add(caixa(0.55, 0.5, 0.08), '#bfe3df', em3(0.5, 0.9, 0.96), q);
    add(caixa(0.65, 0.08, 0.14), '#f4e3c0', em3(0.5, 0.62, 0.99), q);
    add(caixa(0.3, 0.8, 0.3), '#9a8f86', em3(0.75, 2.4, -0.4), q); inteiro = null;
  };
  const acampamento = (x, z, pano) => {
    if (!livre(x, z, 1.8)) return;
    portas.push([x + 1, z + 2.4]);
    bate(x, z, 1.1); bate(x + 2, z + 0.6, 0.45);
    add(new THREE.CylinderGeometry(1.25, 1.25, 2.1, 3), pano, V(x, 0.62, z), E(Math.PI / 2, Math.PI, 0), V(1, 1, 0.95));
    add(new THREE.CircleGeometry(0.55, 3), '#4a3a30', V(x, 0.45, z + 1.07), E(0, 0, Math.PI / 2));
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; pedra(x + 2 + Math.cos(a) * 0.42, z + 0.6 + Math.sin(a) * 0.42, 0.14, 0.05); }
    for (const a of [0.3, 1.5, 2.6]) add(cil(0.06, 0.06, 0.75, 6), '#6d4a30', V(x + 2, 0.12, z + 0.6), E(0, a, Math.PI / 2 - 0.15));
    add(new THREE.ConeGeometry(0.2, 0.5, 7), '#f08a2c', V(x + 2, 0.36, z + 0.6)); add(new THREE.ConeGeometry(0.11, 0.32, 7), '#ffd447', V(x + 2, 0.33, z + 0.68));
    for (const [a, b] of [[1.1, 1.6], [3, 1.3]]) { add(cil(0.19, 0.19, 0.9, 10), '#8a5f3a', V(x + a, 0.19, z + b), E(0, a, Math.PI / 2)); bate(x + a, z + b, 0.35); }
  };
  const caido = (x, z) => { const a = rnd(0, 3.1); bate(x, z, 0.6); add(cil(0.2, 0.25, 1.9, 9), '#7a5a3e', V(x, 0.2, z), E(0, a, Math.PI / 2)); add(cil(0.17, 0.17, 0.03, 9), '#d8b27c', V(x + Math.cos(a) * 0.96, 0.2, z - Math.sin(a) * 0.96), E(0, a, Math.PI / 2)); elipse('#7fae4d', V(x, 0.38, z), 0.3, 0.07, 0.16); };
  const cogumelos = (x, z) => { for (let i = 0; i < 3; i++) { const a = x + rnd(-0.25, 0.25), b = z + rnd(-0.25, 0.25), h = rnd(0.12, 0.24); add(cil(0.035, 0.05, h, 7), '#f4ead6', V(a, h / 2, b)); add(new THREE.SphereGeometry(0.11, 10, 6, 0, 6.283, 0, 1.57), '#d9503f', V(a, h, b)); } };
  // só fora da área central, que já é cheia
  const longe_ = (fn) => (x, z) => { if (Math.abs(x) > 8.5 || z < -13 || z > 10) fn(x, z); };
  const TUDO = { x0: -X.x, x1: X.x, z0: X.z0, z1: X.z1 + 10 }, vezes = (larg * comp) / 2904; // mapa maior, mais mata
  const erguer = (arvore) => povoar(id, { arvore, mapa, add, caixa, cil, V, E, G, bate, rnd, um, animais, solidos, reservas, portas, marcar: (v) => { inteiro = v; if (v) altos.push(v); } });
  const plano_ = {
    lago: () => {
      cabana(-13, -3, 0.4, '#f1dfbd', '#a8543c'); cabana(15.5, 5.5, -0.35, '#dfe6dc', '#4f7480'); cabana(20, 1.5, -0.6, '#f0d6b0', '#8a5a3a'); cabana(21.5, 12, -0.5, '#e6ddc6', '#5f7f4a'); cabana(-26, 1, 0.5, '#e9d3b4', '#a8543c'); acampamento(-13, 23, '#e0813c'); acampamento(11.5, -32, '#3f8a99'); acampamento(26, 24, '#c9a24c');
      erguer((x, z) => (rnd() < 0.4 ? pinha(x, z, rnd(0.8, 1.2)) : redonda(x, z, rnd(0.75, 1.15), ['#4c9342', '#5ea64a', '#3f8439'])));
      espalhar(Math.round(95 * vezes), longe_((x, z) => (rnd() < 0.4 ? pinha(x, z, rnd(0.8, 1.2)) : redonda(x, z, rnd(0.75, 1.15), ['#4c9342', '#5ea64a', '#3f8439']))), { ...TUDO, espaco: 2.4, folga: 2 });
      espalhar(45, longe_((x, z) => moitaFlor(x, z, rnd(0.55, 0.9), ['#4f9a3d', '#5cab45'], ['#ff8fa3', '#ffd24d', '#ffffff'])), { ...TUDO, espaco: 2, folga: 1.3 });
    },
    jauru: () => {
      cabana(-12.5, 2, 0.5, '#e3c79a', '#8f6a3e'); acampamento(13.5, -8, '#c9a24c'); acampamento(-8, 14, '#4f8f6a');
      const torta2 = inteira(1.9, 1.2, (x, z, s, folhas) => { bate(x, z, 0.35 * s); haste(V(x, 0, z), V(x + 0.35 * s, 0.9 * s, z), 0.2 * s, 0.15 * s, '#6f5138'); haste(V(x + 0.35 * s, 0.9 * s, z), V(x - 0.1 * s, 1.8 * s, z + 0.1), 0.15 * s, 0.09 * s, '#6f5138'); copa_(folhas, V(x - 0.1 * s, 2.16 * s, z), 1.4 * s, 0.85 * s, 1.2 * s, 12); });
      erguer((x, z) => torta2(x, z, rnd(0.75, 1.2), rnd() < 0.16 ? ['#f7c531', '#ffd94a'] : ['#5f8f3a', '#739f42', '#4f7d34']));
      espalhar(85, longe_((x, z) => torta2(x, z, rnd(0.75, 1.2), rnd() < 0.16 ? ['#f7c531', '#ffd94a'] : ['#5f8f3a', '#739f42', '#4f7d34'])), { ...TUDO, espaco: 2.5, folga: 2.4 });
      espalhar(28, longe_((x, z) => coqueiro(x, z, rnd(0.8, 1.2), rnd(-0.2, 0.2), true)), { ...TUDO, folga: 1.4, max: 4, espaco: 2 });
      espalhar(40, longe_((x, z) => { const s = rnd(0.35, 0.95); bate(x, z, s); pedra(x, z, s, 0.1); }), { ...TUDO, espaco: 2, folga: 1.3 });
    },
    pantanal: () => {
      cabana(-14, 5, 0.4, '#d9c7a0', '#7a5a42'); cabana(13, 11, -0.4, '#c8d6cc', '#8f4f3c'); acampamento(11, -12, '#d98f3a');
      erguer((x, z) => (rnd() < 0.5 ? coqueiro(x, z, rnd(0.8, 1.2), rnd(-0.5, 0.5), true) : redonda(x, z, rnd(0.8, 1.15), ['#7c9c3e', '#6b8c38', '#8fae48'])));
      espalhar(55, longe_((x, z) => coqueiro(x, z, rnd(0.8, 1.2), rnd(-0.5, 0.5), true)), { ...TUDO, espaco: 2.6, folga: 1.6 });
      espalhar(40, longe_((x, z) => redonda(x, z, rnd(0.8, 1.15), rnd() < 0.25 ? ['#e678a8', '#f59ac2'] : ['#7c9c3e', '#6b8c38', '#8fae48'])), { ...TUDO, espaco: 2.8, folga: 2.2 });
      espalhar(35, longe_((x, z) => moitaFlor(x, z, rnd(0.6, 0.95), ['#7c9c3e', '#8fae48'], null)), { ...TUDO, espaco: 2, folga: 1.2 });
      for (const [x, z, a] of [[-9.6, -8, 0.6], [6.4, 6.4, 2.4], [-3, -19, 0.2]]) if (livre(x, z, 0.5)) animais.jacare(x, z, a);
    },
    amazonia: () => {
      cabana(-14, 1, 0.5, '#a5774b', '#c9a14e'); cabana(12.5, 2, -0.3, '#b98a5c', '#8f7a3e'); acampamento(3, -17, '#c9682f');
      erguer((x, z) => redonda(x, z, rnd(0.85, 1.3), ['#2f6b35', '#3b7c3d', '#285c30', '#4b8c42']));
      espalhar(68, longe_((x, z) => redonda(x, z, rnd(0.85, 1.3), ['#2f6b35', '#3b7c3d', '#285c30', '#4b8c42'])), { ...TUDO, espaco: 2.6, folga: 2.2 });
      espalhar(38, longe_((x, z) => coqueiro(x, z, rnd(0.7, 1), rnd(-0.4, 0.4))), { ...TUDO, espaco: 2.4, folga: 1.4 });
      espalhar(26, longe_(cogumelos), { ...TUDO, folga: 1 });
    },
    litoral: () => {
      cabana(-12, 13, 0.4, '#e9f0ea', '#3f8fa3'); cabana(12, 13.5, -0.4, '#f6d9b8', '#d9603f'); acampamento(0.5, 17, '#e8b53a');
      cabana(23.6, -1, -1.35, '#f2e3c4', '#3f8fa3'); cabana(-24, 16, 0.5, '#dcebe4', '#d9603f'); cabana(24, 18, -0.6, '#f6d9b8', '#2f7d8c'); acampamento(-19.5, -12.5, '#d8432f');
      erguer((x, z) => coqueiro(x, z, rnd(0.85, 1.2), rnd(-1.1, 1.1)));
      for (const [x, z, c] of [[-10, 7.5, '#e8436f'], [9.5, 7.8, '#f2b441'], [3.4, 9.8, '#57ad63'], [-15.5, 8.5, '#2f8fa3'], [16, 9, '#e9663c']]) if (livre(x, z, 0.8)) {
        bate(x, z, 0.3); add(cil(0.04, 0.04, 1.8), '#e9e2d2', V(x, 0.9, z)); for (let i = 0; i < 8; i++) add(new THREE.ConeGeometry(1.15, 0.5, 6, 1, true, (i / 8) * 6.283, 0.786), i % 2 ? '#f8f3e8' : c, V(x, 1.85, z)); add(caixa(1.3, 0.05, 0.8), c, V(x + 1.2, 0.03, z + 0.5), E(0, rnd(-0.5, 0.5), 0));
      }
      espalhar(40, longe_((x, z) => coqueiro(x, z, rnd(0.85, 1.2), rnd(-1.1, 1.1))), { ...TUDO, z0: 7, espaco: 4, folga: 4.5 });
      espalhar(55, longe_((x, z) => moitaFlor(x, z, rnd(0.7, 1.1), ['#4f9a3d', '#3f8a45'], ['#e8436f', '#ffd24d'])), { ...TUDO, z0: 10, espaco: 2, folga: 4 });
    },
  };
  plano_[id]();
  etapa('rancho e lagoas');
  // ----- o rancho do Jauru -----
  const rancho = id === 'jauru' ? criarRancho() : null;
  if (rancho) {
    for (const [x, z, r] of rancho.solidos) bate(x, z, r);
    portas.push(rancho.porta); grupo.add(rancho.grupo);
    // o portal com o nome do rancho, entre o rio e o terreiro
    const placa_ = criarPlacaRancho(), px = 16.2, pz = 2.2, giro = 0.2; placa_.grupo.position.set(px, 0, pz); placa_.grupo.rotation.y = giro; grupo.add(placa_.grupo);
    for (const [x, z, r] of placa_.solidos) bate(px + x * Math.cos(giro) + z * Math.sin(giro), pz - x * Math.sin(giro) + z * Math.cos(giro), r);
    for (const [x, z, s, i] of [[13, -5, 1.15, 0.3], [25.5, -3.5, 1.3, -0.25], [22.5, -6.5, 1, 0.2], [16.5, -6, 0.9, -0.3], [26.5, 2.5, 1, 0.4]]) coqueiro(x, z, s, i, true);
  }
  // ----- vida nas lagoas dos fundos -----
  const LAGOAS = { jauru: [[-21, -10, 5.4, 7.2], [22, -23, 6.6, 5.6], [21, 23, 7.2, 5.4]], pantanal: [[-21, -15, 7.2, 6], [-21, 18, 6.2, 5.2], [21, -23, 7.4, 6.2]], amazonia: [[21, -28, 7, 6], [-23, -16, 5.8, 6.8], [14, 22, 8, 5.6]] }[id] || [];
  LAGOAS.forEach(([cx, cz, rx, rz], n) => {
    const sorteia = () => { const a = rnd(0, 6.283), q = rnd(0.45, 1.05); return [cx + Math.cos(a) * rx * q, cz + Math.sin(a) * rz * q]; };
    for (let c = 0, t = 0; c < (id === 'jauru' ? 3 : 7) && t < 300; t++) { const [x, z] = sorteia(), r = rnd(0.34, 0.7); if (mapa.d(x, z) > r && mapa.d(x, z) < r + 1.4 && !naDoca(mapa, x, z, 1)) { regia(x, z, r, c % 3 === 0, id === 'amazonia'); c++; } }
    for (let c = 0, t = 0; c < 14 && t < 500; t++) { const [x, z] = sorteia(), d = mapa.d(x, z); if (d > -0.45 && d < 0.1 && !naDoca(mapa, x, z, 0.6)) { (c % 3 ? juncos : (a, b) => pedra(a, b, rnd(0.15, 0.4)))(x, z); c++; } }
    if (id === 'jauru') { animais.capivara(cx - rx, cz + 1, 0.9, 0.3 + n); animais.garca(cx + rx * 0.7, cz, 0.4 * n, -0.08); }
    if (id === 'pantanal') { if (n === 0) animais.tuiuiu(cx + rx, cz + 2, 3.4); if (n === 2) { animais.jacare(cx - rx - 0.6, cz + 1, 0.7); animais.capivara(cx + 2, cz + rz + 0.8, 0.85, 1.2); } animais.garca(cx + 1, cz - rz * 0.8, 1.2 + n, -0.08); }
    if (id === 'amazonia') animais.garca(cx - rx * 0.7, cz, 0.6 + n, -0.08);
    if (n === 1) barco(cx + 1.4, cz + 1.2, 0.8 * n + 0.4, id === 'amazonia' ? '#6e4a2c' : '#9a5b34', '#d9a86c');
    ave(id === 'amazonia' ? '#2f7fd6' : '#ffffff', V(cx, 3.6, cz), 3, 0.24);
  });
  const CAMPO = { lago: ['#ffffff', '#ffd24d', '#ff8fa3', '#b58be6'], jauru: ['#f7c531', '#ffffff', '#c98be0'], pantanal: ['#f59ac2', '#ffd94a', '#ffffff'], amazonia: ['#e8436f', '#f2a02c', '#c98be0'], litoral: ['#e8436f', '#ffffff'] }[id];
  espalhar(Math.round(id === 'litoral' ? 14 : 46 * vezes), (x, z) => canteiro(x, z, CAMPO, Math.round(rnd(3, 6))), { ...TUDO, folga: id === 'litoral' ? 4 : 1, espaco: 1.5 });
  espalhar(Math.round(110 * vezes), miudeza, { ...TUDO, folga: 0.7 });
  if (id === 'litoral') { animais.caranguejo(-4.2, 5.6); animais.caranguejo(6.8, 6.4); animais.tartaruga(-7.4, 6.6, 1.9, 1.3); }
  espalhar(14, longe_(caido), { ...TUDO, espaco: 4, folga: 1.2 });
  if (id !== 'litoral') espalhar(14, longe_(cogumelos), { ...TUDO, folga: 1.2 });
  espalhar(Math.round(420 * vezes), longe_((x, z) => tufo(x, z, rnd(0.7, 1.2), { lago: '#6c9f3c', jauru: '#a9a94a', pantanal: '#9aab48', amazonia: '#3f7a3c', litoral: '#a9b463' }[id])), { ...TUDO, folga: id === 'litoral' ? 3 : 0.9 });
  if (!mapa.mar) for (let i = 0, c = 0; i < 6000 && c < 46 * vezes; i++) { const x = rnd(-X.x, X.x), z = rnd(X.z0, X.z1), d = mapa.d(x, z); if (d > -0.45 && d < 0.1 && !naDoca(mapa, x, z, 0.5)) longe_((a, b) => { (rnd() < 0.7 ? juncos : (e, g) => pedra(e, g, rnd(0.12, 0.35)))(a, b); c++; })(x, z); }

  etapa('trilhas');
  // ----- trilhas de terra: ligam o trapiche às pontes, decks e cabanas -----
  etapa('caminho'); let caminho = criarCaminho(mapa, solidos); etapa('paisagem'); const trilhas = [], sai = passarelas(mapa)[0];
  const alvos = [...passarelas(mapa).slice(1).flatMap((t) => (t.tipo === 'ponte' ? [[t.ax, t.az], [t.bx, t.bz]] : [[t.ax, t.az]])), ...portas, [A.porta.x, A.porta.z]];
  for (const [x, z] of alvos) { const r = caminho.rota({ x: sai.bx, z: sai.bz }, { x, z }); if (r) trilhas.push([[sai.bx, sai.bz], ...r]); }
  const terra = new Float32Array(p.count).fill(9);
  for (const t of trilhas) for (let k = 0; k < t.length - 1; k++) {
    const [ax, az] = t[k], [bx, bz] = t[k + 1], dx = bx - ax, dz = bz - az, q = dx * dx + dz * dz || 1;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - 1.5 + larg / 2) / 0.25)), i1 = Math.min(nx, Math.ceil((Math.max(ax, bx) + 1.5 + larg / 2) / 0.25));
    const j0 = Math.max(0, Math.floor((Math.min(az, bz) - 1.5 - meioZ + comp / 2) / 0.25)), j1 = Math.min(nz, Math.ceil((Math.max(az, bz) + 1.5 - meioZ + comp / 2) / 0.25));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = (j + FAIXA) * LX + i + FAIXA, x = p.getX(c), z = p.getZ(c), u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / q)); terra[c] = Math.min(terra[c], Math.hypot(x - ax - dx * u, z - az - dz * u)); }
  }
  terreno.setAttribute('trilha', new THREE.BufferAttribute(terra, 1));
  etapa('enfeites e mata');
  // ----- lampiões: na porta do armazém e ao longo das trilhas -----
  const lampioes = postos.map((p) => ({ x: p.x, y: p.y, z: p.z }));
  { const livre = (x, z) => mapa.d(x, z) < -0.7 && !naDoca(mapa, x, z, 0.4) && !(rancho && noTerreiro(x, z)) && !solidos.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2] + 0.35);
    const em_ = (x, z) => { lampioes.push({ x, y: 1.15, z, poste: 1.15 }); bate(x, z, 0.1); };
    let n = 0;
    for (const s of [-1.5, 1.5]) if (livre(A.porta.x + s, A.porta.z)) em_(A.porta.x + s, A.porta.z);
    for (const t of trilhas) { let falta = 3.5; for (let k = 0; k < t.length - 1 && n < 14; k++) {
      const [ax, az] = t[k], [bx, bz] = t[k + 1], L = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / L, uz = (bz - az) / L;
      while (falta < L && n < 14) { const lado = n % 2 ? 1 : -1; let posto = false;
        for (const s of [lado, -lado]) { const x = ax + ux * falta - uz * 1.15 * s, z = az + uz * falta + ux * 1.15 * s;
          if (livre(x, z) && !lampioes.some((q) => Math.hypot(q.x - x, q.z - z) < 4.5)) { em_(x, z); n++; posto = true; break; } }
        falta += posto ? 6.5 : 1; }
      falta -= L; } } }
  // ilhas e margens que ficaram no escuro: um lampião perto da água onde não há outro por perto
  { const X_ = extensao(mapa), livre = (x, z) => { const d = mapa.d(x, z); return d < -0.9 && d > -2.6 && !naDoca(mapa, x, z, 0.6) && !(rancho && noTerreiro(x, z)) && !solidos.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2] + 0.45); };
    let n = 0;
    for (let z = X_.z0 + 1.5; z < X_.z1 - 1 && n < 26; z += 1.3) for (let x = -X_.x + 1.5; x < X_.x - 1 && n < 26; x += 1.3)
      if (livre(x, z) && !lampioes.some((q) => Math.hypot(q.x - x, q.z - z) < 8.5) && !(rancho && rancho.luzes.some((q) => Math.hypot(q.x - x, q.z - z) < 5))) { lampioes.push({ x, y: 1.15, z, poste: 1.15 }); bate(x, z, 0.1); n++; } }
  const lamparinas = criarLampioes(lampioes); grupo.add(lamparinas);
  const luzes = [...lampioes.map((l) => ({ x: l.x, z: l.z, r: l.poste ? 3.4 : 2.8, f: 0.75 })), ...(rancho ? rancho.luzes : [])];
  // chão mais escuro ao pé de árvores e construções
  { const oc = new Float32Array(p.count).fill(1); if (FX) { const marca = (cx, cz, R, f) => { const i0 = xs.findIndex((x) => x > cx - R), j0 = zs.findIndex((z) => z > cz - R); if (i0 < 0 || j0 < 0) return; for (let j = j0; j < zs.length && zs[j] < cz + R; j++) for (let i = i0; i < LX && xs[i] < cx + R; i++) { const d = Math.hypot(xs[i] - cx, zs[j] - cz) / R; if (d < 1) { const u = 1 - d * d; oc[j * LX + i] *= 1 - f * FX * u * u; } } };
      for (const [x, z, r] of solidos) marca(x, z, r * 2 + 0.55, 0.55); for (const [x, , z, r] of altos) if (r > 0.5) marca(x, z, r * 1.25, 0.34); }
    terreno.setAttribute('oc', new THREE.BufferAttribute(oc, 1)); }
  // debaixo da água opaca não há o que ver
  retalhar(terreno, materialChao(paleta, areia, molhada, leito, margem), (c) => dist[c] < 0.9, (c) => dist[c] < -4 && terra[c] > 1.6 && longeDe(p.getX(c), p.getZ(c)) <= 0, (m) => { m.receiveShadow = true; m.renderOrder = 1; }); // depois das peças: o chão tapado por elas nem é pintado

  // capim espalhado em manchas, longe da trilha e da areia
  if (id !== 'litoral') {
    let sc = 31; const rc = () => (sc = (sc * 16807) % 2147483647) / 2147483647; quieta = true; inteiro = [0, 0, 0, 0];
    for (let z = X.z0; z < X.z1 + 4; z += 0.72) for (let x = -X.x; x < X.x; x += 0.72) {
      const a = x + (rc() - 0.5) * 0.7, b = z + (rc() - 0.5) * 0.7, mancha = Math.sin(a * 0.9 + Math.sin(b * 0.7) * 1.6) + Math.sin(b * 1.1 + a * 0.35), i = Math.round((a + larg / 2) / 0.25) + FAIXA, j = Math.round((b - meioZ + comp / 2) / 0.25) + FAIXA, c = j * LX + i, k = rc();
      if (mancha < -0.95 + k * 1.1 || dist[c] > -margem - 0.35 || terra[c] < 0.75 || (rancho && noTerreiro(a, b)) || solidos.some((q) => Math.hypot(q[0] - a, q[1] - b) < q[2])) continue;
      const t = 1.0 + rc() * 0.9; repetir(G.tufos[Math.floor(rc() * 2.99)], `#${paleta[Math.floor(rc() * 2.99)].clone().multiplyScalar(0.92 + rc() * 0.14).getHexString()}`, V(a, 0, b), rc() * 6.283, V(t, t * (0.8 + rc() * 0.5), t), false);
    }
    quieta = false; inteiro = null;
  }

  // mata em volta do mapa: árvores leves, só de cenário
  const MATO = { lago: ['#4c9342', '#5ea64a', '#3f8439', '#d9a53a'], jauru: ['#5f8f3a', '#739f42', '#4f7d34', '#f7c531'], pantanal: ['#7c9c3e', '#6b8c38', '#8fae48', '#e678a8'], amazonia: ['#2f6b35', '#3b7c3d', '#285c30', '#4b8c42'], litoral: ['#4f9a3d', '#3f8a45', '#5aa548', '#3f8a45'] }[id];
  const cerca_ = id === 'amazonia' ? 2.1 : 2.7;
  for (let x = -X.x - 14; x < X.x + 15; x += cerca_) for (let z = X.z0 - 14; z < X.z1 + 25; z += cerca_) {
    const a = x + rnd(-0.8, 0.8), b = z + rnd(-0.8, 0.8), s = rnd(0.85, 1.35), d = mapa.d(a, b);
    if ((Math.abs(a) < X.x + 0.5 && b > X.z0 - 0.5 && b < X.z1 + 0.5) || d > (id === 'litoral' ? -7 : -1.9)) continue;
    const c = rnd() < 0.08 ? MATO[3] : MATO[Math.floor(rnd(0, 2.99))];
    inteiro = [a, 2 * s, b, 1.5 * s]; altos.push(inteiro); add(cil(0.13 * s, 0.2 * s, 1.5 * s, 5), '#7d5232', V(a, 0.7 * s, b));
    { let h = 0; for (let i = 0; i < 6; i++) h = rnd(); repetir(G.longe[h > 0.5 ? 1 : 0], c, V(a, 2.1 * s, b), h * 40, V(1.55 * s, 1.25 * s, 1.5 * s), true); }
    quieta = false; inteiro = null;
  }

  // fecho: carreiras de copas cheias até o chão, cada vez maiores, sobre as colinas. Só entra na tela com a câmera baixa.
  { let sorte = 977; const r_ = (a = 0, b = 1) => a + (b - a) * ((sorte = (sorte * 16807) % 2147483647) / 2147483647), mar = id === 'litoral';
    for (const [q, passo, tam] of [[-3.2, 3.3, 0.95], [2.5, 3.9, 1.25], [9, 5.2, 1.7], [16, 6.6, 2.1]]) {
      const x0 = -BX - q, x1 = BX + q, z0 = BZ0 - q, z1 = BZ1 + q, L = [];
      for (let x = x0; x < x1; x += passo) L.push([x, z0], [x, z1]); for (let z = z0; z < z1; z += passo) L.push([x0, z], [x1, z]);
      for (const [x, z] of L) {
        const a = x + r_(-1, 1) * passo * 0.3, b = z + r_(-1, 1) * passo * 0.3, d = dFora(a, b), s = tam * r_(0.8, 1.25); if (d > (mar ? -2.5 : -1.5) - s || Math.hypot(a, b) > 73 - 1.8 * s) continue; // os morros do horizonte ficam a 75
        const c = r_() < 0.05 ? MATO[3] : MATO[Math.floor(r_(0, 2.99))], y = colina(a, b, d); inteiro = [a, y + 1.2 * s, b, 1.6 * s];
        add(cil(0.13 * s, 0.21 * s, 1.7 * s, 5), '#7d5232', V(a, y + 0.45 * s, b));
        repetir(G.longe[r_() > 0.5 ? 1 : 0], c, V(a, y + 1.25 * s, b), r_(0, 40), V(1.75 * s, 1.35 * s * r_(0.85, 1.25), 1.75 * s), true);
      } }
    inteiro = null; quieta = false; }

  etapa('festa');
  if (festa) { festivo = true; decorar({ add, solto, V, E, caixa, cil, G, giram, bate, marcar(v) { inteiro = v[3] ? v : null; if (v[3]) altos.push(v); } }, mapa, festa, { trilhas, passarelas: passarelas(mapa), solidos: [...solidos, ...(rancho ? [[RANCHO.x - 0.8, RANCHO.z + 2, 6]] : [])], arvores: [...altos] }); inteiro = null; caminho = criarCaminho(mapa, solidos); }
  etapa('juntar');
  emBlocos(fixas);
  plantarRepetidas();
  if (rancho) fazSombra.push(...rancho.malhas);
  etapa('obstáculos');
  const obstaculo = mapearObstaculos(grupo, extensao(mapa));
  etapa('fim');
  const gasto = {}; for (let i = 0; i + 1 < marcas.length; i++) gasto[marcas[i][0]] = (gasto[marcas[i][0]] || 0) + marcas[i + 1][1] - marcas[i][1];
  anotar('montagem', id, Object.entries(gasto).filter(([, ms]) => ms >= 40).sort((a, b) => b[1] - a[1]).map(([n, ms]) => `${n} ${Math.round(ms)}`).join(', '), 'ms');

  return {
    grupo, vidro, poste, caminho, trilhas, rancho, soltos, luzes, obstaculo, pegada: pegadas(boiam),
    /** Distância até a margem, já calculada na montagem (vale também na mata em volta). */
    dist(x, z) { const fora_ = (q) => { const k = RECUOS.findIndex((r) => r >= q); return k < 0 ? FAIXA : k + 1; }, f = (v, l, ini, n) => (v < ini ? FAIXA - fora_(ini - v) : v > ini + n * 0.25 ? FAIXA + n + fora_(v - ini - n * 0.25) : FAIXA + (v - ini) * 4), i = Math.max(0, Math.min(LX - 1, Math.round(f(x, xs, -larg / 2, nx)))), j = Math.max(0, Math.min(zs.length - 1, Math.round(f(z, zs, meioZ - comp / 2, nz)))); return dist[j * LX + i]; },
    vista(tudo) { for (const b of partes) b.m.material = tudo ? material : firme; },
    fazSombra,
    /** Há algo alto entre a câmera e o ponto? (então aparece a silhueta do pescador) */
    tapado(de, p) { const dx = p.x - de.x, dy = p.y - de.y, dz = p.z - de.z, L = Math.hypot(dx, dy, dz); for (const [x, y, z, r] of altos) { if (Math.abs(x - p.x) > 9 || Math.abs(z - p.z) > 11) continue; const k = ((x - de.x) * dx + (y - de.y) * dy + (z - de.z) * dz) / (L * L); if (k > 0.98) continue; if (Math.hypot(de.x + dx * k - x, de.y + dy * k - y, de.z + dz * k - z) < r * 0.95) return true; } return false; },
    animar(t, perto) {
      for (const a of aves) a.visible = !perto; // de perto, uma borboleta taparia a cena
      aguaMat.uniforms.t.value = t; vento.value.x = t;
      flutuam.forEach((f, i) => { f.m.position.y = f.y + Math.sin(t * 1.4 + i) * f.amp; f.m.rotation.z = Math.sin(t * 1.1 + i) * f.amp * 0.5; });
      giram.forEach((fn) => fn(t));
    },
    tom(c, p, clima, cores) { lamparinas.userData.noite(p === 'noite'); rancho?.noite(p === 'noite'); const u = aguaMat.uniforms, q = CEU_AGUA[p] || CEU_AGUA.dia, nublado = clima && clima !== 'limpo'; u.tom.value.set(c); u.ceu.value.set(q[0]); u.zenite.value.set(q[1]); u.brilho.value.set(q[2]); u.poente.value = p === 'tarde' && !nublado ? 1 : 0; u.forca.value = nublado ? 0.12 : p === 'noite' ? 0.7 : 1; if (nublado) { const z = new THREE.Color('#9fb3bb').multiplyScalar(p === 'noite' ? 0.3 : 0.85); u.ceu.value.lerp(z, 0.6); u.zenite.value.lerp(z, 0.6); }
      for (const k of ['meio', 'fundo']) { u[k].cru ??= u[k].value.clone(); u[k].value.copy(u[k].cru); }
      if (cores) [['ceu', 0.8], ['zenite', 0.8], ['meio', 0.6], ['fundo', 0.7]].forEach(([k, f], i) => u[k].value.lerp(new THREE.Color(cores[i]), f)); },
    polarizado(v) { aguaMat.uniforms.pol.value = v ? 1 : 0; },
    /** v: força do reflexo do lampião na água; 0 apaga. */
    lampiaoAceso(v) { aguaMat.uniforms.lamp.value.set(vidro.position.x, vidro.position.z, +v); },
    descartar() {
      for (const m of fazSombra) if (m.userData.magra) m.geometry.setAttribute('magra', m.userData.magra); // some junto com a geometria
      grupo.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); if (o.isInstancedMesh) o.dispose(); });
    },
  };
}

/** O mesmo ruído, já calculado numa textura que se repete a cada 32: uma leitura no lugar de dezenas de contas por ponto. */
export const mapaRuido = { value: (() => {
  const N = 256, U = 32, tab = (n) => { let q = 48271 + n * 977; return Array.from({ length: n * n }, () => (q = (q * 16807) % 2147483647) / 2147483647); };
  const T = { 32: tab(32), 64: tab(64), 128: tab(128) }, sv = (t) => t * t * (3 - 2 * t);
  const val = (x, y, n) => { const g = T[n], i = Math.floor(x), j = Math.floor(y), u = sv(x - i), v = sv(y - j), c = (a, b) => g[((b % n) + n) % n * n + ((a % n) + n) % n]; return (c(i, j) * (1 - u) + c(i + 1, j) * u) * (1 - v) + (c(i, j + 1) * (1 - u) + c(i + 1, j + 1) * u) * v; };
  const d = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N * U, y = j / N * U, a = val(x, y, 32), dv = (p, q) => 127.5 + Math.max(-1, Math.min(1, (p - q) / 0.2 / 2)) * 127.5; d.set([a * 255, (a * 0.55 + val(x * 2 + 7, y * 2 + 7, 64) * 0.3 + val(x * 4 + 3, y * 4 + 3, 128) * 0.15) * 255, dv(val(x + 0.1, y, 32), val(x - 0.1, y, 32)), dv(val(x, y + 0.1, 32), val(x, y - 0.1, 32))], (j * N + i) * 4); }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})() };
/** Ar entre a câmera e o fundo: dá profundidade e destaca o pescador e o peixe. de/ate em distância da câmera. */
/** x: tempo; y: força do vento. */
export const vento = { value: new THREE.Vector2(0, 1) };
export const bruma = { cor: { value: new THREE.Color('#d9f0ee') }, faixa: { value: new THREE.Vector3(60, 110, 0.5) } };
const BRUMA = 'uniform vec3 brumaCor, brumaFaixa; float naBruma(float d){ return smoothstep(brumaFaixa.x, brumaFaixa.y, d)*brumaFaixa.z; }\n';
const comBruma = (sh) => { sh.uniforms.brumaCor = bruma.cor; sh.uniforms.brumaFaixa = bruma.faixa; sh.fragmentShader = sh.fragmentShader.replace('void main() {', BRUMA + 'void main() {').replace('#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.rgb = mix(gl_FragColor.rgb, brumaCor, naBruma(length(vViewPosition)));'); };
const RUIDO_T = `
  uniform sampler2D mapaRuido;
  float acaso(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
  float ruido(vec2 q){ return texture2D(mapaRuido, q*0.03125).r; }
  float nuvem(vec2 q){ return texture2D(mapaRuido, q*0.03125).g; }`;
export const RUIDO = `
  float acaso(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
  float ruido(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.0-2.0*f); return mix(mix(acaso(i), acaso(i+vec2(1,0)), f.x), mix(acaso(i+vec2(0,1)), acaso(i+vec2(1,1)), f.x), f.y); }
  float nuvem(vec2 q){ return ruido(q)*0.55 + ruido(q*2.1+7.0)*0.3 + ruido(q*4.3+3.0)*0.15; }`;
/** Chão pintado ponto a ponto: grama com manchas macias, pincelada de capim, trilha de terra, areia e beira molhada. */
function materialChao(paleta, areia, molhada, leito, margem) {
  const m = new THREE.MeshLambertMaterial();
  const u = { g0: { value: paleta[0] }, g1: { value: paleta[1] }, g2: { value: paleta[2] }, areia: { value: areia }, molhada: { value: molhada }, leito: { value: leito }, margem: { value: margem }, mapaRuido };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float d, trilha, oc; varying float vd, vt, vo, vn; uniform sampler2D mapaRuido; varying vec2 vxz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvd = d; vt = trilha; vo = oc; vn = smoothstep(0.25, 0.75, textureLod(mapaRuido, (position.xz*0.16 + 5.0)*0.03125, 0.0).g); vxz = position.xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vd, vt, vo, vn; varying vec2 vxz; uniform vec3 g0, g1, g2, areia, molhada, leito; uniform float margem;' + RUIDO_T).replace('#include <color_fragment>', `
      float n = nuvem(vxz*0.42), fino = ruido(vxz*vec2(9.0, 5.0)), grao = ruido(vxz*21.0);
      vec3 grama = mix(g2, g0, smoothstep(0.3, 0.46, n)); grama = mix(grama, g1, smoothstep(0.54, 0.7, n));
      grama *= 0.93 + 0.13*fino; grama += vec3(0.035, 0.045, 0.0) * smoothstep(0.78, 0.9, ruido(vxz*vec2(15.0, 6.0)));
      float borda = (nuvem(vxz*1.7) - 0.5);
      vec3 terra = mix(areia, g2, 0.18) * (0.84 + 0.14*grao);
      grama = mix(grama, terra, (1.0 - smoothstep(0.34, 0.62, vt + borda*0.55)) * 0.88);
      vec3 praia = areia * (0.94 + 0.09*grao + 0.05*n);
      vec3 cor = mix(grama, praia, smoothstep(-margem - 0.28, -margem + 0.12, vd + borda*0.5));
      cor = mix(cor, molhada, smoothstep(-0.34, -0.14, vd + borda*0.12)); cor = mix(cor, leito, smoothstep(0.02, 0.4, vd));
      diffuseColor.rgb = cor * mix(vec3(0.80,0.84,0.90), vec3(0.93,0.90,0.86), vn); diffuseColor.rgb *= mix(vec3(0.42, 0.50, 0.66), vec3(1.0), vo);`);
    comBruma(sh);
  };
  return m;
}

/** Com a câmera de perto (abertura, captura, provador), o que ficaria na frente do pescador some. */
export const furo = { value: new THREE.Vector4(0, 0, -1, 0) }; // pescador na vista da câmera; w = 1 na cena de perto
/** Na foto da captura: meio do peixe na vista da câmera; w = 1. O que atrapalha some inteiro, o capim da frente sai e as lâmpadas diminuem. */
export const naFoto = { value: new THREE.Vector4(0, 0, -1, 0) };
function abrirVista(material, some = true) {
  material.customProgramCacheKey = () => `cenario${some}`;
  material.alphaToCoverage = some; // translúcido limpo, sem ordenar os blocos do mapa
  material.onBeforeCompile = (sh) => {
    sh.uniforms.sombraCopa = sombraCopa; sh.uniforms.furo = furo; sh.uniforms.foto = naFoto; sh.uniforms.mapaRuido = mapaRuido; sh.uniforms.vento = vento;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 inteiro; attribute float folha; uniform vec4 furo, foto; uniform vec2 vento; uniform float sombraCopa; varying float vCheio, vFolha; varying vec3 vOnde;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vFolha = folha;
      vec3 aqui_ = position;
#ifdef USE_INSTANCING
      aqui_ = (instanceMatrix*vec4(position, 1.0)).xyz;
      if (inteiro.w*40.0 > 0.5) { // dentro e embaixo da copa é mais escuro; flor escurece na própria cor, folha para o azul
        vec3 d_ = (aqui_ - inteiro.xyz*40.0)/(inteiro.w*40.0);
        float k_ = 1.0 + sombraCopa*((0.34 + 0.66*smoothstep(0.38, 1.0, length(d_)))*(0.52 + 0.66*smoothstep(-0.45, 0.8, d_.y)) - 1.0), q_ = 1.0 - k_;
        vColor.rgb *= instanceColor.r > instanceColor.g*1.05 ? vec3(k_*(1.0 + q_*0.35), k_, k_) : vec3(k_, 1.0 - q_*0.86, 1.0 - q_*0.45); }
#endif
      { float alto_ = max(0.0, aqui_.y - 0.05), mexe = folha*min(alto_*0.030 + alto_*alto_*0.0035, 0.16)*vento.y, f_ = vento.x*1.5 + aqui_.x*0.42 + aqui_.z*0.33;
        vec3 bate_ = vec3((sin(f_) + 0.45*sin(f_*2.7 + aqui_.y*2.0))*mexe, folha*sin(f_*3.1 + aqui_.x*5.0)*min(alto_, 1.0)*0.008*vento.y, cos(f_*0.8 + 1.0)*mexe*0.6);
#ifdef USE_INSTANCING
        bate_ = (bate_*mat3(instanceMatrix)) / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)); // o vento é do mundo, não da cópia
#endif
        transformed += bate_;
        if (foto.w > 0.5 && (inteiro.w < 0.0 || (inteiro.w <= 0.0 && (folha > 0.5 || position.y > 0.36) && -(modelViewMatrix*vec4(position, 1.0)).z < -furo.z*0.96))) transformed.y = -0.7; }`).replace('#include <project_vertex>', `#include <project_vertex>
      vOnde = (modelMatrix * vec4(aqui_, 1.0)).xyz; vCheio = 1.0;
      if (inteiro.w > 0.0) {
        vec3 c = (modelViewMatrix * vec4(inteiro.xyz * 40.0, 1.0)).xyz; float raio = inteiro.w * 40.0, pz = -furo.z, cz = max(0.1, -c.z);
        float r = length(c.xy / cz - furo.xy / pz) * pz, frente = smoothstep(0.1, 1.1, pz - cz);
        float perto = 1.0 - smoothstep(mix(0.15, 3.0, furo.w), mix(1.0, 3.5, furo.w), r - raio);
        perto = max(perto, furo.w * (1.0 - smoothstep(0.7, 0.76, cz / pz))); // de perto, nada passa na frente da câmera
        vCheio = 1.0 - frente * perto * furo.w;
        if (foto.w > 0.5) { vCheio = step(0.6, vCheio); float rp_ = length(c.xy/cz - foto.xy/-foto.z)*-foto.z; if (raio < 1.5 && cz < pz + 4.5 && (r - raio < (raio < 0.3 ? 1.15 : 0.75) || rp_ - raio < 0.55)) vCheio = 0.0; } // poste, enfeite ou bicho colado atrás dos dois também sai
        // só some com a câmera de perto; no mapa tudo é sólido
      }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCheio, vFolha; varying vec3 vOnde;\n' + RUIDO_T)
      // folha e capim têm dois lados iguais: sem isto, metade ficava preta
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <opaque_fragment>', `{ vec3 vv = normalize(vViewPosition); float bo = 1.0 - clamp(dot(normal, vv), 0.0, 1.0); bo *= bo*bo; outgoingLight += diffuseColor.rgb * vec3(1.0,0.93,0.72) * bo * 0.22; }\n#include <opaque_fragment>`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n { vec2 q = vOnde.xz + vOnde.y*vec2(0.7, 1.3); vec4 gr = texture2D(mapaRuido, q*0.125); diffuseColor.rgb *= 0.90 + 0.13*gr.r + 0.10*gr.g;
        if (vFolha > 0.5) { // pinceladas de folha: claro por cima, vão escuro entre elas
          vec3 an = abs(normalize(vNormal)); vec2 f1 = vOnde.xz*2.3 + vOnde.y*vec2(1.9, 2.4); vec4 ft = texture2D(mapaRuido, f1*0.0625); float g1 = ft.r, g2 = ft.g;
          float dab = smoothstep(0.44, 0.60, g1*0.62 + g2*0.38), vao = 1.0 - smoothstep(0.22, 0.42, g1*0.55 + g2*0.45), porte_ = smoothstep(0.35, 1.0, vOnde.y);
          diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.93, 0.95, 0.98), vec3(1.16, 1.13, 0.92), dab) * (1.0 - 0.26*vao), porte_); }
        float pe_ = 1.0 - smoothstep(-0.1, mix(1.1, 0.45, vFolha), vOnde.y); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.62, 0.66, 0.78), pe_*0.75);
        diffuseColor.rgb *= mix(vec3(0.80,0.86,0.98), vec3(0.98,0.93,0.86), smoothstep(-0.6, 0.9, normalize(vNormal).y)); } ${some ? 'diffuseColor.a = vCheio; if (vCheio < 0.02) discard;' : ''}`);
    comBruma(sh);
  };
}

/** Céu, morros e chão distante: aparecem na abertura e na captura, com a câmera baixa. */
function criarHorizonte(cena) {
  const g = new THREE.Group(), cores = { alto: { value: new THREE.Color() }, baixo: { value: new THREE.Color() } };
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(170, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { ...cores, t: { value: 0 }, noite: { value: 0 }, poente: { value: 0 }, nuvemCor: { value: new THREE.Color('#ffffff') }, nuvemSombra: { value: new THREE.Color('#cfe2ea') } },
    vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform vec3 alto, baixo; uniform float t; varying vec3 v; ${RUIDO}
      uniform float noite, poente; uniform vec3 nuvemCor, nuvemSombra;
      void main(){ float h = max(0.0, v.y); vec3 c = mix(baixo, alto, smoothstep(0.0, 0.42, h));
        if (noite > 0.5) { vec2 e = vec2(atan(v.x, -v.z)*34.0, h*60.0), ce = floor(e); float a = acaso(ce), ce_ = sqrt(max(0.05, 1.0 - h*h)), d = length((fract(e) - vec2(0.3 + 0.4*a, 0.5))*vec2(1.76*ce_, 1.0/ce_)); c += vec3(0.8,0.88,1.0)*step(0.82, a)*smoothstep(0.16*a, 0.0, d)*smoothstep(0.05, 0.25, h)*(0.6 + 0.4*sin(t*1.5 + a*60.0));
          float m = distance(v, normalize(vec3(0.16, 0.255, -1.0))); c = mix(c, vec3(1.0, 0.97, 0.86), smoothstep(0.052, 0.047, m)); c += vec3(0.5,0.58,0.8)*exp(-m*7.0)*0.45; }
        if (poente > 0.5) { float m = distance(v, normalize(vec3(-0.40, 0.125, -0.9))); c += vec3(1.0,0.50,0.16)*exp(-m*3.6)*0.42; c = mix(c, vec3(1.0, 0.84, 0.46), smoothstep(0.066, 0.061, m)); }
        vec2 q = vec2(atan(v.x, -v.z)*3.4 + t*0.004, h*8.5); float n = nuvem(q*vec2(1.0, 1.5)), n2 = nuvem(q*vec2(1.0, 1.5) + vec2(0.05, 0.16)), massa = smoothstep(0.53, 0.60, n)*smoothstep(0.02, 0.10, h)*smoothstep(0.75, 0.35, h);
        c = mix(c, mix(nuvemCor, nuvemSombra, smoothstep(0.50, 0.68, n2)*0.8), massa*(noite > 0.5 ? 0.35 : 0.9));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  ceu.renderOrder = -2; g.add(ceu);
  const chao = new THREE.Mesh(new THREE.CircleGeometry(165, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial()); chao.position.y = -0.72; g.add(chao);
  const morros = [[52, 4, 4], [66, 6.5, 7], [90, 10, 9]].map(([raio, alto, seme]) => {
    const N = 420, pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const a = (i / N) * 6.2832, h = alto * (0.45 + 0.25 * Math.sin(a * seme) + 0.18 * Math.sin(a * (seme * 2 + 1) + 1) + 0.1 * Math.sin(a * 23 + seme)) + (Math.abs(Math.sin(a * 61 + seme)) * 0.6 + Math.abs(Math.sin(a * 97 + seme * 2)) * 0.45) * (raio < 80 ? 1 : 0.6); pos.push(Math.cos(a) * raio, -1, Math.sin(a) * raio, Math.cos(a) * raio, h, Math.sin(a) * raio); if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.scale.setScalar(1.45); g.add(m); return m; // além do fim dos mapas: mais perto, cortavam o rio
  });
  g.visible = false; cena.add(g);
  const LUZ = { dia: ['#4aa6e0', '#d6eef0', 1], tarde: ['#7a7fc0', '#ffcf9a', 0.84], noite: ['#0f1f48', '#34527f', 0.3] };
  const VERDE = { lago: '#8fbf5a', jauru: '#a3b558', pantanal: '#a2b45c', amazonia: '#4f8a49', litoral: '#0d4a88' };
  return {
    grupo: g, ceu,
    pintar(id, periodo) {
      const [alto, baixo, k] = LUZ[periodo]; cores.alto.value.set(alto); cores.baixo.value.set(baixo); bruma.cor.value.set(baixo);
      const b = new THREE.Color(baixo), v = new THREE.Color(VERDE[id]).multiplyScalar(k);
      if (id === 'litoral') chao.material.color.set({ dia: '#a3cbe0', tarde: '#e6bf9a', noite: '#2b4a80' }[periodo]); else chao.material.color.copy(v).lerp(b, 0.12); // no mar, a cor da água lá longe
      morros[0].material.color.copy(v).multiplyScalar(0.66).lerp(b, 0.26); morros[1].material.color.copy(v).multiplyScalar(0.66).lerp(b, 0.48); morros[2].material.color.copy(v).multiplyScalar(0.7).lerp(new THREE.Color(alto), 0.35).lerp(b, 0.6);
      const cu = ceu.material.uniforms; cu.noite.value = periodo === 'noite' ? 1 : 0; cu.poente.value = periodo === 'tarde' ? 1 : 0; cu.nuvemCor.value.set({ dia: '#ffffff', tarde: '#ffe9cf', noite: '#5a719c' }[periodo]); cu.nuvemSombra.value.set({ dia: '#c3dbe8', tarde: '#e09a86', noite: '#33486f' }[periodo]);
      for (const m of morros) m.visible = id !== 'litoral';
    },
  };
}

/** Horizonte, alto do céu e cor do sol (ou da lua) refletidos na água. */
const CEU_AGUA = { dia: ['#c4e6f2', '#5fb0cf', '#fff3d4'], tarde: ['#8a86ac', '#35659c', '#ffb765'], noite: ['#4a6cae', '#1c2f63', '#cfe0ff'] };
function materialAgua(mapa) {
  const CORES = {
    lago: ['#1d5f6b', '#3b98a0', '#8fd0bf'], jauru: ['#2e5236', '#628a52', '#c9cf98'], pantanal: ['#2c5744', '#4f8a68', '#a6c99a'],
    amazonia: ['#24190e', '#543a1e', '#9a7342'], litoral: ['#0b4784', '#1688c2', '#7fe0d6'],
  };
  const id = Object.keys(MAPAS).find((k) => MAPAS[k] === mapa);
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      mapaRuido, nlMapa: NL.nlMapa, nlArea: NL.nlArea, nlForca: NL.nlForca, brumaCor: bruma.cor, brumaFaixa: bruma.faixa, ceu: { value: new THREE.Color(CEU_AGUA.dia[0]) }, zenite: { value: new THREE.Color(CEU_AGUA.dia[1]) }, brilho: { value: new THREE.Color(CEU_AGUA.dia[2]) }, forca: { value: 1 }, poente: { value: 0 }, pol: { value: 0 }, lamp: { value: new THREE.Vector3() },
      solDir: { value: new THREE.Vector3(-0.45, 0.62, -0.64).normalize() }, mata: { value: new THREE.Color({ lago: '#25503a', jauru: '#24482c', pantanal: '#3a4a26', amazonia: '#122a18', litoral: '#0b4a78' }[id]) },
      t: { value: 0 }, tom: { value: new THREE.Color('#ffffff') }, prof: { value: mapa.fundo }, mar: { value: mapa.mar ? 1 : 0 },
      fundo: { value: new THREE.Color(CORES[id][0]) }, meio: { value: new THREE.Color(CORES[id][1]) }, raso: { value: new THREE.Color(CORES[id][2]) },
    },
    vertexShader: 'attribute float d; varying float vd; varying vec3 w; void main(){ vd=d; w=(modelMatrix*vec4(position,1.0)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `
      precision highp float;
      uniform float t, prof, mar; uniform vec3 tom, fundo, meio, raso, ceu, zenite, brilho, solDir, mata; uniform float forca, pol, poente, nlForca; uniform sampler2D nlMapa; uniform vec4 nlArea; uniform vec3 lamp; varying float vd; varying vec3 w; ${RUIDO_T} ${BRUMA}
      vec2 decl(vec2 q){ return texture2D(mapaRuido, q*0.03125).ba*4.0 - 2.0; } // inclinação já pronta na textura: 2 leituras no lugar de 6
      float rede(vec2 q){ q += vec2(ruido(q*.9 + t*.16), ruido(q*.9 + 9.0 - t*.14))*1.7; float a = abs(ruido(q*1.7 + t*.12) - .5) + abs(ruido(q*1.7 + 31.0 - t*.1) - .5); return pow(1.0 - smoothstep(0.0, .30, a), 2.0); }
      void main(){
        if (vd < -0.12) discard;
        vec2 p = w.xz; float k = clamp(vd/(prof*1.15), 0.0, 1.0);
        vec2 dc = decl(p*vec2(.55,.95) + vec2(t*.10, t*.07))*vec2(.55,.95)*.72 + decl(p*vec2(1.5,2.3) - vec2(t*.13, -t*.09))*vec2(1.5,2.3)*.28;
        vec3 n = normalize(vec3(-dc.x*.13, 1.0, -dc.y*.13));
        vec3 v = normalize(cameraPosition - w); vec2 dz = n.xz*.9;
        float kk = clamp(k + (nuvem(p*.55 + dz) - .5)*.30*smoothstep(0.0,.3,k), 0.0, 1.0);
        vec3 c = mix(raso, meio, smoothstep(0.03, 0.40, kk)); c = mix(c, fundo, smoothstep(0.35, 1.0, kk));
        c *= 1.0 + (nuvem(p*.22 + 3.0) - .5)*.35;
        if (k < 0.5) c += rede(p*1.25 + dz)*vec3(.95, 1.0, .82)*mix(.20, .015, smoothstep(0.0, .5, k));
        float fr = .03 + .97*pow(1.0 - max(dot(n, v), 0.0), 4.0);
        vec3 r = reflect(-v, n); float sobe = clamp(r.y, 0.0, 1.0);
        bool beira = vd < 4.2; // longe da margem estes efeitos valem zero: não calcular alivia o mar aberto, que enche a tela
        float orla = !beira ? 0.0 : 1.0 - smoothstep(0.15, 1.9 + (nuvem(p*1.3 + dz*3.0) - .5)*1.6, vd); // a mata espelhada junto da margem
        vec3 reflexo = mix(ceu, zenite, smoothstep(0.05, .85, sobe)); reflexo = mix(reflexo, mata, orla*.72*(1.0 - mar));
        c *= tom; c = mix(c, reflexo, clamp(fr*1.5 + .05, 0.0, .7)*smoothstep(0.0, .25, vd)*(1.0 - .85*pol));
        vec3 hh = normalize(v + solDir); float lar = pow(max(dot(n, hh), 0.0), 60.0); c += brilho*lar*.17*forca;
        if (lar > .25) { vec2 g = p*vec2(2.1,3.4) + n.xz*4.0, cel = floor(g); float a0 = acaso(cel), b0 = acaso(cel+17.0); vec2 qf = (fract(g) - vec2(.25+.5*a0,.25+.5*b0))*vec2(1.0,2.4); // faíscas só no caminho do sol
        c += brilho*forca*(1.0 - smoothstep(0.0,.13,length(qf)))*pow(max(0.0,sin(t*(.9+b0)+a0*40.0)),6.0)*smoothstep(.25,.9,lar)*.95; }
        if (poente > 0.0) { vec2 rh = normalize(-v.xz); float az = max(0.0, dot(rh, vec2(-0.406, -0.914))), faixa = pow(az, 260.0), onda_ = smoothstep(.56, .74, ruido(vec2(dot(p, vec2(.914, -.406))*1.5, dot(p, vec2(.406, .914))*4.6 + t*.45) + n.xz*3.0)); c += vec3(1.0,.62,.28)*poente*faixa*(.12 + onda_*.70)*smoothstep(.2, 1.2, vd)*(1.0 - sobe)*(1.0 - .7*pol); }
        if (nlForca > 0.0) c += texture2D(nlMapa, (p - nlArea.xy)*nlArea.zw).rgb * (0.30 + 0.25*ruido(p*vec2(1.3,3.6) + vec2(0., t*.5))) * nlForca;
        if (lamp.z > 0.5) { vec2 l = p - lamp.xy; float q_ = exp(-dot(l, l)*0.13), risca = exp(-l.x*l.x*0.9)*smoothstep(6.5, 0.0, abs(l.y)); c += lamp.z*vec3(1.0,.62,.25)*(q_*.10 + risca*smoothstep(.45,.8,ruido(p*vec2(1.3,3.6) + vec2(0., t*.5)))*.30*q_)*(1.0 - .8*pol); }
        if (beira) { float onda = vd + (nuvem(p*2.1 + vec2(t*.10, 0.)) - .5)*.34 + sin(t*1.1 + p.x*.8)*.035;
        c = mix(c, c*vec3(.72,.76,.74), (1.0 - smoothstep(.0, .5, vd))*.35);
        float espuma = (1.0 - smoothstep(0.02, 0.10, onda))*.75 + (1.0 - smoothstep(0.0, .035, abs(onda - .27)))*.28*step(.42, ruido(p*3.0));
        c = mix(c, vec3(0.95, 0.99, 0.95)*tom, clamp(espuma, 0.0, 1.0));
        if (mar > 0.5) { float o = sin(vd*4.2 + t*2.1 + sin(p.x*0.9)*1.3 + nuvem(p)*1.5); c = mix(c, tom, smoothstep(0.80,1.0,o)*(1.0-smoothstep(0.3,3.2,vd))*0.7*smoothstep(.3,.6,ruido(p*2.4))); } }
        c = mix(c, brumaCor, naBruma(distance(cameraPosition, w))*.8);
        gl_FragColor = vec4(c, mix(0.55, 1.0, smoothstep(0.0, 0.7, vd)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

export function criarMundo(cena) {
  let atual = null, tom = '#ffffff', qual = 'lago', periodo = 'dia', clima = 'limpo', feito = '', pol = false, cores = null, reflexo = 1;
  const horizonte = criarHorizonte(cena);
  return {
    get grupo() { return atual.grupo; }, get lampiao() { return atual.vidro.position; }, get vidro() { return atual.vidro; },
    get caminho() { return atual.caminho; }, get fazSombra() { return atual.fazSombra; }, get soltos() { return atual.soltos; },
    obstaculo(x, z) { return atual?.obstaculo(x, z) || 0; },
    /** Há barco, pedra ou (se não for só o maciço) folha neste ponto da água? */
    naAgua(x, z, sohMacico) { return !!atual?.pegada(x, z, sohMacico); },
    get trilhas() { return atual.trilhas; }, get rancho() { return atual.rancho; }, dist(x, z) { return atual.dist(x, z); },
    regiao(id, festa) {
      if (feito === `${id} ${festa || ''}`) return; feito = `${id} ${festa || ''}`;
      if (atual) { cena.remove(atual.grupo); atual.descartar(); }
      cronometrar('montar', () => { atual = montar(id, festa); qual = id; horizonte.pintar(id, periodo); cronometrar('luzes', () => assarLuz(id === 'litoral' ? atual.luzes.map((l) => ({ ...l, f: (l.f ?? 0.8) * 0.7 })) : atual.luzes, extensao(MAPAS[id])), 40); }, 0, id, festa || ''); // areia e tábuas claras: menos luz
      atual.tom(tom, periodo, clima, cores); atual.polarizado(pol); atual.lampiaoAceso(periodo === 'noite' ? reflexo : 0);
      cena.add(atual.grupo);
    },
    luz(c, p, q, ajuste = null) { tom = c; periodo = p; clima = q; cores = ajuste?.agua || null; reflexo = ajuste?.reflexo || 1; atual?.tom(c, p, q, cores); horizonte.pintar(qual, p); atual?.lampiaoAceso(p === 'noite' ? reflexo : 0); vento.value.y = q === 'chuva' ? 1.9 : q === 'neblina' ? 0.5 : p === 'noite' ? 0.75 : 1; },
    /** Óculos polarizado: tira o reflexo do céu da água, como o de verdade. */
    polarizado(v) { pol = v; atual?.polarizado(v); },
    vista(tudo) { atual.vista(tudo); }, tapado(de, p) { return atual.tapado(de, p); },
    animar(t, perto, onde) {
      atual.animar(t, perto); horizonte.grupo.visible = onde.y < 20; horizonte.ceu.material.uniforms.t.value = t;
      horizonte.ceu.position.copy(onde);
    },
  };
}
