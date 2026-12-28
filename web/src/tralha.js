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

/** Artificial de meia-água: corpo de peixinho, barbela e duas garateias. */
function criarPlug() {
  const g = new THREE.Group(), brilho = (c) => new THREE.MeshPhongMaterial({ color: c, shininess: 110, specular: '#ffffff' }), aco = brilho('#b9c4ca');
  const parte = (c, y, r, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), brilho(c)); m.scale.set(0.62, k, 0.78); m.position.y = y; g.add(m); };
  parte('#e9453a', -0.04, 0.1, 1.15); parte('#f7f2e2', -0.18, 0.105, 1.7); parte('#2f8fb0', -0.33, 0.075, 1.25);
  for (const x of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), brilho('#fff6da')), p = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), lam('#1d1d1d')); o.position.set(x * 0.056, -0.03, 0.03); p.position.set(x * 0.076, -0.03, 0.034); g.add(o, p); }
  const barbela = new THREE.Mesh(new THREE.CircleGeometry(0.075, 16), new THREE.MeshPhongMaterial({ color: '#dff4f6', transparent: true, opacity: 0.75, side: THREE.DoubleSide, shininess: 120 })); barbela.position.set(0, 0.04, 0.09); barbela.rotation.x = -0.7; g.add(barbela);
  const rabo = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.13, 4), brilho('#2f8fb0')); rabo.scale.x = 0.25; rabo.position.y = -0.45; g.add(rabo);
  for (const [y, z] of [[-0.2, 0.09], [-0.42, 0.05]]) for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 12, 4), aco); a.position.set(Math.sin(i * 2.1) * 0.028, y - 0.05, z + Math.cos(i * 2.1) * 0.028); a.rotation.y = i * 2.1; g.add(a); }
  return g;
}
/** Boia e, em grupo à parte, o chicote com o anzol e a isca escolhida: solto na água ou preso na boca do peixe. */
export function criarBoia() {
  const boia = new THREE.Group(), corpo = new THREE.Group();
  const meia = (cor, ini) => new THREE.Mesh(new THREE.SphereGeometry(0.17, 22, 12, 0, 6.29, ini, Math.PI / 2), new THREE.MeshPhongMaterial({ color: cor, shininess: 60, specular: '#555555' }));
  const cor = meia('#e8473f', 0);
  corpo.add(cor, meia('#fbf6ea', Math.PI / 2));
  const cinta = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.014, 6, 28), lam('#3a2a22')); cinta.rotation.x = Math.PI / 2; corpo.add(cinta);
  for (const [y, h, c] of [[0.23, 0.2, '#ffd447'], [-0.2, 0.1, '#d9b98c']]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, h, 8), lam(c)); o.position.y = y; corpo.add(o); }
  boia.add(corpo);
  const chicote = new THREE.Group(), miolo = new THREE.Group(), fio = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.26, 4), lam('#f8fbff')); fio.position.y = -0.36;
  const anzol = criarAnzol(0.26); anzol.position.y = -0.48; miolo.add(fio, anzol); chicote.add(miolo);
  const iscas = { minhoca: new THREE.Group(), massa: new THREE.Group(), especial: new THREE.Group(), fruta: new THREE.Group(), artificial: new THREE.Group() };
  for (const [x, y, r, c] of [[0.04, -0.16, 0.085, '#c9352f'], [-0.06, -0.12, 0.06, '#e2574a']]) { const f = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshPhongMaterial({ color: c, shininess: 80 })); f.position.set(x, y, 0); iscas.fruta.add(f); } { const f = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 4), lam('#4f9a3d')); f.scale.z = 0.3; f.rotation.z = 0.9; f.position.set(-0.02, -0.05, 0); iscas.fruta.add(f); }
  const plug = criarPlug(); iscas.artificial.add(plug);
  const verme = new THREE.CatmullRomCurve3([V(-0.1, -0.13), V(-0.03, -0.2), V(0.02, -0.11), V(0.07, -0.21, 0.02), V(0.12, -0.14, 0.02), V(0.16, -0.2, 0)]);
  iscas.minhoca.add(new THREE.Mesh(new THREE.TubeGeometry(verme, 26, 0.024, 8), lam('#e58a78')));
  const bolinha = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), lam('#e8c67a')); bolinha.position.set(0.05, -0.2, 0); iscas.massa.add(bolinha);
  // especial: bolinha dourada que brilha; na água, a boia ganha estrelinhas, para dar para ver qual está em uso
  const ouro = new THREE.MeshPhongMaterial({ color: '#ffc93a', emissive: '#8a5a00', shininess: 120, specular: '#fff3c0' });
  const p = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), ouro); p.position.y = -0.17; iscas.especial.add(p);
  const brilhos = new THREE.Group(), estrela = new THREE.OctahedronGeometry(0.085), luz = new THREE.MeshBasicMaterial({ color: '#ffe680' });
  for (let i = 0; i < 4; i++) { const e = new THREE.Mesh(estrela, luz); brilhos.add(e); }
  brilhos.visible = false; boia.add(brilhos);
  for (const k of Object.keys(iscas)) { iscas[k].position.y = -0.48; miolo.add(iscas[k]); }
  for (const g of [boia, chicote]) g.traverse((o) => { o.castShadow = true; });
  const BOCA_ANZOL = V(0.052, -0.672), BOCA_PLUG = V(0, -0.21, 0.08), ARGOLA = V(0, -0.482), NARIZ = V(0, 0.07), eixoX = V(0, 0), eixoZ = V(0, 0), base = new THREE.Matrix4(), v_ = V(0, 0);
  let semBoia = false;
  return {
    grupo: boia, chicote, cor: (hex) => cor.material.color.set(hex),
    isca(id) {
      for (const k of Object.keys(iscas)) iscas[k].visible = k === id;
      brilhos.visible = id === 'especial'; semBoia = id === 'artificial'; corpo.visible = anzol.visible = !semBoia; miolo.position.y = semBoia ? 0.5 : 0;
    },
    /** Estrelinhas da isca especial, girando em volta da boia. */
    animar(t) { if (brilhos.visible) brilhos.children.forEach((e, i) => { const a = t * 1.4 + i * 1.571, k = 0.6 + 0.4 * Math.sin(t * 4 + i * 2.1); e.position.set(Math.cos(a) * 0.4, 0.2 + Math.sin(t * 2.2 + i) * 0.1, Math.sin(a) * 0.4); e.scale.set(k, k * 1.9, k); e.rotation.y = a; }); },
    /** A artificial vai direto na linha. */
    semBoia: () => semBoia,
    /** Na água: o chicote pende da boia. */
    solta(em) { chicote.position.copy(em); chicote.quaternion.identity(); chicote.scale.setScalar(0.65); fio.visible = !semBoia; },
    /** Fisgado: a curva do anzol na boca, a haste no rumo da linha e a ponta para o lado do dorso. Devolve em `fim` onde a linha amarra. */
    prende(boca, rumo, dorso, comp, fim) {
      eixoX.copy(dorso).addScaledVector(rumo, -dorso.dot(rumo)); if (eixoX.lengthSq() < 1e-4) eixoX.set(1, 0, 0).addScaledVector(rumo, -rumo.x); eixoX.normalize(); eixoZ.crossVectors(eixoX, rumo);
      chicote.quaternion.setFromRotationMatrix(base.makeBasis(eixoX, rumo, eixoZ));
      const s = semBoia ? THREE.MathUtils.clamp(0.55 + comp * 0.2, 0.6, 1) : THREE.MathUtils.clamp(0.62 + comp * 0.3, 0.72, 1.3); // anzol na medida do peixe
      chicote.scale.setScalar(s); fio.visible = false;
      chicote.position.copy(boca).sub(v_.copy(semBoia ? BOCA_PLUG : BOCA_ANZOL).multiplyScalar(s).applyQuaternion(chicote.quaternion));
      fim.copy(chicote.position).add(v_.copy(semBoia ? NARIZ : ARGOLA).multiplyScalar(s).applyQuaternion(chicote.quaternion));
    },
  };
}
