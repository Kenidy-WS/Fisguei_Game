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
  comum: 'lambari piau curimbata saua piavucu piraputanga jaraqui matrinxa sairu ximbure piapara saicanga piracanjuba papuda carpacapim lambaribocarra piaucatingudo sardinhagato piavinha aracu jatuarana', disco: 'pacu tambacu piranha pacuborracha tambaqui pacupeva pirapitinga pirambeba piranhapreta patinga tambatinga pacuprata', cara: 'tilapia cara carazao carapeba pargo tilapiavermelha prejereba',
  predador: 'blackbass curvina tucunare robalo corvinamar tucunareazul joaninha borboleta tucunarepaca cioba badejo', toco: 'garoupa mero', traira: 'traira jeju trairao', veloz: 'dourado sardinha tainha anchova pampo xareu cavala bijupira olhodeboi sororoca', bagre: 'bagre barbado jau pirarara piraiba mandi jurupoca jundia douradabagre bagreamericano mandichorao bagresapo mapara piramutaba',
  bicopato: 'palmito jurupensem pintado surubim cachara surubimlenha', cascudo: 'armau acari viola tamoata cascudoabacaxi cascudochinelo', flecha: 'bicuda cachorra cachorralarga cachorrafacao', aruana: 'aruana', pirarucu: 'pirarucu', enguia: 'tuvira poraque ituicavalo piramboia', baiacu: 'baiacu', linguado: 'linguado', carpa: 'carpa koi carpacabecuda',
  arraia: 'arraia', mucum: 'mucum', apapa: 'apapa', tarpao: 'camurupim', espada: 'espada', douradomar: 'douradomar', atum: 'atum', marlim: 'marlim',
};
FORMAS.carpa = { ...FORMAS.comum, p: FORMAS.comum.p.map(([u, a, b, w]) => [u, a, b, w * 1.12]), dorsal: [0.36, 0.78, 0.28, 'longa'], adiposa: 0, barba: 0.35, cm: 38 };
// formatos da 0.22.0. deita: o corpo é um disco, mostrado de costas para quem olha. bico: comprimento do rostro
FORMAS.arraia = { p: [[0, 0.04, 0.04, 0.16], [0.05, 0.12, 0.08, 0.52], [0.18, 0.24, 0.12, 0.84], [0.36, 0.28, 0.13, 0.92], [0.52, 0.2, 0.1, 0.72], [0.62, 0.1, 0.07, 0.24], [0.74, 0.07, 0.06, 0.08], [1, 0.025, 0.025, 0.025]], cauda: null, deita: true, ferrao: true, cm: 36 };
FORMAS.mucum = { ...FORMAS.enguia, anal: null, peito: null, cm: 72 };
FORMAS.apapa = { ...FORMAS.comum, adiposa: 0, dorsal: [0.46, 0.6, 0.4, 'foice'], anal: [0.62, 0.9, 0.2, 'longa'], bocao: 1.2, cm: 46 };
FORMAS.tarpao = { ...FORMAS.comum, adiposa: 0, dorsal: [0.5, 0.62, 0.62, 'foice'], anal: [0.68, 0.88, 0.36, 'foice'], cauda: 'lua', bocao: 1.5, cm: 47 };
FORMAS.espada = { p: [[0, 0.04, 0.05, 0.05], [0.03, 0.22, 0.2, 0.12], [0.1, 0.44, 0.44, 0.2], [0.25, 0.5, 0.5, 0.22], [0.5, 0.44, 0.44, 0.2], [0.78, 0.24, 0.24, 0.12], [0.93, 0.08, 0.08, 0.05], [1, 0.02, 0.02, 0.02]], dorsal: [0.1, 0.92, 0.42, 'longa'], cauda: null, peito: [0.15, 0.1], bocao: 1.2, cm: 98 };
FORMAS.douradomar = { p: [[0, 0.1, 0.14, 0.05], [0.03, 0.34, 0.24, 0.13], [0.11, 0.54, 0.36, 0.22], [0.28, 0.5, 0.42, 0.25], [0.55, 0.36, 0.34, 0.2], [0.8, 0.18, 0.18, 0.12], [0.94, 0.08, 0.08, 0.06], [1, 0.08, 0.08, 0.04]], dorsal: [0.08, 0.93, 0.34, 'longa'], anal: [0.5, 0.92, 0.18, 'longa'], cauda: 'lua', peito: [0.24, 0.2], pelve: [0.27, 0.16], cm: 58 };
FORMAS.atum = { ...FORMAS.veloz, p: FORMAS.veloz.p.map(([u, a, b, w]) => [u, a, b, w * 1.35]), dorsal: [0.32, 0.72, 0.4, 'dupla'], anal: [0.6, 0.76, 0.5, 'foice'], peito: [0.27, 0.32], cm: 42 };
FORMAS.marlim = { ...FORMAS.veloz, dorsal: [0.17, 0.72, 0.62, 'foice'], anal: [0.62, 0.78, 0.42, 'foice'], peito: [0.24, 0.24], pelve: [0.28, 0.2], bico: 0.27, cm: 46 };
FORMAS.cacao = { ...FORMAS.veloz, dorsal: [0.36, 0.53, 0.8, 'foice'], anal: [0.74, 0.82, 0.22, 'foice'], cauda: 'lua', peito: [0.25, 0.23], pelve: [0.55, 0.14], adiposa: 0, cm: 52 };
FORMAS.agulhao = { ...FORMAS.marlim, dorsal: [0.14, 0.82, 1.15, 'longa'], cm: 48 };
DE.cacao = 'cacao'; DE.agulhao = 'agulhaovela';
const FORMA_DE = {}; for (const [f, l] of Object.entries(DE)) for (const id of l.split(' ')) FORMA_DE[id] = f;
export const formaDe = (p) => FORMAS[FORMA_DE[p.id] || 'comum'];
/** Comprimento de um exemplar de 1 kg, quando a espécie foge do tipo de corpo. Referências em docs/PROJETO.md. */
const CM = { carpacapim: 42, cacao: 52, agulhaovela: 48, mandi: 42, jau: 35, pirarara: 37, piraiba: 44, pintado: 48, surubim: 48, cachara: 46, pirarucu: 50, tuvira: 66, barbado: 44, jundia: 44, papuda: 38, joaninha: 38, viola: 48, tamoata: 36, cachorralarga: 46, trairao: 44, douradabagre: 52, poraque: 86, cavala: 50, bijupira: 50, olhodeboi: 46 };
/** Comprimento em centímetros: cresce com a raiz cúbica do peso. */
export const centimetros = (p, kg) => Math.max(3, Math.round((CM[p.id] || formaDe(p).cm) * Math.cbrt(kg)));

