import * as THREE from 'three';
import { desenharPeixe, contorno } from './peixes.js';

const W = 512, H = 288, COMP = 1.15; // pintura e comprimento do corpo na cena
/** A boca, no espaço do peixe: é por aqui que o anzol segura. */
export const BOCA = new THREE.Vector3(COMP / 2 - 0.015, -0.012, 0);

/** Peixe 3D: corpo cheio com a pintura do álbum e nadadeiras finas. Nariz em +X; nada ondulando o corpo todo. */
export function criarPeixe3D(p) {
  const tela = document.createElement('canvas'); tela.width = W; tela.height = H;
  desenharPeixe(tela, p);
  const pintura = new THREE.CanvasTexture(tela); pintura.colorSpace = THREE.SRGBColorSpace; pintura.anisotropy = 4;
  const { L, A, cy, x0, cima, baixo } = contorno(p, W, H), e = COMP / L, gordo = p.arte.bigode ? 0.78 : p.arte.h > 0.5 ? 0.36 : 0.5;
  const nado = { value: 0 }, forca = { value: 1 };
  const ondula = (m) => {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.nado = nado; sh.uniforms.forca = forca;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float nado, forca;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat s = clamp(0.32 - position.x, 0.0, 1.4); transformed.z += sin(nado - s * 2.4) * 0.26 * forca * s * s;');
    };
    return m;
  };
  const g = new THREE.Group();
  // corpo: anéis do focinho à cauda
  const N = 34, V = 20, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const u = (i / N) ** 1.35 * 0.995, t = cima(u) * A, b = baixo(u) * A, meio = (t + b) / 2, h = (b - t) / 2, larg = h * gordo * (1.12 - 0.35 * u);
    for (let k = 0; k <= V; k++) {
      const a = (k / V) * Math.PI * 2, y = meio - Math.cos(a) * h, z = Math.sin(a) * larg;
      pos.push(COMP / 2 - u * COMP, -y * e, z * e); uv.push((x0 + u * L + (i ? 0 : 1)) / W, 1 - (cy + meio - Math.cos(a) * h * 0.95) / H);
    }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < V; k++) { const c = i * (V + 1) + k, d = c + V + 1; idx.push(c, c + 1, d, c + 1, d + 1, d); }
  const corpo = new THREE.BufferGeometry();
  corpo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); corpo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); corpo.setIndex(idx); corpo.computeVertexNormals();
  const casca = new THREE.Mesh(corpo, ondula(new THREE.MeshPhongMaterial({ map: pintura, shininess: 55, specular: '#4d5a55', side: THREE.DoubleSide })));
  // nadadeiras, cauda e barbilhões: a própria pintura, recortada, numa lâmina no meio do corpo
  const lamina = new THREE.PlaneGeometry(W * e, H * e, 48, 1); lamina.rotateY(Math.PI); lamina.scale(1, 1, 1);
  const q = lamina.attributes.position, quv = lamina.attributes.uv;
  for (let i = 0; i < q.count; i++) { const px = (COMP / 2 - q.getX(i)) / e; void px; }
  // a pintura olha para a esquerda; na cena o nariz é +X
  for (let i = 0; i < q.count; i++) { const fx = quv.getX(i), fy = quv.getY(i); q.setXYZ(i, COMP / 2 - (fx * W - x0) * e, -((1 - fy) * H - cy) * e, 0); }
  lamina.computeVertexNormals();
  const nadadeiras = new THREE.Mesh(lamina, ondula(new THREE.MeshLambertMaterial({ map: pintura, alphaTest: 0.5, side: THREE.DoubleSide })));
  casca.castShadow = true; casca.frustumCulled = nadadeiras.frustumCulled = false; // o nado sai da caixa original
  g.add(casca, nadadeiras);
  // peitorais abertas, uma de cada lado
  const forma = new THREE.Shape(); forma.moveTo(0, 0.03); forma.quadraticCurveTo(-0.13, 0.05, -0.23, -0.05); forma.quadraticCurveTo(-0.14, -0.1, 0, -0.035);
  const larg0 = (baixo(0.24) - cima(0.24)) / 2 * A * gordo * e;
  for (const l of [-1, 1]) {
    const n = new THREE.Mesh(new THREE.ShapeGeometry(forma, 6), new THREE.MeshLambertMaterial({ color: p.arte.n, side: THREE.DoubleSide }));
    n.position.set(COMP / 2 - 0.25 * COMP, -A * 0.12 * e, l * larg0 * 0.92); n.rotation.set(l * 0.5, l * 0.6, 0.15); g.add(n);
  }
  return {
    grupo: g, rabo(t, f = 1) { nado.value = t; forca.value = f; },
    descartar() { g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); pintura.dispose(); },
  };
}

/** Comprimento na cena: cresce com o peso, sem sumir nem tomar a tela. */
export const tamanhoNaCena = (peso) => THREE.MathUtils.clamp(0.95 + Math.log10(peso + 1) * 0.75, 1, 2.3);
