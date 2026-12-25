// Fotografa os peixes do jogo nadando, quadro a quadro, para a tela de carregar. Uso: python3 arte/marca/nado.py
import * as THREE from 'three';
import { criarPeixe3D } from '../../web/src/peixe3d.js';
import { PEIXES } from '../../web/src/peixes.js';
const W = 340, H = 190, r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(W, H);
window.nadar = (id, n, ciclo) => {
  const c = new THREE.Scene(), l = new THREE.DirectionalLight('#dffaff', 2.5); l.position.set(-1, 6, 3); c.add(l, new THREE.HemisphereLight('#c8f7f5', '#2c6f86', 1.9));
  const k = new THREE.OrthographicCamera(-1.02, 1.02, 0.57, -0.57, 0.1, 20); k.position.z = 6; const p = criarPeixe3D(PEIXES.find((q) => q.id === id), { proprio: true }); p.grupo.rotation.set(0.12, Math.PI - 0.5, 0, 'YXZ'); p.grupo.position.x = -0.06; p.grupo.scale.setScalar(0.98); c.add(p.grupo);
  const t = document.createElement('canvas'); t.width = W * n; t.height = H; const x = t.getContext('2d'); r.setClearColor(0, 0);
  for (let i = 0; i < n; i++) { p.rabo((i / n) * ciclo, 1.15); p.grupo.rotation.z = Math.sin((i / n) * 6.283) * 0.02; r.render(c, k); x.drawImage(r.domElement, i * W, 0); }
  return t.toDataURL('image/png');
};