/** Curva suave pelos pontos do perfil. */
function perfil(pts, col, u) {
  let i = 0; while (i < pts.length - 2 && u > pts[i + 1][0]) i++;
  const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)], h = c[0] - b[0], t = (u - b[0]) / h;
  const m1 = i ? ((c[col] - a[col]) / (c[0] - a[0])) * h : (c[col] - b[col]) * 1.6, m2 = i < pts.length - 2 ? ((d[col] - b[col]) / (d[0] - b[0])) * h : (c[col] - b[col]), t2 = t * t, t3 = t2 * t;
  return Math.max(0.012, (2 * t3 - 3 * t2 + 1) * b[col] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[col] + (t3 - t2) * m2);
}

// ---------- pintura: u ao longo do corpo, v do dorso (0) à barriga (1); vale para os dois lados ----------
const TW = 1024, TH = 512;
const mistura = (a, b, k) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
/* Cores que só um peixe vivo tem: dorso, reflexo do flanco, bochecha, íris, ponta das nadadeiras. */
const VIVO = Object.fromEntries(`tilapiavermelha b8432f ff9e7a f2b04a e8a22c e8503c|patinga 2f3e46 8fa8b4 e8903a d9902c d8661f|bagreamericano 252e38 6f8aa0 b8b4a0 c9a83c 39485a|carpacapim 4a5a2c c8d078 d8b84a d9a02c 9a8a2c|tambatinga 26302a 8a9a6a e0802c c8801c c85a1f|carpacabecuda 454a44 c4ccc0 c8b48a c9a85a 7a7f70|lambaribocarra 3a5a62 9fdcd8 f2c04a e8a22c e06a24|cascudoabacaxi 3a2a14 d8ac50 c08a3a c9902c a8702c|mandichorao 5a4620 f2d070 e8a84a e0b030 c8902c|ituicavalo 100e16 6a5a80 8a7a90 c8c0b0 ece8e0|piaucatingudo 5f5a30 e0cc70 e8a84a e0b030 d8782c|bagresapo 2a1c0c b08a48 a87a3a c9a02c 7a5a24|pacuprata 6a7c84 e8f4f6 f0c060 e0a02c e8a030|piramboia 201e12 948a5a 8a6a44 b8902c 5a5032|sardinhagato 547074 d0f0ec f2c860 e0a82c d8a83c|cachorrafacao 4a6470 e0f4fa e8c070 d8b03c 6a8a96|piavinha 5c5028 f0dc80 f0b050 e0a02c e0962c|cascudochinelo 38301c b8a46a a88a4a c09a34 6a5a36|aracu 5a4822 f0d880 f08a3a e0a02c d8461f|tucunarepaca 2a3410 b8c040 f0982c d8401c e0701c|jatuarana 3a5662 d8ecf0 f0a040 e0902c e05a24|surubimlenha 2e2412 b09c6c b89058 c9a02c 6a5634|mapara 33486a a8cce8 b8c4d0 d8d4c0 56749a|piramutaba 4a3e28 d0bc88 d89a5a c89a2c b06a2c|cioba 9a2c24 ff9a80 f8b040 e8a01c e8a82a|badejo 2c281a a89c6c b09060 c9a03c 6a6040|sororoca 24546a a8e0e8 e8d060 e0b82c d8b23c|prejereba 22180a 8a7040 8a6030 b8882c 4a3418|cacao 33424e a8c0cc c8ccc8 b8b090 4a5a68|agulhaovela 0a2a5a 5ab0f0 c8d8e8 e8c040 1c4a90|lambari 3f6f78 7fd6d0 f2c04a e8a22c d8432c|tilapia 4a5f58 8fc0a8 d98a7a d9a02c e8503c|piau 7a6a34 e3c860 e8a84a e0b030 b85a24|cara 33502f 86c878 e0b24a e2542c 3aa6a0|carpa 6e4214 f0a63c f0c05a c98a2c a8401c|traira 32281a a88a4a c8a05a d8b03c 3c2a18|bagre 27333c 7f98a4 b8a890 d8c070 20282e|curimbata 46565a b0c8c0 d8b898 e0c060 e07a3c|blackbass 2c4a1e a4c850 d8d878 d8542c 3f5420|pacu 363f48 8fa8b4 f0a03c d8a03c e8642c|tambacu 1f2c28 78907c e8a848 d8a83c 141c18|koi e8542a ffd0a0 ffb08a 3a2a1c f0562a|saua 4a6a78 a0d8e0 f0c0a0 e8482c b8281c|piranha 38424c 8fa0b0 f06a34 e8382c 2a2220|piavucu 565228 c8c070 e8b050 e0b43c c86a20|armau 2a2418 8a7c50 a08a60 d0a040 241c10|curvina 5a6a78 c8d4dc e8c8a0 d8b050 a88828|barbado 46525c b0c0c8 d8b8a8 d8c078 3c464e|piraputanga 8a7418 ffd848 f09a3c e8a02c a81c14|palmito 38301f a09468 c8a878 d8b860 4a3c24|jurupensem 2a3828 98b078 d8c888 d8c050 3c4c28|pintado 4c5a62 b8c8cc d8c0a8 d8c070 38444a|dourado 9a5a08 ffd23c ffb03c f0b428 c8281c|jau 2a2014 8a7448 a8844c d0a048 241a0e|jaraqui 4f6a72 b0dcd8 f0c878 e8a830 e0641c|pacuborracha 5a6e7a b8d4dc f0b878 e8a030 b83c1c|matrinxa 32505f 9cc8d8 e8b89c e8a43c a82a1c|aruana 4a7a62 a8f0c0 f0a890 e0b03c d85a4a|acari 241c14 7a6844 98784c d8a040 1c140c|tucunare 5a5c0c e8d828 f0a828 e8402c b82a14|tambaqui 141c14 5a6c44 c89838 d8a83c 0c120c|bicuda 4a6858 b0d4b8 d8c890 e0b838 b07c18|surubim 343e38 a0b0a0 c8b898 d8c070 262e28|pirarara 1a1410 e8c878 e86a34 d8b050 b8200e|piraiba 303c48 98acb8 c0b0a8 d0b870 2a343e|pirarucu 1f3a34 7ab098 c86a50 e0a040 7a140c|sardinha 1c5a8a 7ad0f0 d0e0e8 f0d060 4a90b0|tainha 3a5668 a8c8d8 d8c8b0 e8c860 4a606c|baiacu 5a4818 e8d060 f0d090 38a8a0 a87818|carapeba 607c8a d0e8f0 f0d8a0 e8c040 c89018|robalo 3f5230 b8c890 d8c8a0 e8b438 7c7418|anchova 123f60 6ac8e0 b8d0d8 e8d058 285868|linguado 4c3a20 b89c60 c0a068 58a878 3c2c14|pampo 3f6a80 a8e0f0 f8d868 e8b438 d07c14|corvinamar 6c5a28 e8d088 f0c088 e0b040 a87414|xareu 173a48 78b8c0 f0d878 e8b83c a88410|garoupa 3c2418 b87850 d88a5c e87838 2c1810|mero 2c2a10 98904c b8a058 e0a038 201c08|saicanga 4a6c5c a8e0c0 e8c888 e8a838 b8781c|sairu 4f6474 b8d0e0 d8d0c0 d8b858 5c7080|mandi 6a5414 e8c840 e8b858 d8a838 5c4814|ximbure 6a5c30 d8c478 e8a850 e0a838 8a5418|pacupeva 566a74 c0dce4 f0b878 e88030 b8501c|jeju 2c2010 9c8044 c09050 d8a038 2a1e10|carazao 1a2414 f07830 e86028 e83c1c 2a3818|tuvira 342a22 8c7868 a88c78 c8a060 2c221c|piapara 6c6428 e0d060 f0b848 e8b038 b8741c|cachorra 3c5468 a8d0e8 d8d0d0 f0c040 46586a|jurupoca 28281c e0c038 c8b058 e0b840 201e14|cachara 38424a b8c4c8 c89880 d8b868 4c2c20|jundia 33351f b0ac78 c8b088 d8b858 2c2c1a|piracanjuba 7a5a1c f0d070 f0a850 e8a838 b02a1a|pirapitinga 2f3c48 a0b8c8 f0986c d8a03c a8301c|tucunareazul 22464c 8cd8d8 e8c060 e8402c 1c6c98|papuda 4c6874 b0dce4 d8d0b8 e0c060 5c7480|mucum 2a2014 9c7c50 b08c58 d8a050 241a10|arraia 4a3820 a88c5c b89868 d8b048 33281a|joaninha 44421f c8c068 e0a050 e0582c 8a5a20|viola 3c3220 a8946c b89c70 d8a848 332a1a|pirambeba 4a5c5c b8d0cc e8b84c e8502c 8c6418|tamoata 2c2618 8c7850 b08c58 d8a040 4a3820|borboleta 4c5414 e0dc58 f0a840 e83c28 b04818|piranhapreta 1e2426 74848c a08070 f02c20 141718|apapa 6c6424 f0e080 f0c868 e8c048 b87c20|cachorralarga 3c505c c0e0f0 d8d0d0 f0c040 38485a|trairao 241e14 8c7a4c b09058 d8a838 201910|douradabagre 7a5c14 f0cc50 f0c078 d8a838 8c6414|poraque 26241f 787060 e08038 d8a040 1e1c18|pargo a83028 ff9c88 ffc8a8 e83c30 c02c24|espada 6c8494 e0f4ff e8ecf0 f0d860 6c8090|cavala 1c4c68 80d0e8 d0e4e8 f0d860 2c5870|douradomar 1c6cb0 7cf07c ffe860 f0d040 1c60b0|bijupira 2c2620 a89c8c c8b8a0 d8a848 28221c|camurupim 34525c d0f0f8 e0dcc8 f0cc50 50646c|olhodeboi 44543c c8d0a0 f0d070 e8b83c 8c7420|atum 122c50 6ca0d0 d8dce0 f0d860 e0a81c|marlim 102c5c 5ca8e8 d0dce8 e8d060 16335f`.split('|').map((l) => { const [id, ...c] = l.split(' '); return [id, c.map((q) => `#${q}`)]; }));
const vivoDe = (p, ouro) => (ouro ? ['#a85f06', '#fff0a0', '#ffcf4a', '#e2432f', '#e2701a'] : VIVO[p.id]);
function pintar(p, dourado) {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH;
  const x = c.getContext('2d'), a = p.arte, f = FORMA_DE[p.id], cor = dourado ? '#eeb31f' : a.c, bar = dourado ? '#fff1b0' : a.b, m = dourado ? '#a8690a' : a.m, [dorso, flanco, bochecha] = vivoDe(p, dourado);
  let s = 7; for (const q of p.id) s = (s * 31 + q.charCodeAt(0)) % 2147483647;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const g = x.createLinearGradient(0, 0, 0, TH), couro = ['bagre', 'bicopato', 'cascudo', 'enguia', 'mucum', 'arraia', 'espada'].includes(f);
  g.addColorStop(0, mistura(dorso, '#0c1414', 0.22)); g.addColorStop(0.13, dorso); g.addColorStop(0.3, mistura(dorso, cor, 0.72)); g.addColorStop(0.43, mistura(cor, flanco, 0.45)); g.addColorStop(0.58, mistura(cor, flanco, 0.25)); g.addColorStop(0.75, mistura(cor, bar, 0.62)); g.addColorStop(0.88, bar); g.addColorStop(1, mistura(bar, '#ffffff', 0.2));
  x.fillStyle = g; x.fillRect(0, 0, TW, TH);
  // reflexo do flanco: manchas compridas de cor viva, como na luz da água
  for (let i = 0; i < 34; i++) { const u = 0.2 + rnd() * 0.8, v = 0.28 + rnd() * 0.36, r = x.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, flanco); r.addColorStop(1, `${flanco}00`); x.save(); x.translate(u * TW, v * TH); x.scale(70 + rnd() * 90, 14 + rnd() * 20); x.globalAlpha = 0.2 + rnd() * 0.22; x.fillStyle = r; x.fillRect(-1, -1, 2, 2); x.restore(); }
  // dorso marmoreado, que desce em dentes
  x.fillStyle = dorso; for (let i = 0; i < 46; i++) { const u = 0.16 + (i / 46) * 0.84, h = 0.1 + rnd() * 0.17; x.globalAlpha = 0.16 + rnd() * 0.16; x.beginPath(); x.ellipse(u * TW, 0, 9 + rnd() * 20, h * TH, (rnd() - 0.5) * 0.4, 0, 7); x.fill(); } x.globalAlpha = 1;
  const grande = a.pad === 'escamas' || f === 'carpa' || f === 'pirarucu', e0 = grande ? 36 : ['toco', 'predador', 'cara'].includes(f) ? 21 : 19, e1 = 0.24;
  if (!couro) { // cada escama tem fundo, sombra na raiz, borda clara e um tom só seu
    const L = e0 * 0.6;
    for (let j = 0, y = 6; y < TH * 0.9; j++, y += L) {
      const forte = 1 - Math.max(0, y / TH - 0.6) * 2.1;
      for (let i = Math.floor((TW * e1) / e0); i < TW / e0 + 1; i++) {
        const px = i * e0 + (j % 2 ? e0 / 2 : 0), t = rnd(), R = e0 * 0.56;
        x.beginPath(); x.arc(px, y, R, -1.3, 1.3); x.fillStyle = t < 0.5 ? `rgba(10,18,16,${(0.08 - t * 0.1) * forte})` : `rgba(255,255,246,${(t - 0.5) * 0.3 * forte})`; x.fill();
        x.strokeStyle = `rgba(14,22,20,${(grande ? 0.3 : 0.15) * forte})`; x.lineWidth = grande ? 2.6 : 1.7; x.stroke();
        x.beginPath(); x.arc(px - (grande ? 3.6 : 2.3), y, R, -0.95, 0.75); x.strokeStyle = `rgba(255,255,250,${(grande ? 0.36 : 0.2) * forte})`; x.lineWidth = grande ? 2 : 1.3; x.stroke();
        if (f === 'pirarucu' && px > TW * 0.42 && !dourado) { x.fillStyle = `rgba(208,44,34,${Math.min(0.85, (px / TW - 0.42) * 2)})`; x.beginPath(); x.arc(px + 2, y, e0 * 0.36, -1.4, 1.4); x.fill(); }
      }
    }
  } else { // couro: poros, veios e brilho molhado
    for (let i = 0; i < 520; i++) { x.fillStyle = `rgba(${rnd() < 0.55 ? '10,14,12' : '255,250,226'},${0.05 + rnd() * 0.09})`; x.beginPath(); x.ellipse(rnd() * TW, rnd() * TH * 0.76, 4 + rnd() * 17, 3 + rnd() * 9, rnd() * 3, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(12,16,14,.16)'; x.lineWidth = 1.5; for (let i = 0; i < 44; i++) { const u = 0.26 + rnd() * 0.7, v = 0.1 + rnd() * 0.5; x.beginPath(); x.moveTo(u * TW, v * TH); x.quadraticCurveTo((u + 0.03) * TW, (v + (rnd() - 0.5) * 0.1) * TH, (u + 0.05 + rnd() * 0.04) * TW, v * TH); x.stroke(); }
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(12,16,14,${0.1 + rnd() * 0.14})`; x.fillRect(rnd() * TW, rnd() * TH * 0.7, 2, 2); }
  }
  // luz pintada: o lombo recebe o sol e a barriga devolve a da água
  { const l = x.createLinearGradient(0, TH * 0.1, 0, TH * 0.42); l.addColorStop(0, 'rgba(255,255,240,0)'); l.addColorStop(0.55, 'rgba(255,255,240,.3)'); l.addColorStop(1, 'rgba(255,255,240,0)'); x.fillStyle = l; x.fillRect(0, 0, TW, TH); }
  // desenho da espécie
  const X = (u) => u * TW, Y = (v) => v * TH;
  x.fillStyle = x.strokeStyle = m;
  const bola = (u, v, r, o = 0.82, ry = r) => { if (r > 0.012) { x.globalAlpha = o * 0.35; x.beginPath(); x.ellipse(X(u), Y(v), r * TW * 1.3, ry * TW * 1.3, 0, 0, 7); x.fill(); } x.globalAlpha = o; x.beginPath(); x.ellipse(X(u), Y(v), r * TW, ry * TW, 0, 0, 7); x.fill(); x.globalAlpha = 1; };
  const barra = (u, v0, v1, w, o) => { if (w > 0.02) { x.save(); x.shadowColor = m; x.shadowBlur = 18; } x.globalAlpha = o; x.beginPath(); x.moveTo(X(u - w * 0.5), Y(v0)); x.quadraticCurveTo(X(u + w * 0.9), Y((v0 + v1) / 2), X(u - w * 0.15), Y(v1)); x.quadraticCurveTo(X(u - w * 0.3), Y((v0 + v1) / 2), X(u - w * 1.4), Y(v0)); x.fill(); x.globalAlpha = 1; if (w > 0.02) x.restore(); };
  const fio = (v, w, o, de = 0.24) => { x.globalAlpha = o; x.lineWidth = w * 2.3; x.beginPath(); x.moveTo(X(de), Y(v)); x.bezierCurveTo(X(0.5), Y(v + (v - 0.45) * 0.22), X(0.7), Y(v), X(1), Y(0.46 + (v - 0.46) * 0.5)); x.stroke(); x.globalAlpha = 1; };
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
    case 'ocelos': for (let i = 0; i < 26; i++) { const u = 0.1 + rnd() * 0.5, v = 0.04 + rnd() * 0.4, r = 0.011 + rnd() * 0.007; x.fillStyle = '#1c140c'; bola(u, v, r * 1.7, 0.75, r * 1.5); x.fillStyle = m; bola(u, v, r, 0.95, r * 0.9); } break;
    case 'manchas': for (let i = 0; i < 26; i++) { const u = 0.12 + rnd() * 0.86, v = rnd() * 0.68, r = 0.016 + rnd() * 0.024; bola(u, v, r, 0.55, r * 0.7); bola(u + r * 0.7, v + 0.03, r * 0.6, 0.5); } break;
  }
  if (a.olho) { x.fillStyle = dourado ? '#fff6c8' : '#f7dd6a'; bola(0.96, 0.42, 0.034, 1, 0.034); x.fillStyle = '#17140f'; bola(0.96, 0.42, 0.021, 1, 0.021); }
  // cabeça: placas, narina, bochecha viva, opérculo e linha lateral
  const gu = f === 'bicopato' ? 0.29 : 0.225, cab = x.createLinearGradient(X(0), 0, X(gu), 0); cab.addColorStop(0, dorso); cab.addColorStop(0.75, `${dorso}00`); x.globalAlpha = 0.5; x.fillStyle = cab; x.fillRect(0, 0, X(gu), Y(0.55)); x.globalAlpha = 1;
  const mancha = (u, v, rx, ry, hex, o) => { const r = x.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, hex); r.addColorStop(0.5, `${hex}aa`); r.addColorStop(1, `${hex}00`); x.save(); x.translate(X(u), Y(v)); x.scale(rx * TW, ry * TH); x.globalAlpha = o; x.fillStyle = r; x.fillRect(-1, -1, 2, 2); x.restore(); };
  mancha(gu * 0.62, 0.62, 0.1, 0.27, bochecha, 0.85); mancha(gu * 0.86, 0.4, 0.05, 0.16, flanco, 0.6); mancha(gu * 0.5, 0.86, 0.11, 0.16, mistura(bar, '#ffffff', 0.4), 0.6);
  x.lineCap = 'round';
  x.strokeStyle = 'rgba(24,16,12,.24)'; x.lineWidth = 3; for (const [u0, v0, u1, v1, u2, v2] of [[0.13, 0.5, 0.15, 0.62, 0.11, 0.76], [0.045, 0.3, 0.08, 0.2, 0.13, 0.2]]) { x.beginPath(); x.moveTo(X(u0 * gu / 0.225), Y(v0)); x.quadraticCurveTo(X(u1 * gu / 0.225), Y(v1), X(u2 * gu / 0.225), Y(v2)); x.stroke(); }
  for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(X(gu * (0.7 + i * 0.035)), Y(0.5 + i * 0.045)); x.quadraticCurveTo(X(gu * 0.86), Y(0.5 + i * 0.05), X(gu * 1.0), Y(0.42 + i * 0.07)); x.strokeStyle = 'rgba(24,16,12,.1)'; x.lineWidth = 2; x.stroke(); }
  x.fillStyle = 'rgba(16,10,8,.75)'; x.beginPath(); x.ellipse(X(0.034), Y(0.32), 5, 4, 0, 0, 7); x.fill();
  const op = (d) => { x.beginPath(); x.moveTo(X(gu - 0.045 + d), Y(0.17)); x.bezierCurveTo(X(gu + 0.032 + d), Y(0.33), X(gu + 0.032 + d), Y(0.62), X(gu - 0.06 + d), Y(0.87)); x.stroke(); };
  x.save(); x.shadowColor = 'rgba(16,8,6,.7)'; x.shadowBlur = 12; x.shadowOffsetX = 6; x.strokeStyle = 'rgba(28,16,12,.5)'; x.lineWidth = 7; op(0); x.restore();
  x.strokeStyle = 'rgba(255,255,255,.42)'; x.lineWidth = 4; op(-0.009);
  x.strokeStyle = 'rgba(16,20,18,.42)'; x.lineWidth = 3; for (let u = gu + 0.03; u < 0.985; u += 0.0165) { const v = 0.36 + 0.1 * Math.min(1, (u - gu) * 2.6) ** 0.7; x.beginPath(); x.moveTo(X(u), Y(v)); x.lineTo(X(u + 0.009), Y(v + 0.004)); x.stroke(); }
  return c;
}

// ---------- geometria ----------
const nado = { value: 0 }, forca = { value: 1 }; // só um peixe nada por vez na cena principal
function ondular(m, u = { nado, forca }) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.nado = u.nado; sh.uniforms.forca = u.forca;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float nado, forca;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat s_ = clamp(0.32 - position.x, 0.0, 1.5); transformed.z += sin(nado - s_ * 2.4) * 0.24 * forca * s_ * s_;');
    // pele molhada: contorno claro do céu e um véu de cor que muda com o ângulo. É desenho, não reflexo de verdade: quase não custa
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
      { float r_ = 1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0);
        outgoingLight *= 1.0 + 0.10*cos(6.2832*(r_*1.15 + vec3(0.0, 0.33, 0.67)));
        outgoingLight += (diffuseColor.rgb*0.75 + vec3(0.10, 0.15, 0.17)) * smoothstep(0.45, 1.0, r_) * 0.62; }
      #include <opaque_fragment>`);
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
  const pintura = new THREE.CanvasTexture(pintar(p, dourado)); pintura.colorSpace = THREE.SRGBColorSpace; pintura.anisotropy = 8;
  const casca = new THREE.Mesh(corpo, ondular(new THREE.MeshPhongMaterial({ map: pintura, shininess: dourado ? 110 : 80, specular: dourado ? '#d9a945' : '#6f7d79', side: THREE.DoubleSide }), u_));

  // tudo que não é o corpo: uma malha só, com cor por vértice
  const pecas = [], cor = new THREE.Color(), nadCor = dourado ? '#f4a51e' : a.n, vivo = vivoDe(p, dourado), PINTADA = ['pintas', 'manchas', 'riscas', 'barrasfinas', 'barras'].includes(a.pad), TINTA_ = new THREE.Color(dourado ? '#a8690a' : a.m);
  const poe = (geo, hex) => { const q = geo.index ? geo.toNonIndexed() : geo; q.deleteAttribute('uv'); cor.set(hex); const n = q.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set([cor.r, cor.g, cor.b], i * 3); q.setAttribute('color', new THREE.BufferAttribute(c, 3)); pecas.push(q); };
  /** Membrana entre a raiz e a borda, com raios, franja e um pouco de volume. */
  const c0 = new THREE.Color(), c1 = new THREE.Color(), c2 = new THREE.Color();
  const leque = (n, raiz, borda, espinho = 0) => {
    const R = 6, C = n * 2, q = [], cc = [], ii = [];
    c0.set(nadCor).lerp(new THREE.Color('#1d1410'), 0.4); c1.set(nadCor); c2.set(vivo[4]);
    for (const lado of [1, -1]) for (let j = 0; j <= R; j++) for (let i = 0; i <= C; i++) {
      const s = i / C, r = raiz(s), b = borda(s), k = (j / R) * (i % 2 ? 1 : 0.95 - espinho * 0.1), v = r.clone().lerp(b, k); v.z += lado * 0.006 * (1 - k) * (i % 2 ? 1 : 0.4);
      q.push(v.x, v.y, v.z); const h_ = j / R, o = h_ < 0.55 ? c0.clone().lerp(c1, h_ / 0.55) : c1.clone().lerp(c2, ((h_ - 0.55) / 0.45) ** 1.5); if (PINTADA && (i * 3 + j * 5) % 7 < 2 && j && j < R) o.lerp(TINTA_, 0.75); o.multiplyScalar(i % 2 ? 1.06 : 0.66); cc.push(o.r, o.g, o.b);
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
  const ou = F.chato ? 0.13 : F === FORMAS.bicopato ? 0.19 : F === FORMAS.bagre || F === FORMAS.cascudo ? 0.115 : 0.105, oy = F.p[2][3] > 0.5 ? top(ou) * 0.62 : top(ou) * 0.42, r = THREE.MathUtils.clamp(H * 0.132, 0.034, 0.07);
  const olho = (x, y, z, l) => {
    const n = V(0.22, 0.1, l).normalize(), e = V(x, y, z), b = (R, d, hex, s = 1) => { const q = new THREE.SphereGeometry(R, 16, 12); q.scale(1, 1, 0.55 * s); q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n)); q.translate(e.x + n.x * d, e.y + n.y * d, e.z + n.z * d); poe(q, hex); };
    b(r * 1.12, -r * 0.12, mistura(dourado ? '#eeb31f' : a.c, '#1a1410', 0.55)); b(r, 0, '#fdf8ea'); b(r * 0.8, r * 0.19, mistura(vivo[3], '#3a1c08', 0.35)); b(r * 0.71, r * 0.27, vivo[3]); b(r * 0.47, r * 0.42, '#120e0b'); e.add(V(r * 0.2, r * 0.24)); b(r * 0.18, r * 0.62, '#ffffff'); e.add(V(-r * 0.42, -r * 0.5)); b(r * 0.09, r * 0.62, '#ffffff'); e.add(V(r * 0.22, r * 0.26));
    e.add(V(0.018, 0.02)); 
  };
  const zDe = (u, y) => lar(u) * Math.sqrt(Math.max(0.05, 1 - (y / (y > 0 ? top(u) : bot(u))) ** 2)) * 0.98;
  if (F.deita) for (const l of [-1, 1]) { const y = top(0.17) * 0.8, z = l * lar(0.17) * 0.27; olho(X(0.17), y, z, l * 0.4); }
  else if (F.chato) { olho(X(0.13), top(0.13) * 0.45, zDe(0.13, top(0.13) * 0.45), 1); olho(X(0.1), -bot(0.1) * 0.05, zDe(0.1, 0), 1); } // linguado de verdade: os dois olhos de um lado, o outro liso
  else for (const l of [-1, 1]) olho(X(ou), oy, l * zDe(ou, oy), l);
  if (F.bico) { const b = new THREE.CylinderGeometry(0.004, H * 0.075, F.bico * COMP, 10); b.rotateZ(-Math.PI / 2); b.translate(X(0) + F.bico * COMP / 2 - 0.03, H * 0.02, 0); poe(b, mistura(vivo[0], '#0c1420', 0.3)); }
  if (F.ferrao) { const b = new THREE.ConeGeometry(0.012, 0.13, 6); b.rotateZ(Math.PI / 2 - 0.35); b.translate(X(0.74), top(0.74) + 0.03, 0); poe(b, '#e8dcc0'); }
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
  const resto = new THREE.Mesh(mergeGeometries(pecas.map((q) => { for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(n)) q.deleteAttribute(n); return q; })), ondular(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: '#5a5a54', side: THREE.DoubleSide }), u_));
  pecas.forEach((q) => q.dispose());
  casca.castShadow = resto.castShadow = true; casca.frustumCulled = resto.frustumCulled = false; // o nado sai da caixa original
  if (F.deita) casca.rotation.x = resto.rotation.x = 1.25; // de costas para quem olha: a ondulação do nado vira o bater das abas
  g.add(casca, resto);
  return {
    grupo: g, boca: V(X(bu * 0.45), bocaY, 0), rabo(t, f = 1) { u_.nado.value = t; u_.forca.value = f; },
    descartar() { g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); pintura.dispose(); },
  };
}

