import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Acessórios do pescador, com costura, fivela, trançado e mecha. Cada um vira uma ou duas malhas só, com a cor pintada nos pontos: detalhe sem pesar.
const V = (x, y, z) => new THREE.Vector3(x, y, z), T = Math.PI * 2, cor = new THREE.Color();
const semente = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

/** Junta as peças de um acessório. tinge(x, y, z, normal): multiplica a cor em cada ponto, para sombra e desgaste. */
function bancada() {
  const l = [], eu = {
    por(geo, hex, p = V(0, 0, 0), rot = null, esc = null, tinge = null) {
      const g = geo.index ? geo.clone() : geo.clone().setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k);
      const n = g.attributes.position.count, c = new Float32Array(n * 3), a = g.attributes.position, m = g.attributes.normal; cor.set(hex);
      for (let i = 0; i < n; i++) { const t = tinge ? tinge(a.getX(i), a.getY(i), a.getZ(i), m.getY(i)) : 0.93 + 0.07 * m.getY(i); if (t.isColor) c.set([t.r, t.g, t.b], i * 3); else c.set([cor.r * t, cor.g * t, cor.b * t], i * 3); }
      g.setAttribute('color', new THREE.BufferAttribute(c, 3));
      g.applyMatrix4(new THREE.Matrix4().compose(p, rot?.isQuaternion ? rot : new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0, 0, 0]))), esc || V(1, 1, 1))); l.push(g); return eu;
    },
    /** Tubo por uma curva; achata: largura e espessura (tira de couro ou de pano). */
    tira(pts, larg, esp, hex, { seg = 28, fora = null, tinge = null } = {}) {
      const c = new THREE.CatmullRomCurve3(pts), P = [], C = [], I = [], M = 8; cor.set(hex); const b = cor.clone();
      for (let i = 0; i <= seg; i++) {
        const u = i / seg, o = c.getPoint(u), t = c.getTangent(u), w = fora ? fora(o, u) : V(0, 0, 1), n = w.clone().addScaledVector(t, -w.dot(t)).normalize(), s = new THREE.Vector3().crossVectors(t, n), L = typeof larg === 'function' ? larg(u) : larg, E = typeof esp === 'function' ? esp(u) : esp;
        for (let k = 0; k < M; k++) { const a = (k / M) * T + T / 16, x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.55 * L / 2, y = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.75 * E / 2, q = tinge ? tinge(u, x / L, y) : y > 0 ? 1 : 0.72; P.push(o.x + s.x * x + n.x * y, o.y + s.y * x + n.y * y, o.z + s.z * x + n.z * y); C.push(b.r * q, b.g * q, b.b * q); }
        if (i) for (let k = 0; k < M; k++) { const a = (i - 1) * M + k, d = (i - 1) * M + ((k + 1) % M), e = a + M, f = d + M; I.push(a, e, d, d, e, f); }
      }
      for (const [z, inv] of [[0, 0], [seg, 1]]) for (let k = 1; k < M - 1; k++) I.push(...(inv ? [z * M, z * M + k + 1, z * M + k] : [z * M, z * M + k, z * M + k + 1]));
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); l.push(g); return eu;
    },
    /** Pontos de costura ao longo de um caminho. */
    costura(pts, fecha = false, hex = '#f0dcae', passo = 0.042) {
      const c = new THREE.CatmullRomCurve3(pts, fecha, 'catmullrom', 0.05), n = Math.max(2, Math.round(c.getLength() / passo)), g = new THREE.CapsuleGeometry(0.0065, passo * 0.42, 2, 5);
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; eu.por(g, hex, c.getPointAt(u), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.getTangentAt(u)), null, () => 1); } return eu;
    },
    malha(mat) { const g = mergeGeometries(l); l.length = 0; g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.castShadow = true; return m; },
  };
  return eu;
}
const caixa = (x, y, z, r = 0.04, s = 3) => new RoundedBoxGeometry(x, y, z, s, r), cil = (a, b, h, s = 18) => new THREE.CylinderGeometry(a, b, h, s), aro = (r, t, s = 18, k = 6, arco = T) => new THREE.TorusGeometry(r, t, k, s, arco), bola = new THREE.SphereGeometry(1, 16, 12);
/** Mecha de pelo: gota curva, grossa na raiz e fina na ponta. */
function mecha(b, raiz, meio, ponta, larg, esp, hex, r, fora) { const k = 0.82 + r() * 0.36; b.tira([raiz, meio, ponta], (u) => larg * (0.55 + 0.45 * Math.sin(Math.min(1, u * 1.7 + 0.25) * Math.PI / 2)) * (1 - u ** 2.6 * 0.93), (u) => esp * (1 - u ** 2 * 0.85), hex, { seg: 9, fora, tinge: (u, x, y) => k * (0.74 + 0.34 * u) * (y > 0 ? 1.06 - Math.abs(x) * 0.5 : 0.6) }); }

