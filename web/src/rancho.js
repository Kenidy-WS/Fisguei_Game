import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// O rancho do Jauru, feito a partir do rancho de verdade: dois andares, parede baixa com ripado, varanda em cima,
// pergolado com rede, mesas e as varas no balde. Não usa nada do jogo além do three: o protótipo mostra este mesmo arquivo.

/** Onde fica no mapa (margem leste, longe do começo), de frente para o rio. */
export const RANCHO = { x: 19, z: -1 };
/** Terreiro limpo: nada é plantado aqui dentro. */
export const noTerreiro = (x, z) => ((x - RANCHO.x + 0.6) / 7.2) ** 2 + ((z - RANCHO.z - 0.6) / 5.4) ** 2 < 1;

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const MADEIRA = ['#a86a34', '#b97a3e', '#98592b', '#b06f36', '#a2622f'], RIPA = ['#c48a4c', '#b97d42', '#cd9557'], ESCURA = '#5a3822', CAL = '#e8dcc3', BARRO = '#c9a283';

export function criarRancho() {
  const grupo = new THREE.Group();
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), topo = material.clone();
  const baixo = [], alto = [], frente = [], solidos = [], cor = new THREE.Color();
  let destino = baixo, q_ = 7;
  const sorte = () => (q_ = (q_ * 16807) % 2147483647) / 2147483647, um = (l) => l[Math.floor(sorte() * l.length)];
  const bate = (x, z, r) => solidos.push([RANCHO.x + x, RANCHO.z + z, r]);
  const muro = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.34); for (let i = 0; i <= n; i++) bate(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, 0.13); };

  function peca(geo, hex, pos, rot, esc) {
    const g = geo.clone(); if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
    g.deleteAttribute('uv');
    g.applyMatrix4(new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(rot || new THREE.Euler()), esc || V(1, 1, 1)));
    cor.set(hex); const n = g.attributes.position.count, c = new Float32Array(n * 3), nm = g.attributes.normal;
    for (let i = 0; i < n; i++) { const k = 0.86 + 0.14 * nm.getY(i); c.set([cor.r * k, cor.g * k, cor.b * k], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); destino.push(g);
  }
  const cx = (w, h, d, hex, x, y, z, rx = 0, ry = 0, rz = 0) => peca(new THREE.BoxGeometry(w, h, d), hex, V(x, y, z), new THREE.Euler(rx, ry, rz));
  const cil = (r1, r2, h, hex, x, y, z, rx = 0, ry = 0, rz = 0, s = 10) => peca(new THREE.CylinderGeometry(r1, r2, h, s), hex, V(x, y, z), new THREE.Euler(rx, ry, rz));
  const bola = (r, hex, x, y, z, ex = 1, ey = 1, ez = 1) => peca(new THREE.SphereGeometry(r, 10, 7), hex, V(x, y, z), null, V(ex, ey, ez));
  const vara = (a, b, r1, r2, hex) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r2, r1, d.length(), 6), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); g.applyQuaternion(q); peca(g, hex, a.clone().addScaledVector(d, 0.5)); };
  /** Ripado: tábuas deitadas com vão entre elas, num trecho de parede. eixo 'x' = parede de frente; 'z' = de lado. */
  const ripado = (eixo, fixo, de, ate, y0, y1) => {
    const meio = (de + ate) / 2, larg = ate - de;
    for (let y = y0 + 0.07; y < y1; y += 0.17) eixo === 'x' ? cx(larg, 0.1, 0.07, um(RIPA), meio, y, fixo) : cx(0.07, 0.1, larg, um(RIPA), fixo, y, meio);
    for (const u of [de, meio, ate]) eixo === 'x' ? cx(0.08, y1 - y0, 0.1, '#8d5a2e', u, (y0 + y1) / 2, fixo) : cx(0.1, y1 - y0, 0.08, '#8d5a2e', fixo, (y0 + y1) / 2, u);
  };

  // ----- chão: terra vermelha do terreiro -----
  { const g = new THREE.CircleGeometry(1, 48), p = g.attributes.position;
    for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), k = 1 + 0.09 * Math.sin(a * 5) + 0.06 * Math.sin(a * 11 + 2); p.setXY(i, p.getX(i) * k, p.getY(i) * k); }
    peca(g, '#bd7748', V(-0.6, 0.012, 0.8), new THREE.Euler(-Math.PI / 2, 0, 0), V(5.6, 4.1, 1)); }
  for (let i = 0; i < 90; i++) bola(0.03 + sorte() * 0.04, um(['#a9653a', '#d49366', '#8f8a3e']), -5.5 + sorte() * 10, 0.02, -2.6 + sorte() * 7, 1, 0.35, 1);

  // ----- térreo: piso, parede baixa caiada, ripado e a porta aberta -----
  cx(4.9, 0.09, 3.9, '#8f6a4c', 0, 0.045, 0);
  for (let i = 0; i < 11; i++) cx(0.42, 0.02, 3.7, i % 2 ? '#a5764f' : '#9a6c47', -2.2 + i * 0.44, 0.1, 0);
  const parede = (w, d, x, z) => { cx(w, 0.95, d, CAL, x, 0.55, z); cx(w + 0.03, 0.24, d + 0.03, BARRO, x, 0.2, z); cx(w + 0.06, 0.07, d + 0.06, '#d8c6a4', x, 1.05, z); };
  // frente: porta entre 0.2 e 1.7
  parede(2.6, 0.18, -1.1, 1.9); parede(0.7, 0.18, 2.05, 1.9);
  destino = frente;
  ripado('x', 1.9, -2.35, -1.1, 1.08, 2.25); ripado('x', 1.9, -1.1, 0.14, 1.08, 2.25); ripado('x', 1.9, 0.2, 1.7, 2.0, 2.25);
  destino = baixo;
  cx(0.22, 2.25, 0.24, CAL, 1.82, 1.12, 1.9); destino = frente; ripado('x', 1.9, 1.95, 2.35, 1.08, 2.25); destino = baixo; cx(0.08, 2.0, 0.22, '#7a4a28', 0.17, 1.0, 1.9);
  cx(1.5, 0.12, 0.5, '#b7ada0', 0.95, 0.07, 2.2); cx(0.5, 0.1, 0.3, '#a89e92', 0.8, 0.06, 2.55);
  cx(0.3, 0.05, 0.14, '#c9382b', 1.15, 0.16, 2.28, 0, 0.5); // chinelo
  // fundo e lados
  parede(4.8, 0.18, 0, -1.9); ripado('x', -1.9, -2.35, 0, 1.08, 2.25); ripado('x', -1.9, 0, 2.35, 1.08, 2.25);
  for (const x of [-2.4, 2.4]) { parede(0.18, 3.8, x, 0); ripado('z', x, -1.85, -0.05, 1.08, 2.25); ripado('z', x, 0.05, 1.85, 1.08, 2.25); }
  for (const [x, z] of [[-2.4, -1.9], [2.4, -1.9], [-2.4, 1.9], [2.4, 1.9], [2.4, 0]]) cx(0.26, 2.25, 0.26, CAL, x, 1.12, z);
  muro(-2.4, -1.9, 2.4, -1.9); muro(-2.4, -1.9, -2.4, 1.9); muro(2.4, -1.9, 2.4, 1.9); muro(-2.4, 1.9, 0.2, 1.9); muro(1.7, 1.9, 2.4, 1.9);
  // dentro: pia e fogão, prateleira com panelas, mesa com bancos, geladeira de isopor e a escada
  cx(1.9, 0.82, 0.55, '#d9cfbd', -1.25, 0.5, -1.5); cx(2.0, 0.08, 0.62, '#8a5a34', -1.25, 0.95, -1.5); bate(-1.8, -1.5, 0.32); bate(-1.0, -1.5, 0.32);
  cx(0.62, 0.05, 0.45, '#3a3a3c', -0.7, 1.02, -1.5); for (const x of [-0.85, -0.55]) cil(0.1, 0.1, 0.03, '#1d1d1f', x, 1.06, -1.5);
  cil(0.16, 0.14, 0.18, '#b9c0c4', -0.85, 1.17, -1.5); cil(0.09, 0.09, 0.22, '#c9382b', -1.6, 1.1, -1.45); bola(0.2, '#aeb6ba', -1.95, 1.02, -1.45, 1, 0.45, 1);
  cx(2.0, 0.06, 0.26, ESCURA, -1.25, 1.7, -1.72); for (let i = 0; i < 6; i++) cil(0.1, 0.09, 0.14 + (i % 2) * 0.1, um(['#b9c0c4', '#2f8fa3', '#e9b949', '#d9603f']), -2.05 + i * 0.32, 1.82 + (i % 2) * 0.05, -1.72);
  cx(1.0, 0.07, 0.75, '#b57f46', -1.3, 0.72, 0.35); for (const x of [-1.72, -0.88]) for (const z of [0.05, 0.65]) cx(0.07, 0.62, 0.07, ESCURA, x, 0.4, z); bate(-1.3, 0.35, 0.45);
  for (const z of [-0.2, 0.9]) { cx(0.95, 0.07, 0.24, '#9a6434', -1.3, 0.45, z); for (const x of [-1.68, -0.92]) cx(0.07, 0.35, 0.2, ESCURA, x, 0.26, z); }
  cil(0.07, 0.06, 0.12, '#f4efe2', -1.45, 0.82, 0.3); bola(0.11, '#f2b441', -1.1, 0.83, 0.42, 1, 0.7, 1);
  cx(0.6, 0.45, 0.42, '#2f7fb8', 1.95, 0.34, -0.3); cx(0.64, 0.09, 0.46, '#f4efe2', 1.95, 0.6, -0.3); bate(1.95, -0.3, 0.3);
  for (let i = 0; i < 9; i++) cx(0.7, 0.07, 0.24, um(MADEIRA), 1.85, 0.2 + i * 0.24, -0.35 - i * 0.15); // escada para o andar de cima
  for (const x of [1.5, 2.2]) vara(V(x, 0.1, -0.2), V(x, 2.35, -1.65), 0.045, 0.045, ESCURA); bate(1.85, -1.3, 0.4);
  for (const x of [-0.5, 0.9]) { cil(0.008, 0.008, 0.4, ESCURA, x, 2.05, -0.3); cil(0.05, 0.13, 0.12, '#e9b949', x, 1.83, -0.3); }

  // ----- andar de cima: tábuas em pé, janela, varanda e telhado (some quando ele entra) -----
  destino = alto;
  cx(5.0, 0.14, 4.0, '#7d5030', 0, 2.34, 0);
  /** Altura do telhado em cada x: duas águas, cumeeira um pouco à direita. */
  const CUME = 0.7, teto = (x) => (x < CUME ? 5.05 - (CUME - x) * 0.27 : 5.05 - (x - CUME) * 0.33);
  const tabuas = (eixo, fixo, de, ate, topoDe, vao) => { for (let u = de + 0.1; u < ate; u += 0.2) { const y1 = topoDe(u); for (const [a, b] of vao && u > vao[0] && u < vao[1] ? [[2.4, vao[2]], [vao[3], y1]] : [[2.4, y1]]) eixo === 'x' ? cx(0.19, b - a, 0.08, um(MADEIRA), u, (a + b) / 2, fixo) : cx(0.08, b - a, 0.19, um(MADEIRA), fixo, (a + b) / 2, u); } };
  tabuas('x', 1.85, -2.45, 0.25, (u) => teto(u) - 0.08, [-1.55, -0.55, 3.0, 3.95]);
  tabuas('x', -1.9, -2.45, 2.45, (u) => teto(u) - 0.08);
  tabuas('z', -2.4, -1.9, 1.85, () => teto(-2.4) - 0.06);
  tabuas('z', 0.25, -1.9, 1.85, () => teto(0.25) - 0.08, [-0.1, 0.8, 2.4, 3.9]);
  cx(0.06, 1.5, 0.85, '#8a5530', 0.22, 3.15, 0.35); bola(0.04, '#d9b35b', 0.3, 3.1, 0.65); // porta do quarto
  // janela de seis vidros
  cx(1.0, 0.95, 0.04, '#4d6b78', -1.05, 3.47, 1.86);
  for (const y of [3.0, 3.32, 3.64, 3.95]) cx(1.1, 0.06, 0.08, '#f4efe2', -1.05, y, 1.91); for (const x of [-1.58, -1.05, -0.52]) cx(0.06, 1.0, 0.08, '#f4efe2', x, 3.47, 1.91);
  cx(0.3, 0.55, 0.02, '#a9c9d4', -1.3, 3.55, 1.89, 0, 0, 0.1);
  // varanda: guarda-corpo, postes, toalhas e a lâmpada
  for (const y of [2.82, 3.22]) { cx(2.2, 0.09, 0.08, '#8d5a2e', 1.35, y, 1.95); cx(0.08, 0.09, 3.9, '#8d5a2e', 2.45, y, 0); }
  for (const [x, z] of [[0.3, 1.95], [2.45, 1.95], [2.45, 0], [2.45, -1.88], [1.4, 1.95]]) cx(0.12, x === 1.4 ? 0.95 : teto(x) - 2.4, 0.12, '#6e4426', x, x === 1.4 ? 2.86 : (teto(x) + 2.4) / 2, z);
  cx(0.06, 0.55, 0.7, '#7fc4d6', 2.52, 2.98, 0.7); cx(0.06, 0.62, 0.34, '#3f4650', 2.52, 2.9, -0.75);
  bola(0.14, '#fff2c4', 2.45, teto(2.45) - 0.28, 2.05); cil(0.16, 0.12, 0.1, '#8a8f94', 2.45, teto(2.45) - 0.14, 2.05);
  cx(0.7, 0.45, 0.4, '#b98a5c', 1.85, 2.66, -1.4); cx(0.5, 0.06, 1.3, '#d9603f', 1.0, 2.62, -0.9); // baú e colchonete
  // telhado: telhas onduladas e os caibros à vista
  for (const [x0, x1] of [[-3.05, CUME], [CUME, 3.05]]) {
    const y0 = teto(x0), y1 = teto(x1), L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    cx(L, 0.05, 4.9, '#b9aa94', mx, my + 0.06, 0, 0, 0, a);
    for (let z = -2.4; z <= 2.42; z += 0.2) peca(new THREE.CylinderGeometry(0.05, 0.05, L, 6), sorte() < 0.2 ? '#a8957c' : '#c8bba5', V(mx, my + 0.08, z), new THREE.Euler(0, 0, a + Math.PI / 2));
    for (let z = -2.1; z <= 2.15; z += 0.7) cx(L, 0.11, 0.09, ESCURA, mx, my - 0.03, z, 0, 0, a);
  }
  cx(0.24, 0.09, 4.95, '#9b8c76', CUME, 5.15, 0);
  cx(2.2, 0.13, 0.13, ESCURA, 1.35, teto(2.45) - 0.12, 1.95);

  // ----- pergolado, rede, mesas e tralha de pesca -----
  destino = baixo;
  for (const [x, z] of [[-4.9, 1.9], [-4.9, 4.2], [-1.75, 4.2]]) { cx(0.17, 2.35, 0.17, '#6e4426', x, 1.17, z); bate(x, z, 0.14); }
  destino = frente;
  for (const z of [1.9, 3.05, 4.2]) cx(3.7, 0.14, 0.11, ESCURA, -3.25, 2.4, z);
  for (let x = -5.0; x <= -1.6; x += 0.38) cx(0.08, 0.09, 2.75, '#7a4c2a', x, 2.52, 3.05);
  for (let i = 0; i <= 22; i++) { const x = -5 + i * 0.158; bola(0.035, '#ffe58a', x, 2.27 - 0.07 * Math.abs(Math.sin(i * 0.9)), 4.3); }
  vara(V(-4.2, 2.45, 4.25), V(-4.45, 0.05, 4.4), 0.035, 0.02, '#8a6a44'); // cipó
  destino = baixo;
  { // rede azul, com franja, atada nos dois postes da esquerda
    const no = (t) => V(-4.85 + 0.25 * Math.sin(t * Math.PI), 1.5 - 0.82 * Math.sin(t * Math.PI), 2.0 + t * 2.1);
    for (let i = 0; i < 18; i++) { const a = no(i / 18), b = no((i + 1) / 18), d = b.clone().sub(a), larg = 0.12 + 0.55 * Math.sin(((i + 0.5) / 18) * Math.PI);
      cx(larg, 0.05, d.length() + 0.02, i % 4 === 1 ? '#5a7fe0' : '#2f57c4', (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, -Math.atan2(d.y, d.z), 0, 0);
      if (i > 2 && i < 15) for (let k = 0; k < 2; k++) cx(0.03, 0.24, 0.03, '#4468cf', (a.x + b.x) / 2 + larg / 2, a.y - 0.13, a.z + k * 0.06); }
    bate(-4.65, 3.05, 0.35);
  }
  // mesa com toalha e cadeiras de madeira
  cil(0.5, 0.56, 0.55, '#f4f1e2', -3.15, 0.5, 2.85, 0, 0, 0, 16); cil(0.52, 0.52, 0.05, '#fbf8ea', -3.15, 0.8, 2.85, 0, 0, 0, 16);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 0.32 + (i % 3) * 0.17; bola(0.09, i % 2 ? '#9bbf3f' : '#c4d65a', -3.15 + Math.cos(a) * 0.52, y, 2.85 + Math.sin(a) * 0.52, 0.6, 1, 0.6); }
  cil(0.09, 0.08, 0.18, '#e9b949', -3.1, 0.93, 2.8); bate(-3.15, 2.85, 0.45);
  const cadeira = (x, z, giro, assento, pes) => {
    const c = Math.cos(giro), s = Math.sin(giro), em = (i, j, k) => [x + i * c + k * s, j, z - i * s + k * c];
    cx(0.42, 0.06, 0.4, assento, ...em(0, 0.42, 0), 0, giro); cx(0.42, 0.42, 0.05, assento, ...em(0, 0.72, -0.2), 0, giro);
    for (const i of [-0.17, 0.17]) for (const k of [-0.17, 0.17]) cx(0.05, 0.42, 0.05, pes, ...em(i, 0.21, k), 0, giro);
    bate(x, z, 0.2);
  };
  cadeira(-3.95, 3.35, 2.2, '#d7ab6c', '#b88a50'); cadeira(-2.25, 2.55, -1.2, '#d7ab6c', '#b88a50'); cadeira(-2.45, 2.2, -0.2, '#c99b5e', '#a87c46');
  // mesa preta de plástico com as quatro cadeiras
  cx(0.85, 0.06, 0.85, '#3a3a42', -0.95, 0.68, 3.55, 0, 0.3); cil(0.05, 0.07, 0.62, '#3a3a42', -0.95, 0.35, 3.55); bate(-0.95, 3.55, 0.42);
  cadeira(-1.75, 3.55, 1.57, '#45454d', '#2e2e34'); cadeira(-0.15, 3.5, -1.57, '#45454d', '#2e2e34'); cadeira(-0.95, 4.3, 3.14, '#45454d', '#2e2e34'); cadeira(-0.95, 2.85, 0, '#45454d', '#2e2e34');
  // balde com as varas na parede, o sino da porta, a samambaia e a trepadeira
  cil(0.21, 0.17, 0.4, '#f2efe6', 2.75, 0.2, 2.15); cil(0.215, 0.205, 0.08, '#c9382b', 2.75, 0.24, 2.15); bate(2.75, 2.15, 0.22);
  vara(V(2.72, 0.25, 2.2), V(2.35, 1.9, 2.02), 0.022, 0.006, '#2b2b2e'); vara(V(2.82, 0.25, 2.12), V(2.55, 2.1, 2.02), 0.022, 0.006, '#8a3b24'); cil(0.05, 0.05, 0.07, '#9aa0a4', 2.62, 0.62, 2.18, 1.57);
  cil(0.02, 0.11, 0.16, '#3f8a45', 0.95, 1.98, 2.02); bola(0.045, '#e9b949', 0.95, 1.86, 2.02);
  for (let i = 0; i < 22; i++) { const a = i * 2.4; bola(0.17, um(['#4f8f3a', '#63a548', '#3f7a30']), -2.3 + Math.cos(a) * 0.22, 1.55 - (i % 5) * 0.08, 2.1 + Math.sin(a) * 0.14, 1, 0.35, 0.5); }
  vara(V(0.0, 0, 2.1), V(-0.1, 2.4, 2.02), 0.035, 0.015, '#6f5138'); destino = alto; for (let i = 0; i < 34; i++) bola(0.11, um(['#5a9a3f', '#72ad4c', '#46823a']), -0.25 + Math.sin(i * 1.7) * 0.33, 2.35 + i * 0.038, 2.0 + Math.cos(i * 2.3) * 0.08, 1, 0.55, 0.45); destino = baixo;
  // puxadinho aberto, atrás à direita
  for (const [x, z] of [[3.6, -2.9], [5.1, -2.9], [3.6, -1.5], [5.1, -1.5]]) { cx(0.12, 1.55, 0.12, '#6e4426', x, 0.78, z); bate(x, z, 0.12); }
  cx(2.0, 0.07, 1.9, '#b9aa94', 4.35, 1.65, -2.2, 0, 0, -0.08); cx(1.0, 0.1, 0.5, '#9a6434', 4.35, 0.62, -2.6); cil(0.28, 0.24, 0.55, '#3f6ea0', 4.7, 0.28, -1.95);

  // cada malha sai já no lugar do mapa: a esfera que o corte de visão e as sombras usam é a do mundo
  const malha = (lista, mat) => { const m = new THREE.Mesh(mergeGeometries(lista).translate(RANCHO.x, 0, RANCHO.z), mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.geometry.computeBoundingSphere(); grupo.add(m); return m; };
  const mBaixo = malha(baixo, material), mAlto = malha([...alto, ...frente], topo);

  let aberto = 0;
  return {
    grupo, solidos,
    malhas: [mBaixo, mAlto],
    porta: [RANCHO.x + 0.95, RANCHO.z + 2.9],
    /** Ele está dentro, atrás da casa ou sob o pergolado? Então o que está por cima sai da frente. */
    cobre(x, z) { const i = x - RANCHO.x, k = z - RANCHO.z; return (i > -5.2 && i < 3 && k > -5 && k < 1.9) || (i > -5.1 && i < -1.6 && k >= 1.9 && k < 4.3); },
    cortar(tirar, dt = 1) {
      aberto += ((tirar ? 1 : 0) - aberto) * Math.min(1, dt * 7);
      const some = aberto > 0.99; mAlto.visible = !some; const meio = aberto > 0.01 && !some;
      if (topo.transparent !== meio) { topo.transparent = meio; topo.needsUpdate = true; } topo.opacity = 1 - aberto; topo.depthWrite = !meio;
    },
  };
}
