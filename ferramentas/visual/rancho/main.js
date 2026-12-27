import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { criarRancho, RANCHO } from '../../../web/src/rancho.js';
import { criarRancho as criarAntes } from './antes.js';
import { criarPescador } from '../../../web/src/pescador.js';
import { ROUPA_PADRAO } from '../../../web/src/roupas.js';

const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(Math.min(2, devicePixelRatio)); r.shadowMap.enabled = true; r.toneMapping = THREE.NeutralToneMapping; document.body.prepend(r.domElement);
const cena = new THREE.Scene(); cena.background = new THREE.Color('#bfe0e6');
const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 200), orbita = new OrbitControls(cam, r.domElement); orbita.enableDamping = true; orbita.maxPolarAngle = 1.52; orbita.enablePan = false;
cena.add(new THREE.HemisphereLight('#f4fbff', '#7c8f4a', 2.0));
const sol = new THREE.DirectionalLight('#fff2d6', 1.7); sol.position.set(RANCHO.x - 6, 14, RANCHO.z + 10); sol.target.position.set(RANCHO.x, 0, RANCHO.z); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); cena.add(sol, sol.target);
const chao = new THREE.Mesh(new THREE.CircleGeometry(30, 48).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#8fae4c' })); chao.position.set(RANCHO.x, -0.01, RANCHO.z); chao.receiveShadow = true; cena.add(chao);
const casas = { nova: criarRancho({ frontao: true }), antes: criarAntes() }; for (const c of Object.values(casas)) cena.add(c.grupo);
const p = criarPescador(cena); p.vestir(ROUPA_PADRAO); p.vara(0, 'original'); p.mostrarVara(false); p.raiz.scale.setScalar(0.76);
const no = casas.nova.assento; p.andar(0, 0, no[2]); p.raiz.position.x = no[0]; p.raiz.position.z = no[1]; p.raiz.rotation.y = casas.nova.frente;
// ângulos: a câmera do jogo na varanda, de frente na diagonal e de cima
const meio = new THREE.Vector3(RANCHO.x, 2.8, RANCHO.z);
function ver(qual) {
  const g = casas.nova, olho = new THREE.Vector3(), mira = new THREE.Vector3();
  if (qual === 'varanda') g.vista(cam.aspect, cam.fov, olho, mira);
  else { const [a, alt, d] = qual === 'longe' ? [0.35, 8, 31] : [0.15, 30, 22]; mira.copy(meio); olho.set(meio.x + Math.sin(a) * d, alt, meio.z + Math.cos(a) * d); }
  cam.position.copy(olho); orbita.target.copy(mira); orbita.update(); marca('vista', qual);
}
function telhado(qual) { casas.nova.grupo.visible = qual === 'nova'; casas.antes.grupo.visible = qual === 'antes'; p.raiz.visible = qual === 'nova'; marca('telhado', qual); }
function marca(grupo, v) { for (const b of document.querySelectorAll(`[data-${grupo}]`)) b.classList.toggle('sim', b.dataset[grupo] === v); }
for (const b of document.querySelectorAll('[data-vista]')) b.onclick = () => ver(b.dataset.vista);
for (const b of document.querySelectorAll('[data-telhado]')) b.onclick = () => telhado(b.dataset.telhado);
const medir = () => { r.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
addEventListener('resize', medir); medir(); telhado('nova'); ver('longe');
let t = 0; r.setAnimationLoop(() => { t += 1 / 60; p.animar(t, 0, 0, p.raiz.position); orbita.update(); r.render(cena, cam); });
