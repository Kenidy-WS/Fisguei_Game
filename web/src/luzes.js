// Luzes da noite. Em vez de uma luz de verdade por lampião (cada uma pesa em todos os pontos da tela), o chão de cada região
// ganha um "mapa de luz" pintado na montagem: uma leitura de textura por ponto, custo igual com 5 ou 50 lampiões.
// O pescador leva a própria claridade (nlDele). Fora da noite, nlForca é 0 e nada é calculado.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const N = 256, tela = document.createElement('canvas'); tela.width = tela.height = N;
const lapis = tela.getContext('2d');
const mapa = new THREE.CanvasTexture(tela); mapa.flipY = false; mapa.generateMipmaps = false; mapa.minFilter = THREE.LinearFilter;

export const NL = {
  nlMapa: { value: mapa }, nlArea: { value: new THREE.Vector4(-32, -42, 1 / 64, 1 / 76) },
  nlForca: { value: 0 }, nlDele: { value: new THREE.Vector4(0, 0, 0, 0) },
};

/** Pinta o mapa de luz da região. luzes: [{x, z, r (alcance), f (força 0 a 1)}]; ext: os limites do mapa. */
export function assarLuz(luzes, ext) {
  const x0 = -ext.x - 1, z0 = ext.z0 - 1, w = ext.x * 2 + 2, h = ext.z1 - ext.z0 + 2;
  NL.nlArea.value.set(x0, z0, 1 / w, 1 / h);
  lapis.globalCompositeOperation = 'source-over'; lapis.fillStyle = '#000'; lapis.fillRect(0, 0, N, N);
  lapis.globalCompositeOperation = 'screen'; // luzes juntas não se somam até estourar
  for (const { x, z, r = 2.6, f = 0.8 } of luzes) {
    lapis.save(); lapis.translate(((x - x0) / w) * N, ((z - z0) / h) * N); lapis.scale(N / w, N / h);
    const g = lapis.createRadialGradient(0, 0, 0, 0, 0, r);
    for (const [p, a] of [[0, 1], [0.25, 0.7], [0.55, 0.28], [0.8, 0.08], [1, 0]]) g.addColorStop(p, `rgba(255,182,112,${a * f})`);
    lapis.fillStyle = g; lapis.fillRect(-r, -r, r * 2, r * 2); lapis.restore();
  }
  mapa.needsUpdate = true;
}

const PARS = 'uniform sampler2D nlMapa; uniform vec4 nlArea, nlDele; uniform float nlForca;\n';
const CONTA = `if (nlForca > 0.0) {
  mat3 volta_ = transpose(mat3(viewMatrix)); vec3 w_ = volta_ * (-vViewPosition) + cameraPosition;
  vec3 l_ = texture2D(nlMapa, (w_.xz - nlArea.xy) * nlArea.zw).rgb * (1.0 - smoothstep(3.6, 5.6, w_.y));
  outgoingLight += (diffuseColor.rgb * 2.8 + 0.012) * l_ * nlForca;
  vec3 d_ = nlDele.xyz - w_; float q_ = dot(d_, d_);
  if (nlDele.w > 0.0 && q_ < 24.0) { float de_ = 0.45 + 0.55 * max(dot(volta_ * normal, d_ * inversesqrt(q_ + 0.001)), 0.0);
    outgoingLight += (diffuseColor.rgb + 0.01) * vec3(1.0, 0.74, 0.46) * (nlDele.w * nlForca * exp(-q_ * 0.17) * de_); }
}
`;
/** Chamado na compilação de todo material: só os iluminados recebem a conta. */
export function iluminar(sh) {
  if (!/Mesh(Lambert|Standard|Phong)Material/.test(sh.shaderType || '') || !sh.fragmentShader.includes('#include <opaque_fragment>') || sh.fragmentShader.includes('nlMapa')) return; // material encadeado passa aqui duas vezes
  Object.assign(sh.uniforms, NL);
  sh.fragmentShader = PARS + sh.fragmentShader.replace('#include <opaque_fragment>', CONTA + '#include <opaque_fragment>');
}

/** Halo redondo e macio, desenhado uma vez. */
const brilho = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const p = c.getContext('2d'), g = p.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,235,190,0.95)'); g.addColorStop(0.18, 'rgba(255,190,100,0.45)'); g.addColorStop(0.5, 'rgba(255,150,60,0.10)'); g.addColorStop(1, 'rgba(255,140,50,0)');
  p.fillStyle = g; p.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
})();
export function criarHalos(pontos, tamanho = 1.3) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pontos.flatMap((p) => [p.x, p.y, p.z]), 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ map: brilho, size: tamanho, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85 }));
  m.renderOrder = 4; return m;
}

/**
 * Lampiões de uma região, em três desenhos no total (ferro, vidro e halo).
 * lista: [{x, y (onde apoia), z, poste (altura do mourão até o chão, 0 se já há apoio)}]
 */
export function criarLampioes(lista) {
  const ferro = [], vidro = [], focos = [];
  const peca = (l, geo, x, y, z) => { geo.translate(x, y, z); l.push(geo); };
  for (const { x, y, z, poste = 0 } of lista) {
    if (poste) { peca(ferro, new THREE.CylinderGeometry(0.045, 0.065, poste, 7), x, y - poste / 2, z); peca(ferro, new THREE.CylinderGeometry(0.11, 0.13, 0.07, 8), x, y - poste + 0.03, z); }
    peca(ferro, new THREE.CylinderGeometry(0.12, 0.09, 0.05, 8), x, y + 0.025, z);
    peca(vidro, new THREE.CylinderGeometry(0.095, 0.075, 0.19, 8), x, y + 0.145, z);
    peca(ferro, new THREE.ConeGeometry(0.155, 0.11, 8), x, y + 0.295, z);
    peca(ferro, new THREE.SphereGeometry(0.03, 6, 4), x, y + 0.36, z);
    peca(ferro, new THREE.CylinderGeometry(0.165, 0.165, 0.018, 8), x, y + 0.245, z); // aba do chapéu
    for (let i = 0; i < 4; i++) { const g = (i / 4) * Math.PI * 2 + Math.PI / 4; peca(ferro, new THREE.CylinderGeometry(0.01, 0.01, 0.2, 4), x + Math.cos(g) * 0.092, y + 0.145, z + Math.sin(g) * 0.092); } // hastes em volta do vidro
    if (poste) peca(ferro, new THREE.CylinderGeometry(0.068, 0.068, 0.035, 7), x, y - poste * 0.45, z);
    focos.push(new THREE.Vector3(x, y + 0.16, z));
  }
  const grupo = new THREE.Group(); if (!lista.length) { grupo.userData.noite = () => {}; return grupo; }
  const vm = new THREE.MeshBasicMaterial(), halos = criarHalos(focos);
  grupo.add(new THREE.Mesh(mergeGeometries(ferro), new THREE.MeshLambertMaterial({ color: '#4a3526' })), new THREE.Mesh(mergeGeometries(vidro), vm), halos);
  grupo.userData.noite = (v) => { vm.color.set(v ? '#ffe3a0' : '#cfc3a4'); halos.visible = v; };
  grupo.userData.noite(false);
  return grupo;
}
