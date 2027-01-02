import * as THREE from 'three';
import { anotar } from './registro.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { abrirCofre, guardarFoto } from './cofre.js';

// Varas em 3D. Cada modelo tem forma própria (cabo, passadores, molinete); a pintura (skin) troca só as cores.
// Eixos de cada gomo: +Y ao longo da vara, +X para baixo, +Z para o lado do pescador.
const GOMOS = 14;
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const misto = (a, b, k) => a + (b - a) * k;

/** Na ordem de VARAS (regras.js). */
const MODELOS = [
  { tipo: 'bambu', comp: 3.0, r0: 0.05, r1: 0.017, corpo: '#c79a4a', detalhe: '#a8442c', cabo: '#8a5a33', maquina: 'roda', metal: '#b98a55', guia: 1, brilho: 25 },
  { tipo: 'fibra', comp: 3.0, r0: 0.046, r1: 0.013, corpo: '#a63a26', detalhe: '#f2c14e', cabo: '#dcb684', maquina: 'molinete', metal: '#d3dade', guia: 1, brilho: 70 },
  { tipo: 'carbono', comp: 3.15, r0: 0.05, r1: 0.012, corpo: '#26313d', detalhe: '#e0a92e', cabo: '#1b1f24', maquina: 'molinete', metal: '#39434d', guia: 1, brilho: 110 },
  { tipo: 'mao', comp: 3.45, r0: 0.05, r1: 0.011, corpo: '#e0bd66', detalhe: '#2f7d8c', cabo: '#6d4a2a', maquina: null, metal: '#d9b45a', guia: 0, brilho: 80 },
  { tipo: 'cast', comp: 2.85, r0: 0.048, r1: 0.014, corpo: '#24798a', detalhe: '#f4efe2', cabo: '#dcb684', maquina: 'carretilha', metal: '#dfe5e8', guia: -1, brilho: 90 },
  { tipo: 'bambu', comp: 3.1, r0: 0.05, r1: 0.015, corpo: '#2f2925', detalhe: '#e3ad3a', cabo: '#1d1815', no: ['#14100d', '#d9a437'], maquina: 'carretilha', metal: '#e0b04a', guia: -1, brilho: 95 },
  { tipo: 'fibra', comp: 3.2, r0: 0.048, r1: 0.012, corpo: '#d9921f', detalhe: '#7a1f16', cabo: '#4a2a18', maquina: 'molinete', metal: '#ffd977', guia: 1, brilho: 120, estampa: 'escama' },
];
/** Pinturas: valem para qualquer vara. */
export const PINTURAS = {
  original: {},
  brasa: { corpo: '#c9332b', detalhe: '#ffc93c', metal: '#33373d' },
  mata: { corpo: '#3b7a3d', detalhe: '#efe0ae', metal: '#b98a55' },
  rio: { corpo: '#1f7fb0', detalhe: '#e2f6f7', metal: '#dfe8ec' },
  ipe: { corpo: '#d9588f', detalhe: '#ffe3ee', metal: '#f3e9ee' },
  piranha: { corpo: '#3b4149', detalhe: '#e2402f', metal: '#e2402f' },
  onca: { corpo: '#dc9b3c', detalhe: '#3a2414', metal: '#3a2a1e', estampa: 'onca' },
  ouro: { corpo: '#f0b92f', detalhe: '#fff6d8', metal: '#ffd45a' },
  vitoria: { corpo: '#3f7d5a', detalhe: '#f7b8cf', metal: '#e8f0e4', estampa: 'escama' },
  aurora: { corpo: '#5a4fb0', detalhe: '#7ff0d0', metal: '#cfe8ff', estampa: 'escama' },
  lenda: { corpo: '#1b1a24', detalhe: '#ff5a3c', metal: '#ffcf5a', estampa: 'escama' },
};

const cor = new THREE.Color();
/** Junta peças pintadas numa malha só. */
export function oficina() {
  const l = [];
  const poe = (geo, hex, p, rot, esc) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.deleteAttribute('uv');
    g.applyMatrix4(new THREE.Matrix4().compose(p || V(0, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0, 0, 0]))), esc || V(1, 1, 1)));
    cor.set(hex); const n = g.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.set([cor.r, cor.g, cor.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); l.push(g);
  };
  const malha = (mat) => { const m = new THREE.Mesh(mergeGeometries(l), mat); l.forEach((g) => g.dispose()); m.castShadow = true; return m; };
  return { poe, malha };
}
const cil = (r2, r1, h, n = 14) => new THREE.CylinderGeometry(r2, r1, h, n);
const anel = (r, t) => new THREE.TorusGeometry(r, t, 8, 20);
const Q = Math.PI / 2;

