# Em avaliação: copas novas (window.__copa: 0 hoje, 1 copa única, 2 em camadas) e cores dos outros mapas e horários (window.__novo).
import sys
D=(sys.argv[1] if len(sys.argv)>1 else '/tmp/fisguei-proto')+'/src/'
def sub(s,a,b,n=1):
    assert a in s,a[:90]; return s.replace(a,b,n)
m=open(D+'mundo.js').read()
m=sub(m,"/** Tufo de capim: lâminas","""const COPA = window.__copa || 0;
/** Copa feita de uma vez: a superfície por fora de vários tufos, com fresta escura entre eles e folhas na borda. Meia bola achatada, sem bolas atravessadas. */
function copada(semente, nT, det, nF, raioT, baixo, larga) {
  let q = semente; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, v = new THREE.Vector3(), T = [];
  for (let i = 0; i < nT; i++) { const y = 1 - ((i + 0.5) / nT) * (1 + baixo), a = i * 2.39996 + r() * 0.7, h = Math.sqrt(Math.max(0, 1 - y * y)), R = raioT * (0.82 + r() * 0.4), k = (1 - R) * (0.94 + r() * 0.14); T.push([new THREE.Vector3(h * Math.cos(a) * k, y * k * (y < 0 ? 0.55 : 1), h * Math.sin(a) * k), R]); }
  const sai = (d) => { let a = 0.42, b = 0.42; for (const [c, R] of T) { const m_ = c.dot(d), e = R * R - c.lengthSq() + m_ * m_; if (e <= 0) continue; const t = m_ + Math.sqrt(e); if (t > a) { b = a; a = t; } else if (t > b) b = t; } const k = a - b; return [a + 0.035 * Math.exp(-k * 14), k]; };
  const cru = new THREE.IcosahedronGeometry(1, det); cru.deleteAttribute('uv'); cru.deleteAttribute('normal'); const g = mergeVertices(cru), p = g.attributes.position, tom = new Float32Array(p.count), dirs = [];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); dirs.push(v.clone()); const [t, k] = sai(v), f = Math.min(1, k / 0.16), chato = v.y < 0 ? 0.62 : 1; tom[i] = (0.66 + 0.40 * (v.y * 0.5 + 0.5)) * (0.70 + 0.36 * f * f * (3 - 2 * f)) + 0.10 * Math.max(0, t - 0.85); tom[i] *= 0.72; p.setXYZ(i, v.x * t * 0.92, v.y * t * chato * 0.92, v.z * t * 0.92); }
  g.computeVertexNormals(); const nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(nn, i).lerp(dirs[i], 0.35).normalize(); nn.setXYZ(i, v.x, v.y, v.z); } g.setAttribute('tom', new THREE.BufferAttribute(tom, 1));
  // folhas em telha: nascem viradas para fora e para baixo, uma por cima da outra, escuras no pé e claras na ponta
  const pos = [], nor = [], cor = [], idx = [], X = new THREE.Vector3(), Y = new THREE.Vector3(), CIMA_ = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < nF; i++) { const y = 1 - (i + 0.3) / nF * (1.30 + baixo * 0.2), a = i * 2.39996 + r() * 0.5, h = Math.sqrt(Math.max(0, 1 - y * y)), n = new THREE.Vector3(h * Math.cos(a), y, h * Math.sin(a)), [t, k] = sai(n), o = n.clone().multiplyScalar(t * 0.93); if (y < 0) o.y *= 0.62;
    X.crossVectors(CIMA_, n); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); Y.crossVectors(n, X).multiplyScalar(-1).normalize(); if (Y.y > 0) Y.multiplyScalar(-1); // Y desce pela copa
    const g_ = (r() - 0.5) * (y > 0.8 ? 6.28 : 1.5), d = Y.clone().multiplyScalar(Math.cos(g_)).addScaledVector(X, Math.sin(g_)), l = new THREE.Vector3().crossVectors(n, d).normalize(), c_ = larga * (0.82 + r() * 0.42), w = c_ * 0.40, luz = (0.70 + 0.42 * (y * 0.5 + 0.5)) * (0.80 + Math.min(0.2, k) * 1.2) * (0.80 + r() * 0.36), b0 = pos.length / 3;
    for (const [u, z, e, q_] of [[0, 0, 0, 0.42], [0.36, 0.86, 0.07, 0.74], [0.36, -0.86, 0.07, 0.68], [0.80, 0.74, 0.13, 1.06], [0.80, -0.74, 0.13, 0.98], [1.02, 0, 0.12, 1.16]]) { const m_ = o.clone().addScaledVector(d, u * c_).addScaledVector(l, z * w).addScaledVector(n, e * c_ * 1.5); pos.push(m_.x, m_.y, m_.z); const nn_ = n.clone().addScaledVector(X, (g_ * 0.18)).addScaledVector(l, z * 0.35).addScaledVector(d, u * 0.25).normalize(); nor.push(nn_.x, nn_.y, nn_.z); cor.push(luz * q_); }
    idx.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2, b0 + 2, b0 + 3, b0 + 4, b0 + 3, b0 + 5, b0 + 4); }
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); f.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); f.setAttribute('tom', new THREE.Float32BufferAttribute(cor, 1)); f.setIndex(idx); return [g, f];
}
if (COPA) { G.florUnica = [7, 131, 977].map((s) => copada(s, 11, 2, 270, 0.48, 0.45, 0.29)); G.florAndar = [19, 311, 1201].map((s) => copada(s, 7, 2, 105, 0.55, 0.25, 0.42)); G.copaUnica = [7, 131, 977].map((s) => copada(s, 9, 2, 165, 0.52, 0.45, 0.40)); G.copaAndar = [19, 311, 1201].map((s) => copada(s, 7, 2, 74, 0.55, 0.25, 0.52)); G.copaLonge = [29, 401].map((s) => mergeGeometries(copada(s, 7, 1, 42, 0.52, 0.4, 0.62))); }
/** Tufo de capim: lâminas""")
m=sub(m,"  const haste = (a, b, r1,","""  /** Copa nova no lugar das bolas. gasta: sorteios que as bolas usavam, para o mapa continuar igual. */
  const copa_ = (folhas, p, sx, sy, sz, gasta) => { let h = 0; for (let i = 0; i < gasta; i++) h = rnd();
    const poe = ([massa, folha], hex, c, x, y, z, g) => { const giro = E(0, g, 0), t = V(x, y, z); add(massa, hex, c, giro, t); const q = quieta; quieta = true; add(folha, hex, c, giro, t); quieta = q; }, hex = folhas[Math.floor(h * 97) % folhas.length], i = Math.floor(h * 1013) % 3, k_ = new THREE.Color(hex), flor_ = k_.r > k_.g * 1.05, U_ = flor_ ? G.florUnica : G.copaUnica, A_ = flor_ ? G.florAndar : G.copaAndar;
    if (COPA === 1) return poe(U_[i], hex, p, sx, sy, sz, h * 40);
    const g = h * 40; poe(A_[i], hex, p.clone().add(V(Math.cos(g) * sx * 0.46, -sy * 0.30, Math.sin(g) * sz * 0.46)), sx * 0.74, sy * 0.56, sz * 0.74, g); poe(A_[(i + 1) % 3], hex, p.clone().add(V(-Math.cos(g) * sx * 0.56, sy * 0.02, -Math.sin(g) * sz * 0.56)), sx * 0.62, sy * 0.50, sz * 0.62, g + 2); poe(A_[(i + 2) % 3], hex, p.clone().add(V(Math.sin(g) * sx * 0.12, sy * 0.52, -Math.cos(g) * sz * 0.12)), sx * 0.60, sy * 0.52, sz * 0.60, g + 4); };
  const haste = (a, b, r1,""")
