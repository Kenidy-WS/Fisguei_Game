import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const cena = new THREE.Scene();
cena.background = new THREE.Color(0x9fd4e8);
cena.fog = new THREE.Fog(0x9fd4e8, 30, 75);

const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
camera.position.set(0, 4.6, 9);
camera.lookAt(0, 0.4, -5);

cena.add(new THREE.HemisphereLight(0xffffff, 0x4a6b3a, 1.6));
const sol = new THREE.DirectionalLight(0xfff0d0, 1.8);
sol.position.set(8, 14, 6);
cena.add(sol);

const mat = (cor) => new THREE.MeshStandardMaterial({ color: cor, flatShading: true, roughness: 0.9 });
function peca(geo, cor, x, y, z) {
  const m = new THREE.Mesh(geo, mat(cor));
  m.position.set(x, y, z);
  cena.add(m);
  return m;
}

// Água com ondas leves
const geoAgua = new THREE.PlaneGeometry(90, 70, 60, 48);
geoAgua.rotateX(-Math.PI / 2);
peca(geoAgua, 0x2f8fa8, 0, 0, -26);
const base = geoAgua.attributes.position.array.slice();
const alturaAgua = (x, z, t) => Math.sin(x * 0.55 + t * 1.3) * 0.09 + Math.cos(z * 0.7 + t) * 0.09;

// Margem do outro lado e árvores
peca(new THREE.BoxGeometry(90, 1.6, 12), 0x6fa352, 0, 0, -48);
for (let i = 0; i < 34; i++) {
  const x = -34 + i * 2.1 + Math.sin(i * 7.3);
  const z = -44 - (i % 3) * 2;
  const h = 2.4 + (i % 4) * 0.6;
  peca(new THREE.CylinderGeometry(0.2, 0.3, 1.2, 6), 0x7a5435, x, 1.2, z);
  peca(new THREE.ConeGeometry(1.3, h, 7), i % 2 ? 0x3f7d3a : 0x4f9145, x, 1.6 + h / 2, z);
}

// Trapiche
for (let i = 0; i < 7; i++) peca(new THREE.BoxGeometry(3.2, 0.18, 0.62), i % 2 ? 0x9a6b42 : 0x8a5d38, 0, 0.55, 8.2 - i * 0.68);
for (const x of [-1.5, 1.5]) for (const z of [4.3, 6.6]) peca(new THREE.CylinderGeometry(0.14, 0.14, 1.4, 7), 0x6b472b, x, 0.1, z);

// Vara, boia e linha
const punho = new THREE.Vector3(1.25, 1.2, 5.6);
const ponta = new THREE.Vector3(0.55, 3.2, 3.2);
const dir = ponta.clone().sub(punho);
const vara = peca(new THREE.CylinderGeometry(0.025, 0.07, dir.length(), 7), 0x3b2a1c, 0, 0, 0);
vara.position.copy(punho).addScaledVector(dir, 0.5);
vara.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());

const boia = new THREE.Group();
boia.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xe8473f)));
boia.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0xf7f3ea)));
cena.add(boia);

const linha = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xf2f2f2 }));
linha.frustumCulled = false;
cena.add(linha);

// Arremesso
const alvo = new THREE.Vector3(-0.6, 0, -3);
const origem = alvo.clone();
let inicio = -10;
const DURACAO = 0.8;
const raio = new THREE.Raycaster();
const planoAgua = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const aviso = document.getElementById('aviso');
const relogio = () => performance.now() / 1000;

renderer.domElement.addEventListener('pointerdown', (e) => {
  const p = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raio.setFromCamera(p, camera);
  const hit = raio.ray.intersectPlane(planoAgua, new THREE.Vector3());
  if (!hit || hit.z > 2.5) return;
  hit.x = THREE.MathUtils.clamp(hit.x, -9, 9);
  hit.z = Math.max(hit.z, -22);
  origem.copy(ponta);
  alvo.copy(hit);
  inicio = relogio();
  aviso.textContent = hit.z < -8 ? 'Arremesso no fundo' : 'Arremesso no raso';
});

function ajustar() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', ajustar);
ajustar();

renderer.setAnimationLoop(() => {
  const t = relogio();
  const pos = geoAgua.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, alturaAgua(base[i * 3], base[i * 3 + 2], t));
  pos.needsUpdate = true;

  const k = Math.min((t - inicio) / DURACAO, 1);
  const agua = alturaAgua(alvo.x, alvo.z + 26, t);
  if (k < 1) {
    boia.position.lerpVectors(origem, alvo, k);
    boia.position.y += Math.sin(k * Math.PI) * 2.2;
  } else {
    boia.position.set(alvo.x, agua + 0.05, alvo.z);
  }
  linha.geometry.setFromPoints([ponta, boia.position]);
  renderer.render(cena, camera);
});
