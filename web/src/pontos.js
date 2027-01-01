// Pontos de pesca marcados na água e o cardume visível (0.30.0). Cada ponto tem dois peixes que só saem ali.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { extensao, doca, naDoca, naPonte } from './mapas.js';

export const NOME_PONTO = { aguape: 'Aguapés', galhada: 'Galhada', poco: 'Poço fundo', pedras: 'Pedras', mangue: 'Mangue' };
export const nomePonto = (tipo, regiao) => (tipo === 'aguape' && regiao === 'amazonia' ? 'Vitórias-régias' : NOME_PONTO[tipo]);
const DO_MAPA = { lago: ['aguape', 'galhada', 'poco'], jauru: ['pedras', 'galhada', 'poco'], pantanal: ['aguape', 'galhada', 'poco'], amazonia: ['aguape', 'galhada', 'poco'], litoral: ['pedras', 'mangue', 'poco'] };
/** Distância da margem em que cada tipo nasce. */
const FUNDURA = { aguape: [0.9, 2.2], galhada: [0.9, 2.6], pedras: [0.9, 3], mangue: [0.8, 2], poco: [0, 99] };
export const RAIO_PONTO = 2.1;

/** Escolhe um lugar para cada ponto: sempre o mesmo no mesmo mapa. alcanca(p): dá para lançar ali a pé. */
export function lugaresDosPontos(regiao, m, alcanca) {
  let s = [...regiao].reduce((a, c) => (a * 33 + c.charCodeAt(0)) % 2147483647, 5381);
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const E = extensao(m), D = doca(m).ponta, todos = [];
  for (let x = -E.x + 4; x <= E.x - 4; x += 0.8) for (let z = E.z0 + 5; z <= E.z1 - 5; z += 0.8) {
    const d = m.d(x, z); if (d < 0.8) continue;
    const perto = Math.hypot(x - D.x, z - D.z);
    if (perto < 4.5 || perto > 26 || naDoca(m, x, z, 1.9) || naPonte(m, x, z, 2.2)) continue;
    todos.push({ x, z, d, perto, r: rnd() });
  }
  const feitos = [];
  for (const tipo of DO_MAPA[regiao]) {
    const [a, b] = FUNDURA[tipo];
    const ok = todos.filter((q) => (tipo === 'poco' ? q.d > m.fundo + 0.25 : q.d >= a && q.d <= b));
    // perto o bastante para achar andando pouco, e longe dos outros pontos
    ok.sort((p, q) => Math.abs(p.perto - 11) + p.r * 4 - (Math.abs(q.perto - 11) + q.r * 4));
    let achou = null;
    for (const folga of [9, 6, 4]) {
      let tentou = 0;
      for (const q of ok) {
        if (feitos.some((f) => Math.hypot(f.x - q.x, f.z - q.z) < folga)) continue;
        if (alcanca(q)) { achou = q; break; }
        if (++tentou > 14) break;
      }
      if (achou) break;
    }
    if (achou) feitos.push({ tipo, x: achou.x, z: achou.z });
  }
  return feitos;
}

