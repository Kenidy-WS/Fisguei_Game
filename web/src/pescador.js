import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lam = (o) => new THREE.MeshLambertMaterial(typeof o === 'string' ? { color: o } : o);

function xadrez() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = '#e9a82f'; x.fillRect(0, 0, 64, 64);
  x.fillStyle = 'rgba(176,60,32,.55)';
  for (let i = 0; i < 64; i += 32) { x.fillRect(i, 0, 14, 64); x.fillRect(0, i, 64, 14); }
  x.fillStyle = 'rgba(255,240,190,.6)';
  for (let i = 22; i < 64; i += 32) { x.fillRect(i, 0, 3, 64); x.fillRect(0, i, 64, 3); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Pescador olhando para +X local. */
export function criarPescador(cena) {
  const raiz = new THREE.Group(), tronco = new THREE.Group();
  const camisa = lam({ map: xadrez() }), jeans = lam('#3f6c9e'), jeans2 = lam('#35598a'), pele = lam('#f0b98d'),
    barba = lam('#8a4f27'), palha = lam('#e3b75f'), fita = lam('#8a3b24'), bota = lam('#6b4128'), preto = lam('#2a1a10'), ouro = lam('#f4cd55');
  const m = (pai, geo, mat, p, esc, rot) => {
    const o = new THREE.Mesh(geo, mat);
    o.position.copy(p); if (esc) o.scale.copy(esc); if (rot) o.rotation.set(...rot);
    o.castShadow = true; pai.add(o); return o;
  };
  const bola = new THREE.SphereGeometry(1, 20, 14);
  const cap = (r, h) => new THREE.CapsuleGeometry(r, h, 6, 16);
  const membro = (pai, a, b, r, mat) => {
    const d = b.clone().sub(a), o = m(pai, cap(r, d.length()), mat, a.clone().addScaledVector(d, 0.5));
    o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  };
  for (const s of [-0.24, 0.24]) {
    m(raiz, new RoundedBoxGeometry(0.56, 0.3, 0.36, 4, 0.14), bota, V(0.08, 0.15, s));
    membro(raiz, V(0, 0.34, s), V(-0.02, 0.86, s * 0.85), 0.185, jeans);
    m(raiz, new THREE.TorusGeometry(0.19, 0.045, 8, 20), jeans2, V(0, 0.36, s), null, [Math.PI / 2, 0, 0]);
  }
  m(raiz, bola, jeans, V(-0.02, 0.98, 0), V(0.37, 0.3, 0.45));
  tronco.position.y = 1.0; raiz.add(tronco);
  m(tronco, cap(0.4, 0.34), camisa, V(0, 0.36, 0), V(0.95, 1, 1.08));
  m(tronco, cap(0.405, 0.06), jeans, V(0.015, 0.14, 0), V(0.97, 0.9, 1.1));
  m(tronco, new RoundedBoxGeometry(0.1, 0.42, 0.46, 3, 0.045), jeans, V(0.37, 0.4, 0));
  for (const s of [-0.2, 0.2]) {
    membro(tronco, V(0.37, 0.58, s), V(0.1, 0.9, s * 1.25), 0.045, jeans2);
    membro(tronco, V(0.1, 0.9, s * 1.25), V(-0.34, 0.45, s), 0.045, jeans2);
    m(tronco, bola, ouro, V(0.43, 0.56, s), V(0.045, 0.055, 0.055));
  }
  // braços seguram a vara à frente
  membro(tronco, V(0.02, 0.7, 0.44), V(0.2, 0.3, 0.56), 0.14, camisa);
  membro(tronco, V(0.2, 0.3, 0.56), V(0.58, 0.38, 0.22), 0.11, camisa);
  membro(tronco, V(0.02, 0.7, -0.44), V(0.36, 0.38, -0.48), 0.14, camisa);
  membro(tronco, V(0.36, 0.38, -0.48), V(0.8, 0.52, -0.08), 0.11, camisa);
  m(tronco, bola, pele, V(0.66, 0.4, 0.18), V(0.13, 0.12, 0.13));
  m(tronco, bola, pele, V(0.88, 0.55, -0.03), V(0.13, 0.12, 0.13));

  const cabeca = new THREE.Group(); cabeca.position.set(0.04, 1.3, 0); cabeca.rotation.y = -0.25; tronco.add(cabeca);
  m(cabeca, bola, pele, V(0, 0, 0), V(0.46, 0.46, 0.46));
  for (const s of [-1, 1]) {
    m(cabeca, bola, preto, V(0.425, 0.05, s * 0.15), V(0.04, 0.07, 0.048));
    m(cabeca, bola, lam('#ffffff'), V(0.462, 0.075, s * 0.158), V(0.012, 0.018, 0.016));
    m(cabeca, bola, barba, V(0.42, 0.15, s * 0.16), V(0.045, 0.028, 0.095));
    m(cabeca, bola, lam('#ee9379'), V(0.37, -0.07, s * 0.27), V(0.05, 0.055, 0.075));
    m(cabeca, bola, pele, V(-0.02, -0.01, s * 0.45), V(0.09, 0.12, 0.055));
    m(cabeca, bola, barba, V(0.41, -0.14, s * 0.1), V(0.09, 0.065, 0.14), [s * 0.3, 0, 0]);
    m(cabeca, bola, barba, V(0.18, -0.19, s * 0.31), V(0.2, 0.2, 0.17));
  }
  m(cabeca, bola, lam('#eaa57c'), V(0.47, -0.04, 0), V(0.1, 0.09, 0.095));
  m(cabeca, bola, barba, V(0.27, -0.3, 0), V(0.22, 0.2, 0.29));
  m(cabeca, bola, barba, V(-0.12, 0.05, 0), V(0.4, 0.42, 0.47));
  const chapeu = new THREE.Group(); chapeu.position.set(-0.06, 0.3, 0); chapeu.rotation.z = 0.3; chapeu.scale.setScalar(0.88); cabeca.add(chapeu);
  const lathe = new THREE.LatheGeometry([[0.01, 0.42], [0.25, 0.41], [0.4, 0.33], [0.46, 0.08], [0.5, 0.04], [0.92, -0.01], [0.95, 0.03], [0.9, 0.05], [0.55, 0.06]].map(([x, y]) => new THREE.Vector2(x, y)), 36);
  m(chapeu, lathe, lam({ color: '#e3b75f', side: THREE.DoubleSide }), V(0, 0, 0));
  m(chapeu, new THREE.CylinderGeometry(0.465, 0.49, 0.13, 32, 1, true), fita, V(0, 0.13, 0));
  m(chapeu, new THREE.TorusGeometry(0.93, 0.028, 6, 40), palha, V(0, 0.015, 0), null, [Math.PI / 2, 0, 0]);
  cena.add(raiz);

  // Vara em gomos, que enverga
  const GOMOS = 12, gomos = [], matVara = lam('#7a3f1f');
  for (let i = 0; i < GOMOS; i++) {
    const r = 0.055 - i * 0.0036;
    const g = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.003, r, 1, 8), matVara);
    g.castShadow = true; cena.add(g); gomos.push(g);
  }
  const molinete = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 16), lam('#c9d4da'));
  cena.add(molinete);
  const ponta = V(0, 0, 0);

  return {
    raiz, ponta,
    cor(hex) { matVara.color.set(hex); },
    /** balanco: -1 para trás, +1 para a frente. curva: 0 a 1. */
    animar(t, balanco, curva, alvo) {
      tronco.rotation.z = -balanco * 0.22 + curva * 0.14 + Math.sin(t * 1.8) * 0.012;
      tronco.scale.y = 1 + Math.sin(t * 1.8) * 0.008;
      cabeca.rotation.z = Math.sin(t * 0.9) * 0.03;
      raiz.updateMatrixWorld(true);
      const base = tronco.localToWorld(V(0.55, 0.3, 0.22));
      const frente = tronco.localToWorld(V(1.55, 1.55 - balanco * 0.2, -0.3)).sub(base).normalize();
      if (balanco < 0) frente.lerp(V(0.25, 1, 0.1), -balanco).normalize();
      const puxa = alvo.clone().sub(base).normalize();
      let ant = base.clone();
      const comp = 3.0 / GOMOS;
      const dir = frente.clone();
      for (let i = 0; i < GOMOS; i++) {
        dir.lerp(puxa.clone().setY(puxa.y - 0.4).normalize(), curva * 0.02 * (i + 1) * 0.9).normalize();
        const prox = ant.clone().addScaledVector(dir, comp);
        gomos[i].position.copy(ant).add(prox).multiplyScalar(0.5);
        gomos[i].scale.y = comp * 1.04;
        gomos[i].quaternion.setFromUnitVectors(V(0, 1, 0), dir);
        ant = prox;
      }
      ponta.copy(ant);
      molinete.position.copy(base).addScaledVector(frente, 0.42).add(V(0, -0.1, 0));
      molinete.rotation.set(Math.PI / 2, 0, t * (curva > 0.3 ? 14 : 0));
    },
  };
}
