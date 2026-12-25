import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { retrato } from './varas3d.js';

// Peixe 3D de verdade, para ser visto de qualquer lado: cada forma tem perfil, largura e nadadeiras próprias.
// Nariz em +X, dorso em +Y. O corpo mede COMP; a cauda sai para trás.
export const COMP = 1.15;
/** A boca, no espaço do peixe: é por aqui que o anzol segura. */
export const BOCA = new THREE.Vector3(COMP / 2 - 0.015, -0.012, 0);

/* Perfil: [u, dorso, barriga, meia largura], do focinho (0) à cauda (1), em frações da altura do corpo.
   dorsal/anal: [início, fim, altura, tipo]; peito/pelve: [u, tamanho]. cm: comprimento de um exemplar de 1 kg. */
const FORMAS = {
  comum: { p: [[0, 0.02, 0.03, 0.02], [0.03, 0.13, 0.11, 0.12], [0.12, 0.3, 0.25, 0.23], [0.3, 0.5, 0.46, 0.33], [0.5, 0.5, 0.48, 0.32], [0.72, 0.3, 0.28, 0.2], [0.9, 0.15, 0.14, 0.085], [1, 0.15, 0.14, 0.05]], dorsal: [0.4, 0.58, 0.42, 'alta'], anal: [0.68, 0.84, 0.26, 'alta'], adiposa: 0.8, cauda: 'garfo', peito: [0.23, 0.17], pelve: [0.45, 0.15], cm: 40 },
  disco: { p: [[0, 0.02, 0.03, 0.02], [0.03, 0.13, 0.1, 0.08], [0.12, 0.33, 0.24, 0.16], [0.32, 0.55, 0.46, 0.22], [0.52, 0.55, 0.5, 0.21], [0.74, 0.33, 0.33, 0.13], [0.91, 0.11, 0.11, 0.055], [1, 0.11, 0.11, 0.035]], dorsal: [0.42, 0.68, 0.27, 'alta'], anal: [0.62, 0.86, 0.22, 'longa'], adiposa: 0.84, cauda: 'garfo', peito: [0.25, 0.16], pelve: [0.45, 0.11], cm: 34 },
  cara: { p: [[0, 0.02, 0.03, 0.02], [0.03, 0.14, 0.12, 0.1], [0.12, 0.34, 0.27, 0.2], [0.3, 0.54, 0.44, 0.27], [0.5, 0.52, 0.45, 0.25], [0.74, 0.3, 0.29, 0.16], [0.91, 0.16, 0.16, 0.08], [1, 0.16, 0.16, 0.05]], dorsal: [0.24, 0.84, 0.22, 'espinho'], anal: [0.62, 0.86, 0.24, 'alta'], cauda: 'reta', peito: [0.26, 0.2], pelve: [0.34, 0.2], cm: 34 },
  predador: { p: [[0, 0.03, 0.06, 0.04], [0.03, 0.15, 0.16, 0.16], [0.14, 0.33, 0.33, 0.27], [0.32, 0.5, 0.46, 0.33], [0.52, 0.47, 0.42, 0.3], [0.75, 0.28, 0.25, 0.19], [0.91, 0.18, 0.17, 0.1], [1, 0.18, 0.17, 0.06]], dorsal: [0.32, 0.82, 0.3, 'dupla'], anal: [0.66, 0.84, 0.24, 'alta'], cauda: 'reta', peito: [0.28, 0.19], pelve: [0.34, 0.17], bocao: 1, cm: 42 },
  toco: { p: [[0, 0.05, 0.07, 0.07], [0.03, 0.18, 0.18, 0.21], [0.14, 0.37, 0.36, 0.36], [0.3, 0.5, 0.49, 0.41], [0.52, 0.47, 0.44, 0.37], [0.76, 0.32, 0.28, 0.25], [0.92, 0.22, 0.2, 0.13], [1, 0.22, 0.2, 0.08]], dorsal: [0.27, 0.84, 0.25, 'espinho'], anal: [0.68, 0.86, 0.23, 'redonda'], cauda: 'redonda', peito: [0.29, 0.24], pelve: [0.33, 0.17], bocao: 1.25, cm: 38 },
  traira: { p: [[0, 0.06, 0.09, 0.1], [0.03, 0.2, 0.22, 0.24], [0.14, 0.4, 0.38, 0.4], [0.32, 0.5, 0.48, 0.46], [0.55, 0.47, 0.46, 0.42], [0.78, 0.35, 0.33, 0.28], [0.93, 0.26, 0.25, 0.15], [1, 0.26, 0.25, 0.1]], dorsal: [0.44, 0.62, 0.55, 'redonda'], anal: [0.76, 0.86, 0.32, 'redonda'], cauda: 'redonda', peito: [0.24, 0.17], pelve: [0.47, 0.17], bocao: 1.3, cm: 47 },
  veloz: { p: [[0, 0.02, 0.03, 0.02], [0.03, 0.14, 0.12, 0.11], [0.14, 0.34, 0.3, 0.23], [0.32, 0.5, 0.47, 0.3], [0.52, 0.47, 0.46, 0.27], [0.76, 0.24, 0.24, 0.15], [0.92, 0.09, 0.09, 0.07], [1, 0.09, 0.09, 0.05]], dorsal: [0.36, 0.84, 0.3, 'dupla'], anal: [0.58, 0.86, 0.26, 'foice'], cauda: 'lua', peito: [0.26, 0.25], pelve: [0.32, 0.11], cm: 42 },
  bagre: { p: [[0, 0.11, 0.11, 0.36], [0.02, 0.2, 0.18, 0.5], [0.12, 0.33, 0.29, 0.68], [0.27, 0.52, 0.46, 0.66], [0.46, 0.46, 0.46, 0.47], [0.72, 0.29, 0.29, 0.25], [0.92, 0.2, 0.19, 0.1], [1, 0.2, 0.19, 0.06]], dorsal: [0.31, 0.42, 0.6, 'alta'], anal: [0.62, 0.8, 0.28, 'redonda'], adiposa: 0.74, cauda: 'garfo', peito: [0.22, 0.2], pelve: [0.53, 0.13], barba: 1, bocao: 1, cm: 48 },
  bicopato: { p: [[0, 0.07, 0.07, 0.38], [0.03, 0.11, 0.1, 0.5], [0.15, 0.19, 0.15, 0.55], [0.3, 0.5, 0.42, 0.62], [0.47, 0.47, 0.46, 0.47], [0.73, 0.29, 0.29, 0.25], [0.92, 0.18, 0.18, 0.1], [1, 0.18, 0.18, 0.06]], dorsal: [0.36, 0.46, 0.62, 'alta'], anal: [0.66, 0.8, 0.27, 'redonda'], adiposa: 0.75, cauda: 'garfo', peito: [0.27, 0.2], pelve: [0.56, 0.13], barba: 1.35, bocao: 0.8, cm: 52 },
  cascudo: { p: [[0, 0.1, 0.12, 0.34], [0.03, 0.2, 0.16, 0.52], [0.14, 0.45, 0.2, 0.68], [0.3, 0.6, 0.24, 0.66], [0.5, 0.5, 0.24, 0.5], [0.75, 0.29, 0.2, 0.28], [0.92, 0.19, 0.17, 0.14], [1, 0.19, 0.17, 0.09]], dorsal: [0.33, 0.62, 0.85, 'vela'], anal: [0.7, 0.78, 0.2, 'redonda'], adiposa: 0.86, cauda: 'garfo', peito: [0.22, 0.27], pelve: [0.45, 0.2], barba: 0.5, cm: 40 },
  flecha: { p: [[0, 0.02, 0.03, 0.02], [0.05, 0.12, 0.11, 0.1], [0.18, 0.3, 0.3, 0.24], [0.34, 0.46, 0.46, 0.34], [0.55, 0.48, 0.49, 0.33], [0.78, 0.36, 0.36, 0.22], [0.92, 0.2, 0.2, 0.11], [1, 0.2, 0.2, 0.07]], dorsal: [0.6, 0.72, 0.55, 'alta'], anal: [0.72, 0.88, 0.36, 'foice'], cauda: 'garfo', peito: [0.25, 0.15], pelve: [0.5, 0.12], bocao: 1.1, cm: 52 },
  aruana: { p: [[0, 0.1, 0.0, 0.03], [0.03, 0.2, 0.12, 0.13], [0.13, 0.36, 0.33, 0.24], [0.32, 0.47, 0.5, 0.3], [0.56, 0.47, 0.5, 0.28], [0.8, 0.31, 0.33, 0.17], [0.94, 0.14, 0.14, 0.08], [1, 0.12, 0.12, 0.05]], dorsal: [0.6, 0.95, 0.34, 'longa'], anal: [0.5, 0.96, 0.36, 'longa'], cauda: 'folha', peito: [0.2, 0.26], pelve: [0.42, 0.11], barba: 0.25, cm: 55 },
  pirarucu: { p: [[0, 0.05, 0.05, 0.12], [0.03, 0.17, 0.15, 0.25], [0.15, 0.34, 0.31, 0.42], [0.33, 0.5, 0.48, 0.5], [0.56, 0.5, 0.49, 0.46], [0.8, 0.37, 0.37, 0.28], [0.94, 0.22, 0.22, 0.12], [1, 0.2, 0.2, 0.08]], dorsal: [0.68, 0.96, 0.36, 'longa'], anal: [0.73, 0.96, 0.34, 'longa'], cauda: 'folha', peito: [0.21, 0.17], pelve: [0.62, 0.1], cm: 53 },
  enguia: { p: [[0, 0.06, 0.08, 0.13], [0.03, 0.25, 0.22, 0.3], [0.13, 0.46, 0.46, 0.5], [0.3, 0.5, 0.5, 0.52], [0.55, 0.42, 0.42, 0.4], [0.8, 0.24, 0.24, 0.22], [0.95, 0.09, 0.09, 0.08], [1, 0.03, 0.03, 0.03]], anal: [0.2, 0.9, 0.5, 'longa'], cauda: null, peito: [0.15, 0.13], cm: 78 },
  baiacu: { p: [[0, 0.05, 0.05, 0.08], [0.02, 0.15, 0.13, 0.19], [0.1, 0.33, 0.3, 0.36], [0.3, 0.47, 0.56, 0.52], [0.52, 0.45, 0.55, 0.5], [0.72, 0.28, 0.32, 0.3], [0.87, 0.14, 0.14, 0.13], [1, 0.12, 0.12, 0.08]], dorsal: [0.7, 0.79, 0.24, 'redonda'], anal: [0.72, 0.8, 0.2, 'redonda'], cauda: 'redonda', peito: [0.36, 0.2], espinhos: true, cm: 28 },
  linguado: { p: [[0, 0.03, 0.03, 0.02], [0.04, 0.16, 0.15, 0.06], [0.15, 0.36, 0.36, 0.09], [0.36, 0.5, 0.5, 0.11], [0.58, 0.46, 0.46, 0.1], [0.8, 0.26, 0.26, 0.07], [0.93, 0.12, 0.12, 0.04], [1, 0.12, 0.12, 0.03]], dorsal: [0.05, 0.92, 0.16, 'longa'], anal: [0.2, 0.92, 0.16, 'longa'], cauda: 'redonda', peito: [0.27, 0.13], chato: true, cm: 42 },
};
const DE = {
  comum: 'lambari piau curimbata saua piavucu piraputanga jaraqui matrinxa sairu ximbure piapara saicanga', disco: 'pacu tambacu piranha pacuborracha tambaqui pacupeva', cara: 'tilapia cara carazao carapeba',
  predador: 'blackbass curvina tucunare robalo corvinamar', toco: 'garoupa mero', traira: 'traira jeju', veloz: 'dourado sardinha tainha anchova pampo xareu', bagre: 'bagre barbado jau pirarara piraiba mandi jurupoca',
  bicopato: 'palmito jurupensem pintado surubim cachara', cascudo: 'armau acari', flecha: 'bicuda cachorra', aruana: 'aruana', pirarucu: 'pirarucu', enguia: 'tuvira', baiacu: 'baiacu', linguado: 'linguado', carpa: 'carpa koi',
};
FORMAS.carpa = { ...FORMAS.comum, p: FORMAS.comum.p.map(([u, a, b, w]) => [u, a, b, w * 1.12]), dorsal: [0.36, 0.78, 0.28, 'longa'], adiposa: 0, barba: 0.35, cm: 38 };
const FORMA_DE = {}; for (const [f, l] of Object.entries(DE)) for (const id of l.split(' ')) FORMA_DE[id] = f;
export const formaDe = (p) => FORMAS[FORMA_DE[p.id] || 'comum'];
/** Comprimento em centímetros, pelo peso e pelo tipo de corpo. */
export const centimetros = (p, kg) => Math.max(3, Math.round(formaDe(p).cm * Math.cbrt(kg)));

