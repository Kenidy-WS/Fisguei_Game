import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { criarHalos, criarLampioes } from './luzes.js';

// O rancho do Jauru, feito a partir do rancho de verdade dele. Planta:
//  frente (+z): parede baixa com dois panos de ripado; em cima, a varanda (só na frente) com as portas dos dois quartos.
//  lateral esquerda (-x): porta de entrada perto da quina, pergolado com rede e mesas, janela do andar de cima.
//  lateral direita (+x): a outra janela. O conjunto é girado para a câmera ver a quina, como na foto.
// Do jogo, usa só o three e as luzes da noite (luzes.js): o protótipo mostra este mesmo arquivo.

/** Onde fica no mapa (margem leste, longe do começo). */
export const RANCHO = { x: 19, z: -4.6 };
const GIRO = 0.7, C = Math.cos(GIRO), S = Math.sin(GIRO);
/** Do desenho do rancho para o mapa, e de volta. */
const K = 1.15; // tamanho do rancho: o desenho abaixo é na escala 1
const noMapa = (x, z) => [RANCHO.x + (x * C + z * S) * K, RANCHO.z - (x * S - z * C) * K];
const noRancho = (x, z) => { const i = x - RANCHO.x, k = z - RANCHO.z; return [(i * C - k * S) / K, (i * S + k * C) / K]; };
/** Terreiro limpo: nada é plantado aqui dentro. */
export const noTerreiro = (x, z) => ((x - RANCHO.x + 0.8 * K) / (7.2 * K)) ** 2 + ((z - RANCHO.z - 1.8 * K) / (6.8 * K)) ** 2 < 1; // vai até perto do rio

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const MADEIRA = ['#a96f3c', '#b67e47', '#97602f', '#ad7440', '#8f5a30', '#bb8650'], RIPA = ['#c99257', '#bc8449', '#d29d62', '#b97f45'], ESCURA = '#5b3b25', CAIBRO = '#6a4329', CAL = '#e6dac0', POSTE = ['#7a5233', '#6d482d', '#85593a'];

