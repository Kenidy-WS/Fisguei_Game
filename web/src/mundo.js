import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Gerador fixo: o cenário é igual em toda abertura.
let semente = 7;
const rnd = (a = 0, b = 1) => { semente = (semente * 16807) % 2147483647; return a + (b - a) * (semente / 2147483647); };

export const RX = 5.5, RZ = 7.6, NIVEL_AGUA = -0.16;
export const contorno = (t) => 1 + 0.055 * Math.sin(3 * t + 0.6) + 0.04 * Math.cos(5 * t);
export const beira = (t, k = 1) => new THREE.Vector3(Math.cos(t) * RX * contorno(t) * k, 0, Math.sin(t) * RZ * contorno(t) * k);
/** 0 = centro do lago, 1 = margem, >1 = terra. */
export function fracaoLago(x, z) {
  const t = Math.atan2(z / RZ, x / RX);
  return Math.hypot(x / RX, z / RZ) / contorno(t);
}

export const DOCA_PONTA = new THREE.Vector3(1.7, 0.28, 2.5);
export const DOCA_DIR = new THREE.Vector3(1, 0, 0.55).normalize();
export function naDoca(x, z) {
  const dx = x - DOCA_PONTA.x, dz = z - DOCA_PONTA.z;
  const ao = dx * DOCA_DIR.x + dz * DOCA_DIR.z, lado = Math.abs(dz * DOCA_DIR.x - dx * DOCA_DIR.z);
  return ao > -0.9 && lado < 1.1;
}