function gomo(m, t, i, L) {
  const { poe, malha } = oficina(), raio = (s) => misto(m.r0, m.r1, Math.pow(s, 0.8));
  const a = i / GOMOS, b = (i + 1) / GOMOS;
  let ra = raio(a), rb = raio(b);
  if (m.tipo === 'mao') { const d = Math.floor(i / 3); ra = raio((d * 3) / GOMOS); rb = ra * 0.93; } // telescópica: degraus
  const y = (k) => -L / 2 + k * L; // k de 0 a 1 dentro do gomo
  const faixa = (k, h, hex, f = 1.14) => { const r = misto(ra, rb, k) * f; poe(cil(r, r, h), hex, V(0, y(k))); };

  if (i > 1) poe(cil(rb, ra, L * 1.03), m.corpo);
  else { // cabo: passa por trás das mãos
    const tras = i ? 0 : 0.5, h = L + tras, meio = -tras / 2;
    if (m.tipo === 'bambu') {
      poe(cil(ra * 1.02, ra * 1.1, h * 1.02), m.corpo, V(0, meio));
      for (let k = 0; k < (i ? 7 : 18); k++) poe(anel(ra * 1.0, 0.0125), k % 2 ? '#e9d8b0' : '#d9c496', V(0, L / 2 - 0.02 - k * 0.0255 - (i ? 0.02 : 0)), [Q, 0, 0]); // corda enrolada
      if (!i) poe(new THREE.SphereGeometry(ra * 1.3, 14, 10), m.cabo, V(0, -L / 2 - tras));
    } else if (m.tipo === 'mao') {
      poe(cil(ra * 1.05, ra * 1.12, h), m.cabo, V(0, meio));
      for (let k = 0; k < (i ? 3 : 7); k++) poe(cil(ra * 1.2, ra * 1.2, 0.022), k % 2 ? m.metal : m.detalhe, V(0, L / 2 - 0.04 - k * 0.09));
      if (!i) poe(new THREE.SphereGeometry(ra * 1.5, 14, 10), m.metal, V(0, -L / 2 - tras));
    } else {
      const eva = m.tipo === 'carbono', c2 = eva ? '#2c323a' : '#c99f6b';
      poe(cil(ra, ra, h), m.corpo, V(0, meio));
      if (i) { // sede do molinete, com porca
        poe(cil(ra * 1.1, ra * 1.1, L * 0.62), '#3a4046', V(0, -L * 0.18)); poe(cil(ra * 1.3, ra * 1.3, 0.04, 8), m.metal, V(0, L * 0.16));
        poe(cil(ra * 1.05, ra * 1.25, L * 0.3), m.cabo, V(0, L * 0.34));
      } else {
        const partes = eva ? [[0.1, 0.24], [-0.5, 0.2]] : [[0.05, 0.36], [-0.4, 0.34]];
        for (const [p, hh] of partes) {
          poe(cil(ra * 1.18, ra * 1.28, hh), m.cabo, V(0, p - 0.08));
          for (let k = 1; k < 4; k++) poe(cil(ra * 1.25, ra * 1.27, 0.012), c2, V(0, p - 0.08 - hh / 2 + (k * hh) / 4));
          poe(cil(ra * 1.26, ra * 1.26, 0.018), m.detalhe, V(0, p - 0.08 + hh / 2));
        }
        poe(new THREE.SphereGeometry(ra * 1.4, 14, 10), '#2a2f35', V(0, -L / 2 - tras + 0.03), null, V(1, 0.7, 1));
        if (m.tipo === 'cast') poe(new THREE.CapsuleGeometry(0.016, 0.07, 4, 8), '#3a4046', V(0.085, L * 0.3), [0, 0, 0.7]); // gatilho
      }
    }
  }
  if (i > 1) {
    if (m.tipo === 'bambu') { // nós do bambu
      if (i % 2 === 0) { faixa(0.03, 0.02, m.no?.[0] || '#8d6428', 1.24); faixa(0.075, 0.03, m.no?.[1] || '#e2bd70', 1.13); }
      if (i === 2 || i === 7 || i === 12) for (let k = 0; k < 4; k++) faixa(0.3 + k * 0.09, 0.013, m.detalhe, 1.16);
    }
    if (m.tipo === 'fibra' && i === 2) { faixa(0.1, 0.03, m.detalhe); faixa(0.3, 0.012, m.detalhe); faixa(0.4, 0.012, m.detalhe); }
    if (m.tipo === 'carbono') { if (i < 6) for (let k = 0; k < 4; k++) poe(cil(misto(ra, rb, 0.5) * 1.07, misto(ra, rb, 0.5) * 1.07, 0.014), k % 2 ? '#4b5a69' : '#36424f', V(0, y(0.15 + k * 0.23)), [0.5 * (k % 2 ? 1 : -1), 0, 0]); if (i === 2) { faixa(0.05, 0.04, m.detalhe); faixa(0.22, 0.012, m.detalhe); } }
    if (m.tipo === 'cast' && (i === 2 || i === 3)) for (let k = 0; k < 3; k++) faixa(0.2 + k * 0.25, 0.03, m.detalhe, 1.08);
    if (m.tipo === 'mao' && i % 3 === 0) { faixa(0.04, 0.06, m.metal, 1.22); faixa(0.13, 0.014, m.detalhe, 1.16); }
    if (m.estampa === 'escama') for (let k = 0; k < 6; k++) for (let j = 0; j < 4; j++) { const g = j * 1.571 + (k % 2) * 0.785, r = misto(ra, rb, k / 6) * 0.95; poe(new THREE.SphereGeometry(1, 6, 5), (k + j) % 3 ? m.detalhe : m.metal, V(Math.cos(g) * r, y(0.06 + k * 0.155), Math.sin(g) * r), [0, -g, 0], V(0.008, 0.03 - i * 0.001, 0.02 - i * 0.0008)); }
    if (m.estampa === 'onca') for (let k = 0; k < 7; k++) { const g = k * 2.4 + i, r = misto(ra, rb, k / 7) * 0.92; poe(new THREE.SphereGeometry(1, 8, 6), '#3a2414', V(Math.cos(g) * r, y(0.08 + k * 0.13), Math.sin(g) * r), [0, -g, 0], V(0.012, 0.024 - i * 0.0008, 0.015)); }
  }
  // passadores, com a linha correndo por dentro
  const lado = m.guia, desvio = (s) => (lado ? lado * misto(0.115, 0.03, Math.min(1, s * 1.15)) : 0);
  if (lado && i > 1) {
    const x0 = desvio(a), x1 = desvio(b);
    poe(cil(0.0045, 0.0045, Math.hypot(L, x1 - x0) * 1.01, 5), '#f7fbff', V((x0 + x1) / 2, 0), [0, 0, -Math.atan2(x1 - x0, L)]);
    if (i % 2 === (m.tipo === 'bambu' ? 1 : 0) && i > 2 || i === GOMOS - 1) {
      const k = i === GOMOS - 1 ? 0.96 : 0.55, s = misto(a, b, k), r = misto(0.05, 0.017, s), rr = misto(ra, rb, k), x = desvio(s);
      poe(anel(r, 0.0085), m.tipo === 'bambu' ? '#c9a24c' : m.metal, V(x, y(k)), [Q, 0, 0]);
      if (m.tipo !== 'bambu') poe(anel(r * 0.8, 0.006), '#f7f2e4', V(x, y(k)), [Q, 0, 0]);
      for (const z of [-1, 1]) { const d = V(x - lado * rr * 0.6, 0.06, z * r * 0.6), p = cil(0.005, 0.006, d.length(), 5); p.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1), d.clone().normalize())); poe(p, m.metal, V((x + lado * rr * 0.6) / 2, y(k) - 0.03, z * r * 0.3)); }
      for (const [d, h] of [[-0.08, 0.045], [0.035, 0.03]]) poe(cil(rr * 1.18, rr * 1.18, h), m.detalhe, V(0, y(k) + d));
    }
  }
  if (!lado && i === GOMOS - 1) poe(new THREE.SphereGeometry(rb * 1.8, 10, 8), m.detalhe, V(0, L / 2));
  return malha(t);
}

