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
  let mapa = inicial, nitido = false;
  const ponto = () => pontoNaAgua(mapa, 0.7, perto);
  // pequena, média ou grande: o tamanho diz que peixe está ali
  const TAM = [0.58, 0.95, 1.5], sorteia = () => { const r = Math.random(); return r < 0.52 ? 0 : r < 0.87 ? 1 : 2; };
  const porte = (f, c = sorteia()) => { f.c = c; f.s = TAM[c] * (0.92 + Math.random() * 0.16); f.m.material.opacity = nitido ? 0.66 : 0.32 + c * 0.07; };
  const lista = Array.from({ length: 7 }, (_, i) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#0b2f3d', transparent: true, opacity: 0.38, depthWrite: false }));
    m.position.copy(ponto()).setY(NIVEL_AGUA + 0.012);
    cena.add(m);
    const f = { m, destino: ponto(), v: 0.35 + Math.random() * 0.4, ang: Math.random() * 6 }; porte(f, [0, 1, 0, 2, 1, 0, 0][i]);
    return f;
  });
  let atraido = null;
  return {
    /** Óculos polarizado: sem o reflexo, as sombras saltam aos olhos. */
    nitidez(v) { if (v === nitido) return; nitido = v; for (const f of lista) { f.m.material.opacity = v ? 0.66 : 0.32 + f.c * 0.07; f.m.material.color.set(v ? '#06222e' : '#0b2f3d'); } },
    onde: () => lista.map((f) => [f.m.position.x, f.m.position.z, f.c]),
    /** Sombra perto do ponto: { c: porte, d: distância }, ou null. */
    perto(p, raio = 1.7) {
      let m = null; for (const f of lista) { const d = Math.hypot(f.m.position.x - p.x, f.m.position.z - p.z); if (d < raio && (!m || d < m.d)) m = { c: f.c, d, f }; }
      return m;
    },
    /** A isca caiu em cima: ela dispara para longe. */
    assustar(s) { s.f.destino = ponto(); s.f.v = 3; },
    /** O peixe da sombra foi pego: outro aparece em outro lugar. */
    trocar() { if (atraido) { atraido.m.position.copy(ponto()).setY(NIVEL_AGUA + 0.012); atraido.destino = ponto(); atraido.m.visible = true; porte(atraido); atraido = null; } },
    /** O peixe avalia a isca: longe, rodeia; interessado, encosta. k de 0 a 1. */
    rodear(alvo, k, provando, t) {
      if (!atraido) return;
      const r = provando ? 0.15 : 0.35 + Math.max(0, 1 - k) * 1.9, a = t * (0.55 + k * 0.5) + atraido.s * 7, x = alvo.x + Math.cos(a) * r, z = alvo.z + Math.sin(a) * r;
      atraido.roda = r > 0.7; if (mapa.d(x, z) > 0.25) atraido.alvo.set(x, NIVEL_AGUA, z); else atraido.alvo.copy(alvo);
    },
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
        if (preso && dist < (f.roda ? 0.12 : 0.62)) continue;
        if (!preso && dist < 0.3) { f.destino = ponto(); f.v = 0.35 + Math.random() * 0.4; continue; }
        const quer = Math.atan2(-d.z, d.x);
        f.ang += Math.atan2(Math.sin(quer - f.ang), Math.cos(quer - f.ang)) * Math.min(1, dt * 2.5);
        const passo = (preso ? (dist > 2.6 ? 2 : 1.25) : f.v) * dt;
        if (!preso && mapa.d(f.m.position.x + Math.cos(f.ang) * 0.6, f.m.position.z - Math.sin(f.ang) * 0.6) < 0.2) f.destino = ponto();
        f.m.position.x += Math.cos(f.ang) * passo; f.m.position.z -= Math.sin(f.ang) * passo;
        f.m.rotation.y = f.ang + Math.sin(t * 7 * f.v + f.s * 9) * 0.12;
        if (!preso) f.m.scale.setScalar(f.s);
      }
    },
  };
}