/** Curva suave pelos pontos do perfil. */
function perfil(pts, col, u) {
  let i = 0; while (i < pts.length - 2 && u > pts[i + 1][0]) i++;
  const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)], h = c[0] - b[0], t = (u - b[0]) / h;
  const m1 = i ? ((c[col] - a[col]) / (c[0] - a[0])) * h : (c[col] - b[col]) * 1.6, m2 = i < pts.length - 2 ? ((d[col] - b[col]) / (d[0] - b[0])) * h : (c[col] - b[col]), t2 = t * t, t3 = t2 * t;
  return Math.max(0.012, (2 * t3 - 3 * t2 + 1) * b[col] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[col] + (t3 - t2) * m2);
}

// ---------- pintura: u ao longo do corpo, v do dorso (0) à barriga (1); vale para os dois lados ----------
const TW = 512, TH = 256;
const mistura = (a, b, k) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
function pintar(p, dourado) {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH;
  const x = c.getContext('2d'), a = p.arte, f = FORMA_DE[p.id], cor = dourado ? '#eeb31f' : a.c, bar = dourado ? '#fff1b0' : a.b, m = dourado ? '#a8690a' : a.m;
  let s = 7; for (const q of p.id) s = (s * 31 + q.charCodeAt(0)) % 2147483647;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const g = x.createLinearGradient(0, 0, 0, TH), couro = ['bagre', 'bicopato', 'cascudo', 'enguia'].includes(f);
  g.addColorStop(0, mistura(cor, '#101c1c', 0.34)); g.addColorStop(0.2, mistura(cor, '#101c1c', 0.1)); g.addColorStop(0.42, cor); g.addColorStop(0.66, mistura(cor, bar, 0.55)); g.addColorStop(0.82, bar); g.addColorStop(1, mistura(bar, '#ffffff', 0.25));
  x.fillStyle = g; x.fillRect(0, 0, TW, TH);
  // escamas em meia-lua, ou couro mosqueado
  const [e0, e1] = [a.pad === 'escamas' || f === 'carpa' || f === 'pirarucu' ? 17 : 10, 0.24];
  if (!couro) {
    for (let j = 0, y = 4; y < TH * 0.86; j++, y += e0 * 0.62) for (let i = 0; i < TW / e0 + 1; i++) {
      const px = i * e0 + (j % 2 ? e0 / 2 : 0); if (px < TW * e1) continue;
      x.strokeStyle = `rgba(20,28,24,${a.pad === 'escamas' ? 0.34 : 0.15})`; x.lineWidth = 1.2; x.beginPath(); x.arc(px, y, e0 * 0.52, -1.25, 1.25); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.17)'; x.beginPath(); x.arc(px - 1.8, y, e0 * 0.5, -0.9, 0.9); x.stroke();
      if (f === 'pirarucu' && px > TW * 0.55 && !dourado) { x.fillStyle = `rgba(200,52,40,${Math.min(0.6, (px / TW - 0.55) * 1.6)})`; x.beginPath(); x.arc(px, y, e0 * 0.34, 0, 7); x.fill(); }
    }
  } else for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${rnd() < 0.5 ? '15,18,16' : '255,255,240'},.07)`; x.beginPath(); x.ellipse(rnd() * TW, rnd() * TH * 0.7, 3 + rnd() * 9, 2 + rnd() * 5, 0, 0, 7); x.fill(); }
  // desenho da espécie
  const X = (u) => u * TW, Y = (v) => v * TH;
  x.fillStyle = x.strokeStyle = m;
  const bola = (u, v, r, o = 0.82, ry = r) => { x.globalAlpha = o; x.beginPath(); x.ellipse(X(u), Y(v), r * TW, ry * TW, 0, 0, 7); x.fill(); x.globalAlpha = 1; };
  const barra = (u, v0, v1, w, o) => { x.globalAlpha = o; x.beginPath(); x.moveTo(X(u - w * 0.5), Y(v0)); x.quadraticCurveTo(X(u + w * 0.9), Y((v0 + v1) / 2), X(u - w * 0.15), Y(v1)); x.quadraticCurveTo(X(u - w * 0.3), Y((v0 + v1) / 2), X(u - w * 1.4), Y(v0)); x.fill(); x.globalAlpha = 1; };
  const fio = (v, w, o, de = 0.24) => { x.globalAlpha = o; x.lineWidth = w; x.beginPath(); x.moveTo(X(de), Y(v)); x.bezierCurveTo(X(0.5), Y(v + (v - 0.45) * 0.22), X(0.7), Y(v), X(1), Y(0.46 + (v - 0.46) * 0.5)); x.stroke(); x.globalAlpha = 1; };
  switch (a.pad) {
    case 'faixa': x.globalAlpha = 0.62; x.beginPath(); x.moveTo(X(0.2), Y(0.45)); x.quadraticCurveTo(X(0.55), Y(0.37), X(1), Y(0.42)); x.lineTo(X(1), Y(0.55)); x.quadraticCurveTo(X(0.55), Y(0.53), X(0.2), Y(0.49)); x.fill(); x.globalAlpha = 1; break;
    case 'barras': for (let i = 0; i < 5; i++) barra(0.34 + i * 0.135, 0, 0.72, 0.045, 0.55); break;
    case 'barrasfinas': for (let i = 0; i < 11; i++) barra(0.3 + i * 0.065, 0.02 + (i % 2) * 0.05, 0.6 + (i % 3) * 0.05, 0.014, 0.8); break;
    case 'pintas3': for (const u of [0.38, 0.6, 0.84]) bola(u, 0.44, 0.026, 0.85, 0.022); break;
    case 'listras': for (let i = 0; i < 8; i++) fio(0.18 + i * 0.075, 1.8, 0.4); break;
    case 'riscasfinas': for (let i = 0; i < 7; i++) fio(0.14 + i * 0.06, 2.6, 0.42); break;
    case 'riscas': for (let j = 0; j < 9; j++) for (let i = 0; i < 24; i++) bola(0.25 + i * 0.031 + (j % 2) * 0.012, 0.1 + j * 0.068, 0.008, 0.66, 0.003); if (f === 'bicopato') for (let i = 0; i < 9; i++) barra(0.3 + i * 0.08, 0, 0.66, 0.018, 0.85); break;
    case 'manchacauda': bola(0.95, 0.45, 0.04, 0.85, 0.03); break;
    case 'caudalistrada': for (let i = 0; i < 6; i++) fio(0.25 + i * 0.07, 1.6, 0.3); break;
    case 'meio': { const h = x.createLinearGradient(0, Y(0.4), 0, Y(0.56)); h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(1, m); x.fillStyle = h; x.globalAlpha = 0.9; x.fillRect(X(0.12), Y(0.4), TW, TH); x.globalAlpha = 1; break; }
    case 'faixabranca': x.globalAlpha = 0.95; x.beginPath(); x.moveTo(0, Y(0.5)); x.quadraticCurveTo(X(0.5), Y(0.36), X(1), Y(0.42)); x.lineTo(X(1), Y(0.58)); x.quadraticCurveTo(X(0.5), Y(0.66), 0, Y(0.8)); x.fill(); x.globalAlpha = 1; break;
    case 'manchaguelra': bola(0.27, 0.42, 0.024, 0.85, 0.03); break;
    case 'ocelo': bola(0.3, 0.4, 0.026, 0.8); bola(0.96, 0.45, 0.024, 0.75); break;
    case 'koi': for (const [u, v, r] of [[0.1, 0.12, 0.07], [0.33, 0.1, 0.1], [0.55, 0.22, 0.08], [0.74, 0.06, 0.09], [0.93, 0.22, 0.06]]) { bola(u, v, r, 0.95, r * 0.62); bola(u + r * 0.6, v + 0.1, r * 0.5, 0.95); } break;
    case 'pintas': for (let i = 0; i < (couro ? 90 : 70); i++) { const u = 0.1 + rnd() * 0.88, v = rnd() * 0.72, r = (couro ? 0.009 : 0.007) * (0.7 + rnd() * 0.8); bola(u, v, r, 0.85); } break;
    case 'manchas': for (let i = 0; i < 26; i++) { const u = 0.12 + rnd() * 0.86, v = rnd() * 0.68, r = 0.016 + rnd() * 0.024; bola(u, v, r, 0.55, r * 0.7); bola(u + r * 0.7, v + 0.03, r * 0.6, 0.5); } break;
  }
  if (a.olho) { x.fillStyle = dourado ? '#fff6c8' : '#f7dd6a'; bola(0.96, 0.42, 0.034, 1, 0.034); x.fillStyle = '#17140f'; bola(0.96, 0.42, 0.021, 1, 0.021); }
  // cabeça lisa, guelra e linha lateral
  const cab = x.createLinearGradient(X(0), 0, X(0.24), 0); cab.addColorStop(0, mistura(cor, '#101c1c', 0.16)); cab.addColorStop(0.7, 'rgba(0,0,0,0)'); x.globalAlpha = 0.55; x.fillStyle = cab; x.fillRect(0, 0, X(0.24), Y(0.62)); x.globalAlpha = 1;
  const gu = f === 'bicopato' ? 0.29 : 0.225; x.lineCap = 'round';
  x.strokeStyle = 'rgba(30,22,16,.4)'; x.lineWidth = 4; x.beginPath(); x.moveTo(X(gu - 0.045), Y(0.2)); x.bezierCurveTo(X(gu + 0.03), Y(0.34), X(gu + 0.03), Y(0.62), X(gu - 0.06), Y(0.86)); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(X(gu - 0.056), Y(0.22)); x.bezierCurveTo(X(gu + 0.016), Y(0.35), X(gu + 0.016), Y(0.62), X(gu - 0.07), Y(0.84)); x.stroke();
  x.strokeStyle = 'rgba(20,24,20,.3)'; x.lineWidth = 1.6; x.setLineDash([5, 3]); x.beginPath(); x.moveTo(X(gu + 0.02), Y(0.36)); x.quadraticCurveTo(X(0.55), Y(0.46), X(1), Y(0.46)); x.stroke(); x.setLineDash([]);
  // bochecha clara
  const bo = x.createRadialGradient(X(0.13), Y(0.62), 2, X(0.13), Y(0.62), TW * 0.075); bo.addColorStop(0, 'rgba(255,255,255,.28)'); bo.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = bo; x.fillRect(0, 0, X(0.24), TH);
  return c;
}

// ---------- geometria ----------
const nado = { value: 0 }, forca = { value: 1 }; // só um peixe nada por vez na cena principal
function ondular(m, u = { nado, forca }) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.nado = u.nado; sh.uniforms.forca = u.forca;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float nado, forca;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat s_ = clamp(0.32 - position.x, 0.0, 1.5); transformed.z += sin(nado - s_ * 2.4) * 0.24 * forca * s_ * s_;');
  };
  m.customProgramCacheKey = () => 'peixe';
  return m;
}
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);

export function criarPeixe3D(p, { dourado = false, proprio = false } = {}) {
  const F = formaDe(p), a = p.arte, H = COMP * a.h * (F.chato ? 0.95 : 1) * 0.98, top = (u) => perfil(F.p, 1, u) * H, bot = (u) => perfil(F.p, 2, u) * H, lar = (u) => perfil(F.p, 3, u) * H, X = (u) => COMP / 2 - u * COMP;
  const u_ = proprio ? { nado: { value: 0 }, forca: { value: 1 } } : { nado, forca };
  const g = new THREE.Group();
  // corpo: anéis em superelipse, dorso mais fino que a barriga
  const N = 44, K = 24, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const u = (i / N) ** 1.3, t = top(u), b = bot(u), w = lar(u);
    for (let k = 0; k <= K; k++) {
      const q = (k / K) * Math.PI * 2, s = Math.sin(q), c = Math.cos(q), y = c > 0 ? c * t : c * b;
      pos.push(X(u), y, Math.sign(s) * Math.abs(s) ** (c > 0 ? 1.12 : 0.92) * w); uv.push(u, 1 - (k <= K / 2 ? k : K - k) / (K / 2));
    }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const c = i * (K + 1) + k, d = c + K + 1; idx.push(c, c + 1, d, c + 1, d + 1, d); }
  const corpo = new THREE.BufferGeometry();
  corpo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); corpo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); corpo.setIndex(idx); corpo.computeVertexNormals();
  { const n = corpo.attributes.normal; for (let i = 0; i <= N; i++) { const c = i * (K + 1), d = c + K, v = V(n.getX(c) + n.getX(d), n.getY(c) + n.getY(d), 0).normalize(); n.setXYZ(c, v.x, v.y, 0); n.setXYZ(d, v.x, v.y, 0); } } // sem emenda no dorso
  const pintura = new THREE.CanvasTexture(pintar(p, dourado)); pintura.colorSpace = THREE.SRGBColorSpace; pintura.anisotropy = 4;
  const casca = new THREE.Mesh(corpo, ondular(new THREE.MeshPhongMaterial({ map: pintura, shininess: dourado ? 95 : 60, specular: dourado ? '#c79a3a' : '#59645f', side: THREE.DoubleSide }), u_));

  // tudo que não é o corpo: uma malha só, com cor por vértice
  const pecas = [], cor = new THREE.Color(), nadCor = dourado ? '#f4a51e' : a.n;
  const poe = (geo, hex) => { const q = geo.index ? geo.toNonIndexed() : geo; q.deleteAttribute('uv'); cor.set(hex); const n = q.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set([cor.r, cor.g, cor.b], i * 3); q.setAttribute('color', new THREE.BufferAttribute(c, 3)); pecas.push(q); };
  /** Membrana entre a raiz e a borda, com raios, franja e um pouco de volume. */
  const c0 = new THREE.Color(), c1 = new THREE.Color(), c2 = new THREE.Color();
  const leque = (n, raiz, borda, espinho = 0) => {
    const R = 5, C = n * 2, q = [], cc = [], ii = [];
    c0.set(nadCor).lerp(new THREE.Color('#1d1410'), 0.42); c1.set(nadCor); c2.set(nadCor).lerp(new THREE.Color('#fff6dc'), 0.34);
    for (const lado of [1, -1]) for (let j = 0; j <= R; j++) for (let i = 0; i <= C; i++) {
      const s = i / C, r = raiz(s), b = borda(s), k = (j / R) * (i % 2 ? 1 : 0.95 - espinho * 0.1), v = r.clone().lerp(b, k); v.z += lado * 0.006 * (1 - k) * (i % 2 ? 1 : 0.4);
      q.push(v.x, v.y, v.z); const o = j / R < 0.6 ? c0.clone().lerp(c1, j / R / 0.6) : c1.clone().lerp(c2, (j / R - 0.6) / 0.4); o.multiplyScalar(i % 2 ? 1 : 0.8); cc.push(o.r, o.g, o.b);
    }
    const off = (R + 1) * (C + 1);
    for (let l = 0; l < 2; l++) for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) { const c = l * off + j * (C + 1) + i, d = c + C + 1; ii.push(...(l ? [c, c + 1, d, c + 1, d + 1, d] : [c, d, c + 1, c + 1, d, d + 1])); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); geo.setIndex(ii); geo.computeVertexNormals(); pecas.push(geo.toNonIndexed());
  };
  const ALTO = {
    alta: (s) => Math.sin(Math.min(1, s * 2.6) * Math.PI / 2) * (1 - 0.72 * s), longa: (s) => Math.sin(Math.min(1, s * 5) * Math.PI / 2) * (1 - 0.35 * s ** 4), redonda: (s) => Math.sin(Math.PI * (0.12 + 0.8 * s)) ** 0.7,
    vela: (s) => Math.sin(Math.min(1, s * 3) * Math.PI / 2) * (1 - 0.45 * s), foice: (s) => Math.sin(Math.min(1, s * 5) * Math.PI / 2) * (0.25 + 0.75 * (1 - s) ** 2.2), espinho: (s) => (s < 0.6 ? 0.62 + 0.2 * Math.sin(s * 5) : 0.75 + 0.5 * Math.sin((s - 0.6) * 6.2)) * Math.sin(Math.min(1, s * 7) * Math.PI / 2),
    dupla: (s) => (s < 0.46 ? Math.sin((s / 0.46) * Math.PI) ** 0.6 * (1 - s * 0.6) : 0.12 + Math.sin(Math.min(1, (s - 0.46) * 5) * Math.PI / 2) * (0.75 - (s - 0.46) * 0.9)),
  };
  const barbatana = ([de, ate, alt, tipo], lado, cai = 0.5) => { const f = lado > 0 ? top : bot, h = ALTO[tipo], n = Math.max(6, Math.round((ate - de) * 32)); leque(n, (s) => V(X(de + (ate - de) * s), lado * f(de + (ate - de) * s) * 0.93), (s) => { const u = de + (ate - de) * s, y = h(s) * alt * H; return V(X(u) - y * cai - 0.02, lado * (f(u) * 0.93 + y)); }, tipo === 'espinho' || tipo === 'dupla' ? 1 : 0); };
  if (F.dorsal) barbatana(F.dorsal, 1); if (F.anal) barbatana(F.anal, -1, 0.6);
  if (F.adiposa) { const u = F.adiposa; leque(3, (s) => V(X(u + s * 0.06), top(u + s * 0.06) * 0.92), (s) => V(X(u + s * 0.05) - 0.05, top(u) * 0.92 + H * 0.13 * Math.sin(Math.PI * (0.25 + s * 0.65)))); }
  if (F.cauda) {
    const pe = (top(1) + bot(1)) / 2, abre = H * (F.cauda === 'folha' ? 0.24 : F.cauda === 'redonda' ? 0.42 : F.cauda === 'lua' ? 0.66 : 0.55) * (a.h > 0.5 ? 0.78 : a.h < 0.3 ? 1.35 : 1), lon = COMP * (F.cauda === 'folha' ? 0.13 : 0.23);
    const L = { garfo: (s) => 0.52 + 0.5 * Math.abs(s) ** 1.25, lua: (s) => 0.36 + 0.72 * Math.abs(s) ** 1.7, redonda: (s) => 1 - 0.32 * s * s, reta: (s) => 0.86 + 0.1 * Math.abs(s), folha: (s) => 1 - 0.7 * s * s }[F.cauda];
    leque(12, (s) => V(X(0.985), (1 - 2 * s) * pe * 0.94), (s) => { const q = 1 - 2 * s; return V(X(1) - lon * L(q), Math.sign(q) * Math.abs(q) ** 0.85 * abre); });
  }
  for (const l of [-1, 1]) {
    if (F.peito) { const [u, t] = F.peito, y = -bot(u) * 0.28, z = lar(u) * 0.95, w = t * COMP * 0.95; leque(6, (s) => V(X(u) - 0.01, y + (0.5 - s) * w * 0.3, l * z * 0.97), (s) => V(X(u) - w * (0.62 + 0.38 * Math.sin(Math.PI * (0.2 + s * 0.6))), y - w * 0.12 + (0.5 - s) * w * 0.95, l * (z + w * 0.42))); }
    if (F.pelve) { const [u, t] = F.pelve, y = -bot(u) * 0.86, z = lar(u) * 0.34, w = t * COMP * 0.8; leque(4, (s) => V(X(u + s * 0.05), y, l * z), (s) => V(X(u + s * 0.05) - w * 0.55, y - w * (0.75 - s * 0.45), l * (z + w * 0.32))); }
  }
  // olho com íris clara, boca e barbilhões
  const ou = F.chato ? 0.13 : F === FORMAS.bicopato ? 0.19 : F === FORMAS.bagre || F === FORMAS.cascudo ? 0.115 : 0.105, oy = F.p[2][3] > 0.5 ? top(ou) * 0.62 : top(ou) * 0.42, r = THREE.MathUtils.clamp(H * 0.115, 0.03, 0.062);
  const olho = (x, y, z, l) => {
    const n = V(0.22, 0.1, l).normalize(), e = V(x, y, z), b = (R, d, hex, s = 1) => { const q = new THREE.SphereGeometry(R, 16, 12); q.scale(1, 1, 0.55 * s); q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n)); q.translate(e.x + n.x * d, e.y + n.y * d, e.z + n.z * d); poe(q, hex); };
    b(r * 1.12, -r * 0.12, mistura(dourado ? '#eeb31f' : a.c, '#1a1410', 0.55)); b(r, 0, '#fbf6e4'); b(r * 0.66, r * 0.3, '#17130f'); b(r * 0.2, r * 0.66, '#ffffff');
    e.add(V(0.018, 0.02)); 
  };
  const zDe = (u, y) => lar(u) * Math.sqrt(Math.max(0.05, 1 - (y / (y > 0 ? top(u) : bot(u))) ** 2)) * 0.98;
  if (F.chato) { olho(X(0.13), top(0.13) * 0.45, zDe(0.13, top(0.13) * 0.45), 1); olho(X(0.1), -bot(0.1) * 0.05, zDe(0.1, 0), 1); olho(X(0.13), top(0.13) * 0.45, -zDe(0.13, top(0.13) * 0.45), -1); }
  else for (const l of [-1, 1]) olho(X(ou), oy, l * zDe(ou, oy), l);
  // lábio: um fio que contorna a frente, virado para cima nos cantos
  const bu = 0.055 * (F.bocao || 0.75), bocaY = p.id === 'aruana' ? top(0.02) * 0.35 : -bot(0.03) * (F.barba ? 0.1 : 0.22), lado = (l, u) => V(X(u), bocaY + (u / bu) * H * 0.012, l * lar(u) * 0.99);
  const labio = new THREE.CatmullRomCurve3([lado(-1, bu), lado(-1, bu * 0.55), lado(-1, bu * 0.18), V(X(0) + 0.004, bocaY, 0), lado(1, bu * 0.18), lado(1, bu * 0.55), lado(1, bu)]);
  poe(new THREE.TubeGeometry(labio, 22, 0.0075 + H * 0.008, 7), mistura(dourado ? '#c98a12' : a.c, '#2a1410', 0.62));
  if (a.dentes) for (let i = 0; i < 9; i++) { const q = labio.getPoint(0.14 + i * 0.09), d = new THREE.ConeGeometry(0.007, 0.024, 5); if (i % 2) d.rotateX(Math.PI); d.translate(q.x + 0.004, q.y + (i % 2 ? -0.011 : 0.011), q.z * 1.02); poe(d, '#fffdf2'); }
  if (F.barba) for (const l of [-1, 1]) {
    const k = F.barba, w = lar(0.04), fios = [[V(X(0.035), bocaY + 0.01, l * w * 0.95), V(X(0.03) + 0.05 * k, bocaY - 0.02, l * (w + 0.1 * k)), V(X(0.2 * k), -0.06 * k, l * (w + 0.17 * k)), V(X(0.42 * k), -0.13 * k, l * (w + 0.13 * k))]];
    if (k > 0.6) fios.push([V(X(0.05), -bot(0.05) * 0.8, l * w * 0.5), V(X(0.05), -bot(0.05) - 0.05, l * w * 0.7), V(X(0.13), -bot(0.05) - 0.1, l * w * 0.75)], [V(X(0.05), -bot(0.05) * 0.85, l * w * 0.2), V(X(0.045), -bot(0.05) - 0.05, l * w * 0.28), V(X(0.09), -bot(0.05) - 0.085, l * w * 0.3)]);
    for (const q of fios) { const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 14, 0.0085, 6), P = t.attributes.position; for (let i = 0; i <= 14; i++) { const c = new THREE.Vector3(), s = 1 - (i / 14) * 0.72; for (let j = 0; j < 6; j++) c.add(V(P.getX(i * 7 + j), P.getY(i * 7 + j), P.getZ(i * 7 + j))); c.divideScalar(6); for (let j = 0; j < 7; j++) { const n = i * 7 + j; P.setXYZ(n, c.x + (P.getX(n) - c.x) * s, c.y + (P.getY(n) - c.y) * s, c.z + (P.getZ(n) - c.z) * s); } } poe(t, mistura(dourado ? '#eeb31f' : a.c, '#1a1410', 0.35)); }
  }
  if (F.espinhos) for (let i = 0; i < 70; i++) { const y = 1 - (i / 69) * 1.5, q = i * 2.4, u = 0.4 + Math.cos(q) * Math.sqrt(1 - Math.min(1, y * y)) * 0.27, d = V(Math.cos(q) * 0.4, y, Math.sin(q)).normalize(), e = new THREE.ConeGeometry(0.009, 0.05, 5); e.translate(0, 0.02, 0); e.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)); const h = y > 0 ? top(u) : bot(u); e.translate(X(u), y * h * 0.98, Math.sin(q) * Math.sqrt(Math.max(0, 1 - y * y)) * lar(u) * 0.98); poe(e, '#f4e6bc'); }
  for (const q of pecas) if (!q.attributes.normal) q.computeVertexNormals();
  const resto = new THREE.Mesh(mergeGeometries(pecas.map((q) => { for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(n)) q.deleteAttribute(n); return q; })), ondular(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 50, specular: '#3c3c38', side: THREE.DoubleSide }), u_));
  pecas.forEach((q) => q.dispose());
  casca.castShadow = resto.castShadow = true; casca.frustumCulled = resto.frustumCulled = false; // o nado sai da caixa original
  g.add(casca, resto);
  return {
    grupo: g, rabo(t, f = 1) { u_.nado.value = t; u_.forca.value = f; },
    descartar() { g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); pintura.dispose(); },
  };
}

/** Comprimento na cena: cresce com o peso, sem sumir nem tomar a tela. */
export const tamanhoNaCena = (peso) => THREE.MathUtils.clamp(0.95 + Math.log10(peso + 1) * 0.75, 1, 2.3);

const FLAT = new THREE.MeshBasicMaterial({ color: '#a3997c', side: THREE.DoubleSide });
/** Foto do modelo para o álbum, de lado, um pouco de cima. */
export const fotoPeixe = (renderer, p, { silhueta = false, dourado = false } = {}) => retrato(renderer, `peixe:${p.id}:${silhueta ? 's' : dourado ? 'd' : ''}`, () => {
  const q = criarPeixe3D(p, { dourado, proprio: true }), F = formaDe(p); q.rabo(0.9, 0.5);
  q.grupo.scale.setScalar(p.arte.h > 0.62 ? 0.82 : 0.93); q.grupo.position.x = F.cauda ? -0.09 : 0; q.grupo.rotation.set(0.16, -0.32 + Math.PI, 0); q.grupo.rotation.order = 'YXZ';
  if (silhueta) q.grupo.traverse((o) => { if (o.isMesh) { o.material.dispose(); o.material = FLAT; } });
  return q.grupo;
}, 200, 112, 0.47, silhueta ? '#dfcfa8' : null);
