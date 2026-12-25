import * as THREE from 'three';
import { extensao, passarelas, armazem } from './mapas.js';

// Mapa da região. O desenho é feito uma vez; andar só desliza a folha, então o mapinha acompanha quadro a quadro sem pesar.
const K = 4, SOBRA = 14; // pontos por unidade; e quanto de mata aparece em volta, para nunca mostrar a borda
const CORES = { lago: ['#9cc65c', '#e3cb92', '#5fc0bd', '#2a7f8d', '#5c9442'], jauru: ['#a9bb58', '#e8cb8c', '#a3b77c', '#4f7448', '#6f8c3c'], pantanal: ['#b0bf62', '#d3ba86', '#86b58a', '#3a6f5a', '#7c9440'], amazonia: ['#5b9850', '#b28a5a', '#8a6638', '#3f2b18', '#2f6b35'], litoral: ['#f3dfa8', '#ecd59a', '#58c4d6', '#1668a8', '#5c9c4a'] };

export function criarMapinha({ mundo, regiao, mapa, pe, rumo, cardume, vistas }) {
  const feito = {};
  function base() {
    if (feito.id === regiao() && feito.grupo === mundo.trilhas) return feito.c;
    const m = mapa(), E = extensao(m), x0 = -E.x - SOBRA, z0 = E.z0 - SOBRA, W = (E.x + SOBRA) * 2 * K, H = (E.z1 - E.z0 + SOBRA * 2) * K, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), im = x.createImageData(W, H), D = im.data, rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, [T, S, R, F, M] = CORES[regiao()].map(rgb), mar = m.mar;
    for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o += 4) {
      const a = i / K + x0, b = j / K + z0, d = mundo.dist(a, b), fora = Math.max(0, Math.abs(a) - E.x, E.z0 - b, b - E.z1), g = ((i * 7 + j * 13) % 11) / 11;
      let q; if (d > 0) { const f = Math.min(1, d / m.fundo), k = f > 0.95 ? 1 : f * 0.75; q = [R[0] + (F[0] - R[0]) * k, R[1] + (F[1] - R[1]) * k, R[2] + (F[2] - R[2]) * k]; if (d < 0.3) q = q.map((v) => v + (255 - v) * 0.45); } else if (d > -0.6) q = S; else { const e = Math.min(1, fora / 2.5); q = [0, 1, 2].map((n) => (T[n] + (M[n] - T[n]) * e) * (0.97 + 0.05 * g)); }
      D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; D[o + 3] = 255;
    }
    x.putImageData(im, 0, 0); const P = (a, b) => [(a - x0) * K, (b - z0) * K];
    // copas da mata em volta e algumas soltas
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    if (!mar) for (let i = 0; i < 900; i++) { const a = x0 + r() * W / K, b = z0 + r() * H / K, fora = Math.max(Math.abs(a) - E.x, E.z0 - b, b - E.z1); if (mundo.dist(a, b) > -1.6 || (fora < 0 && r() > 0.12)) continue; const [i_, j_] = P(a, b), q = 5 + r() * 4; x.fillStyle = `rgb(${M.map((v) => v * 0.78)})`; x.beginPath(); x.arc(i_ + 1, j_ + 1.6, q, 0, 7); x.fill(); x.fillStyle = `rgb(${M.map((v) => v * (0.98 + r() * 0.16))})`; x.beginPath(); x.arc(i_, j_, q, 0, 7); x.fill(); }
    x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#dcbb82'; x.lineWidth = 3.2; for (const t of mundo.trilhas) { x.beginPath(); t.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...P(...q))); x.stroke(); }
    for (const [cor, w] of [['#5b3820', 8.5], ['#c08a55', 5]]) { x.strokeStyle = cor; x.lineWidth = w; for (const t of passarelas(m)) { x.beginPath(); x.moveTo(...P(t.ax, t.az)); x.lineTo(...P(t.bx, t.bz)); x.stroke(); } }
    Object.assign(feito, { id: regiao(), grupo: mundo.trilhas, c, x0, z0, W, H }); return c;
  }
  const elem = (cls) => { const d = document.createElement('i'); d.className = cls; return d; };
  /** Põe o mapa dentro de "caixa". escala: pontos de tela por unidade do jogo. Arrasta sempre; amplia se "zoom". */
  function montar(caixa, { escala = 3, zoom = false, toque, volta = 0 }) {
    const c = document.createElement('canvas'), folha = document.createElement('div'), eu = elem('eu'), loja = elem('loja'), car = elem('cardume'); folha.className = 'folhaMapa'; car.innerHTML = '<b></b><b></b><b></b>'; const pontos = Array.from({ length: 7 }, () => elem('vista')); folha.append(c, loja, car, ...pontos, eu); caixa.replaceChildren(folha);
    let e = escala, ox = 0, oz = 0, desenhado = null, larg = 0, alt = 0, solto = 1e9, ultimo = '', dedos = new Map(), andou = 0, vivo = true;
    function refazer() { const b = base(); if (desenhado !== feito.grupo) { desenhado = feito.grupo; c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); } }
    const limita = () => { const E = extensao(mapa()), mx = Math.max(0, E.x + 4 - larg / 2 / e), a = pe.x + ox, b = pe.z + oz, z0 = E.z0 - 4 + alt / 2 / e, z1 = E.z1 + 4 - alt / 2 / e; if (!volta) { ox = Math.max(-mx, Math.min(mx, a)) - pe.x; oz = (z0 < z1 ? Math.max(z0, Math.min(z1, b)) : (E.z0 + E.z1) / 2) - pe.z; } else { ox = Math.max(-26, Math.min(26, ox)); oz = Math.max(-26, Math.min(26, oz)); ox = Math.max(-E.x - pe.x, Math.min(E.x - pe.x, ox)); oz = Math.max(E.z0 - pe.z, Math.min(E.z1 - pe.z, oz)); } };
    function seguir(dt = 0) {
      if (!vivo) return; if (!larg) { larg = caixa.clientWidth; alt = caixa.clientHeight; if (!larg) return; } refazer();
      if (volta && !dedos.size && (ox || oz)) { solto += dt; if (solto > volta) { const k = Math.exp(-dt * 6); ox *= k; oz *= k; if (Math.hypot(ox, oz) < 0.05) ox = oz = 0; } }
      limita();
      const x = larg / 2 - (pe.x + ox - feito.x0) * e, y = alt / 2 - (pe.z + oz - feito.z0) * e, q = `${x.toFixed(1)},${y.toFixed(1)},${e.toFixed(3)},${rumo().toFixed(2)},${cardume.restam ? cardume.p.x.toFixed(1) : ''},${vistas().map((v) => v[0].toFixed(1))}`; if (q === ultimo) return; ultimo = q;
      folha.style.transform = `translate3d(${x}px,${y}px,0) scale(${e / K})`;
      const P = (o, a, b, s = 1) => { o.style.transform = `translate(${(a - feito.x0) * K}px,${(b - feito.z0) * K}px) scale(${(K / e) * s})`; }, a = armazem(mapa());
      P(loja, a.x, a.z); P(eu, pe.x, pe.z); eu.style.transform += ` rotate(${-rumo()}rad)`; car.style.display = cardume.restam ? '' : 'none'; if (cardume.restam) P(car, cardume.p.x, cardume.p.z); const vs = vistas(); pontos.forEach((o, i) => { const v = vs[i]; o.style.display = v ? '' : 'none'; if (v) P(o, v[0], v[1], (volta ? 0.55 : 0.8) + v[2] * 0.3); });
    }
    const dist = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    caixa.onpointerdown = (v) => { if (!dedos.size) andou = 0; dedos.set(v.pointerId, [v.clientX, v.clientY]); try { caixa.setPointerCapture(v.pointerId); } catch { /* dedo já saiu */ } solto = 0; };
    caixa.onpointermove = (v) => {
      const d = dedos.get(v.pointerId); if (!d) return; const antes = dedos.size > 1 ? dist() : 0, dx = v.clientX - d[0], dy = v.clientY - d[1]; andou += Math.hypot(dx, dy); d[0] = v.clientX; d[1] = v.clientY;
      if (antes && zoom) e = Math.max(larg / (extensao(mapa()).x * 2 + 8), Math.min(18, (e * dist()) / antes)); if (andou > 6) { ox -= dx / e / dedos.size; oz -= dy / e / dedos.size; } seguir();
    };
    caixa.onpointerup = caixa.onpointercancel = (v) => { const tinha = dedos.delete(v.pointerId); solto = 0; if (tinha && !dedos.size && andou <= 6 && v.type === 'pointerup') { const b = caixa.getBoundingClientRect(); toque(pe.x + ox + (v.clientX - b.left - larg / 2) / e, pe.z + oz + (v.clientY - b.top - alt / 2) / e); } };
    return { seguir, centrar() { ox = oz = 0; seguir(); }, zoom(k) { e = Math.max(larg / (extensao(mapa()).x * 2 + 8), Math.min(18, e * k)); seguir(); }, sair() { vivo = false; } };
  }
  return { montar, esquecer() { feito.id = null; } };
}
