import { extensao, armazem } from './mapas.js';
import { RANCHO } from './rancho.js';

// Mapa da região: o cenário visto de cima. A foto é feita uma vez; andar só desliza a folha, então o mapinha acompanha quadro a quadro sem pesar.
const K = 9, SOBRA = 14; // pontos por unidade; e quanto de mata aparece em volta, para nunca mostrar a borda
/** Lugares com nome, escritos só no mapa ampliado. */
const LUGARES = (id, m) => { const a = armazem(m); return [['Armazém', a.x, a.z], ...(id === 'jauru' ? [['Recanto do<br>Guerreiro', RANCHO.x, RANCHO.z + 0.2]] : [])]; };

export function criarMapinha({ mundo, foto, regiao, mapa, pe, rumo, cardume, locais = () => [], vistas }) {
  const feito = {};
  function base() {
    if (feito.id === regiao() && feito.grupo === mundo.trilhas) return feito.c;
    const m = mapa(), E = extensao(m), x0 = -E.x - SOBRA, z0 = E.z0 - SOBRA, c = foto(x0, z0, (E.x + SOBRA) * 2, E.z1 - E.z0 + SOBRA * 2, K);
    Object.assign(feito, { id: regiao(), grupo: mundo.trilhas, c, x0, z0, W: c.width, H: c.height }); return c;
  }
  const elem = (cls) => { const d = document.createElement('i'); d.className = cls; return d; };
  /** Põe o mapa dentro de "caixa". escala: pontos de tela por unidade do jogo. Arrasta sempre; amplia se "zoom". */
  function montar(caixa, { escala = 3, zoom = false, toque, volta = 0 }) {
    const nomes = [], marcas = [], c = document.createElement('canvas'), folha = document.createElement('div'), eu = elem('eu'), loja = elem('loja'), car = elem('cardume'); folha.className = 'folhaMapa'; car.innerHTML = '<b></b><b></b><b></b>'; const pontos = Array.from({ length: 7 }, () => elem('vista')); folha.append(c, loja, car, ...pontos, eu); caixa.replaceChildren(folha);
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
      P(loja, a.x, a.z); const L = locais(); if (marcas.length !== L.length || marcas.de !== L) { for (const o of marcas.splice(0)) o.remove(); for (const q of L) { const o = elem('local'); o.dataset.tipo = q.tipo; folha.append(o); marcas.push(o); } marcas.de = L; } L.forEach((q, i) => { P(marcas[i], q.x, q.z, zoom ? 1 : 0.7); if (zoom) marcas[i].innerHTML = `<span>${q.nome}</span>`; }); if (zoom) { if (!nomes.length) for (const [t] of LUGARES(regiao(), mapa())) { const o = elem('rot'); o.innerHTML = `<span>${t}</span>`; folha.append(o); nomes.push(o); } LUGARES(regiao(), mapa()).forEach(([, x, z], i) => P(nomes[i], x, z)); } P(eu, pe.x, pe.z); eu.style.transform += ` rotate(${-rumo()}rad)`; car.style.display = cardume.restam ? '' : 'none'; if (cardume.restam) P(car, cardume.p.x, cardume.p.z); const vs = vistas(); pontos.forEach((o, i) => { const v = vs[i]; o.style.display = v ? '' : 'none'; if (v) P(o, v[0], v[1], (volta ? 0.55 : 0.8) + v[2] * 0.3); });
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
  return { montar, preparar() { base(); }, esquecer() { feito.id = null; } };
}
