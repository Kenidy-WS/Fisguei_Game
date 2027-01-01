import * as THREE from 'three';

// Cada região descreve a água por uma distância até a margem: d > 0 é água.
const onda = (x, z) => 0.22 * Math.sin(x * 1.3 + z * 0.7) + 0.16 * Math.cos(z * 1.9 - x * 0.8);

// a distância até a margem é consultada centenas de milhares de vezes na montagem: Math.hypot é bem mais lento
const raiz = (a, b) => Math.sqrt(a * a + b * b);

function trecho(x, z, pts) {
  let melhor = -1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], ax = a[0], az = a[1], aw = a[2], bx = b[0], bz = b[1], bw = b[2];
    // trecho longe demais para ganhar do melhor até agora: nem precisa da conta
    const folga = (aw > bw ? aw : bw) - melhor;
    if ((ax < bx ? ax : bx) - x >= folga || x - (ax > bx ? ax : bx) >= folga || (az < bz ? az : bz) - z >= folga || z - (az > bz ? az : bz) >= folga) continue;
    const dx = bx - ax, dz = bz - az;
    let k = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz); k = k < 0 ? 0 : k > 1 ? 1 : k;
    const v = aw + (bw - aw) * k - raiz(x - ax - dx * k, z - az - dz * k);
    if (v > melhor) melhor = v;
  }
  return melhor;
}
const oval = (x, z, cx, cz, rx, rz) => (1 - raiz((x - cx) / rx, (z - cz) / rz)) * Math.min(rx, rz);