/** Veio da madeira, desenhado no próprio aparelho: claro, com fibras, rachas e nós. O canto é branco, para o que não é madeira. */
function veio() {
  const N = 256, d = new Uint8Array(N * N * 4), T = Math.PI * 2;
  let q = 11; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const nos = Array.from({ length: 7 }, () => [r() * N, r() * N, 3 + r() * 5]), rachas = Array.from({ length: 16 }, () => [r() * N, r() * N, 18 + r() * 60]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { // x corre ao longo da tábua
    let onda = y + 2.6 * Math.sin((x / N) * T * 2 + Math.sin((y / N) * T * 3)) + 1.3 * Math.sin((x / N) * T * 5 + y * 0.11), perto = 0;
    for (const [a, b, raio] of nos) { let i = x - a, k = y - b; i -= N * Math.round(i / N); k -= N * Math.round(k / N); const m = Math.hypot(i * 0.45, k) / raio; if (m < 3) { onda += Math.sign(k) * raio * Math.exp(-m * m * 0.6); if (m < 1.1) perto = Math.max(perto, 1 - m * 0.75); } }
    let v = 0.9 + 0.07 * Math.sin((onda / N) * T * 19) + 0.05 * Math.sin((onda / N) * T * 43 + 1.7) + (r() - 0.5) * 0.07;
    v -= 0.2 * Math.max(0, Math.sin((onda / N) * T * 11 + 0.5)) ** 14;
    for (const [a, b, c] of rachas) { let i = x - a; i -= N * Math.round(i / N); if (Math.abs(i) < c / 2 && Math.abs(onda - b) < 0.8) v -= 0.3 * (1 - Math.abs(i) / (c / 2)); }
    v -= perto * 0.42;
    const t = x < 6 && y < 6 ? 255 : Math.max(0, Math.min(255, Math.round(v * 255))), o = (y * N + x) * 4;
    d[o] = d[o + 1] = d[o + 2] = t; d[o + 3] = 255;
  }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
const DE_MADEIRA = new Set([...MADEIRA, ...RIPA, ESCURA, CAIBRO, ...POSTE, '#8c5b32', '#6e4527', '#8a5832', '#7b4f30', '#7d4c2a', '#96603a', '#8b5632', '#a06a40', '#8d5c34', '#9a6434', '#b98249', '#8a5a34', '#b98a5c', '#d9ad6e', '#cf9f60', '#e0b67a', '#d3a466', '#b88a50', '#6c4529', '#7a4e2e', '#5f3d25', '#a5764f', '#97693f', '#ae8058', '#6f5138']);

export function criarRancho() {
  const grupo = new THREE.Group();
  const mapa = veio(), material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, map: mapa }), topo = material.clone();
  const baixo = [], alto = [], piso = [], frente = [], solidos = [], cor = new THREE.Color(), barro = new THREE.Color('#b9825a');
  let destino = baixo, q_ = 7;
  const sorte = () => (q_ = (q_ * 16807) % 2147483647) / 2147483647, um = (l) => l[Math.floor(sorte() * l.length)], mais = (v) => (sorte() - 0.5) * 2 * v;
  const bate = (x, z, r) => solidos.push([...noMapa(x, z), r * K]);
  const muro = (x0, z0, x1, z1) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.3)); for (let i = 0; i <= n; i++) bate(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, 0.08); };

  /** Coordenadas do veio: a fibra corre no sentido mais comprido da peça. O que não é madeira olha para o canto branco. */
  function fibrar(g, madeira) {
    const p = g.attributes.position, uv = new Float32Array(p.count * 2);
    if (madeira) {
      g.computeBoundingBox(); const b = g.boundingBox, t = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], eixo = t.indexOf(Math.max(...t)), du = 0.05 + sorte() * 0.9, dv = 0.05 + sorte() * 0.9;
      for (let i = 0; i < p.count; i++) { const c = [p.getX(i), p.getY(i), p.getZ(i)], resto = c.filter((_, j) => j !== eixo); uv[i * 2] = du + c[eixo] * 0.55; uv[i * 2 + 1] = dv + (resto[0] + resto[1]) * 0.85; }
    } else uv.fill(0.008);
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.userData.fibra = true;
  }
  /** Põe uma peça pronta no lugar, já pintada: luz de cima, sombra junto ao chão e barro na base das paredes. */
  function peca(geo, hex, pos, rot, esc, { sujo = false, grao = 0 } = {}) {
    const g = geo; if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
    if (!g.userData.fibra) fibrar(g, DE_MADEIRA.has(hex));
    const boost = DE_MADEIRA.has(hex) ? 1.14 : 1;
    if (pos) g.applyMatrix4(new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(rot || new THREE.Euler()), esc || V(1, 1, 1)));
    const p = g.attributes.position, nm = g.attributes.normal, c = new Float32Array(p.count * 3), tom = 1 + mais(0.05);
    for (let i = 0; i < p.count; i++) {
      cor.set(hex); const y = p.getY(i);
      if (sujo && y < 0.6) cor.lerp(barro, Math.min(0.75, (0.6 - y) * 1.5 + mais(0.12)));
      let k = (0.84 + 0.16 * nm.getY(i)) * tom * (1 + mais(grao));
      if (y < 0.3) k *= 0.82 + Math.max(0, y) * 0.6;
      c.set([cor.r * k * boost, cor.g * k * boost, cor.b * k * boost], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); destino.push(g);
  }
  const cx = (w, h, d, hex, x, y, z, rx = 0, ry = 0, rz = 0) => peca(new THREE.BoxGeometry(w, h, d), hex, V(x, y, z), new THREE.Euler(rx, ry, rz));
  /** Caixa de quinas arredondadas, para o que aparece de perto. */
  const macia = (w, h, d, hex, x, y, z, rx = 0, ry = 0, rz = 0, r = 0.035) => peca(new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), hex, V(x, y, z), new THREE.Euler(rx, ry, rz));
  const cil = (r1, r2, h, hex, x, y, z, rx = 0, ry = 0, rz = 0, s = 12) => peca(new THREE.CylinderGeometry(r1, r2, h, s), hex, V(x, y, z), new THREE.Euler(rx, ry, rz));
  const bola = (r, hex, x, y, z, ex = 1, ey = 1, ez = 1) => peca(new THREE.SphereGeometry(r, 10, 7), hex, V(x, y, z), null, V(ex, ey, ez));
  /** Pau roliço e irregular entre dois pontos. */
  const tora = (a, b, r1, r2, hex, torto = 0.14) => {
    const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r2, r1, d.length(), 9, 5), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), a_ = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + torto * Math.sin(a_ * 3 + y * 4 + q_ % 7) * 0.5 + torto * Math.sin(y * 7) * 0.4; p.setX(i, p.getX(i) * k + torto * 0.06 * Math.sin(y * 2.3)); p.setZ(i, p.getZ(i) * k); }
    g.computeVertexNormals(); fibrar(g, DE_MADEIRA.has(hex)); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()));
    peca(g, hex, a.clone().addScaledVector(d, 0.5), null, null, { grao: 0.07 });
  };
  const folha = (x, y, z, r, hex) => peca(new THREE.CircleGeometry(r, 5), hex, V(x, y, z), new THREE.Euler(-1.1 + mais(0.8), mais(1.4), mais(3)), V(1, 0.55, 1));
  const cipo = (pontos, r, hex, lados = 5) => peca(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), (pontos.length - 1) * 4, r, lados), hex);
  /** Parede caiada, com a barra suja de barro e o peitoril. eixo 'x' = de frente; 'z' = de lado. */
  const parede = (eixo, fixo, de, ate) => {
    const L = ate - de, m = (de + ate) / 2, g = new THREE.BoxGeometry(eixo === 'x' ? L : 0.18, 0.95, eixo === 'x' ? 0.18 : L, eixo === 'x' ? Math.ceil(L / 0.16) : 1, 8, eixo === 'x' ? 1 : Math.ceil(L / 0.16));
    peca(g, CAL, V(eixo === 'x' ? m : fixo, 0.56, eixo === 'x' ? fixo : m), null, null, { sujo: true, grao: 0.035 });
    macia(eixo === 'x' ? L : 0.27, 0.08, eixo === 'x' ? 0.27 : L, '#d3c2a0', eixo === 'x' ? m : fixo, 1.07, eixo === 'x' ? fixo : m);
  };
  /** Ripado: ripas deitadas, cada uma um pouco diferente, presas em montantes. */
  const ripado = (eixo, fixo, de, ate, y0, y1) => {
    const m = (de + ate) / 2, L = ate - de;
    for (let y = y0 + 0.07; y < y1 - 0.02; y += 0.145) { const g = new THREE.BoxGeometry(eixo === 'x' ? L - mais(0.04) : 0.055, 0.075 + mais(0.008), eixo === 'x' ? 0.055 : L - mais(0.04)); peca(g, um(RIPA), V(eixo === 'x' ? m : fixo, y + mais(0.008), eixo === 'x' ? fixo : m), new THREE.Euler(eixo === 'x' ? 0 : mais(0.006), 0, eixo === 'x' ? mais(0.006) : 0), null, { grao: 0.06 }); }
    for (let u = de; u <= ate + 0.01; u += L / Math.max(1, Math.round(L / 1.1))) macia(eixo === 'x' ? 0.075 : 0.09, y1 - y0, eixo === 'x' ? 0.09 : 0.075, '#8c5b32', eixo === 'x' ? u : fixo, (y0 + y1) / 2, eixo === 'x' ? fixo : u);
  };
  const pilar = (x, z, h = 2.4) => macia(0.3, h, 0.3, CAL, x, h / 2, z, 0, 0, 0, 0.07);

  // ----- chão: terra vermelha que se desfaz no capim, com pedrinhas e folhas secas -----
  { const g = new THREE.RingGeometry(0, 1, 56, 9), p = g.attributes.position, c = [];
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), r = Math.hypot(p.getX(i), p.getY(i)), k = 1 + 0.11 * Math.sin(a * 5 + 1) * r + 0.07 * Math.sin(a * 11 + 2) * r; p.setXY(i, p.getX(i) * k * 5.6, p.getY(i) * k * 4.5); c.push(r); }
    const n = g.attributes.position.count; fibrar(g, false); g.rotateX(-Math.PI / 2); g.translate(-1.2, 0.013, 0.6); peca(g, '#ffffff');
    const col = g.attributes.color, terra = new THREE.Color('#b97243'), beira = new THREE.Color('#8f9144');
    for (let i = 0; i < n; i++) { cor.copy(terra).lerp(beira, Math.min(1, Math.max(0, (c[i] - 0.62) / 0.38 + mais(0.16)))).multiplyScalar(1 + mais(0.07)); col.setXYZ(i, cor.r, cor.g, cor.b); }
  }
  for (let i = 0; i < 110; i++) { const x = -6 + sorte() * 10, z = -3.2 + sorte() * 7.4; sorte() < 0.5 ? bola(0.02 + sorte() * 0.04, um(['#a5663c', '#c8946a', '#8d7a66']), x, 0.02, z, 1, 0.5, 1) : folha(x, 0.03, z, 0.06, um(['#b9913f', '#9a6b33', '#c7a64b'])); }
  for (let i = 0; i < 46; i++) { const a = sorte() * 6.283, x = -1.2 + Math.cos(a) * (5 + sorte() * 0.9), z = 0.6 + Math.sin(a) * (4 + sorte() * 0.8); for (let k = 0; k < 4; k++) peca(new THREE.ConeGeometry(0.025, 0.24 + sorte() * 0.14, 4), um(['#6f9a35', '#84ad42', '#5c8a2e']), V(x + mais(0.08), 0.12, z + mais(0.08)), new THREE.Euler(mais(0.35), 0, mais(0.35))); }

  // ----- térreo -----
  macia(4.95, 0.12, 4.35, '#9a9086', 0, 0.06, 0, 0, 0, 0, 0.04); // contrapiso
  for (let i = 0; i < 14; i++) { const x = -2.17 + i * 0.334, corte = mais(1.3); for (const [a, b] of [[-2.0, corte], [corte + 0.012, 2.0]]) { cx(0.32, 0.02, b - a, um(['#a5764f', '#97693f', '#ae8058']), x, 0.13, (a + b) / 2); for (const z of [a + 0.07, b - 0.07]) for (const k of [-0.09, 0.09]) cx(0.022, 0.006, 0.022, '#40342c', x + k, 0.142, z); } }
  // frente: dois panos de ripado
  parede('x', 2.1, -2.3, -0.08); parede('x', 2.1, 0.08, 2.3); muro(-2.4, 2.1, 2.4, 2.1);
  // lateral esquerda: a porta perto da quina da frente
  parede('z', -2.4, -2.0, 0.45); muro(-2.4, -2.1, -2.4, 0.3); muro(-2.4, 2.1, -2.4, 2.1);
  // fundo e lateral direita
  parede('x', -2.1, -2.3, 2.3); parede('z', 2.4, -2.0, 2.0); muro(-2.4, -2.1, 2.4, -2.1); muro(2.4, -2.1, 2.4, 2.1);
  ripado('x', -2.1, -2.25, 2.25, 1.11, 2.4); ripado('z', 2.4, -1.95, 1.95, 1.11, 2.4);
  destino = frente;
  ripado('x', 2.1, -2.25, -0.12, 1.11, 2.4); ripado('x', 2.1, 0.12, 2.25, 1.11, 2.4);
  ripado('z', -2.4, -1.95, 0.45, 1.11, 2.4); ripado('z', -2.4, 0.5, 1.9, 2.02, 2.42);
  // pregos das ripas nos montantes
  const prego = (x, y, z, eixo) => peca(new THREE.CylinderGeometry(0.014, 0.014, 0.016, 6), '#3a302a', V(x, y, z), new THREE.Euler(eixo === 'x' ? Math.PI / 2 : 0, 0, eixo === 'x' ? 0 : Math.PI / 2));
  for (let y = 1.18; y < 2.36; y += 0.145) { for (const x of [-2.2, -1.18, -0.14, 0.14, 1.18, 2.2]) prego(x, y, 2.152, 'x'); destino = frente; for (const z of [-1.9, -0.75, 0.42]) prego(-2.452, y, z, 'z'); }
  // frechal: a viga que amarra o alto das paredes
  destino = baixo;
  macia(4.9, 0.14, 0.16, '#6e4527', 0, 2.36, -2.1); macia(0.16, 0.14, 4.25, '#6e4527', 2.4, 2.36, 0); destino = frente; macia(4.9, 0.14, 0.16, '#6e4527', 0, 2.36, 2.1); macia(0.16, 0.14, 4.25, '#6e4527', -2.4, 2.36, 0);
  destino = baixo;
  for (const [x, z] of [[-2.4, -2.1], [2.4, -2.1], [-2.4, 2.1], [2.4, 2.1], [0, 2.1]]) pilar(x, z);
  for (const z of [0.5, 1.9]) macia(0.2, 2.02, 0.11, '#6e4527', -2.4, 1.02, z);
  macia(0.22, 0.1, 1.5, '#6e4527', -2.4, 2.02, 1.2);
  macia(0.07, 1.9, 0.62, '#8a5832', -2.14, 1.08, 0.2, 0, 0.55); // folha da porta, aberta para dentro
  // degrau, soleira e chinelo
  macia(0.55, 0.14, 1.55, '#aba297', -2.75, 0.07, 1.2, 0, 0, 0, 0.05); macia(0.36, 0.09, 0.62, '#9b9288', -3.18, 0.05, 1.05, 0, 0.12, 0, 0.04);
  for (const [z, a] of [[1.45, 0.35], [1.62, 0.1]]) macia(0.3, 0.05, 0.12, '#c4372a', -2.82, 0.165, z, 0, a, 0, 0.025);
  // o enfeite em cima da porta
  cil(0.03, 0.11, 0.15, '#4c9a4e', -2.56, 1.92, 1.2); bola(0.05, '#e9b949', -2.56, 1.83, 1.2); for (const k of [-0.1, 0.1]) folha(-2.57, 2.0, 1.2 + k, 0.11, '#c4372a');

  // ----- dentro: cozinha, mesa com bancos, isopor, lampiões e a escada -----
  macia(2.2, 0.82, 0.55, '#d9cdb6', -0.95, 0.54, -1.68); macia(2.3, 0.09, 0.66, '#8a5a34', -0.95, 1.0, -1.66); muro(-2.0, -1.65, 0.1, -1.65);
  macia(0.64, 0.06, 0.46, '#34343a', -0.35, 1.07, -1.66); for (const x of [-0.5, -0.2]) cil(0.1, 0.1, 0.03, '#19191c', x, 1.12, -1.66);
  cil(0.17, 0.14, 0.2, '#b9c0c4', -0.5, 1.23, -1.66); cil(0.18, 0.18, 0.02, '#cfd5d8', -0.5, 1.34, -1.66); bola(0.035, '#2a2a2e', -0.5, 1.37, -1.66);
  cil(0.09, 0.07, 0.24, '#c9382b', -1.3, 1.16, -1.6); bola(0.22, '#aeb6ba', -1.72, 1.08, -1.62, 1, 0.45, 1); cil(0.06, 0.06, 0.1, '#e9b949', -0.95, 1.09, -1.55);
  macia(2.2, 0.06, 0.28, ESCURA, -0.95, 1.78, -1.92); for (let i = 0; i < 7; i++) cil(0.09 + mais(0.02), 0.09, 0.13 + sorte() * 0.14, um(['#b9c0c4', '#2f8fa3', '#e9b949', '#d9603f', '#f0ece0']), -1.85 + i * 0.3, 1.93, -1.92);
  macia(1.1, 0.08, 0.8, '#b98249', -0.9, 0.78, 0.35); for (const x of [-1.34, -0.46]) for (const z of [0.05, 0.65]) tora(V(x, 0.12, z), V(x, 0.75, z), 0.045, 0.04, ESCURA); muro(-1.2, 0.35, -0.6, 0.35);
  for (const z of [-0.25, 0.95]) { macia(1.05, 0.08, 0.26, '#9a6434', -0.9, 0.52, z); for (const x of [-1.3, -0.5]) macia(0.08, 0.4, 0.22, ESCURA, x, 0.32, z); }
  cil(0.07, 0.055, 0.13, '#f4efe2', -1.15, 0.89, 0.28); bola(0.11, '#f2b441', -0.72, 0.89, 0.45, 1, 0.65, 1); cil(0.17, 0.12, 0.07, '#e8e2d2', -0.72, 0.85, 0.45);
  macia(0.66, 0.46, 0.46, '#2f7fb8', 0.75, 0.38, 1.6, 0, 0.2, 0, 0.07); macia(0.7, 0.1, 0.5, '#f4efe2', 0.75, 0.65, 1.6, 0, 0.2, 0, 0.045); bate(0.75, 1.6, 0.2);
  for (let i = 0; i < 9; i++) macia(0.72, 0.07, 0.25, um(MADEIRA), 1.9, 0.28 + i * 0.245, 0.9 - i * 0.24);
  for (const x of [1.54, 2.26]) tora(V(x, 0.12, 1.1), V(x, 2.42, -1.15), 0.05, 0.05, ESCURA, 0.05); muro(1.9, 0.6, 1.9, -0.9);
  tora(V(1.52, 0.95, 1.05), V(1.52, 2.95, -0.85), 0.035, 0.035, '#8d5c34', 0.03); for (const t of [0.05, 0.5, 0.95]) tora(V(1.52, 0.12 + t * 1.9, 1.1 - t * 1.9), V(1.52, 0.95 + t * 2, 1.05 - t * 1.9), 0.028, 0.028, ESCURA, 0.02);
  for (const [x, z] of [[-0.9, 0.35], [0.9, -0.6]]) { cil(0.008, 0.008, 0.45, ESCURA, x, 2.15, z); cil(0.05, 0.15, 0.13, '#e9b949', x, 1.9, z); bola(0.05, '#fff3b0', x, 1.83, z); }

  // ----- andar de cima: piso, quartos de tábua em pé, varanda só na frente, telhado -----
  destino = piso; // o que fica quando ele sobe: chão, guarda-corpo e o que está no piso
  const PISO = 2.46, Z_PORTAS = 0.65, teto = (x) => 5.45 - Math.abs(x) * 0.22; // duas águas, com o triângulo virado para a varanda
  // o piso tem o vão da escada
  for (const [x0, x1, z0, z1] of [[-2.55, 1.45, -2.25, 2.25], [1.45, 2.55, -2.25, -0.75], [1.45, 2.55, 0.62, 2.25]]) macia(x1 - x0, 0.17, z1 - z0, '#7b4f30', (x0 + x1) / 2, PISO, (z0 + z1) / 2, 0, 0, 0, 0.04);
  for (let x = -2.3; x <= 2.35; x += 0.46) for (const [z0, z1] of x > 1.45 ? [[-2.27, -0.75], [0.62, 2.27]] : [[-2.27, 2.27]]) macia(0.1, 0.11, z1 - z0, CAIBRO, x, PISO - 0.12, (z0 + z1) / 2); // barrotes aparentes
  destino = alto;
  /** Tábuas em pé, de larguras um pouco diferentes, com mata-junta. */
  const tabuas = (eixo, fixo, de, ate, topoDe, vaos = []) => {
    for (let u = de, i = 0; u < ate - 0.02; i++) {
      const w = Math.min(ate - u, 0.22 + mais(0.035)), m = u + w / 2, y1 = topoDe(m), vao = vaos.find((v) => m > v[0] && m < v[1]);
      for (const [a, b] of vao ? [[PISO, vao[2]], [vao[3], y1]] : [[PISO, y1]]) if (b - a > 0.05) {
        const fora = (i % 2 ? 0.012 : 0) * Math.sign(fixo || 1);
        peca(new THREE.BoxGeometry(eixo === 'x' ? w - 0.014 : 0.07, b - a, eixo === 'x' ? 0.07 : w - 0.014, 1, 5, 1), um(MADEIRA), V(eixo === 'x' ? m : fixo + fora, (a + b) / 2, eixo === 'x' ? fixo + fora : m), null, null, { grao: 0.09 });
      }
      u += w;
    }
  };
  tabuas('x', -2.05, -2.4, 2.4, (x) => teto(x) - 0.08);
  for (const x of [-2.45, 2.45]) { for (let z = -1.85; z < Z_PORTAS; z += 0.45) { if (z > -1.15 && z < 0.05) continue; macia(0.03, teto(x) - PISO - 0.14, 0.05, '#7a4e2e', x, (PISO + teto(x) - 0.1) / 2, z + mais(0.02), 0, 0, 0, 0.012); }
    for (const y of [PISO + 0.14, 4.3]) macia(0.06, 0.1, 2.75, '#6e4527', x * 1.008, y, -0.72);
    for (const z of [-2.06, Z_PORTAS]) macia(0.14, teto(x) - PISO, 0.14, '#6e4527', x, (PISO + teto(x)) / 2 - 0.05, z); }
  const JAN = [-1.05, -0.05, 3.2, 4.15]; // z de, z até, y de, y até
  for (const x of [-2.4, 2.4]) tabuas('z', x, -2.05, Z_PORTAS, (z) => teto(x) - 0.07, [JAN]);
  tabuas('x', Z_PORTAS, -2.4, 2.4, (x) => teto(x) - 0.07, [[0.66, 1.64, PISO, PISO + 1.9]]);
  tabuas('z', 0, -2.0, Z_PORTAS, (z) => teto(0) - 0.2); // parede entre os dois quartos
  // as duas janelas, de seis vidros, uma em cada lateral
  for (const lado of [-1, 1]) {
    const x = lado * 2.4, z = (JAN[0] + JAN[1]) / 2, y = (JAN[2] + JAN[3]) / 2;
    cx(0.04, 0.95, 1.0, '#45636f', x, y, z);
    for (const d of [-0.47, -0.16, 0.16, 0.47]) macia(0.07, 0.055, 1.07, '#f1ece0', x + lado * 0.05, y + d, z, 0, 0, 0, 0.02);
    for (const d of [-0.5, 0, 0.5]) macia(0.07, 1.0, 0.055, '#f1ece0', x + lado * 0.05, y, z + d, 0, 0, 0, 0.02);
    cx(0.01, 0.6, 0.22, '#b4d2dc', x + lado * 0.03, y + 0.08, z - 0.22, 0.12);
    macia(0.16, 0.09, 1.2, ESCURA, x + lado * 0.06, JAN[2] - 0.06, z);
  }
  // as portas dos dois quartos, voltadas para a varanda
  macia(0.07, 1.72, 0.92, '#a06a40', 1.66, PISO + 0.95, Z_PORTAS - 0.42); // a da direita fica aberta, para dentro
  for (const x of [1.15]) for (const d of [-0.5, 0.5]) macia(0.09, 1.86, 0.12, ESCURA, x + d, PISO + 1.0, Z_PORTAS + 0.08);
  macia(1.1, 0.09, 0.12, ESCURA, 1.15, PISO + 1.94, Z_PORTAS + 0.08);
  for (const x of [-1.15]) {
    macia(0.92, 1.72, 0.07, '#a06a40', x, PISO + 0.95, Z_PORTAS + 0.07);
    for (let k = -0.3; k <= 0.31; k += 0.2) cx(0.17, 1.6, 0.02, um(['#b98249', '#ae8058', '#a5764f']), x + k, PISO + 0.93, Z_PORTAS + 0.115);
    for (const d of [-0.5, 0.5]) macia(0.09, 1.86, 0.12, ESCURA, x + d, PISO + 1.0, Z_PORTAS + 0.08); macia(1.1, 0.09, 0.12, ESCURA, x, PISO + 1.94, Z_PORTAS + 0.08);
    bola(0.045, '#d9b35b', x + 0.3, PISO + 0.95, Z_PORTAS + 0.15);
    for (const y of [0.42, 1.5]) { macia(0.82, 0.11, 0.025, '#8d5c34', x, PISO + y, Z_PORTAS + 0.135); cx(0.2, 0.04, 0.012, '#2e2a28', x - 0.33, PISO + y, Z_PORTAS + 0.155); }
  }
  destino = piso;
  // varanda: postes, guarda-corpo de duas réguas e o refletor
  destino = alto; for (const x of [-2.42, -0.85, 0.85, 2.42]) tora(V(x, PISO, 2.16), V(x, teto(x) - 0.07, 2.16), 0.075, 0.065, um(POSTE));
  destino = piso;
  for (const y of [PISO + 0.46, PISO + 0.9]) { macia(4.95, 0.12, 0.07, '#8d5c34', 0, y, 2.22); for (const x of [-2.47, 2.47]) macia(0.07, 0.12, 1.55, '#8d5c34', x, y, 1.45); }
  destino = alto;
  bola(0.12, '#fff2c4', -2.42, teto(-2.42) - 0.38, 2.34); cil(0.17, 0.13, 0.11, '#9aa0a4', -2.42, teto(-2.42) - 0.24, 2.34);
  destino = piso;
  macia(0.75, 0.42, 0.42, '#b98a5c', 1.85, PISO + 0.3, -1.6); macia(0.85, 0.16, 1.5, '#d9603f', -1.35, PISO + 0.17, -1.2, 0, 0, 0, 0.07); macia(0.6, 0.13, 0.32, '#f1ece0', -1.35, PISO + 0.3, -1.75, 0, 0, 0, 0.06);
  destino = alto;
  // duas águas com a cumeeira da frente para os fundos: o triângulo olha para a varanda
  for (const [x0, x1] of [[-3.0, 0], [0, 3.0]]) {
    const g = new THREE.PlaneGeometry(x1 - x0, 5.5, 8, 100); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i); const ponta = Math.abs(x) > 2.99 ? Math.sin(z * 2.1) * 0.035 : 0; p.setXYZ(i, x + ponta, teto(x) + 0.09 + Math.sin((z * 2 * Math.PI) / 0.223) * 0.033, z); }
    g.computeVertexNormals(); peca(g, '#c3b39b', null, null, null, { grao: 0.08 });
    const col = g.attributes.color; for (let i = 0; i < p.count; i++) if (Math.sin(p.getX(i) * 3.1 + 2) * Math.sin(p.getZ(i) * 1.7) > 0.45) col.setXYZ(i, col.getX(i) * 0.86, col.getY(i) * 0.83, col.getZ(i) * 0.8);
  }
  tora(V(0, teto(0) + 0.13, -2.82), V(0, teto(0) + 0.13, 2.82), 0.085, 0.085, '#a4937b', 0.05); // cumeeira
  for (const x of [-2.42, -1.65, -0.85, 0, 0.85, 1.65, 2.42]) macia(0.09, 0.11, 5.25, CAIBRO, x, teto(x) - 0.03, 0); // terças
  for (const z of [-2.1, -0.7, Z_PORTAS, 2.16]) for (const x of [-2.85, 2.85]) tora(V(x, teto(x) - 0.1, z), V(0, teto(0) - 0.1, z), 0.05, 0.05, CAIBRO, 0.04);
  // tesoura da frente: a viga que fecha o triângulo e o pendural no meio
  tora(V(-2.5, teto(2.42) - 0.12, 2.16), V(2.5, teto(2.42) - 0.12, 2.16), 0.065, 0.065, CAIBRO, 0.03);
  tora(V(0, teto(2.42) - 0.12, 2.16), V(0, teto(0) - 0.1, 2.16), 0.055, 0.05, CAIBRO, 0.03);
  for (const d of [-1, 1]) tora(V(0, teto(2.42) - 0.08, 2.16), V(d * 1.1, teto(1.1) - 0.13, 2.16), 0.04, 0.04, CAIBRO, 0.03);
  for (let z = -2.4; z <= 2.45; z += 0.54) for (const x of [-2.92, 2.92]) macia(0.22, 0.09, 0.07, ESCURA, x, teto(x) - 0.01, z, 0, 0, x > 0 ? -0.2 : 0.2);
  destino = piso;
  for (let x = -2.2; x <= 2.2; x += 0.2) cx(0.17, 0.018, 1.42, um(['#a5764f', '#97693f', '#ae8058']), x, PISO + 0.095, 1.42); // tábuas do chão da varanda
  for (let x = -2.3; x <= 2.3; x += 0.33) macia(0.05, 0.42, 0.035, '#7a4e2e', x, PISO + 0.68, 2.22, 0, 0, 0, 0.012); // balaústres
  destino = alto;
  // fio de luzinhas da varanda
  cipo([[-2.4, 0.3], [-1.2, 0.45], [0, 0.3], [1.2, 0.45], [2.4, 0.3]].map(([x, d]) => V(x, teto(2.42) + 0.12 - d, d > 0.4 ? 2.33 : 2.3)), 0.008, '#3a2c20');

  // ----- pergolado na lateral esquerda -----
  destino = baixo;
  const PX = -5.15, Z0 = -2.05, Z1 = 0.45;
  for (const [x, z] of [[PX, Z0], [PX, -0.35], [PX, Z1], [-2.62, Z1], [-2.62, Z0]]) { tora(V(x, 0, z), V(x + mais(0.03), 2.3, z), 0.1, 0.085, um(POSTE)); bate(x, z, 0.1); }
  destino = baixo; // o pergolado é de fora: fica quando ele entra
  for (const [x, z] of [[PX, Z0], [PX, -0.35], [PX, Z1], [-2.62, Z1], [-2.62, Z0]]) { for (const d of [-0.38, 0.38]) if (z + d > Z0 - 0.1 && z + d < Z1 + 0.1) tora(V(x, 1.88, z), V(x, 2.31, z + d), 0.04, 0.04, ESCURA, 0.03); cil(0.014, 0.014, 0.23, '#3a302a', x, 2.34, z, 0, 0, Math.PI / 2, 6); }
  for (const x of [PX, -3.9, -2.62]) tora(V(x, 2.34, Z0 - 0.35), V(x, 2.34, Z1 + 0.4), 0.07, 0.07, ESCURA, 0.06);
  for (let z = Z0 - 0.25; z <= Z1 + 0.35; z += 0.3) macia(3.15, 0.075, 0.085, um(['#6c4529', '#7a4e2e', '#5f3d25']), -3.85, 2.45 + mais(0.01), z, 0, mais(0.012), 0);
  for (const [x0, z0, x1, z1] of [[PX - 0.05, Z1 + 0.4, -2.45, Z1 + 0.4], [PX - 0.18, Z0 - 0.3, PX - 0.18, Z1 + 0.4]]) for (let i = 0; i <= 18; i++) { const t = i / 18; bola(0.032, '#ffe58a', x0 + (x1 - x0) * t, 2.33 - 0.09 * Math.abs(Math.sin(t * Math.PI * 4)), z0 + (z1 - z0) * t); }
  cipo([V(-5.45, 0.02, 0.85), V(-5.1, 0.7, 0.62), V(-5.28, 1.5, 0.75), V(-4.95, 2.36, 0.55)], 0.028, '#8a6a44'); cipo([V(-5.3, 0.02, 0.7), V(-5.3, 0.9, 0.78), V(-5.05, 1.7, 0.6), V(-5.2, 2.4, 0.3)], 0.016, '#7a5a38');
  destino = baixo;
  { // rede azul de franja, entre os dois postes de fora
    const Za = Z0, Zb = -0.35, meio = (u, w) => [PX + 0.04 + w * (0.07 + 0.5 * Math.sin(u * Math.PI) ** 0.8), 1.55 - 0.95 * Math.sin(u * Math.PI) + 0.24 * w * w * Math.sin(u * Math.PI), Za + (Zb - Za) * u];
    const g = new THREE.PlaneGeometry(2, 1, 12, 24), p = g.attributes.position, onde = [];
    for (let i = 0; i < p.count; i++) { const w = p.getX(i), u = 0.5 - p.getY(i); onde.push(w); const [a, b, c] = meio(u, w); p.setXYZ(i, a, b, c); }
    g.computeVertexNormals(); peca(g, '#2f56c6', null, null, null, { grao: 0.05 });
    const col = g.attributes.color; for (let i = 0; i < p.count; i++) if (Math.abs(Math.abs(onde[i]) - 0.5) < 0.1) col.setXYZ(i, col.getX(i) * 2.2, col.getY(i) * 1.9, col.getZ(i) * 1.15);
    for (let i = 2; i <= 34; i++) for (const w of [-1, 1]) { const [a, b, c] = meio(i / 36, w); cipo([V(a, b, c), V(a + w * 0.03, b - 0.15, c + mais(0.02)), V(a + w * 0.04, b - 0.3 - sorte() * 0.05, c)], 0.013, i % 2 ? '#4a70d8' : '#3a5fc8', 3); }
    for (const [u, z] of [[0, Za], [1, Zb]]) { const [a, b, c] = meio(u, 0); cipo([V(a, b, c), V(PX, 1.68, z)], 0.018, '#e8e2d2'); }
    muro(PX, -1.75, PX, -0.65);
  }
  // mesa redonda com a toalha de folhas e as cadeiras de madeira
  { const g = new THREE.CylinderGeometry(0.52, 0.6, 0.58, 48, 6, true), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), t = 0.5 - p.getY(i) / 0.58, k = 1 + 0.085 * Math.sin(a * 9) * t; p.setXYZ(i, p.getX(i) * k, p.getY(i) + (t > 0.95 ? Math.sin(a * 9 + 1) * 0.025 : 0), p.getZ(i) * k); }
    g.computeVertexNormals(); g.translate(-3.75, 0.54, -0.9); peca(g, '#f4f1e0', null, null, null, { grao: 0.03 });
    cil(0.53, 0.53, 0.035, '#fbf8ea', -3.75, 0.845, -0.9, 0, 0, 0, 32);
    for (let i = 0; i < 44; i++) { const a = i * 2.39, y = 0.33 + ((i * 7) % 11) * 0.043, r = 0.535 + 0.06 * (0.85 - y) + 0.03 * Math.sin(a * 9) * (0.85 - y) * 2; peca(new THREE.CircleGeometry(0.075, 6), i % 3 ? '#a3c440' : '#d2dc62', V(-3.75 + Math.cos(a) * r * 1.02, y, -0.9 + Math.sin(a) * r * 1.02), new THREE.Euler(0, Math.PI / 2 - a, sorte() * 3), V(0.55, 1, 1)); }
    cil(0.09, 0.075, 0.19, '#e9b949', -3.7, 0.95, -0.95); cil(0.05, 0.06, 0.24, '#4c9a4e', -3.9, 0.98, -0.75); bate(-3.75, -0.9, 0.35);
  }
  /** Lugar de uma peça de móvel girado. */
  const movel = (x, z, giro) => { const c = Math.cos(giro), s = Math.sin(giro); return (i, j, k) => [x + i * c + k * s, j, z - i * s + k * c]; };
  const cadeiraMadeira = (x, z, giro) => {
    const em = movel(x, z, giro), v = (i, j, k) => V(...em(i, j, k));
    for (let k = -0.14; k <= 0.15; k += 0.095) macia(0.44, 0.035, 0.085, um(['#d9ad6e', '#cf9f60', '#e0b67a']), ...em(0, 0.46, k), 0, giro);
    for (const j of [0.68, 0.8, 0.92]) macia(0.44, 0.07, 0.035, '#d3a466', ...em(0, j, -0.21), 0, giro);
    for (const i of [-0.21, 0.21]) { tora(v(i, 0, 0.2), v(i, 0.46, -0.12), 0.025, 0.025, '#b88a50', 0.02); tora(v(i, 0, -0.2), v(i, 0.98, -0.22), 0.028, 0.025, '#b88a50', 0.02); }
  };
  const cadeiraPlastico = (x, z, giro) => {
    const em = movel(x, z, giro), v = (i, j, k) => V(...em(i, j, k));
    macia(0.46, 0.055, 0.44, '#3b3b43', ...em(0, 0.45, 0), 0, giro, 0, 0.025);
    for (const i of [-0.19, 0.19]) { tora(v(i * 1.2, 0, 0.23), v(i, 0.45, 0.18), 0.026, 0.033, '#303038', 0.01); tora(v(i * 1.2, 0, -0.23), v(i, 0.45, -0.18), 0.026, 0.033, '#303038', 0.01);
      cipo([v(i * 1.18, 0.45, -0.19), v(i * 1.25, 0.68, -0.22), v(i * 1.3, 0.66, 0.02), v(i * 1.28, 0.45, 0.19)], 0.028, '#3b3b43'); } // braços
    cipo([v(-0.2, 0.45, -0.19), v(-0.2, 0.85, -0.26), v(-0.1, 0.99, -0.28), v(0.1, 0.99, -0.28), v(0.2, 0.85, -0.26), v(0.2, 0.45, -0.19)], 0.03, '#3b3b43');
    for (const i of [-0.09, 0, 0.09]) tora(v(i, 0.47, -0.2), v(i, 0.97, -0.28), 0.024, 0.024, '#44444d', 0.01);
  };
  cadeiraMadeira(-4.55, -1.0, 1.75); cadeiraMadeira(-3.1, -1.45, -0.7); cadeiraMadeira(-3.0, -0.45, -1.9);
  // mesa preta de plástico e as quatro cadeiras, perto da porta
  { const x = -4.45, z = 1.7; cil(0.52, 0.52, 0.055, '#35353d', x, 0.7, z, 0, 0, 0, 24); tora(V(x, 0.05, z), V(x, 0.68, z), 0.055, 0.045, '#2c2c33', 0.01); for (let a = 0; a < 6.2; a += 1.571) tora(V(x, 0.14, z), V(x + Math.cos(a) * 0.32, 0.02, z + Math.sin(a) * 0.32), 0.03, 0.022, '#2c2c33', 0.01); bate(x, z, 0.25);
    cil(0.06, 0.05, 0.14, '#e8e2d2', x + 0.18, 0.8, z - 0.1);
    cadeiraPlastico(x - 0.8, z, 1.57); cadeiraPlastico(x + 0.75, z - 0.05, -1.57); cadeiraPlastico(x, z + 0.8, 3.14); cadeiraPlastico(x - 0.05, z - 0.78, 0); }
  // balde com as varas na quina da frente
  { const x = -1.95, z = 2.55; cil(0.22, 0.17, 0.42, '#f2efe6', x, 0.21, z, 0, 0, 0, 18); cil(0.225, 0.215, 0.09, '#c9382b', x, 0.25, z, 0, 0, 0, 18); peca(new THREE.TorusGeometry(0.215, 0.012, 5, 20), '#d8d4ca', V(x, 0.42, z), new THREE.Euler(Math.PI / 2, 0, 0)); bate(x, z, 0.16);
    for (const [dx, topo_, cor_] of [[-0.05, [-2.2, 1.95, 2.2], '#2b2b2e'], [0.08, [-1.75, 2.2, 2.2], '#8a3b24'], [0, [-2.0, 1.75, 2.22], '#2f6ea0']]) { tora(V(x + dx, 0.25, z), V(...topo_), 0.022, 0.005, cor_, 0.02); cil(0.05, 0.05, 0.07, '#9aa0a4', x + dx * 0.6, 0.62, z - 0.07, 1.57); } }
  // samambaia pendurada, trepadeira da quina do pergolado e vasos
  cil(0.012, 0.012, 0.4, ESCURA, -2.66, 1.95, -0.1); cil(0.13, 0.09, 0.15, '#8a5a34', -2.66, 1.7, -0.1);
  for (let i = 0; i < 28; i++) { const a = i * 2.39, r = 0.2 + sorte() * 0.22; cipo([V(-2.66, 1.76, -0.1), V(-2.66 + Math.cos(a) * r * 0.7, 1.86 - sorte() * 0.1, -0.1 + Math.sin(a) * r * 0.7), V(-2.66 + Math.cos(a) * r * 1.2, 1.45 + sorte() * 0.25, -0.1 + Math.sin(a) * r * 1.2)], 0.014, um(['#4f9a3a', '#66ae48', '#3f8a30'])); }
  cipo([V(-2.62, 0, 0.56), V(-2.56, 0.9, 0.5), V(-2.68, 1.7, 0.58), V(-2.55, 2.5, 0.52)], 0.02, '#6f5138');
  destino = baixo;
  for (let i = 0; i < 150; i++) { const t = sorte(); folha(-2.55 + mais(0.1) - (t > 0.8 ? 0.06 : 0), 1.7 + t * 1.9 + mais(0.12), 0.45 + mais(0.34) * (0.4 + t), 0.085 + sorte() * 0.045, um(['#5a9a3f', '#72ad4c', '#46823a', '#86bd55'])); }
  destino = baixo;
  for (const [x, z, k] of [[-5.55, -1.3, 1], [-5.6, 2.75, 0.8]]) { macia(0.5, 0.26, 0.34, '#b98a5c', x, 0.13, z, 0, 0.4 * k, 0, 0.07); for (let i = 0; i < 26; i++) folha(x + mais(0.22), 0.32 + sorte() * 0.3, z + mais(0.16), 0.11, um(['#4f8f3a', '#63a548', '#2f6a2a'])); }
  // puxadinho aberto, atrás à direita
  for (const [x, z] of [[3.5, -2.9], [5.0, -2.9], [3.5, -1.4], [5.0, -1.4]]) { tora(V(x, 0, z), V(x, 1.65, z), 0.085, 0.075, um(POSTE)); bate(x, z, 0.1); }
  { const g = new THREE.PlaneGeometry(2.1, 2.0, 38, 2); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 1.74 - p.getX(i) * 0.09 + Math.sin((p.getX(i) * 2 * Math.PI) / 0.22) * 0.03); g.translate(4.25, 0, -2.15); g.computeVertexNormals(); peca(g, '#b8a890', null, null, null, { grao: 0.08 }); }
  macia(1.1, 0.1, 0.5, '#9a6434', 4.25, 0.62, -2.55); for (const x of [3.8, 4.7]) macia(0.08, 0.6, 0.4, ESCURA, x, 0.3, -2.55);
  cil(0.29, 0.25, 0.58, '#3f6ea0', 4.55, 0.29, -1.85, 0, 0, 0, 20); cil(0.3, 0.3, 0.04, '#335d8a', 4.55, 0.6, -1.85, 0, 0, 0, 20);
  for (let i = 0; i < 4; i++) tora(V(3.55, 0.12 + i * 0.15, -2.2 + mais(0.1)), V(3.6, 0.12 + i * 0.15, -1.55 + mais(0.1)), 0.075, 0.07, um(MADEIRA)); // lenha

  for (let i = 0; i < 4; i++) cil(0.052, 0.052, 0.008, '#d9ad6e', 3.601, 0.12 + i * 0.15, -1.545, Math.PI / 2, 0, 0, 10);
  // cada malha sai já no lugar do mapa: a esfera que o corte de visão e as sombras usam é a do mundo
  const malha = (lista, mat) => { const g = mergeGeometries(lista).scale(K, K, K).rotateY(GIRO).translate(RANCHO.x, 0, RANCHO.z), m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; g.computeBoundingSphere(); grupo.add(m); return m; };
  const mBaixo = malha(baixo, material), mFrente = malha(frente, topo), mPiso = malha(piso, topo.clone()), mAlto = malha(alto, topo.clone());
  const some = (m, v, dt) => { // desaparece aos poucos
    const a = (m.userData.a || 0) + ((v ? 1 : 0) - (m.userData.a || 0)) * Math.min(1, dt * 7); m.userData.a = a;
    m.visible = a <= 0.99; const meio = a > 0.01 && a <= 0.99, t = m.material;
    if (t.transparent !== meio) { t.transparent = meio; t.needsUpdate = true; } t.opacity = 1 - a; t.depthWrite = !meio;
  };
  // ----- subir: do pé da escada à varanda, passando pelo quarto -----
  const EM_CIMA = (PISO + 0.09) * K, CHAO = 0.02, ponto = (x, z, y) => [...noMapa(x, z), y];
  const PE = [1.9, 1.4], VARANDA = [ponto(1.9, -1.15, EM_CIMA), ponto(1.15, -1.15, EM_CIMA), ponto(1.15, 1.4, EM_CIMA)];

  // ----- à noite: sala, porta, varanda, janelas, pergolado e quintal acesos -----
  const acesos = [], luzes = [], vidros = [];
  const mundoDe = (g) => g.scale(K, K, K).rotateY(GIRO).translate(RANCHO.x, 0, RANCHO.z);
  const ponto3 = (x, y, z) => { const [a, b] = noMapa(x, z); return V(a, y * K, b); };
  /** Peças que brilham, presas na malha que as esconde junto (telhado, parede da frente...). */
  const acender = (dono, geos, hex, halos = [], tam = 1.3) => {
    const g = new THREE.Group();
    if (geos.length) g.add(new THREE.Mesh(mundoDe(mergeGeometries(geos)), new THREE.MeshBasicMaterial({ color: hex })));
    if (halos.length) g.add(criarHalos(halos.map(([x, y, z]) => ponto3(x, y, z)), tam * 0.65));
    dono.add(g); acesos.push(g);
  };
  const lamp = (x, y, z, r = 0.055) => new THREE.SphereGeometry(r, 8, 6).translate(x, y, z);
  const luz = (x, z, r, f = 0.8) => { const [a, b] = noMapa(x, z); luzes.push({ x: a, z: b, r: r * K, f: f * 0.5 }); }; // várias lâmpadas juntas: cada uma fraca
  // sala: as duas luminárias que já existiam agora acendem, e uma arandela sobre a cozinha
  acender(mBaixo, [lamp(-0.9, 1.83, 0.35, 0.09), lamp(0.9, 1.83, -0.6, 0.09), lamp(-0.95, 2.05, -1.93, 0.075)], '#ffe9ad', [[-0.9, 1.83, 0.35], [0.9, 1.83, -0.6]], 1.5);
  luz(-0.9, 0.35, 2.4, 0.7); luz(0.9, -0.6, 2.4, 0.7); luz(-0.95, -1.4, 1.8, 0.5);
  // arandela ao lado da porta
  acender(mFrente, [lamp(-2.56, 1.66, 0.58, 0.085), lamp(-2.56, 1.66, 1.88, 0.085)], '#ffd98a', [[-2.62, 1.66, 0.58], [-2.62, 1.66, 1.88]], 1.1);
  luz(-3.6, 1.2, 2.6, 0.75);
  // varanda: o fio de luzinhas e o refletor do canto
  const fio = []; for (let i = 0; i <= 14; i++) { const x = -2.3 + i * 0.329; fio.push(lamp(x, teto(2.42) - 0.24 - 0.13 * Math.abs(Math.sin((x / 2.4) * Math.PI * 2)), 2.34, 0.045)); }
  acender(mAlto, [...fio, lamp(-2.42, teto(-2.42) - 0.38, 2.36, 0.13)], '#ffe58a', [[-2.42, teto(-2.42) - 0.38, 2.4], [-1.2, 4.4, 2.38], [0, 4.55, 2.38], [1.2, 4.4, 2.38], [2.4, 4.5, 2.38]], 1.25);
  for (const x of [-1.6, 1.6]) luz(x, 3.4, 2.6, 0.7);
  // janelas dos quartos, com a luz de dentro
  acender(mAlto, [-1, 1].map((l) => new THREE.BoxGeometry(0.012, 0.93, 0.98).translate(l * 2.428, 3.675, -0.55)), '#f4b75c', [[-2.55, 3.65, -0.55], [2.55, 3.65, -0.55]], 1.6);
  luz(-3.9, -0.55, 2.0, 0.4); luz(3.9, -0.55, 2.0, 0.4);
  // pergolado: o fio de lâmpadas que já existia
  const perg = []; for (const [x0, z0, x1, z1] of [[PX - 0.05, Z1 + 0.4, -2.45, Z1 + 0.4], [PX - 0.18, Z0 - 0.3, PX - 0.18, Z1 + 0.4]]) for (let i = 0; i <= 18; i++) { const t = i / 18; perg.push(lamp(x0 + (x1 - x0) * t, 2.33 - 0.09 * Math.abs(Math.sin(t * Math.PI * 4)), z0 + (z1 - z0) * t, 0.045)); }
  acender(mBaixo, perg, '#ffe58a', [[-4.6, 2.28, 0.85], [-3.2, 2.28, 0.85], [-5.33, 2.28, -0.3], [-5.33, 2.28, -1.7]], 1.2);
  luz(-4.2, -0.9, 3.0, 0.55); luz(-4.45, 1.7, 2.2, 0.55);
  // quintal: três lampiões de poste
  const quintal = [[-5.3, 3.75], [-0.4, 4.0], [3.4, 2.9]].map(([x, z]) => { const [a, b] = noMapa(x, z); solidos.push([a, b, 0.1]); luzes.push({ x: a, z: b, r: 3.0, f: 0.5 }); return { x: a, y: 1.25, z: b, poste: 1.25 }; });
  const postesDoQuintal = criarLampioes(quintal); grupo.add(postesDoQuintal);
  const noite = (v) => { for (const g of acesos) g.visible = v; postesDoQuintal.userData.noite(v); };
  noite(false);
  return {
    grupo, solidos, luzes, noite,
    malhas: [mBaixo, mFrente, mPiso, mAlto],
    porta: noMapa(-3.2, 1.2),
    /** Ele está mesmo dentro de casa? Atrás dela ou no pergolado não conta. */
    dentro(x, z) { const [i, k] = noRancho(x, z); return i > -2.4 && i < 2.4 && k > -2.1 && k < 2.1; },
    peDaEscada: noMapa(...PE),
    subida: () => [ponto(1.9, 1.05, CHAO + 0.2), ...VARANDA],
    descida: () => [...VARANDA.slice(0, 2).reverse(), ponto(1.9, 1.05, CHAO + 0.2), ponto(...PE, CHAO)],
    altura: EM_CIMA,
    /** Já saiu do quarto para a varanda? Aí a casa fica inteira e a câmera vem para a frente. */
    naFrente(x, z) { return noRancho(x, z)[1] > 0.8; },
    /** Toque visto de frente: o ponto da varanda na direção do dedo, ou null se foi fora dela. */
    toqueNaVaranda(o, d) {
      const n = [S, C], p = noMapa(0, 1.55), k = d.x * n[0] + d.z * n[1]; if (Math.abs(k) < 1e-4) return null;
      const u = ((p[0] - o.x) * n[0] + (p[1] - o.z) * n[1]) / k, y = o.y + d.y * u, [i] = noRancho(o.x + d.x * u, o.z + d.z * u);
      return u > 0 && i > -2.6 && i < 2.6 && y > EM_CIMA - 0.5 && y < EM_CIMA + 2.4 ? ponto(Math.max(-2.1, Math.min(2.1, i)), 1.55, EM_CIMA) : null;
    },
    /** A cadeira da varanda: onde ele senta, para onde olha e de onde a câmera o vê, abaixo do beiral. */
    assento: ponto(0, 1.55, EM_CIMA), frente: Math.atan2(-C, S),
    vista(aspecto, fov, olho, mira) {
      const d = Math.max(9.5, 3.5 / (Math.tan((fov * Math.PI) / 360) * aspecto)) * K, g = GIRO - 0.2, [x, z] = noMapa(0, 1.5), h = EM_CIMA + 0.35;
      mira.set(x, h, z); olho.set(x + Math.sin(g) * d, h + d * 0.09, z + Math.cos(g) * d);
    },
    /** modo: '' de fora, 'dentro' no térreo, 'cima' no andar de cima: o que está por cima dele sai da frente. */
    cortar(modo, dt = 1) { some(mAlto, !!modo, dt); some(mPiso, modo === 'dentro', dt); some(mFrente, modo === 'dentro', dt); },
  };
}