const COURO = '#6b3f20', COURO2 = '#8a5430', LONA = '#9c7440', LATAO = '#e0b04a', LINHA = '#f3dfb0';

/** lam: material do jogo. Devolve os desenhos por nome; cada um recebe onde pendurar e a cor do cabelo. */
export function criarAcessorios(lam) {
  const pano = lam({ vertexColors: true }), polido = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 95, specular: '#9aa0a4', side: THREE.DoubleSide }), lente = new THREE.MeshPhongMaterial({ vertexColors: true, emissive: '#070a0c', shininess: 160, specular: '#ffffff', side: THREE.DoubleSide });
  const guardados = new Map(), usar = (id, pai, faz) => { if (!guardados.has(id)) guardados.set(id, faz()); for (const m of guardados.get(id)) { m.userData.costas = id === 'mochila' || id === 'remo'; pai.add(m); } };
  const fivela = (b, p, s = 1) => { for (const [y, z, h, w] of [[0.034, 0, 0.012, 0.086], [-0.034, 0, 0.012, 0.086], [0, 0.038, 0.076, 0.012], [0, -0.038, 0.076, 0.012]]) b.por(caixa(0.016, h * s, w * s, 0.005, 1), LATAO, p.clone().add(V(0, y * s, z * s))); b.por(caixa(0.012, 0.06 * s, 0.009, 0.004, 1), '#f3d27a', p.clone().add(V(-0.007, 0, 0))); };
  return {
    mochila(onde) {
      usar('mochila', onde, () => {
        const b = bancada(), r = semente(7), suja = (x, y) => 0.9 + 0.12 * Math.min(1, Math.max(0, (y + 0.3) / 0.6)) + (r() - 0.5) * 0.035;
        // corpo de lona, mais cheio embaixo
        const corpo = new RoundedBoxGeometry(0.33, 0.6, 0.62, 7, 0.12), p = corpo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.10 * Math.cos((y + 0.16) * 3.4) - 0.05, ruga = Math.sin(y * 46 + p.getZ(i) * 9) * 0.004; p.setXYZ(i, p.getX(i) * (p.getX(i) < 0 ? k + 0.04 : 1) + ruga, y, p.getZ(i) * k); } corpo.computeVertexNormals();
        b.por(corpo, LONA, V(-0.5, 0.33, 0), null, null, suja); b.por(caixa(0.335, 0.13, 0.63, 0.06, 4), COURO, V(-0.502, 0.085, 0));
        b.costura([V(-0.672, 0.155, -0.27), V(-0.69, 0.155, 0), V(-0.672, 0.155, 0.27)], false, LINHA);
        // tampa de couro caindo sobre a frente
        const tampa = new RoundedBoxGeometry(0.4, 0.055, 0.66, 5, 0.026); b.por(tampa, COURO2, V(-0.5, 0.635, 0), [0, 0, 0.07]); const aba = new RoundedBoxGeometry(0.045, 0.27, 0.64, 5, 0.022), q = aba.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), z = q.getZ(i); q.setY(i, y - (y < 0 ? 0.05 * Math.cos(z * 4.6) : 0)); q.setZ(i, z * (1 + 0.06 * (y - 0.13))); } aba.computeVertexNormals();
        b.por(aba, COURO2, V(-0.708, 0.5, 0), [0, 0, -0.06], null, (x, y) => 0.86 + (y + 0.15) * 0.6); b.costura([V(-0.735, 0.6, -0.285), V(-0.742, 0.41, -0.28), V(-0.752, 0.348, 0), V(-0.742, 0.41, 0.28), V(-0.735, 0.6, 0.285)], false, LINHA);
        // bolso da frente, com aba e botão
        b.por(caixa(0.12, 0.2, 0.36, 0.045, 4), LONA, V(-0.7, 0.2, 0), null, null, (x, y) => 0.84 + y * 0.6); b.por(caixa(0.13, 0.075, 0.375, 0.03, 3), COURO2, V(-0.704, 0.275, 0)); b.costura([V(-0.772, 0.25, -0.165), V(-0.774, 0.25, 0.165)], false, LINHA, 0.036); b.por(cil(0.02, 0.02, 0.018, 12), LATAO, V(-0.775, 0.275, 0), [0, 0, 1.57]);
        // duas correias com fivela
        for (const s of [-1, 1]) { const z = s * 0.205; b.tira([V(-0.52, 0.668, z), V(-0.69, 0.648, z), V(-0.744, 0.5, z), V(-0.758, 0.36, z), V(-0.748, 0.24, z)], 0.058, 0.018, '#4d2b15', { fora: () => V(-1, 0.25, 0) }); fivela(b, V(-0.768, 0.375, z)); for (const y of [0.29, 0.318]) b.por(bola, '#2a160a', V(-0.766, y, z), null, V(0.004, 0.006, 0.006)); }
        // manta enrolada, com a espiral nas pontas e amarrada
        const rolo = new THREE.CylinderGeometry(0.115, 0.115, 0.68, 26, 46), w = rolo.attributes.position; for (let i = 0; i < w.count; i++) { const y = w.getY(i), a = Math.atan2(w.getZ(i), w.getX(i)), ap = Math.exp(-(((Math.abs(y) - 0.205) / 0.035) ** 2)) * 0.13, k = 1 - ap + Math.sin(a * 5 + y * 8) * 0.012; w.setX(i, w.getX(i) * k); w.setZ(i, w.getZ(i) * k); } rolo.computeVertexNormals();
        const listra = (x, y) => { const c_ = Math.abs(Math.abs(y) - 0.29) < 0.026 || Math.abs(y) < 0.03; return cor.clone().set(c_ ? '#f0e2bd' : Math.abs(Math.abs(y) - 0.10) < 0.024 ? '#c9563a' : '#3f7d4a').multiplyScalar(0.92 + (r() - 0.5) * 0.06); };
        b.por(rolo, '#3f7d4a', V(-0.5, 0.775, 0), [Math.PI / 2, 0, 0], null, listra); for (const s of [-1, 1]) { const e = []; for (let i = 0; i <= 30; i++) { const a = i * 0.52, k = 0.014 + (i / 30) * 0.088; e.push(V(-0.5 + Math.cos(a) * k, 0.775 + Math.sin(a) * k, s * 0.343)); } b.tira(e, 0.012, 0.014, '#e6d6ab', { seg: 70, fora: () => V(0, 0, s) }); }
        for (const s of [-1, 1]) { b.por(aro(0.107, 0.017, 26, 6), '#4d2b15', V(-0.5, 0.775, s * 0.205), null, V(1, 1, 1.5)); fivela(b, V(-0.622, 0.79, s * 0.205), 0.7); }
        // de um lado, o cantil; do outro, a corda e a caneca
        b.por(cil(0.098, 0.098, 0.07, 26), '#5d7a58', V(-0.5, 0.3, 0.385), [Math.PI / 2, 0, 0]); for (const z of [0.353, 0.42]) b.por(aro(0.09, 0.012, 26), '#46603f', V(-0.5, 0.3, z)); b.por(cil(0.022, 0.026, 0.05, 12), '#cfd4d2', V(-0.5, 0.42, 0.385)); b.por(cil(0.03, 0.03, 0.03, 12), '#2f3d33', V(-0.5, 0.452, 0.385)); b.tira([V(-0.5, 0.62, 0.33), V(-0.5, 0.5, 0.41), V(-0.5, 0.3, 0.43), V(-0.5, 0.19, 0.4), V(-0.5, 0.13, 0.31)], 0.04, 0.014, '#4d2b15', { fora: () => V(0, 0, 1) });
        for (let k = 0; k < 4; k++) b.por(aro(0.1 - k * 0.004, 0.016, 26, 6), k % 2 ? '#c9a468' : '#b98f52', V(-0.52, 0.42 - k * 0.006, -0.345 - k * 0.022), [0.05 * k, 0.08, k * 0.4], V(0.92, 1.25, 1), (x, y) => 0.86 + 0.2 * Math.abs(Math.sin(Math.atan2(y, x) * 13))); b.por(cil(0.024, 0.024, 0.13, 10), '#a87c42', V(-0.52, 0.42, -0.38), [Math.PI / 2, 0, 0], V(1.2, 1, 1)); b.por(aro(0.027, 0.011, 14), '#8a6233', V(-0.52, 0.42, -0.42));
        b.por(new THREE.CylinderGeometry(0.058, 0.05, 0.095, 20, 1, false), '#f2efe4', V(-0.6, 0.13, -0.4), [0.12, 0, 0]); b.por(aro(0.057, 0.0075, 22), '#2f6d9c', V(-0.6, 0.178, -0.405), [Math.PI / 2 + 0.12, 0, 0]); b.por(aro(0.03, 0.009, 14, 6), '#f2efe4', V(-0.667, 0.13, -0.4)); b.tira([V(-0.6, 0.19, -0.35), V(-0.615, 0.24, -0.35), V(-0.6, 0.27, -0.32)], 0.014, 0.012, '#8a6233', { seg: 8 });
        // alças de verdade, por cima do ombro
        for (const s of [-1, 1]) { const f = (o) => V(o.x * 1.1, Math.max(0.05, (o.y - 0.45) * 1.5), 0); b.tira([V(-0.34, 0.66, s * 0.19), V(-0.2, 0.8, s * 0.21), V(-0.02, 0.832, s * 0.225), V(0.15, 0.775, s * 0.235), V(0.285, 0.63, s * 0.245), V(0.33, 0.45, s * 0.262), V(0.27, 0.28, s * 0.31), V(0.08, 0.17, s * 0.352), V(-0.2, 0.13, s * 0.335), V(-0.36, 0.14, s * 0.26)], (u) => (u < 0.5 ? 0.088 : 0.056), 0.026, COURO, { seg: 48, fora: f }); fivela(b, V(0.352, 0.45, s * 0.262), 0.85); }
        // peixe bordado na tampa
        b.por(bola, LINHA, V(-0.737, 0.52, 0.01), [0, 0, -0.06], V(0.01, 0.034, 0.066)); b.por(new THREE.ConeGeometry(0.036, 0.05, 3), LINHA, V(-0.737, 0.52, -0.072), [Math.PI / 2, 0, 0], V(0.3, 1, 1)); b.por(bola, COURO, V(-0.747, 0.528, 0.044), null, V(0.004, 0.007, 0.007));
        return [b.malha(pano)];
      });
    },
    remo(onde) {
      usar('remo', onde, () => {
        const b = bancada(), g = [0.5, 0, 0], e = new THREE.Euler(...g), em = (y, x = 0, z = 0) => V(x, y, z).applyEuler(e).add(V(-0.44, 0.4, 0)), veio = (x, y, z) => 0.9 + 0.12 * Math.sin(z * 90 + Math.sin(y * 7) * 2) * 0.5 + 0.06;
        b.por(new THREE.CylinderGeometry(0.03, 0.037, 1.42, 14, 10), '#c08a4c', em(-0.06), g, null, veio); b.por(cil(0.028, 0.028, 0.2, 12), '#8a5a2e', em(-0.79), [0.5 + Math.PI / 2, 0, 0]); for (const s of [-1, 1]) b.por(bola, '#8a5a2e', em(-0.79, 0, s * 0.1), null, V(0.033, 0.033, 0.033));
        for (let i = 0; i < 9; i++) b.por(aro(0.039, 0.0095, 14, 5), i % 2 ? '#d8b679' : '#b98f52', em(-0.62 + i * 0.019), [0.5 + Math.PI / 2, 0, 0]);
        // pá: folha com nervura no meio, faixa pintada e a ponta gasta
        const pa = new THREE.SphereGeometry(1, 26, 26), p = pa.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = y < 0 ? 0.72 + 0.28 * Math.sqrt(Math.max(0, 1 + y)) : 1; p.setXYZ(i, x * (0.018 + 0.026 * Math.exp(-((z / 0.16) ** 2)) * (1 - Math.max(0, y) * 0.8)), y * 0.33, z * 0.158 * l); } pa.computeVertexNormals();
        b.por(pa, '#cf9753', em(0.86), g, null, (x, y, z) => { const c = cor.clone().set(y > 0.255 ? '#a87642' : y > 0.13 && y < 0.2 ? '#f3ead2' : y > 0.02 && y <= 0.13 ? '#c4472f' : '#cf9753'); return c.multiplyScalar(veio(x, y, z)); });
        for (const s of [-1, 1]) b.costura([em(0.62, s * 0.035, 0), em(0.95, s * 0.036, 0)], false, '#9c6a38', 0.05);
        // correia que prende o remo, atravessada no peito
        b.tira([V(-0.4, 0.62, 0.13), V(-0.2, 0.8, 0.2), V(-0.02, 0.83, 0.215), V(0.16, 0.77, 0.2), V(0.3, 0.6, 0.12), V(0.35, 0.42, -0.02), V(0.33, 0.24, -0.17), V(0.18, 0.12, -0.3), V(-0.1, 0.06, -0.33), V(-0.36, 0.08, -0.17)], 0.066, 0.024, COURO, { seg: 48, fora: (o) => V(o.x, Math.max(0, o.y - 0.5) * 1.4, o.z * 0.6) }); fivela(b, V(0.366, 0.47, 0.03), 0.95);
        for (const y of [0.22, -0.26]) { b.por(aro(0.043, 0.015, 14, 6), COURO, em(y), [0.5 + Math.PI / 2, 0, 0]); b.por(aro(0.043, 0.015, 14, 6), '#4d2b15', em(y + 0.026), [0.5 + Math.PI / 2, 0, 0]); }
        return [b.malha(pano)];
      });
    },
    colar(onde) {
      usar('colar', onde, () => {
        const b = bancada(), em = (a) => V(0.1 + Math.cos(a) * 0.262, 0.725 - Math.cos(a) * 0.13, Math.sin(a) * 0.255), pts = Array.from({ length: 25 }, (_, i) => em(-1.75 + (i / 24) * 3.5)); b.tira(pts, 0.012, 0.012, '#4a2c17', { seg: 40 });
        for (let i = 0; i < 21; i++) { const a = -1.5 + (i / 20) * 3, p = em(a), k = Math.abs(i - 10); if (!k || k > 9) continue; if (k % 5 === 0) { for (const w of [-0.012, 0.012]) b.por(aro(0.017, 0.008, 12), LATAO, em(a + w * 4), [0, Math.PI / 2 - a, 0]); continue; } // açaí, jarina e coco
          const t = k % 3, h = ['#5a2338', '#f0e2c2', '#c4522f'][t], s = [0.033, 0.027, 0.03][t]; b.por(bola, h, p, [0, -a, i], V(s, t === 1 ? s * 1.25 : s, s), (x, y, z) => (t === 0 ? 0.9 + 0.2 * Math.abs(Math.sin(Math.atan2(z, x) * 4)) : 0.92 + 0.1 * y)); }
        // pingente: peixe entalhado em osso, com duas penas
        const c = em(0).add(V(0.018, -0.075, 0)); b.por(aro(0.02, 0.007, 12), '#4a2c17', c.clone().add(V(-0.008, 0.056, 0)), [0, Math.PI / 2, 0]); b.por(bola, '#f8f0dc', c, null, V(0.018, 0.052, 0.034), (x, y) => (Math.abs(((y * 3.2 + 9) % 1) - 0.5) < 0.1 && y < 0.5 ? 0.72 : 1)); b.por(new THREE.ConeGeometry(0.034, 0.045, 3), '#f8f0dc', c.clone().add(V(0, -0.066, 0)), null, V(0.4, 1, 1)); b.por(bola, '#3a2110', c.clone().add(V(0.016, 0.024, 0.008)), null, V(0.005, 0.007, 0.007));
        for (const s of [-1, 1]) { const q = em(s * 0.2).add(V(0.012, -0.03, 0)); b.tira([q, q.clone().add(V(0.008, -0.045, s * 0.008)), q.clone().add(V(0.004, -0.1, s * 0.022))], (u) => 0.008 + 0.03 * Math.sin(Math.min(1, u * 1.15) * Math.PI), 0.007, s < 0 ? '#2f8fa8' : '#e08a2e', { seg: 10, fora: () => V(1, 0, 0), tinge: (u, x) => (Math.abs(x) < 0.12 ? 0.55 : u > 0.75 ? 0.6 : 1) }); }
        return [b.malha(pano)];
      });
    },
    lenco(onde) {
      usar('lenco', onde, () => {
        const b = bancada(), base = '#c4302f', claro = cor.clone().set('#fff2dc'), escuro = '#c4302f', NU = 150, NV = 54, P = [], C = [], I = [];
        // pano dobrado em triângulo: gola em volta do pescoço, bico caindo no peito, com dobras de verdade
        for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
          const u = i / NU * 2 - 1, v = j / NV, a = u * 2.5, fr = Math.max(0, Math.cos(a * 0.62)) ** 2.2, desce = v * (0.075 + 0.27 * fr * (1 - Math.abs(u) * 0.8)), R_ = 0.235 + 0.075 * Math.sin(Math.min(1, v * 1.5) * Math.PI / 2) * (0.6 + 0.4 * fr), dob = Math.sin(a * 6 + v * 5) * 0.011 * (0.4 + v) + Math.sin(v * 9 - Math.abs(u) * 6) * 0.007;
          const x = 0.015 + Math.cos(a) * (R_ + dob) * 1.06 + fr * v * 0.05, z = Math.sin(a) * (R_ + dob) * (1 - v * fr * 0.55), y = 0.875 - desce + dob * 0.5 - Math.cos(a) * 0.035; P.push(x, y, z);
          const bd = v > 0.86 && v < 0.94, larg_ = 1 - v * fr * 0.5, gy = v * 5.2, gx = u * 9 * larg_ + (Math.floor(gy) % 2) * 0.5, dl = Math.hypot((gx - Math.floor(gx) - 0.5) * 1.15, (gy - Math.floor(gy) - 0.5) * (0.55 + 0.6 * fr)), pinta = v > 0.14 && v < 0.8 ? 1 - THREE.MathUtils.smoothstep(dl, 0.17, 0.23) : 0; cor.set(escuro); const c = cor.clone().lerp(claro, bd ? 1 : pinta), k = (0.88 + dob * 9) * (v < 0.08 ? 0.8 : 1); C.push(c.r * k, c.g * k, c.b * k);
          if (i && j) { const q = j * (NU + 1) + i, w = q - NU - 1; I.push(w - 1, w, q - 1, w, q, q - 1); }
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
        const t = lam({ vertexColors: true, side: THREE.DoubleSide }), m = new THREE.Mesh(g, t); m.castShadow = true;
        // nó atrás, com as duas pontas
        b.por(bola, base, V(-0.255, 0.86, 0), [0.3, 0, 0], V(0.05, 0.05, 0.062)); b.por(aro(0.05, 0.018, 16), '#a52625', V(-0.262, 0.86, 0), [0, 0.2, 0.5]); for (const s of [-1, 1]) b.tira([V(-0.26, 0.85, s * 0.03), V(-0.35, 0.8, s * 0.1), V(-0.385, 0.68, s * 0.13 + 0.02)], (u) => 0.045 + u * 0.075, 0.014, base, { seg: 12, fora: () => V(-1, 0.3, 0), tinge: (u, x) => (u > 0.8 && u < 0.92 ? 1.0 : 0.82 + Math.sin(x * 14) * 0.12) });
        return [m, b.malha(pano)];
      });
    },
    oculos(onde, pelo, pol) {
      usar(pol ? 'polarizado' : 'oculos', onde, () => {
        const b = bancada(), L = bancada(), contorno = (e) => { const s = new THREE.Shape(), w = 0.133 * e, h = 0.098 * e, c = 0.03; s.moveTo(-w + c, h); s.lineTo(w * 1.02, h * 1.1); s.quadraticCurveTo(w * 1.16, h * 1.08, w * 1.1, h * 0.7); s.lineTo(w * 0.86, -h * 0.72); s.quadraticCurveTo(w * 0.8, -h, w * 0.5, -h); s.lineTo(-w * 0.52, -h); s.quadraticCurveTo(-w * 0.86, -h, -w * 0.9, -h * 0.6); s.lineTo(-w, h - c); s.quadraticCurveTo(-w, h, -w + c, h); return s; };
        const inteiro = contorno(1); inteiro.holes.push(new THREE.Path(contorno(0.78).getPoints(8).reverse())); const armacao = new THREE.ExtrudeGeometry(inteiro, { depth: 0.032, bevelEnabled: true, bevelSize: 0.007, bevelThickness: 0.007, bevelSegments: 3, curveSegments: 8 });
        // lente em malha fina: escura em cima, mais clara embaixo, com o risco de luz
        const vidro = new THREE.PlaneGeometry(0.3, 0.22, 26, 20), p = vidro.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.15, y = p.getY(i) / 0.11, lim = 0.108 * (y > 0 ? 1.04 : 0.95 - Math.abs(y) * 0.12); p.setXYZ(i, Math.max(-0.104, x * lim + (y > 0 ? 0.004 : 0)), y * 0.08, 0.026 + 0.014 * (1 - x * x) * (1 - y * y)); } vidro.computeVertexNormals();
        const tomL = (x, y) => { const k = THREE.MathUtils.clamp((0.08 - y) / 0.16, 0, 1), c = cor.clone().set(pol ? '#8a3f08' : '#0d1418').lerp(new THREE.Color(pol ? '#ffc04a' : '#4d6f78'), pol ? 0.25 + k * 0.75 : k * k * 0.85); return c; }, risco = (x0, w) => { const q = new THREE.Shape(); q.moveTo(x0, 0.052); q.lineTo(x0 + w, 0.052); q.lineTo(x0 + w - 0.062, -0.034); q.lineTo(x0 - 0.062, -0.034); return new THREE.ShapeGeometry(q).translate(0, 0, 0.0415); };
        for (const s of [-1, 1]) {
          const M = new THREE.Matrix4().compose(V(0.438, 0.04, s * 0.158), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2 - s * 0.24, 0)), V(-s, 1, 1)), poe = (o, g, hex, t) => { const q = g.clone().applyMatrix4(M); if (s > 0 && q.index) { const a = q.index.array; for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]]; } o.por(q, hex, V(0, 0, 0), null, null, t); };
          poe(b, armacao, (pol ? '#7a4a24' : '#17181a'), () => 1); { const cs = []; for (let i = 0; i < p.count; i++) cs.push(tomL(p.getX(i), p.getY(i))); let i = 0; poe(L, vidro, '#fff', () => cs[i++]); poe(L, risco(0.0, 0.03), (pol ? '#fff0c0' : '#9fc0c6'), () => 1); poe(L, risco(0.044, 0.011), (pol ? '#fff0c0' : '#9fc0c6'), () => 1); }
          b.por(caixa(0.034, 0.036, 0.036, 0.008, 2), (pol ? '#7a4a24' : '#17181a'), V(0.408, 0.112, s * 0.325)); for (const y of [0.121, 0.104]) b.por(bola, '#d9dde0', V(0.428, y, s * 0.312), null, V(0.007, 0.006, 0.006));
          b.tira([V(0.4, 0.112, s * 0.345), V(0.2, 0.11, s * 0.425), V(0.0, 0.095, s * 0.475), V(-0.08, 0.03, s * 0.485)], (u) => 0.044 - u * 0.012, 0.018, (pol ? '#7a4a24' : '#17181a'), { seg: 14, fora: () => V(0, 0, s), tinge: () => 1 }); b.por(bola, LATAO, V(0.31, 0.114, s * 0.394), [0, s * 0.4, 0], V(0.018, 0.008, 0.005));
          b.por(bola, '#c9cdd0', V(0.462, 0.0, s * 0.047), [0, 0, 0.2], V(0.008, 0.018, 0.01)); // apoio do nariz
        }
        b.tira([V(0.468, 0.075, -0.055), V(0.484, 0.09, 0), V(0.468, 0.075, 0.055)], 0.026, 0.024, (pol ? '#7a4a24' : '#17181a'), { seg: 8, fora: () => V(1, 0, 0), tinge: () => 1 });
        // cordão de pescador, para não perder os óculos na água
        const c = bancada(); c.tira([V(-0.06, 0.05, 0.49), V(-0.2, -0.16, 0.47), V(-0.38, -0.3, 0.3), V(-0.45, -0.34, 0), V(-0.38, -0.3, -0.3), V(-0.2, -0.16, -0.47), V(-0.06, 0.05, -0.49)], 0.02, 0.02, (pol ? '#1f8fa0' : '#e2562b'), { seg: 46, fora: (o) => V(o.x, 0, o.z), tinge: (u) => (Math.floor(u * 60) % 2 ? 1 : 0.55) });
        const vl = L.malha(lente); vl.castShadow = false; return [b.malha(polido), vl, c.malha(pano)];
      });
    },
    polarizado(onde, pelo) { this.oculos(onde, pelo, true); },
    bigode(onde, pelo) {
      usar(`bigode${pelo}`, onde, () => { const b = bancada(), r = semente(5), f = () => V(1, 0.25, 0);
        for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const k = i / 8, y = -0.1 - k * 0.062, l = 0.222 - Math.abs(k - 0.35) * 0.05 + r() * 0.008; mecha(b, V(0.478 + Math.sin(k * 3.1) * 0.014, y, s * 0.008), V(0.494 + Math.sin(k * 3.1) * 0.012, -0.142 - k * 0.034, s * l * 0.55), V(0.425, -0.112 - k * 0.022, s * l), 0.05, 0.05, pelo, r, f); }
        const m = b.malha(pano); m.castShadow = false; return [m]; });
    },
    barba(onde, pelo) {
      // rosto: a sombra da cabeça já cobre a da barba e a do bigode; desenhá-las de novo só esquenta
      usar(`barba${pelo}`, onde, () => { const b = bancada(), r = semente(11), C = V(0.13, -0.18, 0);
        // miolo, e por cima as mechas em camadas, caindo do rosto para o queixo
        b.por(new THREE.SphereGeometry(1, 28, 18), pelo, V(0.17, -0.25, 0), null, V(0.335, 0.255, 0.385), () => 0.7);
        for (let c = 0; c < 6; c++) { const v = c / 5, n = 23 - c * 2; for (let i = 0; i <= n; i++) {
          const a = (i / n * 2 - 1) * (1.72 - v * 0.25) + (r() - 0.5) * 0.06 + (c % 2) * 0.05, el = -0.02 - (1 - v) * 1.02 + Math.max(0, Math.abs(a) - 0.9) * 0.3 * v, no = (e, k) => V(C.x + Math.cos(a) * Math.cos(e) * 0.352 * k, C.y - 0.045 + Math.sin(e) * 0.315 * k, Math.sin(a) * Math.cos(e) * 0.405 * k), R0 = no(el, 1.0); if (R0.y > -0.155 && Math.abs(a) < 0.62) continue; // deixa a boca livre
          const la = THREE.MathUtils.smoothstep(Math.abs(a), 1.0, 1.6), L = 0.36 + (1 - v) * 0.12 + r() * 0.1, M_ = no(el - L * 0.5, 1.085 - la * 0.07 + r() * 0.03), P_ = no(el - L, 1.09 - la * 0.05 + r() * 0.05); P_.y -= 0.025; P_.x += 0.014; mecha(b, R0, M_, P_, (0.105 + r() * 0.03) * (1 - la * 0.4), 0.05 - la * 0.022, pelo, r, (o) => o.clone().sub(C)); } }
        const f = () => V(1, 0.25, 0); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const k = i / 7, y = -0.102 - k * 0.05; mecha(b, V(0.482 + k * 0.01, y, s * 0.01), V(0.498, y - 0.02, s * 0.1), V(0.445, y - 0.075 - k * 0.025, s * (0.215 - k * 0.05)), 0.042, 0.05, pelo, r, f); }
        const m = b.malha(pano); m.castShadow = false; return [m]; });
    },
  };
}
