// Fotografa os modelos do próprio jogo para o ícone e as artes da marca. Uso: ver gerar.py.
import * as THREE from 'three';
import { criarPeixe3D } from '../../web/src/peixe3d.js';
import { PEIXES } from '../../web/src/peixes.js';
import { criarPescador } from '../../web/src/pescador.js';
import { ROUPA_PADRAO } from '../../web/src/roupas.js';
import { criarBoia } from '../../web/src/tralha.js';

const S = 1024, r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(S, S);
function cena() { const c = new THREE.Scene(), l = new THREE.DirectionalLight('#fff1d2', 2.8); l.position.set(-3, 5, 5); c.add(l, new THREE.HemisphereLight('#f2fcff', '#8fb58c', 2.2)); const k = new THREE.DirectionalLight('#9fe8ff', 1.4); k.position.set(4, -1, -3); c.add(k); return c; }
window.icone = (qual) => {
  const c = cena(), k = new THREE.PerspectiveCamera(28, 1, 0.1, 50); k.position.z = 5;
  if (qual === 'boneco') { const b = criarPescador(c); b.vestir(ROUPA_PADRAO); b.aprumar(); b.vara(0, 'original'); b.mostrarVara(false); b.raiz.rotation.y = -1.12; b.raiz.position.set(0.03, -2.16, 0); k.position.set(0, 0.16, 3.95); }
  else if (qual === 'boia') { const b = criarBoia(); b.solta(false); b.grupo.scale.setScalar(4.6); b.grupo.rotation.z = -0.24; b.grupo.position.y = 0.1; c.add(b.grupo); }
  else { const m = criarPeixe3D(PEIXES.find((p) => p.id === qual), { proprio: true }); m.rabo(2.6, 1.5); m.grupo.rotation.set(0.1, -0.44, 0.62, 'ZYX'); m.grupo.scale.setScalar(1.66); m.grupo.position.set(0.14, 0.06, 0); c.add(m.grupo); }
  r.setClearColor(0, 0); r.render(c, k); return r.domElement.toDataURL('image/png');
};