/** Molinete, carretilha ou roda de madeira. Eixos: +X para a frente, +Y para cima, manivela gira em Z. */
function maquina(m, t) {
  const g = new THREE.Group(), manivela = new THREE.Group(), a = oficina(), b = oficina(), linha = '#f6efdc', escuro = '#2a2f35';
  if (m.maquina === 'molinete') {
    a.poe(new RoundedBoxGeometry(0.26, 0.022, 0.05, 2, 0.01), m.metal, V(0, 0.155));
    a.poe(new RoundedBoxGeometry(0.06, 0.13, 0.036, 2, 0.015), m.metal, V(-0.01, 0.09), [0, 0, 0.12]);
    a.poe(new THREE.SphereGeometry(1, 20, 14), m.metal, V(-0.03, 0), null, V(0.085, 0.075, 0.058));
    a.poe(cil(0.055, 0.055, 0.02, 24), m.detalhe, V(-0.03, 0, 0.05), [Q, 0, 0]);
    // copo, carretel com a linha enrolada e botão da fricção
    a.poe(new THREE.LatheGeometry([[0.03, 0], [0.075, 0.01], [0.088, 0.06], [0.08, 0.075]].map(([x, y]) => new THREE.Vector2(x, y)), 24), m.metal, V(0.04, 0), [0, 0, -Q]);
    a.poe(cil(0.074, 0.074, 0.02, 24), m.detalhe, V(0.115, 0), [0, 0, Q]);
    a.poe(cil(0.06, 0.062, 0.075, 24), linha, V(0.155, 0), [0, 0, Q]);
    for (let k = 0; k < 4; k++) a.poe(anel(0.0615, 0.0035), '#ddd0b2', V(0.128 + k * 0.018, 0), [0, Q, 0]);
    a.poe(cil(0.07, 0.074, 0.018, 24), m.detalhe, V(0.2, 0), [0, 0, -Q]);
    a.poe(cil(0.026, 0.034, 0.03, 10), escuro, V(0.222, 0), [0, 0, -Q]);
    // alça de arame
    a.poe(new THREE.TorusGeometry(0.098, 0.0065, 8, 22, Math.PI), '#e8eef1', V(0.135, 0.01), [0, Q, 0.35]);
    for (const z of [-1, 1]) a.poe(new RoundedBoxGeometry(0.1, 0.03, 0.014, 2, 0.006), m.metal, V(0.09, 0.005, z * 0.095));
    b.poe(cil(0.016, 0.016, 0.07, 10), escuro, V(0, 0, 0.03), [Q, 0, 0]);
    b.poe(new RoundedBoxGeometry(0.02, 0.15, 0.014, 2, 0.006), m.metal === '#39434d' ? '#c9d1d6' : '#8d979e', V(0, 0.062, 0.065));
    b.poe(new THREE.CapsuleGeometry(0.02, 0.035, 5, 10), m.tipo === 'carbono' ? m.detalhe : '#3b2a20', V(0, 0.13, 0.1), [Q, 0, 0]);
    manivela.position.set(-0.03, 0, 0.055);
  } else if (m.maquina === 'carretilha') {
    a.poe(new RoundedBoxGeometry(0.24, 0.025, 0.05, 2, 0.01), escuro, V(0, -0.075));
    a.poe(new RoundedBoxGeometry(0.2, 0.07, 0.15, 3, 0.03), m.metal, V(0, -0.045));
    for (const z of [-1, 1]) { a.poe(cil(0.076, 0.08, 0.036, 24), m.metal, V(0, 0, z * 0.088), [z * Q, 0, 0], V(1.2, 1, 1)); a.poe(cil(0.045, 0.045, 0.01, 20), m.detalhe === '#f4efe2' ? '#e9663c' : m.detalhe, V(0, 0, z * 0.11), [Q, 0, 0]); }
    a.poe(cil(0.056, 0.056, 0.13, 24), linha, V(-0.005, 0.005), [Q, 0, 0]);
    for (let k = -3; k < 4; k++) a.poe(anel(0.0565, 0.0035), '#ddd0b2', V(-0.005, 0.005, k * 0.017));
    a.poe(new RoundedBoxGeometry(0.03, 0.035, 0.15, 2, 0.012), escuro, V(0.1, 0.005)); a.poe(new RoundedBoxGeometry(0.05, 0.03, 0.1, 2, 0.012), '#e9663c', V(-0.095, 0.01));
    for (let k = 0; k < 5; k++) b.poe(new THREE.CapsuleGeometry(0.007, 0.05, 3, 6), escuro, V(Math.sin(k * 1.257) * 0.034, Math.cos(k * 1.257) * 0.034, 0.008), [0, 0, -k * 1.257]); // estrela da fricção
    b.poe(new RoundedBoxGeometry(0.02, 0.24, 0.012, 2, 0.005), '#c9d1d6', V(0, 0, 0.032));
    for (const s of [-1, 1]) b.poe(new THREE.CapsuleGeometry(0.019, 0.026, 5, 10), '#e9663c', V(0, s * 0.112, 0.062), [Q, 0, 0]);
    manivela.position.set(0, 0, 0.118);
  } else {
    a.poe(new RoundedBoxGeometry(0.2, 0.02, 0.045, 2, 0.008), '#c9a24c', V(0, 0.155)); a.poe(new RoundedBoxGeometry(0.035, 0.16, 0.018, 2, 0.007), '#c9a24c', V(0, 0.08, -0.055));
    a.poe(cil(0.075, 0.075, 0.05, 24), linha, V(0, 0), [Q, 0, 0]);
    for (const z of [-1, 1]) b.poe(cil(0.118, 0.118, 0.018, 28), z > 0 ? m.metal : m.cabo, V(0, 0, z * 0.034), [Q, 0, 0]);
    b.poe(anel(0.113, 0.009), m.cabo, V(0, 0, 0.044)); b.poe(cil(0.026, 0.03, 0.02, 14), '#e2bd55', V(0, 0, 0.05), [Q, 0, 0]);
    for (let k = 0; k < 5; k++) b.poe(cil(0.017, 0.017, 0.006, 12), '#6d4527', V(Math.cos(k * 1.257) * 0.066, Math.sin(k * 1.257) * 0.066, 0.043), [Q, 0, 0]);
    for (const s of [-1, 1]) b.poe(new THREE.CapsuleGeometry(0.015, 0.03, 4, 10), '#4a2e1c', V(s * 0.088, 0, 0.07), [Q, 0, 0]);
  }
  g.add(a.malha(t)); manivela.add(b.malha(t)); g.add(manivela);
  return { grupo: g, manivela, acima: m.maquina === 'carretilha' };
}