// ---------- modelagem ----------
const cor = new THREE.Color();
function pintar(lista, geo, hex, pos, rot, esc) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.deleteAttribute('uv');
  const M = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0, 0, 0]))), new THREE.Vector3(...(esc || [1, 1, 1])));
  g.applyMatrix4(M);
  const n = g.attributes.position.count, c = new Float32Array(n * 3); cor.set(hex);
  for (let i = 0; i < n; i++) c.set([cor.r, cor.g, cor.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  lista.push(g);
}
const LISO = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#10262a' });
const FACETADO = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true, emissive: '#10262a' });
function malha(grupo, lista, material = LISO) {
  if (!lista.length) return null;
  const m = new THREE.Mesh(mergeGeometries(lista), material); m.castShadow = false; m.receiveShadow = true;
  for (const g of lista) g.dispose();
  grupo.add(m); return m;
}
/** Galho: um cilindro que afina, de a até b. */
function galho(lista, a, b, r0, r1, hex) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const g = new THREE.CylinderGeometry(r1, r0, L, 7, 1), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const e = new THREE.Euler().setFromQuaternion(q), meio = A.add(B).multiplyScalar(0.5);
  pintar(lista, g, hex, [meio.x, meio.y, meio.z], [e.x, e.y, e.z]); g.dispose();
}
const disco = (r, lados, falha = 0) => new THREE.CircleGeometry(r, lados, falha / 2, Math.PI * 2 - falha).rotateX(-Math.PI / 2);
const bola = new THREE.IcosahedronGeometry(1, 1), pedra = new THREE.IcosahedronGeometry(1, 0), cone = new THREE.ConeGeometry(1, 1, 6);
/** Sombra dentro d'água, macia nas bordas: assenta o ponto no rio. */
function manchaTextura(parada) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 63);
  for (const [k, a] of parada) g.addColorStop(k, `rgba(255,255,255,${a})`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); return t;
}
const MACIA = manchaTextura([[0, 0.9], [0.55, 0.6], [1, 0]]), ANEL = manchaTextura([[0, 0], [0.72, 0], [0.86, 0.9], [1, 0]]);
const plano = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
function mancha(grupo, mapa, hex, opacidade, tam, y) {
  const m = new THREE.Mesh(plano, new THREE.MeshBasicMaterial({ map: mapa, color: hex, transparent: true, opacity: opacidade, depthWrite: false }));
  m.scale.set(tam, 1, tam); m.position.y = y; grupo.add(m); return m;
}