/** Comprimento na cena, pelos centímetros: o pequeno parece pequeno e o gigante, gigante, sem sumir nem tomar a tela. */
export const tamanhoNaCena = (p, kg) => THREE.MathUtils.clamp(0.097 * centimetros(p, kg) ** 0.6, 0.36, 2.7);

const FLAT = new THREE.MeshBasicMaterial({ color: '#a3997c', side: THREE.DoubleSide });
/** Foto do modelo para o álbum, de lado, um pouco de cima. */
export const fotoPeixe = (renderer, p, { silhueta = false, dourado = false, solto = false } = {}) => retrato(renderer, `peixe:${p.id}:${silhueta ? 's' : dourado ? 'd' : ''}${solto ? ':solto' : ''}`, () => {
  const q = criarPeixe3D(p, { dourado, proprio: true }), F = formaDe(p); q.rabo(0.9, 0.5);
  q.grupo.scale.setScalar(p.arte.h > 0.62 ? 0.82 : 0.93); q.grupo.position.x = F.cauda ? -0.09 : 0; q.grupo.rotation.set(0.16, -0.32 + Math.PI, 0); q.grupo.rotation.order = 'YXZ';
  if (silhueta) q.grupo.traverse((o) => { if (o.isMesh) { if (o.material !== FLAT) o.material.dispose(); o.material = FLAT; } });
  return q.grupo;
}, 200, 112, 0.47, solto ? 'nenhum' : silhueta ? '#dfcfa8' : null);
