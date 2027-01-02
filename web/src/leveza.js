// Menos trabalho para a placa de vídeo sem mudar a imagem: a sombra usa uma versão magra do cenário e só do que a tela alcança.
import * as THREE from 'three';
import { MeshoptSimplifier as Magro } from 'meshoptimizer/simplifier';
import { anotar } from './registro.js';

const ERRO = 0.014; // em unidades do jogo: um ponto do mapa de sombras, que a borda macia já desfaz
const trocar = (_r, _o, _c, _s, g) => { if (g.userData.magra) { g.userData.cheia = g.index; g.index = g.userData.magra; } }, voltar = (_r, _o, _c, _s, g) => { if (g.userData.cheia) { g.index = g.userData.cheia; g.userData.cheia = null; } };

/** Prepara a versão magra de cada bloco, um por vez, com o carregamento na tela. */
const magrasDe = new WeakMap();
export async function emagrecerSombras(blocos, folga) {
  try {
    await Magro.ready; let n = 0, t = performance.now();
    for (const m of blocos()) {
      const g = m.geometry; if (g.userData.magra || !g.index) continue;
      const feita = magrasDe.get(g.index); // forma repetida: a mesma para todas as cópias
      if (feita !== undefined) { if (feita) { g.userData.magra = m.userData.magra = feita; m.onBeforeShadow = trocar; m.onAfterShadow = voltar; } n++; continue; }
      const q = Magro.simplify(new Uint32Array(g.index.array), g.attributes.position.array, 3, 0, ERRO, ['ErrorAbsolute', 'Permissive', 'Prune'])[0];
      if (q.length > 2 && q.length < g.index.count * 0.95) { g.userData.magra = m.userData.magra = new THREE.BufferAttribute(g.attributes.position.count < 65536 ? new Uint16Array(q) : q, 1); m.onBeforeShadow = trocar; m.onAfterShadow = voltar; }
      if (m.isInstancedMesh) magrasDe.set(g.index, g.userData.magra || null);
      if (performance.now() - t > 8) { await folga(); t = performance.now(); if (blocos()[n] !== m) return; } n++;
    }
  } catch (e) { anotar('sombra magra falhou:', String(e)); } // sem ela, a sombra usa o cenário inteiro
}

const vista = new THREE.Frustum(), M = new THREE.Matrix4(), bola = new THREE.Sphere(), passo_ = new THREE.Vector3();
/** Antes de refazer a sombra: só entra quem está na tela ou pode jogar sombra nela. luz: do alvo até o sol. */
export function escolherSombras(blocos, camera, luz) {
  escolhidas = true;
  vista.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const cai = Math.hypot(luz.x, luz.z) / luz.y;
  for (const m of blocos) {
    const s = m.boundingSphere || m.geometry.boundingSphere, r = s.radius + 0.5, alto = Math.max(0, s.center.y + s.radius + 0.2), L = alto * cai, n = Math.max(1, Math.ceil(L / r)); passo_.set(-luz.x, 0, -luz.z).normalize(); let sim = false;
    for (let i = 0; i <= n && !sim; i++) { bola.center.copy(s.center).addScaledVector(passo_, (L * i) / n); bola.center.y = s.center.y * (1 - i / n); bola.radius = r; sim = vista.intersectsSphere(bola); }
    m.castShadow = sim;
  }
}

/**
 * Sombra em duas partes. A do que não se mexe (casas, árvores, trapiche) é desenhada uma vez e guardada; a cada atualização ela é copiada
 * e só o que se mexe (pescador, bichos, barco) é desenhado por cima. Antes, o cenário inteiro era refeito a cada 2 ou 3 quadros: um quadro
 * pesado no meio dos leves, que se sentia como engasgo ao andar.
 * Quem precisa da sombra completa de uma vista própria (foto, minimapa) chama escolherSombras antes de desenhar: vale só para aquele quadro.
 */
export function guardarSombras(renderer, sol, cena, lista, soltos) {
  const S = renderer.shadowMap, inteira = S.render, limpar = renderer.clear, raiz = new THREE.Object3D(); raiz.matrixAutoUpdate = false;
  let guardada = null, chave = '', quais = null, magras = -1, falhou = false;
  const memoria = (r) => renderer.properties.get(r).__webglFramebuffer;
  /** Copia a profundidade de um mapa para o outro; o mapa em uso continua ligado. */
  const copiar = (de, para, emUso) => { const g = renderer.getContext(); g.bindFramebuffer(g.READ_FRAMEBUFFER, memoria(de)); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, memoria(para)); g.blitFramebuffer(0, 0, de.width, de.height, 0, 0, para.width, para.height, g.DEPTH_BUFFER_BIT, g.NEAREST); g.bindFramebuffer(g.READ_FRAMEBUFFER, memoria(emUso)); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, memoria(emUso)); };
  S.render = function (luzes, qual, camera) {
    if (falhou || escolhidas || qual !== cena || !S.needsUpdate || luzes.length !== 1 || luzes[0] !== sol) { if (escolhidas && qual === cena && S.needsUpdate) { escolhidas = false; chave = ''; } return inteira.call(S, luzes, qual, camera); }
    const blocos = lista(), a = sol.position, b = sol.target.position, n = blocos.reduce((s, m) => s + (m.visible ? 1 : 0) + (m.userData.magra ? 1000 : 0), 0), agora = `${a.x.toFixed(3)},${a.y.toFixed(3)},${a.z.toFixed(3)},${b.x.toFixed(3)},${b.z.toFixed(3)},${sol.shadow.camera.right}`;
    let nova = false;
    if (agora !== chave || quais !== blocos || n !== magras || !guardada) {
      nova = true; chave = agora; quais = blocos; magras = n; for (const m of blocos) m.castShadow = true;
      raiz.children = blocos; inteira.call(S, luzes, raiz, camera); raiz.children = []; S.needsUpdate = true;
    }
    for (const m of blocos) m.castShadow = false;
    // bicho e barco só fazem sombra perto do que a tela mostra
    vista.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const m of soltos()) { if (m.userData.semSombra ??= !m.castShadow) continue; bola.copy(m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere)).applyMatrix4(m.matrixWorld); bola.radius += 2.5; m.castShadow = vista.intersectsSphere(bola); }
    const mapa = sol.shadow.map;
    if (!guardada) {
      guardada = new THREE.WebGLRenderTarget(mapa.width, mapa.height); const d = guardada.depthTexture = new THREE.DepthTexture(mapa.width, mapa.height, mapa.depthTexture.type); d.format = mapa.depthTexture.format; d.minFilter = d.magFilter = THREE.NearestFilter; renderer.initRenderTarget(guardada);
    }
    renderer.clear = () => { if (nova) copiar(mapa, guardada, mapa); else copiar(guardada, mapa, mapa); };
    try { inteira.call(S, luzes, cena, camera); } finally { renderer.clear = limpar; }
    if (nova && !conferida) { conferida = true; const g = renderer.getContext(), e = g.getError(); if (e) { falhou = true; for (const m of blocos) m.castShadow = true; S.needsUpdate = true; anotar('sombra guardada não funciona aqui:', e); } }
  };
}
let escolhidas = false, conferida = false;