const FEITIO = {
  aguape(g, vivos, rnd, regiao, y) {
    const regia = regiao === 'amazonia', folhas = [], flores = [];
    const quantas = regia ? 9 : 17;
    for (let i = 0; i < quantas; i++) {
      const a = (i / quantas) * 6.283 + rnd() * 0.5, r = 0.85 + rnd() * 0.9, x = Math.cos(a) * r, z = Math.sin(a) * r, t = (regia ? 0.4 : 0.2) + rnd() * (regia ? 0.2 : 0.13), giro = rnd() * 6.28;
      const verde = ['#4f8f3a', '#5fa344', '#3f7c34', '#74ad48'][(rnd() * 4) | 0];
      pintar(folhas, disco(t, 18, 0.5), verde, [x, 0.012 + rnd() * 0.008, z], [0, giro, 0]);
      pintar(folhas, disco(t * 0.45, 12, 0.5), '#86bd55', [x, 0.022, z], [0, giro, 0]);
      for (let k = 0; k < 5; k++) { const b = giro + 0.6 + k * 1.15; galho(folhas, [x, 0.025, z], [x + Math.cos(b) * t * 0.85, 0.025, z - Math.sin(b) * t * 0.85], 0.008, 0.002, '#a6cf6a'); }
      if (regia) { // a borda virada para cima, avermelhada por fora
        const borda = new THREE.CylinderGeometry(t * 1.06, t, 0.09, 22, 1, true, Math.PI / 2 + 0.25, 5.78);
        pintar(folhas, borda, '#a8473c', [x, 0.05, z], [0, giro, 0]); borda.dispose();
        const dentro = new THREE.CylinderGeometry(t * 1.03, t * 0.97, 0.082, 22, 1, true, Math.PI / 2 + 0.25, 5.78);
        pintar(folhas, dentro, '#6fa844', [x, 0.05, z], [0, giro, 0]); dentro.dispose();
      }
    }
    for (let i = 0; i < (regia ? 3 : 6); i++) {
      const a = rnd() * 6.28, r = 1.05 + rnd() * 0.7, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (regia) { // flor branca e rosa, em duas coroas
        for (let n = 0; n < 10; n++) { const b = (n / 10) * 6.283; pintar(flores, bola, i % 2 ? '#f6f1ea' : '#f3a9c4', [x + Math.cos(b) * 0.11, 0.09, z + Math.sin(b) * 0.11], [0, -b, 0.5], [0.12, 0.025, 0.045]); }
        for (let n = 0; n < 7; n++) { const b = (n / 7) * 6.283 + 0.3; pintar(flores, bola, '#fbdbe8', [x + Math.cos(b) * 0.05, 0.14, z + Math.sin(b) * 0.05], [0, -b, 0.9], [0.09, 0.022, 0.035]); }
        pintar(flores, bola, '#f2c230', [x, 0.16, z], null, [0.045, 0.045, 0.045]);
      } else { // touceira de aguapé: folhas gordas em pé e o cacho lilás
        for (let n = 0; n < 6; n++) { const b = (n / 6) * 6.283 + rnd(); pintar(folhas, bola, n % 2 ? '#4d8a33' : '#63a53f', [x + Math.cos(b) * 0.13, 0.13, z + Math.sin(b) * 0.13], [0, -b, 0.75], [0.16, 0.028, 0.1]); galho(folhas, [x, 0, z], [x + Math.cos(b) * 0.1, 0.11, z + Math.sin(b) * 0.1], 0.028, 0.012, '#7fae4a'); }
        if (i % 2 === 0) { galho(flores, [x, 0, z], [x, 0.42, z], 0.014, 0.01, '#6f9a44'); for (let n = 0; n < 11; n++) { const b = n * 2.4, h = 0.28 + n * 0.018; pintar(flores, bola, n % 3 ? '#a98ad8' : '#c9aef0', [x + Math.cos(b) * 0.055, h, z + Math.sin(b) * 0.055], [0, -b, 0.3], [0.055, 0.03, 0.038]); } pintar(flores, bola, '#f4d34a', [x + 0.05, 0.4, z], null, [0.018, 0.018, 0.018]); }
      }
    }
    const balanco = new THREE.Group(); malha(balanco, folhas); malha(balanco, flores); balanco.position.y = y; g.add(balanco);
    mancha(g, MACIA, '#143a24', 0.42, 5, y + 0.004);
    vivos.push((t) => { balanco.position.y = y + Math.sin(t * 1.1) * 0.008; balanco.rotation.y = Math.sin(t * 0.21) * 0.03; });
  },
  galhada(g, vivos, rnd, regiao, y) {
    const l = [], CASCA = '#6e5138', CLARA = '#8b6c4b', SECA = '#a58a68';
    const troncos = [[-0.9, -0.5, 1.25], [0.85, -0.75, 0.95], [0.25, 1.05, 0.7], [-1.15, 0.65, 0.5], [1.25, 0.3, 0.55]];
    for (const [i, [x, z, alt]] of troncos.entries()) {
      const a = rnd() * 6.28, tx = x + Math.cos(a) * alt * 0.45, tz = z + Math.sin(a) * alt * 0.45;
      galho(l, [x, -0.25, z], [tx, alt, tz], 0.13 - i * 0.012, 0.05, i % 2 ? CASCA : CLARA);
      pintar(l, disco(0.05, 7), '#c9ad84', [tx, alt + 0.002, tz]);
      for (let k = 0; k < 2; k++) {
        const u = 0.45 + k * 0.28, b = a + 1.6 + k * 2.6 + rnd(), px = x + (tx - x) * u, py = -0.25 + (alt + 0.25) * u, pz = z + (tz - z) * u, c = 0.28 + rnd() * 0.3;
        const fx = px + Math.cos(b) * c, fy = py + c * 0.65, fz = pz + Math.sin(b) * c;
        galho(l, [px, py, pz], [fx, fy, fz], 0.045, 0.016, SECA);
        galho(l, [fx, fy, fz], [fx + Math.cos(b + 0.9) * 0.14, fy + 0.17, fz + Math.sin(b + 0.9) * 0.14], 0.016, 0.006, SECA);
      }
      for (let k = 0; k < 5; k++) { const u = 0.28 + rnd() * 0.25; pintar(l, bola, k % 2 ? '#5c7f34' : '#769a42', [x + (tx - x) * u + (rnd() - 0.5) * 0.14, -0.25 + (alt + 0.25) * u, z + (tz - z) * u + (rnd() - 0.5) * 0.14], null, [0.065, 0.032, 0.065]); }
    }
    // tora caída, meio afundada, com anéis na ponta
    galho(l, [-1.5, 0.02, -0.9], [-0.2, 0.07, -1.45], 0.15, 0.11, CASCA);
    for (const [r, c] of [[0.11, '#c9ad84'], [0.075, '#a98a60'], [0.035, '#c9ad84']]) pintar(l, new THREE.CircleGeometry(r, 10), c, [-0.198 + (0.11 - r) * 0.02, 0.07, -1.452 - (0.11 - r) * 0.02], [0, 2.73, 0]);
    for (let k = 0; k < 7; k++) { const u = 0.12 + k * 0.12; pintar(l, bola, k % 2 ? '#5c7f34' : '#769a42', [-1.5 + 1.3 * u, 0.17 - k * 0.004, -0.9 - 0.55 * u], [0, 0.4, 0], [0.11, 0.04, 0.09]); }
    // martim-pescador pousado no galho mais alto
    const ave = [];
    pintar(ave, bola, '#1f7fb0', [0, 0.1, 0], [0, 0, 0.35], [0.1, 0.085, 0.07]); pintar(ave, bola, '#f29a3c', [0.035, 0.08, 0], [0, 0, 0.35], [0.075, 0.062, 0.062]);
    pintar(ave, bola, '#1a6c99', [0.08, 0.2, 0], null, [0.062, 0.058, 0.055]); pintar(ave, bola, '#f4f2ea', [0.09, 0.165, 0], null, [0.04, 0.025, 0.05]);
    pintar(ave, cone, '#2b2b2e', [0.185, 0.2, 0], [0, 0, -Math.PI / 2], [0.018, 0.12, 0.018]);
    for (const s of [-1, 1]) { pintar(ave, bola, '#101418', [0.115, 0.215, s * 0.042], null, [0.013, 0.013, 0.013]); pintar(ave, bola, '#14587d', [-0.02, 0.115, s * 0.06], [0, 0, 0.4], [0.095, 0.04, 0.018]); }
    pintar(ave, bola, '#14587d', [-0.12, 0.04, 0], [0, 0, 0.6], [0.08, 0.016, 0.035]);
    const bicho = new THREE.Group(); malha(bicho, ave);
    const [x0, z0, alt] = troncos[0]; const base = new THREE.Group(); malha(base, l, FACETADO); base.position.y = y; g.add(base);
    const p = base.children[0].geometry; p.computeBoundingBox();
    // a ponta do primeiro tronco é o poleiro
    let px = x0, py = -9, pz = z0; const v = p.attributes.position;
    for (let i = 0; i < v.count; i++) if (v.getY(i) > py && Math.hypot(v.getX(i) - x0, v.getZ(i) - z0) < alt * 0.75) { py = v.getY(i); px = v.getX(i); pz = v.getZ(i); }
    bicho.position.set(px, y + py - 0.01, pz); bicho.scale.setScalar(1.15); g.add(bicho);
    mancha(g, MACIA, '#1d2412', 0.46, 4.8, y + 0.004);
    const aneis = troncos.map(([x, z]) => { const a = mancha(g, ANEL, '#e4f4f2', 0.3, 0.5, y + 0.008); a.position.x = x; a.position.z = z; return a; });
    vivos.push((t) => { bicho.rotation.y = Math.floor(t / 2.6) % 3 * 1.4 - 1.1; bicho.position.y = y + py - 0.01 + (t % 2.6 < 0.15 ? 0.03 : 0); aneis.forEach((a, i) => { const k = (t * 0.45 + i * 0.27) % 1; a.scale.set(0.35 + k * 0.6, 1, 0.35 + k * 0.6); a.material.opacity = 0.34 * (1 - k); }); });
  },
  pedras(g, vivos, rnd, regiao, y) {
    const l = [], mar = regiao === 'litoral', TONS = mar ? ['#8d8577', '#6f6a60', '#a39a88'] : ['#8a8f8a', '#6d746f', '#a2a59b'];
    const onde = [[-1.15, -0.45, 0.46], [0.95, -0.85, 0.36], [1.2, 0.55, 0.42], [-0.55, 1.15, 0.3], [0.25, -1.35, 0.24], [-1.35, 0.55, 0.2], [0.45, 1.3, 0.17]];
    for (const [i, [x, z, t]] of onde.entries()) {
      const giro = rnd() * 6.28, alto = t * (0.62 + rnd() * 0.3);
      pintar(l, pedra, '#4d5250', [x, -0.04, z], [0, giro, 0], [t * 1.08, alto * 0.55, t * 0.98]); // parte molhada
      pintar(l, pedra, TONS[i % 3], [x, alto * 0.35, z], [rnd() * 0.3, giro, rnd() * 0.3], [t * 0.9, alto * 0.8, t * 0.82]);
      if (i < 3) pintar(l, pedra, TONS[(i + 2) % 3], [x + t * 0.55, 0.04, z + t * 0.4], [rnd(), giro, 0], [t * 0.4, t * 0.32, t * 0.4]);
      if (!mar && i < 4) pintar(l, bola, '#6d8f3c', [x - t * 0.15, alto * 1.04, z], [0, giro, 0], [t * 0.48, t * 0.13, t * 0.4]);
      if (mar && i < 4) for (let k = 0; k < 6; k++) { const a = rnd() * 6.28; pintar(l, cone, '#ded6c4', [x + Math.cos(a) * t * 0.72, alto * (0.3 + rnd() * 0.25), z + Math.sin(a) * t * 0.66], null, [0.035, 0.045, 0.035]); }
    }
    if (mar) { // estrela-do-mar na pedra maior
      const [x, z, t] = onde[0], h = t * 0.9;
      for (let n = 0; n < 5; n++) { const a = (n / 5) * 6.283; pintar(l, cone, '#e8743c', [x + Math.cos(a) * 0.075, h, z + Math.sin(a) * 0.075], [0, -a, -Math.PI / 2], [0.038, 0.15, 0.022]); }
      pintar(l, bola, '#f29048', [x, h + 0.008, z], null, [0.05, 0.028, 0.05]);
    }
    const base = new THREE.Group(); malha(base, l, FACETADO); base.position.y = y; g.add(base);
    mancha(g, MACIA, '#12292e', 0.4, 4.8, y + 0.004);
    const espuma = onde.map(([x, z, t]) => { const a = mancha(g, ANEL, '#ffffff', 0.6, t * 2.7, y + 0.01); a.position.x = x; a.position.z = z; a.userData.t = t * 2.7; return a; });
    vivos.push((t) => espuma.forEach((a, i) => { const k = 1 + Math.sin(t * 2.1 + i * 1.7) * 0.07; a.scale.set(a.userData.t * k, 1, a.userData.t * k); a.material.opacity = 0.5 + Math.sin(t * 2.1 + i * 1.7) * 0.18; }));
  },
  mangue(g, vivos, rnd, regiao, y) {
    const l = [], copa = [];
    for (const [x, z, alt] of [[-1.2, -0.55, 1.15], [1.15, -0.8, 0.9], [1.05, 0.9, 0.72]]) {
      galho(l, [x, 0.32, z], [x + (rnd() - 0.5) * 0.25, alt, z + (rnd() - 0.5) * 0.25], 0.085, 0.045, '#6b4a38');
      for (let n = 0; n < 7; n++) { // raízes em arco, como pernas
        const a = (n / 7) * 6.283 + rnd() * 0.5, r = 0.32 + rnd() * 0.34, mx = x + Math.cos(a) * r * 0.62, mz = z + Math.sin(a) * r * 0.62, my = 0.3 + rnd() * 0.14;
        galho(l, [x, 0.38 + rnd() * 0.15, z], [mx, my, mz], 0.042, 0.03, n % 2 ? '#7a5642' : '#8a6550');
        galho(l, [mx, my, mz], [x + Math.cos(a) * r, -0.15, z + Math.sin(a) * r], 0.03, 0.022, n % 2 ? '#7a5642' : '#8a6550');
      }
      for (let n = 0; n < 16; n++) { const a = rnd() * 6.28, r = rnd() * 0.42; pintar(copa, pedra, ['#3f7a3a', '#518f40', '#2f6633', '#69a348'][n % 4], [x + Math.cos(a) * r, alt + (rnd() - 0.35) * 0.24, z + Math.sin(a) * r], [rnd() * 3, rnd() * 3, 0], [0.21, 0.13, 0.21]); }
    }
    for (let n = 0; n < 9; n++) { const a = rnd() * 6.28, r = 0.8 + rnd() * 0.8; galho(l, [Math.cos(a) * r, -0.1, Math.sin(a) * r], [Math.cos(a) * r, 0.1 + rnd() * 0.14, Math.sin(a) * r], 0.014, 0.005, '#6a4c3a'); }
    const base = new THREE.Group(); malha(base, l, FACETADO); base.position.y = y; g.add(base);
    const folhas = new THREE.Group(); malha(folhas, copa, FACETADO); folhas.position.y = y; g.add(folhas);
    const s = [];
    pintar(s, bola, '#d8482c', [0, 0, 0], null, [0.1, 0.045, 0.075]);
    for (const k of [-1, 1]) { for (let n = 0; n < 3; n++) galho(s, [k * 0.06, 0, (n - 1) * 0.04], [k * 0.16, -0.03, (n - 1) * 0.08], 0.012, 0.005, '#b53a22'); pintar(s, bola, '#e8603a', [k * 0.1, 0.02, 0.09], null, [0.038, 0.028, 0.035]); pintar(s, bola, '#14100e', [k * 0.03, 0.055, 0.055], null, [0.012, 0.016, 0.012]); }
    const siri = new THREE.Group(); malha(siri, s); siri.position.set(-0.78, y + 0.31, -0.4); siri.scale.setScalar(1.1); g.add(siri);
    mancha(g, MACIA, '#1f2c16', 0.46, 5, y + 0.004);
    vivos.push((t) => { folhas.position.x = Math.sin(t * 0.9) * 0.012; siri.rotation.y = 0.6 + Math.sin(t * 0.5) * 0.4; siri.position.x = -0.78 + Math.sin(t * 0.33) * 0.05; });
  },
  poco(g, vivos, rnd, regiao, y) {
    mancha(g, MACIA, regiao === 'litoral' ? '#04243c' : '#03181d', 0.72, 4.8, y + 0.004);
    mancha(g, MACIA, '#02090c', 0.55, 2.4, y + 0.005);
    // arcos claros que giram devagar: o rodamoinho
    const arcos = [1.75, 1.3, 0.88, 0.5].map((r, i) => {
      const geos = [];
      for (let k = 0; k < 3; k++) geos.push(new THREE.RingGeometry(r, r + 0.045 - i * 0.005, 20, 1, k * 2.094 + i * 0.7, 1.15).rotateX(-Math.PI / 2));
      const m = new THREE.Mesh(mergeGeometries(geos), new THREE.MeshBasicMaterial({ color: '#d6f1f2', transparent: true, opacity: 0.38 - i * 0.04, depthWrite: false }));
      for (const q of geos) q.dispose();
      m.position.y = y + 0.01 + i * 0.001; g.add(m); return m;
    });
    const folhas = [];
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + rnd(), r = 0.9 + rnd() * 0.7; pintar(folhas, disco(0.11, 8, 0.7), ['#b8862f', '#6f8f34', '#a8542c'][i % 3], [Math.cos(a) * r, 0, Math.sin(a) * r], [0, rnd() * 6, 0], [1, 1, 0.6]); }
    const giro = new THREE.Group(); malha(giro, folhas); giro.position.y = y + 0.016; g.add(giro);
    const borbulha = new THREE.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.75, depthWrite: false });
    const bolhas = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(bola, borbulha); g.add(m); m.userData = { a: rnd() * 6.28, r: rnd() * 0.7, f: rnd(), v: 0.5 + rnd() * 0.5 }; return m; });
    vivos.push((t) => {
      arcos.forEach((m, i) => { m.rotation.y = t * (0.22 + i * 0.13); }); giro.rotation.y = t * 0.16;
      for (const b of bolhas) { const q = b.userData, k = (t * q.v + q.f) % 1; b.position.set(Math.cos(q.a) * q.r, y + 0.015, Math.sin(q.a) * q.r); const s = k < 0.85 ? 0.012 + k * 0.045 : 0.001; b.scale.set(s, s * 0.65, s); }
    });
  },
};