m=sub(m,"    bolas.forEach(([a, b, c, r], i) => folhas_(","    if (COPA) copa_(folhas, V(x, 2.38 * s, z), 1.55 * s, 1.32 * s, 1.5 * s, 12); else bolas.forEach(([a, b, c, r], i) => folhas_(")
t="for (const [a, b, c] of [[-0.6, 2.0, 0], [0.35, 2.15, 0.3], [-0.1, 2.45, -0.3]]) folhas_(um(folhas)"
assert m.count(t)==2
m=m.replace(t,"if (COPA) copa_(folhas, V(x - 0.1 * s, 2.16 * s, z), 1.4 * s, 0.85 * s, 1.2 * s, 12); else "+t)
m=sub(m,"        folhas_(flores[0], V(x + a * s","        if (COPA) { if (a === -0.9) copa_([flores[0]], V(x + 0.08 * s, 2.72 * s, z + 0.15 * s), 1.65 * s, 1.12 * s, 1.5 * s, 3); else for (let i = 0; i < 3; i++) rnd(); } else folhas_(flores[0], V(x + a * s")
m=sub(m,"      for (let i = 0; i < 7; i++) folhas_(um(['#2f6b35'","      if (COPA) copa_(['#2f6b35', '#3b7c3d', '#285c30'], V(x, 3.75 * s, z), 2.35 * s, 1.15 * s, 2.05 * s, 63); else for (let i = 0; i < 7; i++) folhas_(um(['#2f6b35'")
m=sub(m,"    for (const [i, j, k, r_] of [[0, 2.2, 0, 1.15]","    if (COPA) { let h = 0; for (let i = 0; i < 6; i++) h = rnd(); add(G.copaLonge[h > 0.5 ? 1 : 0], c, V(a, 2.1 * s, b), E(0, h * 40, 0), V(1.55 * s, 1.25 * s, 1.5 * s)); } else for (const [i, j, k, r_] of [[0, 2.2, 0, 1.15]")
open(D+'mundo.js','w').write(m)

