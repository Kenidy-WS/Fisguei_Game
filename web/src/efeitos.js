import * as THREE from 'three';
import { NIVEL_AGUA } from './mundo.js';
import { pontoNaAgua } from './mapas.js';

/** Sombras de peixes que nadam no lago. */
export function criarSombras(cena, inicial, perto) {
  const forma = new THREE.Shape();
  forma.moveTo(0.55, 0);
  forma.bezierCurveTo(0.4, 0.22, -0.05, 0.2, -0.32, 0.04);
  forma.lineTo(-0.56, 0.18); forma.lineTo(-0.48, 0); forma.lineTo(-0.56, -0.18); forma.lineTo(-0.32, -0.04);
  forma.bezierCurveTo(-0.05, -0.2, 0.4, -0.22, 0.55, 0);
  const geo = new THREE.ShapeGeometry(forma, 8);
  geo.rotateX(-Math.PI / 2);
  let mapa = inicial;
  const ponto = () => pontoNaAgua(mapa, 0.7, perto);
  // pequena, média ou grande: o tamanho diz que peixe está ali
  const TAM = [0.58, 0.95, 1.5], sorteia = () => { const r = Math.random(); return r < 0.52 ? 0 : r < 0.87 ? 1 : 2; };
  const porte = (f, c = sorteia()) => { f.c = c; f.s = TAM[c] * (0.92 + Math.random() * 0.16); f.m.material.opacity = 0.32 + c * 0.07; };
  const lista = Array.from({ length: 7 }, (_, i) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#0b2f3d', transparent: true, opacity: 0.38, depthWrite: false }));
    m.position.copy(ponto()).setY(NIVEL_AGUA + 0.012);
    cena.add(m);
    const f = { m, destino: ponto(), v: 0.35 + Math.random() * 0.4, ang: Math.random() * 6 }; porte(f, [0, 1, 0, 2, 1, 0, 0][i]);
    return f;
  });
  let atraido = null;
  return {
    /** Sombra perto do ponto: { c: porte, d: distância }, ou null. */
    perto(p, raio = 1.7) {
      let m = null; for (const f of lista) { const d = Math.hypot(f.m.position.x - p.x, f.m.position.z - p.z); if (d < raio && (!m || d < m.d)) m = { c: f.c, d, f }; }
      return m;
    },
    /** A isca caiu em cima: ela dispara para longe. */
    assustar(s) { s.f.destino = ponto(); s.f.v = 3; },
    /** O peixe da sombra foi pego: outro aparece em outro lugar. */
    trocar() { if (atraido) { atraido.m.position.copy(ponto()).setY(NIVEL_AGUA + 0.012); atraido.destino = ponto(); atraido.m.visible = true; porte(atraido); atraido = null; } },
    seguir(alvo) { if (atraido) atraido.alvo.copy(alvo); },
    atrair(alvo) {
      atraido = lista.reduce((a, b) => (a.m.position.distanceTo(alvo) < b.m.position.distanceTo(alvo) ? a : b));
      atraido.alvo = alvo.clone();
      // arremesso longe: um peixe daquele lado se interessa
      if (atraido.m.position.distanceTo(alvo) > 4.5) for (let i = 0; i < 60; i++) {
        const a = Math.random() * 6.283, x = alvo.x + Math.cos(a) * 3.2, z = alvo.z + Math.sin(a) * 3.2;
        if (mapa.d(x, z) > 0.4) { atraido.m.position.set(x, NIVEL_AGUA + 0.012, z); break; }
      }
    },
    mudarMapa(novo) {
      mapa = novo; atraido = null;
      for (const f of lista) { f.m.position.copy(ponto()).setY(NIVEL_AGUA + 0.012); f.destino = ponto(); f.m.visible = true; }
    },
    soltar() { if (atraido) { atraido.destino = ponto(); atraido.v = 1.6; atraido = null; } },
    esconder(v) { if (atraido) atraido.m.visible = !v; },
    tamanho(k) { if (atraido) atraido.m.scale.setScalar(k); },
    animar(t, dt) {
      for (const f of lista) {
        const preso = f === atraido;
        if (!preso && perto && f.m.position.distanceTo(perto) > 17) { f.m.position.copy(ponto()).setY(NIVEL_AGUA + 0.012); f.destino = ponto(); }
        const d = (preso ? f.alvo : f.destino).clone().sub(f.m.position).setY(0);
        const dist = d.length();
        if (preso && dist < 0.62) continue;
        if (!preso && dist < 0.3) { f.destino = ponto(); f.v = 0.35 + Math.random() * 0.4; continue; }
        const quer = Math.atan2(-d.z, d.x);
        f.ang += Math.atan2(Math.sin(quer - f.ang), Math.cos(quer - f.ang)) * Math.min(1, dt * 2.5);
        const passo = (preso ? 1.4 : f.v) * dt;
        if (!preso && mapa.d(f.m.position.x + Math.cos(f.ang) * 0.6, f.m.position.z - Math.sin(f.ang) * 0.6) < 0.2) f.destino = ponto();
        f.m.position.x += Math.cos(f.ang) * passo; f.m.position.z -= Math.sin(f.ang) * passo;
        f.m.rotation.y = f.ang + Math.sin(t * 7 * f.v + f.s * 9) * 0.12;
        if (!preso) f.m.scale.setScalar(f.s);
      }
    },
  };
}

/** Respingos, ondas circulares e brilhos. */
export function criarParticulas(cena) {
  const vivas = [];
  const anel = new THREE.RingGeometry(0.86, 1, 36); anel.rotateX(-Math.PI / 2);
  const gota = new THREE.SphereGeometry(0.042, 8, 6);
  const novo = (geo, cor, pos, dados) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: cor, transparent: true, depthWrite: false }));
    m.position.copy(pos); cena.add(m); vivas.push({ m, idade: 0, ...dados });
  };
  return {
    onda(p, tam = 0.9, vida = 1.1) { novo(anel, '#eafffb', p.clone().setY(NIVEL_AGUA + 0.02), { vida, tipo: 'anel', tam }); },
    respingo(p, n = 14, forca = 1, cor = '#e8fbff') {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, r = Math.random() * 1.3 * forca;
        novo(gota, cor, p, { vida: 0.7, tipo: 'gota', v: new THREE.Vector3(Math.cos(a) * r, 1.5 + Math.random() * 2.4 * forca, Math.sin(a) * r) });
      }
    },
    animar(dt) {
      for (let i = vivas.length - 1; i >= 0; i--) {
        const o = vivas[i]; o.idade += dt;
        const k = o.idade / o.vida;
        if (k >= 1) { cena.remove(o.m); o.m.material.dispose(); vivas.splice(i, 1); continue; }
        if (o.tipo === 'anel') { o.m.scale.setScalar(0.12 + k * o.tam); o.m.material.opacity = (1 - k) * 0.75; }
        else { o.v.y -= 9 * dt; o.m.position.addScaledVector(o.v, dt); o.m.scale.setScalar(1 - k * 0.6); o.m.material.opacity = 0.9 * (1 - k * k); }
      }
    },
  };
}