// ---------- cardume visível ----------
function formaSombra() {
  const f = new THREE.Shape();
  f.moveTo(0.55, 0);
  f.bezierCurveTo(0.4, 0.22, -0.05, 0.2, -0.32, 0.04);
  f.lineTo(-0.56, 0.18); f.lineTo(-0.48, 0); f.lineTo(-0.56, -0.18); f.lineTo(-0.32, -0.04);
  f.bezierCurveTo(-0.05, -0.2, 0.4, -0.22, 0.55, 0);
  return new THREE.ShapeGeometry(f, 8).rotateX(-Math.PI / 2);
}
function criarBando(cena, y) {
  const g = new THREE.Group(); g.visible = false; cena.add(g);
  const geo = formaSombra(), escuro = new THREE.MeshBasicMaterial({ color: '#08222d', transparent: true, opacity: 0.72, depthWrite: false });
  const peixes = Array.from({ length: 16 }, (_, i) => {
    const m = new THREE.Mesh(geo, escuro); const s = 0.34 + Math.random() * 0.26; m.scale.set(s, 1, s); g.add(m);
    return { m, r: 0.25 + (i / 16) * 1.25 + Math.random() * 0.2, a: Math.random() * 6.283, v: 0.9 + Math.random() * 0.6, f: Math.random() * 6 };
  });
  // um prateado salta de vez em quando: dá para ver o cardume de longe
  const prata = new THREE.MeshLambertMaterial({ color: '#d9e6ec', emissive: '#27343a' });
  const saltador = new THREE.Group(); const corpo = new THREE.Mesh(bola, prata); corpo.scale.set(0.17, 0.055, 0.035); const cauda = new THREE.Mesh(cone, prata); cauda.scale.set(0.06, 0.09, 0.015); cauda.position.x = -0.2; cauda.rotation.z = -Math.PI / 2; saltador.add(corpo, cauda); g.add(saltador);
  const brilho = mancha(g, MACIA, '#7fd6ea', 0.3, 4.2, 0.005); brilho.material.blending = THREE.AdditiveBlending;
  let salto = { t: 0, x: 0, z: 0, a: 0 };
  return {
    por(p) { g.visible = !!p; if (p) g.position.set(p.x, y, p.z); },
    animar(t, dt) {
      if (!g.visible) return;
      for (const q of peixes) {
        q.a += (q.v / (0.6 + q.r)) * dt;
        const r = q.r + Math.sin(t * 1.3 + q.f) * 0.12;
        q.m.position.set(Math.cos(q.a) * r, 0.013, Math.sin(q.a) * r);
        q.m.rotation.y = -q.a - Math.PI / 2 + Math.sin(t * 9 + q.f) * 0.16;
      }
      brilho.material.opacity = 0.28 + Math.sin(t * 3.1) * 0.08;
      salto.t += dt;
      if (salto.t > 1.9) salto = { t: 0, x: (Math.random() - 0.5) * 1.6, z: (Math.random() - 0.5) * 1.6, a: Math.random() * 6.28 };
      const k = salto.t / 0.55; saltador.visible = k < 1;
      if (k < 1) { saltador.position.set(salto.x + Math.cos(salto.a) * (k - 0.5) * 0.9, Math.sin(k * Math.PI) * 0.5, salto.z + Math.sin(salto.a) * (k - 0.5) * 0.9); saltador.rotation.set(0, -salto.a, (0.5 - k) * 2.2, 'YZX'); }
    },
  };
}