export function criarMundo(cena) {
  const pecas = [];
  const cor = new THREE.Color();
  /** Acrescenta uma peça fixa; tudo vira uma malha só. */
  function add(geo, hex, pos, rot, esc) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.deleteAttribute('uv');
    const m = new THREE.Matrix4().compose(
      pos || new THREE.Vector3(),
      rot instanceof THREE.Quaternion ? rot : new THREE.Quaternion().setFromEuler(rot || new THREE.Euler()),
      esc || new THREE.Vector3(1, 1, 1));
    g.applyMatrix4(m);
    cor.set(hex);
    const n = g.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.set([cor.r, cor.g, cor.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    pecas.push(g);
  }
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const E = (x, y, z) => new THREE.Euler(x, y, z);
  const bola = new THREE.SphereGeometry(1, 14, 10);
  const bolinha = new THREE.SphereGeometry(1, 8, 6);
  const cil = (r1, r2, h, s = 10) => new THREE.CylinderGeometry(r1, r2, h, s);
  const capsula = new THREE.CapsuleGeometry(1, 2, 3, 8);
  const elipse = (hex, p, sx, sy, sz, g = bola) => add(g, hex, p, E(0, rnd(0, 6), 0), V(sx, sy, sz));

  // Chão com o buraco do lago e faixas de areia
  const N = 160;
  const faixa = (k0, y0, k1, y1, hex) => {
    const v = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2;
      const p0 = beira(a, k0), p1 = beira(b, k0), q0 = beira(a, k1), q1 = beira(b, k1);
      p0.y = p1.y = y0; q0.y = q1.y = y1;
      for (const p of [p0, p1, q0, p1, q1, q0]) v.push(p.x, p.y, p.z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    add(g, hex);
  };
  faixa(0.97, -0.4, 1.0, -0.12, '#c9a86a');
  faixa(1.0, -0.12, 1.07, 0.03, '#ecd59a');
  faixa(1.07, 0.03, 1.12, 0.012, '#c7cf72');
  faixa(1.12, 0.012, 1.3, 0.0, '#9fcb5c');
  faixa(1.3, 0.0, 9, 0.0, '#98c656');
  for (let i = 0; i < 70; i++) {
    const x = rnd(-14, 14), z = rnd(-22, 20);
    if (fracaoLago(x, z) < 1.45) continue;
    add(new THREE.CircleGeometry(rnd(0.5, 1.6), 18), rnd() > 0.5 ? '#a6d062' : '#8fbe50', V(x, 0.004 + rnd(0, 0.004), z), E(-Math.PI / 2, 0, 0));
  }

  const flor = (x, y, z, hex, r = 0.11) => {
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; add(bolinha, hex, V(x + Math.cos(a) * r, y, z + Math.sin(a) * r), null, V(r * 0.75, r * 0.4, r * 0.75)); }
    add(bolinha, '#ffd447', V(x, y + r * 0.25, z), null, V(r * 0.55, r * 0.45, r * 0.55));
  };
  const tufo = (x, z, s = 1) => {
    for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(0.06 * s, rnd(0.3, 0.6) * s, 5), '#6faa3f', V(x + rnd(-0.14, 0.14) * s, 0.18 * s, z + rnd(-0.14, 0.14) * s), E(rnd(-0.4, 0.4), 0, rnd(-0.4, 0.4)));
  };
  const arbusto = (x, z, s) => {
    const cores = ['#4f9a3d', '#5cab45', '#418a37'];
    for (let i = 0; i < 6; i++) elipse(cores[i % 3], V(x + rnd(-0.55, 0.55) * s, 0.28 * s + rnd(0, 0.18) * s, z + rnd(-0.4, 0.4) * s), 0.5 * s, 0.4 * s, 0.5 * s);
    const c = rnd() > 0.5 ? '#ff8fa3' : '#ffd24d';
    for (let i = 0; i < 5; i++) flor(x + rnd(-0.6, 0.6) * s, rnd(0.62, 0.78) * s, z + rnd(-0.25, 0.45) * s, c, 0.08 * s);
  };
  const arvore = (x, z, s) => {
    add(cil(0.22 * s, 0.34 * s, 1.9 * s), '#8a5a36', V(x, 0.95 * s, z));
    const copa = [[0, 2.55, 0, 1.15], [-0.85, 2.2, 0.15, 0.82], [0.85, 2.25, 0.05, 0.85], [0.1, 2.15, 0.7, 0.75], [-0.1, 3.3, -0.1, 0.8]];
    copa.forEach(([a, b, c, r], i) => elipse(['#4a9440', '#3f8438', '#54a246', '#468f3d', '#66b34c'][i], V(x + a * s, b * s, z + c * s), r * s, r * s * 0.88, r * s));
    for (let i = 0; i < 8; i++) elipse('#8fcb5a', V(x + rnd(-0.9, 0.9) * s, rnd(2.8, 3.8) * s, z + rnd(0, 0.7) * s), 0.2 * s, 0.1 * s, 0.2 * s, bolinha);
  };
  const palmeira = (x, z, s) => {
    const curva = new THREE.QuadraticBezierCurve3(V(x, 0, z), V(x + 0.1 * s, 2 * s, z), V(x + 0.8 * s, 3.8 * s, z));
    for (let i = 0; i < 11; i++) { const p = curva.getPoint(i / 11); add(cil(0.19 * s, 0.25 * s, 0.4 * s), i % 2 ? '#a9723f' : '#946233', V(p.x, p.y + 0.18 * s, p.z), E(0, 0, -(i / 11) * 0.38)); }
    const topo = curva.getPoint(1);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.283 + 0.3, d = V(Math.cos(a), 0, Math.sin(a));
      const c = new THREE.QuadraticBezierCurve3(topo, topo.clone().addScaledVector(d, 1.2 * s).add(V(0, 0.8 * s, 0)), topo.clone().addScaledVector(d, 2.3 * s).add(V(0, -0.5 * s, 0)));
      for (let k = 1; k < 9; k++) {
        const p = c.getPoint(k / 9), t = c.getTangent(k / 9);
        const q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), t);
        add(bolinha, i % 2 ? '#3f9a46' : '#55b04f', p, q, V(0.26 * s, 0.05 * s, (0.42 - Math.abs(k - 4) * 0.06) * s));
      }
    }
    for (let i = 0; i < 3; i++) elipse('#7a4b26', V(topo.x + rnd(-0.2, 0.2), topo.y - 0.2 * s, topo.z + rnd(-0.1, 0.25)), 0.2 * s, 0.2 * s, 0.2 * s);
  };
  const pedra = (x, y, z, s) => elipse(rnd() > 0.5 ? '#a9b0ab' : '#8f9893', V(x, y, z), s * rnd(0.8, 1.3), s * 0.6, s * rnd(0.8, 1.1), new THREE.IcosahedronGeometry(1, 1));
  const juncos = (t, n) => {
    const c = beira(t, 0.93);
    for (let i = 0; i < n; i++) {
      const x = c.x + rnd(-0.45, 0.45), z = c.z + rnd(-0.45, 0.45), h = rnd(0.9, 2.0), inc = rnd(-0.14, 0.14);
      add(cil(0.025, 0.04, h, 5), '#4d8b3a', V(x, h / 2 - 0.2, z), E(0, 0, inc));
      if (i % 2 === 0) add(capsula, '#7b4a2a', V(x - Math.sin(inc) * h / 2, h - 0.22, z), E(0, 0, inc), V(0.075, 0.11, 0.075));
      add(new THREE.ConeGeometry(0.07, h * 0.8, 4), '#62a548', V(x + rnd(-0.2, 0.2), h * 0.3, z + rnd(-0.2, 0.2)), E(rnd(-0.3, 0.3), 0, rnd(-0.45, 0.45)), V(1, 1, 0.25));
    }
  };

  for (const [t, n] of [[3.55, 9], [2.7, 8], [4.3, 7], [5.6, 8], [1.9, 6]]) juncos(t, n);
  for (let i = 0; i < 46; i++) {
    const t = (i / 46) * 6.283 + rnd(-0.05, 0.05), p = beira(t, rnd(1.0, 1.09));
    if (naDoca(p.x, p.z)) continue;
    if (i % 3 === 0) pedra(p.x, 0.04, p.z, rnd(0.12, 0.34)); else if (i % 3 === 1) tufo(p.x * 1.05, p.z * 1.05); else flor(p.x * 1.07, 0.14, p.z * 1.07, ['#ff9db0', '#fff4c2', '#c9a4f0'][i % 3], 0.09);
  }
  for (let i = 0; i < 200; i++) {
    const x = rnd(-11, 11), z = rnd(-18, 17);
    if (fracaoLago(x, z) < 1.22 || naDoca(x, z)) continue;
    if (i % 7 === 0) flor(x, 0.1, z, ['#ffffff', '#ff9db0', '#ffd24d'][i % 3], 0.09); else tufo(x, z, rnd(0.6, 1));
  }
  // Fundo (topo da tela) e laterais
  for (const [x, z, s] of [[-6.6, -9.2, 1.25], [-3.4, -11.6, 1.05], [0.4, -12.4, 1.2], [4.0, -11.2, 1.0], [6.9, -8.2, 1.3], [-9, -4, 1.2], [9.2, -2.5, 1.1], [-7, -14, 1.1], [7.5, -14, 1.2], [-2, -15.5, 1.3], [3, -15.8, 1.1], [-7.6, 8.4, 1.15], [-4.6, 12.4, 0.95], [8.6, 10, 1.1], [-10, 2, 1], [9.8, 4, 1]]) arvore(x, z, s);
  palmeira(-7.0, 2.6, 1.15); palmeira(6.8, -4.6, 0.95);
  for (const [x, z, s] of [[-5.6, -7.2, 1], [-1.8, -9.6, 0.9], [2.6, -9.4, 1], [5.6, -6.8, 0.8], [-6.6, -1, 0.9], [6.7, 0.4, 0.9], [-5.8, 7.6, 1.1], [-2.6, 9.6, 0.85], [2.0, 10.4, 1], [6.8, 8.2, 0.9], [-7.2, 5.4, 0.8]]) arbusto(x, z, s);
  for (const [x, z, s] of [[-4.6, -7.4, 0.5], [-4.0, -7.7, 0.32], [5.4, 4.9, 0.45], [-3.3, 7.6, 0.55]]) pedra(x, 0.1, z, s);

  // Trapiche
  const ang = Math.atan2(-DOCA_DIR.z, DOCA_DIR.x), lado = V(-DOCA_DIR.z, 0, DOCA_DIR.x);
  const tabua = new RoundedBoxGeometry(0.46, 0.14, 1.85, 2, 0.05);
  for (let i = 0; i < 13; i++) add(tabua, ['#c8925a', '#b98350', '#d39e63'][i % 3], DOCA_PONTA.clone().addScaledVector(DOCA_DIR, i * 0.49 - 0.35).setY(0.2 + rnd(-0.008, 0.008)), E(0, ang + rnd(-0.015, 0.015), 0));
  for (const d of [-0.3, 1.9, 4.1, 5.6]) for (const s of [-0.9, 0.9]) {
    const p = DOCA_PONTA.clone().addScaledVector(DOCA_DIR, d).addScaledVector(lado, s);
    add(cil(0.13, 0.15, 1.15), '#8d5c36', V(p.x, 0.1, p.z));
    add(cil(0.15, 0.15, 0.09), '#dcb27c', V(p.x, 0.7, p.z));
    add(new THREE.TorusGeometry(0.155, 0.035, 6, 14), '#e8d3a2', V(p.x, 0.52, p.z), E(Math.PI / 2, 0, 0));
  }
  // Balde, rolo de corda e lampião
  const naTabua = (d, s) => DOCA_PONTA.clone().addScaledVector(DOCA_DIR, d).addScaledVector(lado, s).setY(0.27);
  const b = naTabua(1.5, -0.55);
  add(cil(0.3, 0.22, 0.5, 16), '#7f97a3', b.clone().add(V(0, 0.25, 0)));
  add(cil(0.27, 0.27, 0.02, 16), '#2e5a70', b.clone().add(V(0, 0.51, 0)));
  add(new THREE.TorusGeometry(0.3, 0.025, 6, 20), '#c4d2d8', b.clone().add(V(0, 0.5, 0)), E(Math.PI / 2, 0, 0));
  const r = naTabua(3.2, 0.5);
  for (let i = 0; i < 3; i++) add(new THREE.TorusGeometry(0.24 - i * 0.03, 0.05, 6, 18), '#e3c787', r.clone().add(V(0, 0.04 + i * 0.07, 0)), E(Math.PI / 2, 0, 0));
  const l = naTabua(2.3, -0.85);
  add(cil(0.05, 0.07, 1.7), '#33403d', l.clone().add(V(0, 0.85, 0)));
  add(new THREE.ConeGeometry(0.28, 0.2, 8), '#33403d', l.clone().add(V(0, 2.12, 0)));
  add(cil(0.19, 0.19, 0.05, 8), '#33403d', l.clone().add(V(0, 1.7, 0)));

  // Barco
  const casco = new THREE.LatheGeometry([[0.01, -0.3], [0.5, -0.22], [0.72, 0], [0.8, 0.22], [0.7, 0.22], [0.6, 0], [0.01, -0.1]].map(([x, y]) => new THREE.Vector2(x, y)), 26);
  const bp = V(3.35, 0, -3.4), bq = new THREE.Quaternion().setFromEuler(E(0, -1.05, 0));
  add(casco, '#b5613a', bp.clone().setY(0.03), bq, V(1.9, 1, 0.78));
  add(new THREE.TorusGeometry(0.76, 0.055, 8, 40), '#f0dcae', bp.clone().setY(0.25), new THREE.Quaternion().setFromEuler(E(Math.PI / 2, 0, 1.05)), V(1.9, 0.78, 1));
  for (const d of [-0.5, 0.45]) add(new RoundedBoxGeometry(0.28, 0.08, 1.0, 2, 0.03), '#d9a86c', bp.clone().add(V(d, 0.12, 0).applyQuaternion(bq)), bq);

  const malha = new THREE.Mesh(mergeGeometries(pecas), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  malha.castShadow = malha.receiveShadow = true;
  cena.add(malha);

  // Vidro do lampião
  const vidro = new THREE.Mesh(cil(0.17, 0.15, 0.3, 8), new THREE.MeshBasicMaterial({ color: '#fff0b0' }));
  vidro.position.copy(l).add(V(0, 1.87, 0));
  cena.add(vidro);

  // Vitórias-régias (flutuam)
  const flutuantes = [];
  const lat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  for (const [x, z, s, comFlor] of [[-2.8, -4.6, 0.62, 1], [-1.9, -5.2, 0.4, 0], [-3.9, 2.9, 0.55, 1], [-3.2, 3.8, 0.38, 0], [1.0, 5.7, 0.55, 1], [2.0, 5.9, 0.35, 0], [4.1, -0.6, 0.4, 0], [-0.4, -6.4, 0.34, 0]]) {
    const ini = pecas.length;
    add(new THREE.CircleGeometry(s, 24, 0.35, 5.8), '#4c9e4a', V(0, 0, 0), E(-Math.PI / 2, 0, 0));
    add(new THREE.CircleGeometry(s * 0.7, 24, 0.35, 5.8), '#63b556', V(0, 0.006, 0), E(-Math.PI / 2, 0, 0));
    if (comFlor) for (let c = 0; c < 2; c++) for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.283 + c * 0.45, rr = s * (0.26 - c * 0.12);
      add(bolinha, c ? '#ffd0dd' : '#f58fb0', V(Math.cos(a) * rr, 0.07 + c * 0.09, Math.sin(a) * rr), E(0, -a, 0.55), V(s * 0.24, s * 0.07, s * 0.12));
    }
    if (comFlor) add(bolinha, '#ffd447', V(0, 0.2, 0), null, V(s * 0.11, s * 0.09, s * 0.11));
    const m = new THREE.Mesh(mergeGeometries(pecas.slice(ini)), lat);
    m.position.set(x, NIVEL_AGUA + 0.03, z);
    m.rotation.y = rnd(0, 6);
    cena.add(m);
    flutuantes.push(m);
  }

  // Borboletas
  const asa = new THREE.CircleGeometry(0.16, 10);
  asa.translate(0.15, 0, 0); asa.rotateX(-Math.PI / 2);
  const borboletas = ['#ffb347', '#c9a4f0', '#ffffff'].map((c, i) => {
    const g = new THREE.Group(), mt = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
    const a1 = new THREE.Mesh(asa, mt), a2 = new THREE.Mesh(asa, mt);
    a2.scale.x = -1;
    g.add(a1, a2); cena.add(g);
    return { g, a1, a2, c: [V(-5.8, 1.6, -3), V(5.6, 1.4, 6), V(-4, 1.8, 8)][i], f: i * 2.1 };
  });

  // Água
  const agua = criarAgua();
  cena.add(agua);

  return {
    vidro, lampiao: vidro.position,
    animar(t) {
      agua.material.uniforms.t.value = t;
      flutuantes.forEach((m, i) => { m.position.y = NIVEL_AGUA + 0.035 + Math.sin(t * 1.4 + i) * 0.012; m.rotation.y += Math.sin(t * 0.5 + i) * 0.0006; });
      for (const b of borboletas) {
        const u = t * 0.35 + b.f;
        b.g.position.set(b.c.x + Math.sin(u * 1.7) * 1.3, b.c.y + Math.sin(u * 5) * 0.2, b.c.z + Math.cos(u * 1.1) * 1.3);
        b.g.rotation.y = u;
        b.a1.rotation.z = Math.sin(t * 14 + b.f) * 0.9; b.a2.rotation.z = -b.a1.rotation.z;
      }
    },
    luz(tom) { agua.material.uniforms.tom.value.set(tom); },
    regiao(r) {
      const u = agua.material.uniforms;
      u.fundo.value.set(r.agua[0]); u.meio.value.set(r.agua[1]); u.raso.value.set(r.agua[2]);
      malha.material.color.set(r.tinta);
    },
  };
}

