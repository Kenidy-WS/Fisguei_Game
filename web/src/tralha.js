import * as THREE from 'three';

const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);

/** Anzol de verdade: argola em cima (origem), haste, curva, ponta e farpa. */
export function criarAnzol(tam = 0.3) {
  const g = new THREE.Group(), aco = new THREE.MeshPhongMaterial({ color: '#b9c4ca', shininess: 90, specular: '#ffffff' });
  const pts = [V(0, -0.12), V(0, -0.5), V(0, -0.72)]; for (let i = 1; i <= 7; i++) { const a = (i / 7) * Math.PI; pts.push(V(0.2 - Math.cos(a) * 0.2, -0.76 - Math.sin(a) * 0.21)); } pts.push(V(0.4, -0.62));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.036, 8), aco));
  const argola = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.026, 8, 18), aco); argola.position.y = -0.06; g.add(argola);
  const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.2, 8), aco); ponta.position.set(0.4, -0.53, 0); g.add(ponta);
  const farpa = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.13, 6), aco); farpa.position.set(0.355, -0.6, 0); farpa.rotation.z = 2.5; g.add(farpa);
  g.traverse((o) => { o.castShadow = true; }); g.scale.setScalar(tam);
  return g;
}

/** Boia com chicote, anzol e a isca escolhida. */
export function criarBoia() {
  const boia = new THREE.Group(), corpo = new THREE.Group();
  const meia = (cor, ini) => new THREE.Mesh(new THREE.SphereGeometry(0.17, 22, 12, 0, 6.29, ini, Math.PI / 2), new THREE.MeshPhongMaterial({ color: cor, shininess: 60, specular: '#555555' }));
  const cor = meia('#e8473f', 0);
  corpo.add(cor, meia('#fbf6ea', Math.PI / 2));
  const cinta = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.014, 6, 28), lam('#3a2a22')); cinta.rotation.x = Math.PI / 2; corpo.add(cinta);
  for (const [y, h, c] of [[0.23, 0.2, '#ffd447'], [-0.2, 0.1, '#d9b98c']]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, h, 8), lam(c)); o.position.y = y; corpo.add(o); }
  boia.add(corpo);
  const chicote = new THREE.Group(), fio = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.26, 4), lam('#f8fbff')); fio.position.y = -0.36;
  const anzol = criarAnzol(0.26); anzol.position.y = -0.48; chicote.add(fio, anzol); boia.add(chicote);
  const iscas = { minhoca: new THREE.Group(), massa: new THREE.Group(), especial: new THREE.Group(), fruta: new THREE.Group(), artificial: new THREE.Group() };
  for (const [x, y, r, c] of [[0.04, -0.16, 0.085, '#c9352f'], [-0.06, -0.12, 0.06, '#e2574a']]) { const f = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshPhongMaterial({ color: c, shininess: 80 })); f.position.set(x, y, 0); iscas.fruta.add(f); } { const f = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 4), lam('#4f9a3d')); f.scale.z = 0.3; f.rotation.z = 0.9; f.position.set(-0.02, -0.05, 0); iscas.fruta.add(f); }
  for (const [y, r, c] of [[0, 0.07, '#2f8fb0'], [-0.1, 0.075, '#e9eef0'], [-0.2, 0.055, '#e9453a']]) { const f = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshPhongMaterial({ color: c, shininess: 90 })); f.scale.set(0.75, 1.1, 0.6); f.position.y = y; iscas.artificial.add(f); }
  const verme = new THREE.CatmullRomCurve3([V(-0.1, -0.13), V(-0.03, -0.2), V(0.02, -0.11), V(0.07, -0.21, 0.02), V(0.12, -0.14, 0.02), V(0.16, -0.2, 0)]);
  iscas.minhoca.add(new THREE.Mesh(new THREE.TubeGeometry(verme, 26, 0.024, 8), lam('#e58a78')));
  const bolinha = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), lam('#e8c67a')); bolinha.position.set(0.05, -0.2, 0); iscas.massa.add(bolinha);
  const p = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), new THREE.MeshPhongMaterial({ color: '#f2b441', shininess: 80 })); p.scale.set(0.7, 1.7, 0.6); p.position.y = -0.06; iscas.especial.add(p);
  const r = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.09, 4), lam('#e9663c')); r.position.y = 0.09; r.rotation.x = Math.PI; iscas.especial.add(r);
  for (const k of Object.keys(iscas)) { iscas[k].position.y = -0.48; chicote.add(iscas[k]); }
  boia.traverse((o) => { o.castShadow = true; });
  return {
    grupo: boia, cor: (hex) => cor.material.color.set(hex),
    isca(id) { for (const k of Object.keys(iscas)) iscas[k].visible = k === id; },
    /** Com o peixe fisgado, a boia corre na linha e o anzol está na boca dele. */
    solta(v) { chicote.visible = v; },
  };
}