export const MAPAS = {
  lago: {
    // córrego que desce a fazenda e se abre num poço
    d: (x, z) => Math.max(trecho(x, z, [[13, -60, 2], [9, -26, 2], [4, -13, 2], [-3, -8, 2.3], [0, -2, 4.2], [0, 1, 4.4], [-4, 7, 2.6], [-6, 16, 2.4], [-5, 26, 2.4], [-3, 40, 2.4], [-4, 70, 2.4]]), oval(x, z, 1.2, -0.8, 4.6, 5),
      // açude dos fundos, ligado ao córrego por um rego; e a represa grande, atrás da mata
      oval(x, z, -21, 9, 6.6, 5.4), trecho(x, z, [[-6, 16, 1.5], [-12, 15, 1.35], [-17, 11.5, 1.6]]), oval(x, z, 22, -20, 7.6, 8.6), oval(x, z, 17, -26, 4.8, 4.6), trecho(x, z, [[9, -26, 1.7], [15, -26, 1.9]]), trecho(x, z, [[26, -14, 1.8], [24.5, -5, 1.6], [32, 3, 1.7], [60, 8, 1.9]])) + onda(x, z),
    ext: { x: 31, z0: -41, z1: 33 }, // o mapa principal é maior que os outros
    doca: [1.6, 1.6], dirDoca: [0.28, 1], fundo: 2.3,
    pontes: [[-5.2, 12, 0], [5, -14.5, 0.15], [-11.4, 15, 1.4], [24.8, -7, 0.1]], decks: [[-6.8, -5.5, 0.15], [-8.6, 18.5, -0.1], [-21, 17.5, -1.55], [12.5, -19, 0]], loja: [8.4, 1.6, -0.5],
  },
  jauru: {
    // rio de curvas largas com bancos de areia
    d: (x, z) => Math.max(// lagoa de meandro a oeste, baía de areia a nordeste e lagoa a sudeste, ligadas ao rio
      oval(x, z, -21, -9, 5.4, 7.2), oval(x, z, -18, -16, 4.2, 3.6), trecho(x, z, [[-4, -5, 1.5], [-12, -9, 1.35], [-19, -9, 1.7]]),
      oval(x, z, 22, -23, 6.6, 5.6), trecho(x, z, [[5, -15, 1.5], [13, -20, 1.4], [20, -22, 1.7]]),
      oval(x, z, 21, 23, 7.2, 5.4), trecho(x, z, [[13, 8, 1.5], [17, 15, 1.4], [20, 22, 1.7]]), trecho(x, z, [[-9, -60, 2.6], [-3, -28, 2.4], [6, -17, 2.6], [3, -9, 3], [-4, -5, 3.6], [-1, 1, 4.3], [6, 6, 3], [14, 8, 2.8], [50, 12, 3]]), oval(x, z, -1.4, -1.6, 4.4, 4.6)) - Math.max(0, oval(x, z, -3.6, -7.2, 1.9, 1.3)) * 2 + onda(x, z),
    ext: { x: 31, z0: -41, z1: 33 },
    doca: [1.3, 1.9], dirDoca: [0.38, 1], fundo: 2.4,
    loja: [-2.8, 9.4, 0.3], pontes: [[12.6, -19.7, 2.1], [5.6, -17.5, 0.2], [9.5, 6.8, 1.45]], decks: [[-29, -9, 0], [22, -31, 1.5708], [30.5, 23, 3.1416], [21.5, 3.2, 1.5708], [-8.5, -4.5, 0.1], [-4.8, -23.5, 0]],
  },
  pantanal: {
    // baía larga ligada a um rio
    d: (x, z) => Math.max(// três baías nos fundos, ligadas por corixos
      oval(x, z, -21, -15, 7.2, 6), trecho(x, z, [[-4, -6, 1.4], [-13, -12, 1.35], [-20, -15, 1.7]]),
      oval(x, z, -21, 18, 6.2, 5.2), trecho(x, z, [[-3, 2, 1.4], [-12, 12, 1.35], [-20, 17, 1.7]]),
      oval(x, z, 21, -23, 7.4, 6.2), trecho(x, z, [[3, -12, 1.4], [13, -19, 1.35], [20, -22, 1.7]]), oval(x, z, -1.6, -3.6, 6.4, 6.6), oval(x, z, 2.4, 0.6, 3.6, 3.8), trecho(x, z, [[-4, -6, 2], [3, -12, 1.8], [-1, -19, 1.8], [2, -28, 1.8], [5, -60, 1.9]]), trecho(x, z, [[3, 1, 1.8], [10, 3, 1.6], [18, 1, 1.6], [50, -2, 1.8]])) + onda(x, z) * 1.6,
    ext: { x: 31, z0: -41, z1: 33 },
    doca: [0.4, 1.9], dirDoca: [-0.15, 1], fundo: 2.6,
    loja: [5.6, 7.8, -0.35], pontes: [[12, -18.4, 2.14], [1.2, -15.5, 0.1], [9.5, 2.9, 1.5]], decks: [[-30.5, -15, 0], [-21, 26.5, -1.5708], [21, -32, 1.5708], [-9.4, -3.5, 0], [15.5, -1.6, 1.6]],
  },
  amazonia: {
    // rio escuro em curvas, com um furo lateral
    d: (x, z) => Math.max(// igarapés que acabam em lagoas, a nordeste, a oeste e ao sul
      oval(x, z, 21, -28, 7, 6), trecho(x, z, [[14, -9, 1.4], [18, -17, 1.35], [20, -26, 1.7]]),
      oval(x, z, -23, -16, 5.8, 6.8), trecho(x, z, [[-4.5, -8, 1.4], [-13, -13, 1.35], [-21, -15, 1.7]]),
      oval(x, z, 14, 22, 8, 5.6), trecho(x, z, [[1, 3, 1.4], [6, 12, 1.35], [12, 20, 1.7]]), trecho(x, z, [[-12, -60, 3], [-9, -26, 3], [-2, -16, 3], [-4.5, -8, 3.2], [2, -2, 3.9], [1, 3, 3.4], [-6, 8, 3.2], [-14, 10, 3], [-50, 14, 3]]), trecho(x, z, [[2, -3, 1.4], [8, -8, 1.3], [15, -9, 1.3], [50, -13, 1.5]])) + onda(x, z),
    ext: { x: 31, z0: -41, z1: 33 },
    doca: [1.2, 1.8], dirDoca: [0.55, 1], fundo: 2.0,
    loja: [7.4, 4.4, -0.45], pontes: [[-3.2, -13.2, -0.1], [9.5, -8.2, 1.5], [-7, 8.4, 1.35]], decks: [[21, -37, 1.5708], [-31, -16, 0], [24.5, 22, 3.1416], [-8.8, -7.5, 0.1], [-16.5, 13.8, -1.4]],
  },
  litoral: {
    // mar em cima, areia embaixo; um cabo de areia a leste e duas ilhas, ligados por passarelas
    d: (x, z) => Math.min(2.9 + 1.1 * Math.sin(x * 0.42 + 1.4) + 0.7 * Math.sin(x * 0.17) - z,
      -trecho(x, z, [[25, 10, 5.5], [23, -3, 3.8], [20.5, -14, 3]]), -oval(x, z, -18, -12, 5.6, 4.6), -oval(x, z, 6, -25, 5.2, 4)) + onda(x, z) * 0.6,
    ext: { x: 31, z0: -41, z1: 33 },
    doca: [0.7, -0.1], dirDoca: [0.08, 1], fundo: 5.5, mar: true,
    loja: [4.6, 8.4, -0.3], pontes: [[-18, -2.5, 1.5708], [13.6, -19.6, 0.64]],
    decks: [[-13.5, 4.5, -1.5], [13.5, 5.5, -1.65], [23, -4, 0], [-18, -12, -1.5708], [6, -25, -1.5708]],
  },
};