function criarAgua() {
  const A = 128, R = 14, pos = [], fr = [], idx = [];
  for (let j = 0; j <= R; j++) for (let i = 0; i <= A; i++) {
    const k = j / R, p = beira((i / A) * Math.PI * 2, k);
    pos.push(p.x, NIVEL_AGUA, p.z); fr.push(k);
  }
  for (let j = 0; j < R; j++) for (let i = 0; i < A; i++) {
    const a = j * (A + 1) + i, b = a + A + 1;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('k', new THREE.Float32BufferAttribute(fr, 1));
  g.setIndex(idx);
  return new THREE.Mesh(g, new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { t: { value: 0 }, tom: { value: new THREE.Color('#ffffff') },
      fundo: { value: new THREE.Color() }, meio: { value: new THREE.Color() }, raso: { value: new THREE.Color() } },
    vertexShader: 'attribute float k; varying float vk; varying vec2 p; void main(){ vk=k; p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `
      precision highp float;
      uniform float t; uniform vec3 tom, fundo, meio, raso; varying float vk; varying vec2 p;
      float rede(vec2 q){
        q += vec2(sin(q.y*1.3+t*.7), cos(q.x*1.1-t*.6))*.55;
        float a = abs(sin(q.x*1.6+t*.5)+sin(q.y*1.9-t*.4)+sin((q.x+q.y)*1.1+t*.3));
        return 1.0-smoothstep(0.0,0.22,a);
      }
      void main(){
        vec3 c = mix(fundo, meio, smoothstep(.22,.66,vk));
        c = mix(c, raso, smoothstep(.66,.98,vk));
        c += rede(p*1.15)*(.07+.10*vk);
        c += rede(p*.62+4.0)*.045;
        float onda = sin(vk*70.0-t*2.2+sin(atan(p.y,p.x)*9.0)*1.5);
        c = mix(c, vec3(.93,.99,.96), smoothstep(.945,.975,vk+onda*.012)*.85);
        float brilho = pow(max(0.0, sin(p.x*7.0+t*1.7)*sin(p.y*5.0-t*1.3)*sin((p.x-p.y)*3.0+t)),14.0);
        c += brilho*.55;
        gl_FragColor = vec4(c*tom, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
}