/** Uma vara pronta: `posar` a coloca na mão e enverga; devolve a ponta. */
/** O molinete muda de cara conforme a tralha melhora. */
const METAL = [null, '#b9c2c6', '#8fb0bd', '#5f8fa8', '#d7dfe2', '#f0c04a'];
export function criarVara(indice, pintura = 'original', grau = 0) {
  const m = { ...MODELOS[indice], ...(PINTURAS[pintura] || {}) }; if (grau && m.maquina) { m.metal = METAL[grau]; if (grau > 1 && m.maquina === 'roda') m.maquina = 'molinete'; }
  const grupo = new THREE.Group(), L = m.comp / GOMOS;
  const t = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: m.brilho, specular: '#6a6a6a' });
  const gomos = Array.from({ length: GOMOS }, (_, i) => gomo(m, t, i, L)); grupo.add(...gomos);
  const maq = m.maquina && maquina(m, t); if (maq) grupo.add(maq.grupo);
  const dir = V(0, 0), lado = V(0, 0), baixo = V(0, 0), base_ = new THREE.Matrix4(), ant = V(0, 0), cai = V(0, 0);
  return {
    grupo,
    girar(a) { if (maq) maq.manivela.rotation.z = a; },
    /** base e frente: onde está a mão e para onde aponta. puxa: direção da linha. ladoRef: o lado direito do pescador. */
    posar(base, frente, puxa, curva, ladoRef, ponta) {
      dir.copy(frente); ant.copy(base); cai.copy(puxa); cai.y -= 0.4 + Math.max(0, curva - 0.6) * 0.75; cai.normalize(); // puxão forte dobra a ponta para baixo
      for (let i = 0; i < GOMOS; i++) {
        if (i > 1) dir.lerp(cai, curva * 0.0165 * (i + 0.5)).normalize(); // o cabo não enverga
        lado.copy(ladoRef).addScaledVector(dir, -ladoRef.dot(dir)).normalize(); baixo.crossVectors(dir, lado);
        gomos[i].quaternion.setFromRotationMatrix(base_.makeBasis(baixo, dir, lado));
        gomos[i].position.copy(ant).addScaledVector(dir, L / 2); ant.addScaledVector(dir, L);
      }
      ponta.copy(ant);
      if (maq) {
        lado.copy(ladoRef).addScaledVector(frente, -ladoRef.dot(frente)).normalize(); baixo.crossVectors(frente, lado);
        maq.grupo.position.copy(base).addScaledVector(frente, L * 1.35).addScaledVector(baixo, maq.acima ? -0.145 : 0.215);
        maq.grupo.quaternion.setFromRotationMatrix(base_.makeBasis(frente, baixo.negate(), lado)); maq.grupo.scale.setScalar(1.3);
      }
    },
    descartar() { grupo.traverse((o) => o.geometry?.dispose()); t.dispose(); },
  };
}