/** Respingos, ondas circulares e brilhos. Peças reaproveitadas: criar e jogar fora a cada gota fazia o jogo engasgar. */
export function criarParticulas(cena) {
  const N = 90, gotas = [], aneis = [], m4 = new THREE.Matrix4(), some = new THREE.Matrix4().makeScale(0, 0, 0), cor = new THREE.Color();
  const nuvem = new THREE.InstancedMesh(new THREE.SphereGeometry(0.042, 7, 5), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9, depthWrite: false }), N);
  nuvem.frustumCulled = false; for (let i = 0; i < N; i++) { nuvem.setMatrixAt(i, some); nuvem.setColorAt(i, cor.set('#e8fbff')); gotas.push({ vida: 0, idade: 1, p: new THREE.Vector3(), v: new THREE.Vector3() }); } cena.add(nuvem);
  const forma = new THREE.RingGeometry(0.86, 1, 36).rotateX(-Math.PI / 2);
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(forma, new THREE.MeshBasicMaterial({ color: '#eafffb', transparent: true, depthWrite: false })); m.visible = false; cena.add(m); aneis.push({ m, idade: 1, vida: 0, tam: 1 }); }
  let ig = 0, ia = 0, vivas = 0;
  return {
    onda(p, tam = 0.9, vida = 1.1) { const o = aneis[ia++ % aneis.length]; o.m.position.set(p.x, NIVEL_AGUA + 0.02, p.z); o.idade = 0; o.vida = vida; o.tam = tam; },
    /** Gota que escorre e cai. */
    pinga(p) { const k = ig++ % N, o = gotas[k]; o.p.copy(p); o.v.set((Math.random() - 0.5) * 0.15, 0, (Math.random() - 0.5) * 0.15); o.idade = 0; o.vida = 0.62; nuvem.setColorAt(k, cor.set('#e8fbff')); nuvem.instanceColor.needsUpdate = true; vivas = 1; },
    respingo(p, n = 14, forca = 1, hex = '#e8fbff') {
      for (let i = 0; i < n; i++) { const k = ig++ % N, o = gotas[k], a = Math.random() * 6.283, r = Math.random() * 1.3 * forca; o.p.copy(p); o.v.set(Math.cos(a) * r, 1.5 + Math.random() * 2.4 * forca, Math.sin(a) * r); o.idade = 0; o.vida = 0.7; nuvem.setColorAt(k, cor.set(hex)); }
      nuvem.instanceColor.needsUpdate = true; vivas = 1;
    },
    animar(dt) {
      if (vivas) {
        vivas = 0;
        gotas.forEach((o, i) => {
          if (o.idade >= o.vida) return; o.idade += dt; if (o.idade >= o.vida) { nuvem.setMatrixAt(i, some); return; }
          vivas++; o.v.y -= 9 * dt; o.p.addScaledVector(o.v, dt); const k = o.idade / o.vida, e = (1 - k * 0.6) * (1 - k ** 6); nuvem.setMatrixAt(i, m4.makeScale(e, e, e).setPosition(o.p));
        });
        nuvem.instanceMatrix.needsUpdate = true;
      }
      for (const o of aneis) { if (o.idade < o.vida) o.idade += dt; const k = o.idade / (o.vida || 1); if (!(o.m.visible = k < 1)) continue; o.m.scale.setScalar(0.12 + k * o.tam); o.m.material.opacity = (1 - k) * 0.75; }
    },
  };
}

/** Chuva: traços que caem em volta do ponto olhado, todos na placa de vídeo. */
export function criarChuva(cena) {
  const N = 420, pos = new Float32Array(N * 6), fim = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); pos.set([x, y, z, x, y, z], i * 6); fim.set([0, 1], i * 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('fim', new THREE.BufferAttribute(fim, 1));
  const u = { t: { value: 0 }, em: { value: new THREE.Vector3() }, forca: { value: 0 } };
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: u,
    vertexShader: `attribute float fim; uniform float t; uniform vec3 em; varying float a;
      void main(){ vec3 q = vec3(position.x*26.0, 0.0, position.z*30.0); q.xz = mod(q.xz - em.xz, vec2(26.0, 30.0)) + em.xz - vec2(13.0, 17.0);
        q.y = (1.0 - fract(position.y + t*(1.3 + position.x*0.35)))*11.0 - 0.2 + fim*0.55; q.x += q.y*0.09; a = 0.5 - fim*0.42; gl_Position = projectionMatrix*viewMatrix*vec4(q, 1.0); }`,
    fragmentShader: 'uniform float forca; varying float a; void main(){ gl_FragColor = vec4(0.88, 0.96, 1.0, a*forca); }',
  }));
  m.frustumCulled = false; m.visible = false; cena.add(m);
  return { animar(t, em, quer, dt) { const f = u.forca; f.value += (quer - f.value) * (1 - Math.exp(-dt * 1.5)); m.visible = f.value > 0.02; u.t.value = t; u.em.value.copy(em); } };
}