export function criarPontos(cena, y) {
  let grupo = null, lista = [], vivos = [];
  const bando = criarBando(cena, y);
  return {
    bando,
    get lista() { return lista; },
    /** Monta os pontos do mapa; os do mapa anterior são soltos. */
    mudarMapa(regiao, m, alcanca) {
      if (grupo) {
        cena.remove(grupo);
        grupo.traverse((o) => { if (!o.isMesh) return; if (o.geometry !== bola && o.geometry !== plano) o.geometry.dispose(); if (o.material !== LISO && o.material !== FACETADO) o.material.dispose(); });
      }
      grupo = new THREE.Group(); vivos = []; cena.add(grupo);
      lista = lugaresDosPontos(regiao, m, alcanca);
      for (const [i, p] of lista.entries()) {
        let s = 97 + i * 31 + regiao.length * 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        const g = new THREE.Group(); g.position.set(p.x, 0, p.z); grupo.add(g);
        FEITIO[p.tipo](g, vivos, rnd, regiao, y);
        // um clarão suave que respira: o ponto se acha também à noite
        const luz = mancha(g, ANEL, '#bff3ff', 0.2, 4.6, y + 0.012); luz.material.blending = THREE.AdditiveBlending;
        vivos.push((t) => { const k = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 2); luz.material.opacity = 0.1 + k * 0.16; const e = 4.3 + k * 0.5; luz.scale.set(e, 1, e); });
        p.nome = nomePonto(p.tipo, regiao);
      }
    },
    /** O ponto em que a isca está, se estiver em algum. */
    em(p) { return lista.find((q) => Math.hypot(p.x - q.x, p.z - q.z) < RAIO_PONTO) || null; },
    animar(t, dt) { for (const f of vivos) f(t); bando.animar(t, dt); },
  };
}
