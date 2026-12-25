// Fundo da tela Mapa: os cinco ambientes num terreno só, com as formas do jogo. Gerado por arte/mapa/gerar.py.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { G, cil, caixa } from '../../web/src/mundo.js';

const W = 393, H = 852, V = (x, y, z) => new THREE.Vector3(x, y, z), E = (x, y, z) => new THREE.Euler(x, y, z);
let q = 11; const rnd = (a = 0, b = 1) => { q = (q * 16807) % 2147483647; return a + (b - a) * (q / 2147483647); }, um = (l) => l[Math.floor(rnd(0, l.length - 0.001))];
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const ruido = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), m = (a, b, k) => a + (b - a) * k; return m(m(hash(i, j), hash(i + 1, j), u), m(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const nuvem = (x, z) => ruido(x, z) * 0.6 + ruido(x * 2.3 + 5, z * 2.3) * 0.28 + ruido(x * 5, z * 5 + 9) * 0.12;

const PONTOS = [[7, -40, 0.8], [5.4, -29, 0.85], [2.6, -23, 0.9], [2.2, -18, 0.95], [-1.5, -14, 1], [-3.4, -10, 1.05], [-1, -5, 1.1], [2.8, -1.5, 1.15], [3.2, 3, 1.2], [-0.6, 6.5, 1.25], [-3.4, 10, 1.3], [-1.6, 14.5, 1.35], [2.4, 17.5, 1.5], [3.4, 21, 2.2], [3.6, 27, 4]];
const RIO = new THREE.CatmullRomCurve3(PONTOS.map(([x, z, w]) => new THREE.Vector3(x, w, z))).getPoints(70).map((v) => [v.x, v.z, v.y]);
const LAGOAS = [[6.6, -21.5, 1.6, 1.1], [6.8, 0.5, 1.5, 0.9], [7.6, 4, 1.2, 0.8], [-7.4, 4.6, 1.3, 0.8], [5.6, -3.6, 0.9, 0.6], [-6, 7.4, 0.8, 0.5]];
const costa = (x) => 20.6 + Math.sin(x * 0.5 + 1) * 0.9 + Math.sin(x * 0.23) * 0.7;
function agua(x, z) {
  let m = -1e9;
  for (let i = 0; i < RIO.length - 1; i++) { const [a, b, c] = RIO[i], [d, e, f] = RIO[i + 1], dx = d - a, dz = e - b, k = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); m = Math.max(m, c + (f - c) * k - Math.hypot(x - a - dx * k, z - b - dz * k)); }
  for (const [a, b, r, s] of LAGOAS) m = Math.max(m, (1 - Math.hypot((x - a) / r, (z - b) / s)) * Math.min(r, s));
  return Math.max(m + (ruido(x * 1.3, z * 1.3) - 0.5) * 0.35, z - costa(x));
}
// faixas de ambiente, de cima para baixo
const FAIXAS = [[-99, ['#8fc155', '#a4cd63', '#7bb04a']], [-15.5, ['#b3b655', '#c6c365', '#9aa64a']], [-5.5, ['#93b957', '#a9c767', '#7ea64e']], [5.5, ['#4c8f45', '#5b9e4c', '#3d7c3b']], [15.5, ['#94b75a', '#a8c566', '#83a850']], [18, ['#ecd49a', '#f4dfab', '#e0c486']]].map(([z, c]) => [z, c.map((h) => new THREE.Color(h))]);
const areia = new THREE.Color('#ead09a'), fundo = new THREE.Color('#6d8a5c'), t1 = new THREE.Color(), t2 = new THREE.Color();
const tomDe = (l, n, sai) => (n < 0.5 ? sai.lerpColors(l[2], l[0], n * 2) : sai.lerpColors(l[0], l[1], n * 2 - 1));
function corChao(x, z, sai) {
  const zz = z + (nuvem(x * 0.35, z * 0.35) - 0.5) * 4, n = nuvem(x * 0.7 + 3, z * 0.7);
  let i = FAIXAS.length - 1; while (i && zz < FAIXAS[i][0]) i--;
  tomDe(FAIXAS[i][1], n, sai); const prox = FAIXAS[i + 1]; if (prox && prox[0] - zz < 1.6) sai.lerp(tomDe(prox[1], n, t2), 0.5 * (1 - (prox[0] - zz) / 1.6)); if (i && zz - FAIXAS[i][0] < 1.6) sai.lerp(tomDe(FAIXAS[i - 1][1], n, t2), 0.5 * (1 - (zz - FAIXAS[i][0]) / 1.6));
}
const relevo = (x, z) => { const d = agua(x, z); return d > 0 ? -0.12 - Math.min(0.5, d * 0.5) : Math.min(1, -d / 2.5) * (nuvem(x * 0.33 + 8, z * 0.33) * 1.1) - (d > -0.25 ? 0.1 * (1 + d / 0.25) : 0); };

const cena = new THREE.Scene(); cena.background = new THREE.Color('#3f9fb0');
const NX = 640, NZ = 1500, chao = new THREE.PlaneGeometry(30, 72, NX, NZ); chao.rotateX(-Math.PI / 2);
const p = chao.attributes.position, cores = new Float32Array(p.count * 3);
for (let i = 0; i < p.count; i++) {
  const x = p.getX(i), z = p.getZ(i), d = agua(x, z); p.setY(i, relevo(x, z)); corChao(x, z, t1);
  const k = THREE.MathUtils.smoothstep(d, -0.5, -0.22); t1.lerp(areia, k); if (d > 0) t1.lerp(fundo, Math.min(1, d * 2)); t1.multiplyScalar(0.95 + ruido(x * 9, z * 9) * 0.07); t1.toArray(cores, i * 3);
}
chao.setAttribute('color', new THREE.BufferAttribute(cores, 3)); chao.computeVertexNormals();
const terreno = new THREE.Mesh(chao, new THREE.MeshLambertMaterial({ vertexColors: true })); terreno.receiveShadow = true; cena.add(terreno);
// água: cor por profundidade, espuma na beira, reflexos
const lam = new THREE.PlaneGeometry(30, 72, NX, NZ); lam.rotateX(-Math.PI / 2);
const ca = new Float32Array(p.count * 4), raso = new THREE.Color('#7fd2cd'), meio = new THREE.Color('#3aa3b4'), fun = new THREE.Color('#1f7690'), mar = new THREE.Color('#155f94'), esp = new THREE.Color('#f2fbf6');
for (let i = 0; i < p.count; i++) {
  const x = p.getX(i), z = p.getZ(i), d = agua(x, z), k = Math.min(1, d / 1.2), m = THREE.MathUtils.smoothstep(z, 20, 27);
  t1.copy(raso).lerp(meio, Math.min(1, k * 1.8)).lerp(fun, Math.max(0, k * 1.5 - 0.6)).lerp(mar, m * 0.8);
  t1.lerp(esp, 0.8 * (1 - THREE.MathUtils.smoothstep(d, 0.05, 0.14))); const o = Math.abs(Math.sin(x * 1.5 + z * 0.6 + nuvem(x, z) * 7) + Math.sin(z * 1.9 - x * 0.5 + nuvem(z, x) * 5)); if (o < 0.06) t1.lerp(esp, 0.22 * (1 - o / 0.06));
  if (z > 19 && d > 0.2 && d < 2 && Math.sin(d * 7 + nuvem(x * 2, z) * 3) > 0.9) t1.lerp(esp, 0.6);
  ca.set([t1.r, t1.g, t1.b, d < -0.08 ? 0 : 0.94], i * 4);
}
lam.setAttribute('color', new THREE.BufferAttribute(ca, 4));
const lamina = new THREE.Mesh(lam, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })); lamina.position.y = -0.05; cena.add(lamina);