/** Até onde se anda em cada mapa. */
const EXT = { x: 21, z0: -31, z1: 23 };
export const extensao = (m) => m.ext || EXT;
/** O armazém: onde fica, para que lado olha e a frente do balcão. */
export const armazem = (m) => { const [x, z, a] = m.loja; return { x, z, a, porta: { x: x + Math.sin(a) * 2.5, z: z + Math.cos(a) * 2.5 } }; };
export const doca = (m) => ({ ponta: new THREE.Vector3(m.doca[0], 0.3, m.doca[1]), dir: new THREE.Vector3(m.dirDoca[0], 0, m.dirDoca[1]).normalize() });
/** Comprimento do trapiche: vai da ponta até passar da margem. */
export function comprimentoDoca(m) {
  const { ponta, dir } = doca(m);
  let L = 0;
  while (L < 12 && m.d(ponta.x + dir.x * L, ponta.z + dir.z * L) > -0.9) L += 0.25;
  return L;
}
/** Tudo em que se pisa sobre a água: trapiche, pontes e decks. Cada um é um trecho reto. */
export function passarelas(m) {
  if (m.trechos) return m.trechos;
  const { ponta, dir } = doca(m), L = comprimentoDoca(m);
  const lista = [{ ax: ponta.x - dir.x * 0.5, az: ponta.z - dir.z * 0.5, bx: ponta.x + dir.x * L, bz: ponta.z + dir.z * L, tipo: 'doca' }];
  // ponte: a partir do meio do rio, cresce até firmar nas duas margens
  for (const [x, z, a] of m.pontes) {
    const ux = Math.cos(a), uz = Math.sin(a), ate = (s) => { let r = 0; while (r < 9 && m.d(x + ux * r * s, z + uz * r * s) > -0.9) r += 0.2; return r * s; };
    const i = ate(-1), f = ate(1);
    lista.push({ ax: x + ux * i, az: z + uz * i, bx: x + ux * f, bz: z + uz * f, tipo: 'ponte' });
  }
  // deck: sai da terra e avança até a água ficar funda o bastante
  for (const [x, z, a] of m.decks) {
    const ux = Math.cos(a), uz = Math.sin(a);
    let i = 0, f;
    while (i < 8 && m.d(x + ux * i, z + uz * i) < -0.9) i += 0.2;
    f = i; while (f < i + 5 && m.d(x + ux * f, z + uz * f) < 1.3) f += 0.2;
    lista.push({ ax: x + ux * i, az: z + uz * i, bx: x + ux * f, bz: z + uz * f, tipo: 'deck' });
  }
  return (m.trechos = lista);
}
/** Está em cima (ou a até "folga" da borda) de alguma passarela? */
export function naDoca(m, x, z, folga = 0.25) {
  return passarelas(m).some((t) => {
    const dx = t.bx - t.ax, dz = t.bz - t.az, k = Math.max(0, Math.min(1, ((x - t.ax) * dx + (z - t.az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - t.ax - dx * k, z - t.az - dz * k) < 0.85 + folga;
  });
}
/** Está sobre o trecho reto da tábua (sem a folga das pontas)? Usado para a altura do pé. */
export function sobreTabua(m, x, z, folga = 0) {
  return passarelas(m).some((t) => {
    const dx = t.bx - t.ax, dz = t.bz - t.az, L = Math.hypot(dx, dz), k = ((x - t.ax) * dx + (z - t.az) * dz) / L, s = Math.abs((x - t.ax) * dz - (z - t.az) * dx) / L;
    return k > -0.1 && k < L + 0.1 && s < 0.85 + folga;
  });
}
/** Altura do que há embaixo de um ponto: água, barranco, chão ou tábua. A linha nunca passa abaixo disto. */
export function alturaDe(m, x, z, agua) {
  for (const t of passarelas(m)) { // tábua no meio, corrimão e postes na beira
    const dx = t.bx - t.ax, dz = t.bz - t.az, L = Math.hypot(dx, dz), k = ((x - t.ax) * dx + (z - t.az) * dz) / L, s = Math.abs((x - t.ax) * dz - (z - t.az) * dx) / L;
    if (k > -0.1 && k < L + 0.1 && s < 1.02) return s > 0.72 ? (t.tipo === 'ponte' ? 0.98 : 0.72) : 0.34;
  }
  const d = m.d(x, z); return d > 0 ? agua : d > -0.4 ? agua * (1 + d / 0.4) + 0.03 : 0.05;
}
/** Ponto sorteado dentro da área jogável. */
export function pontoNaAgua(m, minimo = 0.6, perto = null) {
  const cx = perto ? perto.x : 0, cz = perto ? perto.z - 2 : -2;
  for (let i = 0; i < 400; i++) {
    const x = cx - 7 + Math.random() * 14, z = cz - 8 + Math.random() * 14;
    if (m.d(x, z) > minimo && !naDoca(m, x, z)) return new THREE.Vector3(x, 0, z);
  }
  return new THREE.Vector3(-1, 0, -3);
}

const nasPontes = (m) => (m.cachePontes ||= passarelas(m).filter((t) => t.tipo === 'ponte').map((t) => { const dx = t.bx - t.ax, dz = t.bz - t.az, L = Math.hypot(dx, dz); return { t, L, ux: dx / L, uz: dz / L }; }));
/** Coordenadas de um ponto em relação à ponte: ao longo (k) e para o lado (s, com sinal). */
const naRegua = ({ t, ux, uz }, x, z) => [(x - t.ax) * ux + (z - t.az) * uz, (z - t.az) * ux - (x - t.ax) * uz];
export const naPonte = (m, x, z, folga = 0.25) => nasPontes(m).some((p) => { const [k, s] = naRegua(p, x, z); return k > -0.3 && k < p.L + 0.3 && Math.abs(s) < 0.85 + folga; });
const noTabuado = (q, x, z, meia = 0.85) => { const [k, s] = naRegua(q, x, z); return k > -0.3 && k < q.L + 0.3 && Math.abs(s) < meia; };
/** Há corrimão neste ponto (k ao longo, lado -1 ou 1)? Não onde a ponte encosta em terra, nem onde cruza outra: ali é passagem. */
function temCorrimao(m, q, k, lado) {
  const em = (s) => [q.t.ax + q.ux * k - q.uz * s * lado, q.t.az + q.uz * k + q.ux * s * lado];
  if (m.d(...em(1.25)) < -0.4) return false;
  return !nasPontes(m).some((o) => o.t !== q.t && (noTabuado(o, ...em(0.86)) || noTabuado(o, ...em(1.25))));
}
export const corrimaoEm = (m, t, k, lado) => temCorrimao(m, nasPontes(m).find((q) => q.t === t), k, lado);
const naFaixa = (m, x, z) => nasPontes(m).map((q) => [q, ...naRegua(q, x, z)]).filter(([q, k, s]) => k > 0.15 && k < q.L - 0.1 && Math.abs(s) > 0.55 && Math.abs(s) < 1.1);
/** A faixa do corrimão: não se atravessa. */
export const noCorrimao = (m, x, z) => !nasPontes(m).some((q) => noTabuado(q, x, z, 0.55)) && naFaixa(m, x, z).some(([q, k, s]) => temCorrimao(m, q, k, Math.sign(s)));
/** Vão sem corrimão: dá para passar da tábua para a terra ou para a outra ponte. */
export const abertura = (m, x, z) => !noCorrimao(m, x, z) && naFaixa(m, x, z).some(([, , s]) => Math.abs(s) < 0.85 || m.d(x, z) < -0.1);
/** A isca não passa para o outro lado de uma ponte, a não ser lançada de cima dela. */
export const cruzaPonte = (m, de, x, z) => nasPontes(m).some((q) => {
  const [k0, s0] = naRegua(q, de.x, de.z), [k1, s1] = naRegua(q, x, z);
  if (noTabuado(q, de.x, de.z, 0.7) || s0 * s1 >= 0) return false;
  const k = k0 + (k1 - k0) * (s0 / (s0 - s1));
  return k > -0.3 && k < q.L + 0.3;
});
/** A linha que iria atravessar uma ponte mergulha do lado de quem pesca e segue por baixo. Devolve os pontos do desvio, ou null. */
export function mergulho(m, de, ate) {
  for (const q of nasPontes(m)) {
    const [k0, s0] = naRegua(q, de.x, de.z), [k1, s1] = naRegua(q, ate.x, ate.z), emCima = k0 > -0.3 && k0 < q.L + 0.3 && Math.abs(s0) < 0.85;
    const lado = Math.sign(s0) || Math.sign(s1) || 1;
    if (emCima ? Math.abs(s1) >= 1.15 : s1 * lado >= 1.15) continue; // o peixe está à vista, do lado de cá (ou, de cima dela, do outro)
    const t = emCima ? 0 : (s0 - 1.15 * lado) / (s0 - s1), k = emCima ? k1 : k0 + (k1 - k0) * t;
    if (k < 0 || k > q.L || (!emCima && (t < 0 || t > 1))) continue;
    const em = (s) => [q.t.ax + q.ux * k - q.uz * s, q.t.az + q.uz * k + q.ux * s];
    if (m.d(...em(1.15 * lado)) < 0.2) continue; // a linha só mergulha onde há água
    return { agua: em(1.15 * lado), corrimao: emCima ? em(0.88 * lado) : null };
  }
  return null;
}