/** Neblina: véus baixos sobre a água, que passam devagar. Somem perto do pescador e nunca cobrem os botões. */
export function criarNeblina(cena) {
  const u = { t: { value: 0 }, ele: { value: new THREE.Vector2() }, em: { value: new THREE.Vector2() }, forca: { value: 0 } };
  const N = 9, g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), s = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) s[i] = Math.random();
  g.setAttribute('s', new THREE.InstancedBufferAttribute(s, 3)); g.instanceCount = N;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u,
    vertexShader: `attribute vec3 s; uniform float t; uniform vec2 em; varying vec2 v; varying vec2 onde;
      void main(){ v = uv - 0.5; vec2 c = vec2(s.x*30.0 + t*(0.25 + s.z*0.3), s.y*34.0); c = mod(c - em, vec2(30.0, 34.0)) + em - vec2(15.0, 20.0);
        vec2 q = c + position.xz*vec2(12.0 + s.z*5.0, 4.5 + s.x*2.0); onde = q; gl_Position = projectionMatrix*viewMatrix*vec4(q.x, 0.55 + s.y*0.5, q.y, 1.0); }`,
    fragmentShader: `uniform float forca; uniform vec2 ele; varying vec2 v, onde;
      void main(){ float a = smoothstep(0.5, 0.0, length(v)); a *= a*(3.0 - 2.0*a); gl_FragColor = vec4(0.93, 0.97, 0.98, a*0.42*forca*smoothstep(2.0, 6.5, distance(onde, ele))); }` }));
  m.frustumCulled = false; m.visible = false; m.renderOrder = 4; cena.add(m);
  return { animar(t, em, ele, quer, dt) { u.forca.value += (quer - u.forca.value) * (1 - Math.exp(-dt)); m.visible = u.forca.value > 0.02; u.t.value = t; u.em.value.set(em.x, em.z); u.ele.value.set(ele.x, ele.z); } };
}

/** O ar tem vida: grãos de luz de dia, vaga-lumes de noite. Um desenho só, todo na placa de vídeo. */
export function criarAr(cena) {
  const N = 90, g = new THREE.BufferGeometry(), s = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) s[i] = Math.random();
  g.setAttribute('position', new THREE.BufferAttribute(s, 3));
  const u = { t: { value: 0 }, em: { value: new THREE.Vector3() }, tam: { value: 1 }, noite: { value: 0 }, forca: { value: 0 } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u,
    vertexShader: `uniform float t, tam, noite; uniform vec3 em; varying float a;
      void main(){ vec3 r = position; vec2 c = r.xz*vec2(24.0, 30.0) + vec2(sin(t*0.25 + r.y*40.0), cos(t*0.21 + r.x*50.0))*1.3 + vec2(t*0.10, 0.0)*(1.0 - noite); c = mod(c - em.xz, vec2(24.0, 30.0)) + em.xz - vec2(12.0, 17.0);
        float y = mix(0.4 + r.y*5.5, 0.35 + r.y*1.9, noite) + sin(t*0.6 + r.z*30.0)*0.3; vec4 v = viewMatrix*vec4(c.x, y, c.y, 1.0); gl_Position = projectionMatrix*v;
        float pisca = mix(0.45 + 0.55*sin(t*0.9 + r.x*60.0), pow(max(0.0, sin(t*(0.7 + r.z*0.8) + r.x*60.0)), 3.0), noite); a = pisca*step(r.z, mix(0.42, 0.62, noite));
        gl_PointSize = tam*mix(2.6 + r.y*2.2, 13.0, noite)*clamp(34.0 / -v.z, 0.5, 1.6); }`,
    fragmentShader: `uniform float noite, forca; varying float a; void main(){ float d = length(gl_PointCoord - 0.5)*2.0, k = mix(smoothstep(1.0, 0.1, d)*0.34, smoothstep(0.32, 0.05, d) + pow(max(0.0, 1.0 - d), 2.5)*0.5, noite);
      gl_FragColor = vec4(mix(vec3(1.0, 0.94, 0.72), vec3(0.82, 1.0, 0.36), noite)*k*a*forca, 1.0);
      #include <colorspace_fragment>
    }` }));
  m.frustumCulled = false; m.renderOrder = 5; cena.add(m);
  return { animar(t, em, noite, forca, dt, pontos) { u.forca.value += (forca - u.forca.value) * (1 - Math.exp(-dt)); m.visible = u.forca.value > 0.02; u.t.value = t; u.em.value.copy(em); u.noite.value = noite ? 1 : 0; u.tam.value = pontos; } };
}
