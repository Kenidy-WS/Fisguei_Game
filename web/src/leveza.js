// Menos trabalho para a placa de vídeo sem mudar a imagem: a sombra usa uma versão magra do cenário e só do que a tela alcança.
import * as THREE from 'three';
import { MeshoptSimplifier as Magro } from 'meshoptimizer/simplifier';
import { anotar } from './registro.js';

const ERRO = 0.014; // em unidades do jogo: um ponto do mapa de sombras, que a borda macia já desfaz
const trocar = (_r, _o, _c, _s, g) => { if (g.userData.magra) { g.userData.cheia = g.index; g.index = g.userData.magra; } }, voltar = (_r, _o, _c, _s, g) => { if (g.userData.cheia) { g.index = g.userData.cheia; g.userData.cheia = null; } };

/** Prepara a versão magra de cada bloco, um por vez, com o carregamento na tela. */
export async function emagrecerSombras(blocos, folga) {
  try {
    await Magro.ready; let n = 0, t = performance.now();
    for (const m of blocos()) {
      const g = m.geometry; if (g.userData.magra || !g.index) continue;
      const q = Magro.simplify(new Uint32Array(g.index.array), g.attributes.position.array, 3, 0, ERRO, ['ErrorAbsolute', 'Permissive', 'Prune'])[0];
      if (q.length > 2 && q.length < g.index.count * 0.95) { g.userData.magra = m.userData.magra = new THREE.BufferAttribute(g.attributes.position.count < 65536 ? new Uint16Array(q) : q, 1); m.onBeforeShadow = trocar; m.onAfterShadow = voltar; }
      if (performance.now() - t > 8) { await folga(); t = performance.now(); if (blocos()[n] !== m) return; } n++;
    }
  } catch (e) { anotar('sombra magra falhou:', String(e)); } // sem ela, a sombra usa o cenário inteiro
}

const vista = new THREE.Frustum(), M = new THREE.Matrix4(), bola = new THREE.Sphere(), passo_ = new THREE.Vector3();
/** Antes de refazer a sombra: só entra quem está na tela ou pode jogar sombra nela. luz: do alvo até o sol. */
export function escolherSombras(blocos, camera, luz) {
  vista.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const cai = Math.hypot(luz.x, luz.z) / luz.y;
  for (const m of blocos) {
    const s = m.geometry.boundingSphere, r = s.radius + 0.5, alto = Math.max(0, s.center.y + s.radius + 0.2), L = alto * cai, n = Math.max(1, Math.ceil(L / r)); passo_.set(-luz.x, 0, -luz.z).normalize(); let sim = false;
    for (let i = 0; i <= n && !sim; i++) { bola.center.copy(s.center).addScaledVector(passo_, (L * i) / n); bola.center.y = s.center.y * (1 - i / n); bola.radius = r; sim = vista.intersectsSphere(bola); }
    m.castShadow = sim;
  }
}