// objetos
const lista = [], cor = new THREE.Color();
function add(geo, hex, pos, rot, esc) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.deleteAttribute('uv');
  g.applyMatrix4(new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(rot || E(0, 0, 0)), esc || V(1, 1, 1)));
  cor.set(hex); const n = g.attributes.position.count, c = new Float32Array(n * 3), tom = g.attributes.tom, nm = g.attributes.normal;
  for (let i = 0; i < n; i++) { const k = tom ? tom.getX(i) : 0.88 + 0.12 * nm.getY(i); c.set([cor.r * k, cor.g * k, cor.b * k * 0.97], i * 3); }
  if (tom) g.deleteAttribute('tom'); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); lista.push(g);
}
const y = (x, z) => relevo(x, z), livre = (x, z, f = 0.5) => agua(x, z) < -f;
const arvore = (x, z, s, c) => { const h = y(x, z); add(cil(0.09 * s, 0.14 * s, 0.7 * s, 7), '#7d5232', V(x, h + 0.3 * s, z)); for (const [a, b, d, r] of [[0, 1.05, 0, 0.62], [-0.4, 0.85, 0.12, 0.42], [0.4, 0.9, 0.03, 0.43]]) add(um(G.copas), c, V(x + a * s, h + b * s, z + d * s), E(0, rnd(0, 6), 0), V(r * s, r * s * 0.88, r * s)); };
const pinheiro = (x, z, s) => { const h = y(x, z); add(cil(0.07 * s, 0.1 * s, 0.4 * s, 6), '#6d4a30', V(x, h + 0.2 * s, z)); for (let i = 0; i < 3; i++) add(G.saia, ['#3b7547', '#468755', '#579a60'][i], V(x, h + (0.65 + i * 0.36) * s, z), E(0, i, 0), V((0.56 - i * 0.14) * s, 0.62 * s, (0.56 - i * 0.14) * s)); };
const palmeira = (x, z, s, c = '#4fa348') => { const h = y(x, z), inc = rnd(-0.25, 0.25); add(cil(0.05 * s, 0.085 * s, 1.5 * s, 7), '#9a6c41', V(x + inc * 0.4 * s, h + 0.72 * s, z), E(0, 0, -inc * 0.5)); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + x, l = 0.5 * s; add(G.bolinha, i % 2 ? c : '#6cbb55', V(x + inc * 0.8 * s + Math.cos(a) * l * 0.85, h + (1.45 - 0.06 * (i % 2)) * s, z + Math.sin(a) * l * 0.85), E(0, -a, -0.38), V(l, 0.045 * s, 0.15 * s)); } };
const moita = (x, z, s, c) => { for (let i = 0; i < 3; i++) add(um(G.moitas), c, V(x + rnd(-0.2, 0.2) * s, y(x, z) + 0.1 * s, z + rnd(-0.15, 0.15) * s), E(0, rnd(0, 6), 0), V(0.26 * s, 0.2 * s, 0.26 * s)); };
const pedra = (x, z, s, c = '#a9aca4') => add(G.pedra, c, V(x, y(x, z) + 0.05 * s, z), E(rnd(0, 3), rnd(0, 6), 0), V(0.25 * s, 0.18 * s, 0.22 * s));
const usados = [];
const plantar = (n, z0, z1, esp, fn, f = 0.55) => { for (let t = 0, k = 0; t < n * 40 && k < n; t++) { const x = rnd(-13, 13), z = rnd(z0, z1); if (!livre(x, z, f) || usados.some(([a, b, r]) => Math.hypot(a - x, b - z) < (r + esp) / 2)) continue; usados.push([x, z, esp]); fn(x, z); k++; } };
// serra ao fundo, no alto
for (const [x, z, s] of [[-8.5, -33.5, 3.4], [-4.6, -35, 4.2], [0.2, -35.5, 3.6], [9.8, -33, 3], [-11.5, -31, 2.4]]) { usados.push([x, z, s * 1.7]); const g = new THREE.ConeGeometry(1, 1, 9, 5), pp = g.attributes.position; for (let i = 0; i < pp.count; i++) { const k = 0.82 + hash(pp.getX(i) * 9 + s, pp.getZ(i) * 9 + pp.getY(i) * 5) * 0.36; if (pp.getY(i) < 0.49) pp.setXYZ(i, pp.getX(i) * k, pp.getY(i), pp.getZ(i) * k); } const f = g.toNonIndexed(); f.computeVertexNormals(); add(f, '#8f9a8c', V(x, s * 0.42, z), E(0, s, 0), V(s, s * 1.1, s)); add(f, '#f4f6f2', V(x, s * 0.79, z), E(0, s, 0), V(s * 0.36, s * 0.42, s * 0.36)); }
// fazenda: celeiro, catavento, plantação, cerca
{ const X = -1.6, Z = -26.5, h = y(X, Z) + 0.05; usados.push([X, Z, 2.6]); add(caixa(1.3, 0.85, 1), '#b8452f', V(X, h + 0.42, Z)); for (const s of [-1, 1]) add(caixa(1.45, 0.08, 0.76), '#5b4a48', V(X, h + 1.02, Z + s * 0.28), E(s * 0.65, 0, 0)); add(caixa(0.4, 0.5, 0.05), '#f4e3c0', V(X, h + 0.26, Z + 0.5)); add(cil(0.03, 0.05, 1.7, 6), '#8a8f94', V(X + 1.3, h + 0.85, Z)); for (let i = 0; i < 8; i++) add(caixa(0.11, 0.38, 0.02, 0.005), i % 2 ? '#eef1f3' : '#d24b39', V(X + 1.3 - Math.sin(i * 0.785) * 0.28, h + 1.7 + Math.cos(i * 0.785) * 0.28, Z + 0.06), E(0, 0, i * 0.785)); }
for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const x = 5.6 + i * 0.42, z = -26.6 + j * 0.4; if (livre(x, z, 0.3)) add(G.capsula, j % 2 ? '#d9b63f' : '#8fae3f', V(x, y(x, z) + 0.12, z), null, V(0.07, 0.07, 0.07)); } usados.push([6.7, -25.4, 3]);
plantar(34, -31, -15.5, 1.05, (x, z) => (rnd() < 0.4 ? pinheiro(x, z, rnd(0.8, 1.15)) : arvore(x, z, rnd(0.7, 1), um(['#4c9342', '#5ea64a', '#3f8439', '#d9a53a']))));
// cerrado: buritis, ipês amarelos, pedras
plantar(30, -15, -5.5, 1.1, (x, z) => (rnd() < 0.42 ? palmeira(x, z, rnd(0.8, 1.1), '#7f9f3c') : arvore(x, z, rnd(0.6, 0.9), um(['#7f9f42', '#5f8f3a', '#f7c531', '#739f42'])))); plantar(14, -15, -5, 0.7, (x, z) => pedra(x, z, rnd(0.8, 1.8), '#b8a88c'));
// pantanal: lagoas, vitórias-régias, palmeiras, ipês rosa
plantar(26, -5, 5.5, 1.15, (x, z) => (rnd() < 0.5 ? palmeira(x, z, rnd(0.75, 1.05)) : arvore(x, z, rnd(0.6, 0.85), um(['#8fae48', '#7c9c3e', '#e678a8', '#6b8c38']))));
for (const [a, b, r, s] of LAGOAS) for (let i = 0; i < 5; i++) { const x = a + rnd(-0.6, 0.6) * r, z = b + rnd(-0.6, 0.6) * s; if (agua(x, z) > 0.12) add(cil(0.13, 0.13, 0.02, 14), '#5fae55', V(x, -0.02, z)); if (i === 0) add(G.bolinha, '#f58fb0', V(x, 0.04, z), null, V(0.06, 0.05, 0.06)); }
// amazônia: mata fechada
plantar(120, 5.5, 15.5, 0.78, (x, z) => (rnd() < 0.16 ? palmeira(x, z, rnd(0.8, 1.1), '#3f9a46') : arvore(x, z, rnd(0.72, 1.08), um(['#2f6b35', '#3b7c3d', '#285c30', '#4b8c42']))), 0.45);
{ const X = 0.9, Z = 11.4; }
// litoral: coqueiros, farol, jangada, guarda-sóis
plantar(17, 16, 20.2, 1.2, (x, z) => (z < 17.6 && rnd() < 0.5 ? arvore(x, z, rnd(0.6, 0.8), '#5aa548') : palmeira(x, z, rnd(0.85, 1.15))), 0.6);
for (const [x, z, c] of [[-1.4, 19.6, '#e8436f'], [7.6, 19.4, '#f2b441']]) if (livre(x, z, 0.2)) { const h = y(x, z); add(cil(0.02, 0.02, 0.6, 5), '#eee', V(x, h + 0.3, z)); for (let i = 0; i < 8; i++) add(new THREE.ConeGeometry(0.42, 0.2, 4, 1, false, i * 0.785, 0.786), i % 2 ? '#fbf6ea' : c, V(x, h + 0.62, z)); }
{ const X = 8.3, Z = 24.2; for (let i = 0; i < 9; i++) add(G.pedra, '#9aa09b', V(X + rnd(-0.7, 0.7), -0.05, Z + rnd(-0.4, 0.4)), E(rnd(0, 3), 0, 0), V(0.34, 0.26, 0.3)); for (let i = 0; i < 5; i++) add(cil(0.27 - i * 0.03, 0.3 - i * 0.03, 0.36, 16), i % 2 ? '#d8432f' : '#f8f3e8', V(X, 0.35 + i * 0.36, Z)); add(cil(0.13, 0.13, 0.22, 10), '#ffe58a', V(X, 2.1, Z)); add(new THREE.ConeGeometry(0.22, 0.24, 12), '#d8432f', V(X, 2.32, Z)); }
const barco = (x, z, a, vela, casco = '#a5652f') => { const f = new THREE.SphereGeometry(1, 16, 8, 0, 6.283, Math.PI / 2, Math.PI / 2); add(f, casco, V(x, 0.12, z), E(0, a, 0), V(0.52, 0.2, 0.2)); add(cil(1, 1, 0.03, 20), '#d9a86c', V(x, 0.11, z), E(0, a, 0), V(0.46, 1, 0.16)); if (vela) { const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute([0, 1.05, 0, 0, 0.22, 0, 0.62, 0.28, 0, 0, 0.95, 0, -0.38, 0.26, 0, 0, 0.22, 0], 3)); s.computeVertexNormals(); add(s, vela, V(x, 0, z), E(0, a, 0)); add(cil(0.018, 0.018, 1, 5), '#6f4c30', V(x, 0.6, z)); } };
barco(-3.4, 24.4, 0.3, '#fbf4e4'); barco(4.2, 26.6, -0.2, '#f2b441'); barco(2.3, -19.6, 1.2); barco(3.1, 1.2, 1.4, null, '#3f7f9a'); barco(-3.3, 9.4, 1.1);
plantar(80, -31, 16, 0.55, (x, z) => moita(x, z, rnd(0.7, 1.2), z > 5 ? '#3b7c3d' : z > -5.5 ? '#8fae48' : z > -15 ? '#8a9c3e' : '#5cab45'), 0.4);
for (let i = 0, k = 0; i < 4000 && k < 60; i++) { const x = rnd(-11, 11), z = rnd(-31, 19), d = agua(x, z); if (d > -0.4 && d < -0.1) { pedra(x, z, rnd(0.4, 0.9)); k++; } }
const tudo = new THREE.Mesh(mergeGeometries(lista), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); tudo.castShadow = tudo.receiveShadow = true; cena.add(tudo);

cena.add(new THREE.HemisphereLight('#f4fbff', '#7c8f4a', 2)); const sol = new THREE.DirectionalLight('#fff0d0', 1.9); sol.position.set(-14, 22, 4); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); Object.assign(sol.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 90 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.04; cena.add(sol);
const meia = 10, alt = (meia * H) / W, cam = new THREE.OrthographicCamera(-meia, meia, alt, -alt, 1, 200), inc = 0.96;
cam.position.set(0, Math.sin(inc) * 80, Math.cos(inc) * 80 - 2.6); cam.lookAt(0, 0, -2.6);
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(2); r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; document.body.style.margin = 0; document.body.append(r.domElement); r.render(cena, cam);
window.pronto = true;