// ---------- retratos para as telas: o próprio modelo 3D, fotografado ----------
const fotos = {};
/** Carrega as fotos guardadas no aparelho (uma vez, ao abrir o jogo). */
export const carregarFotos = (versao) => abrirCofre(versao, fotos);
let estudio = null, soProntas_ = false;
// um material de cada tipo fica vivo: descartando todos, o programa gráfico sai junto e é recompilado na foto seguinte (engasgo)
const guardados = new Map();
function soltar(m) {
  const k = [m.type, m.vertexColors, !!m.map, !!m.alphaMap, !!m.emissiveMap, !!m.normalMap, m.side, m.transparent, m.flatShading, m.alphaTest > 0, m.blending, m.customProgramCacheKey()].join();
  if (!guardados.has(k)) guardados.set(k, m); else if (guardados.get(k) !== m) m.dispose();
}
/** A foto só se já existir, sem desenhar nada: para a tela pôr na hora o que está pronto. */
export function soProntas(fn) { soProntas_ = true; try { return fn(); } finally { soProntas_ = false; } }
/** Monta, fotografa e desmonta. "meia" é a meia altura enquadrada, em unidades da cena. */
export function retrato(renderer, chave, montar, W, H, meia, fundo = null, manter = false) {
  if (fotos[chave]) return fotos[chave];
  if (soProntas_) return null;
  const t0 = performance.now();
  if (!estudio) {
    const cena = new THREE.Scene(); cena.background = new THREE.Color('#d3e8df');
    const luz = new THREE.DirectionalLight('#fff4de', 2.6); luz.position.set(-2, 4, 5); cena.add(luz, new THREE.HemisphereLight('#ffffff', '#b9c4a0', 2.1));
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20); cam.position.set(0, 0, 6);
    // desenhista próprio: a foto sai sempre em 3 pontos por ponto de tela, mesmo se o jogo baixar a nitidez
    const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true }); r.setPixelRatio(1); r.setClearColor(0, 0);
    estudio = { cena, cam, r };
  }
  const { cena, cam, r } = estudio, obj = montar(), pai = obj.parent, solto = fundo === 'nenhum'; cena.background = solto ? null : new THREE.Color(fundo || '#d3e8df');
  cam.top = meia; cam.bottom = -meia; cam.right = (meia * W) / H; cam.left = -cam.right; cam.updateProjectionMatrix();
  cena.add(obj); r.setSize(W * 3, H * 3, false); r.render(cena, cam); cena.remove(obj);
  if (!manter) obj.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) soltar(m); }); else pai?.add(obj);
  fotos[chave] = r.domElement.toDataURL(solto ? 'image/png' : 'image/jpeg', 0.9);
  guardarFoto(chave, fotos[chave]);
  const ms = Math.round(performance.now() - t0); if (ms >= 80) anotar('tempo foto', ms, 'ms', chave.slice(0, 40));
  return fotos[chave];
}
export const fotoVara = (renderer, indice, pintura = 'original') => retrato(renderer, `vara:${indice}:${pintura}`, () => {
  const v = criarVara(indice, pintura);
  v.posar(V(-0.42, -0.23), V(1, 0.5).normalize(), V(1, 0), 0, V(0, 0, 1), V(0, 0)); v.girar(-0.5); v.grupo.scale.setScalar(1.12);
  return v.grupo;
}, 200, 115, 0.46);