t=open(D+'tons.js').read()
t=sub(t,"\n};\n/** Força da sombra","""
};
const DIA = { s: [0.90, 0.97, 1.14], l: [1.03, 1.00, 0.97], con: 1.10, sat: 1.04, sobe: 0, verde: 0, forca: 1, luz: ['#cfe2ff', '#86835a', 1.7, '#ffe9c4', 3.05, null] };
if (window.__novo) Object.assign(TONS, {
  jauru_dia: DIA,
  lago_dia: { ...DIA, s: [0.88, 1.0, 1.12] },
  lago_tarde: { ...TARDE, forca: 0.6, s: [0.94, 0.90, 1.24], luz: ['#c3bdf2', '#7d7566', 1.6, '#ffae78', 3.6, '#ffeae4'] },
  lago_noite: { ...NOITE, s: [0.80, 0.93, 1.10], sat: 0.90 },
  pantanal_dia: { ...DIA, s: [0.94, 0.95, 1.10], l: [1.05, 1.01, 0.93], luz: ['#d6e2f4', '#8f8350', 1.7, '#ffe3ae', 3.15, null] },
  pantanal_tarde: { ...TARDE, forca: 0.7, s: [0.98, 0.88, 1.18], l: [1.07, 0.99, 0.92], luz: ['#cdbcec', '#84705e', 1.55, '#ffa45c', 3.9, '#ffe9dc'] },
  pantanal_noite: { ...NOITE, s: [0.82, 0.86, 1.22] },
  litoral_dia: { ...DIA, s: [0.84, 0.98, 1.16], l: [1.02, 1.00, 0.98], luz: ['#c8e4ff', '#a0946e', 1.7, '#fff0d2', 3.1, null] },
  litoral_tarde: { ...TARDE, forca: 0.7, verde: 0, s: [0.92, 0.90, 1.20], luz: ['#c6b8f0', '#8a7468', 1.55, '#ffa66a', 3.7, '#ffe6da'] },
  litoral_noite: { ...NOITE, s: [0.80, 0.98, 1.04], sat: 0.84, sobe: 0.0 },
  amazonia_dia: { ...TONS.amazonia_dia_chuva, sobe: 0.03, luz: ['#d6ecff', '#857a4c', 1.95, '#ffe4b4', 3.3, null] },
  amazonia_tarde: { ...TARDE, forca: 1, s: [1.0, 0.95, 1.08], l: [1.07, 1.01, 0.93], con: 1.12, sat: 0.98, sobe: 0.06, verde: 0, luz: ['#d2cdf0', '#8a7050', 2.1, '#ffb36c', 4.2, '#fff0e2'], agua: ['#e0b9a4', '#8f9db4', '#7a5836', '#3a3c40'] },
  amazonia_noite: { ...NOITE, s: [0.80, 0.95, 1.14], sobe: 0.035, luz: ['#8fb0ea', '#33446a', 2.0, '#b4ccff', 2.1, '#a9bdf0'], agua: ['#6f92c8', '#3b5c98', '#3f4a50', '#1d3440'] },
});
/** Força da sombra""")
t=sub(t,"export const SOMBRA = { jauru: 0.65, amazonia: 1 };","export const SOMBRA = window.__velho ? {} : window.__novo ? { jauru: 0.65, amazonia: 1, lago: 0.8, pantanal: 0.8, litoral: 0.8 } : { jauru: 0.65, amazonia: 1 };\nif (window.__velho) for (const k of Object.keys(TONS)) if (k !== 'jauru_tarde') delete TONS[k];")
open(D+'tons.js','w').write(t)
