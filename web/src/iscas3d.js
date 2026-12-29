// As três artificiais na água (protótipo aprovado em 28/12): modelos, o nado de cada uma e as bolhas.
// Frente da isca = +z. As peças paradas são fundidas, para cada isca custar poucas chamadas de desenho.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const bolaG = new THREE.SphereGeometry(1, 12, 9);
const tinta = (c) => new THREE.MeshPhongMaterial({ color: c, shininess: 60, specular: 0x555555 });
function peca(pai, g, c, p, s) { const m = new THREE.Mesh(g, c.isMaterial ? c : tinta(c)); if (p) m.position.set(...p); if (s) m.scale.set(...s); pai.add(m); return m; }
const junta = (pai, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); pai.add(g); g.movel = true; return g; };

/** Junta as peças lisas de um grupo (parando nas partes que se mexem) numa malha só, com a cor nos vértices. */
function fundir(g) {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(), lisas = [], geos = [];
  (function anda(o) { for (const f of o.children) { if (f.movel) { fundir(f); continue; } if (f.isMesh && !f.material.map) lisas.push(f); anda(f); } })(g);
  for (const m of lisas) {
    const geo = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(inv.clone().multiply(m.matrixWorld)), n = geo.attributes.position.count, cor = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) m.material.color.toArray(cor, i * 3);
    geo.deleteAttribute('uv'); geo.setAttribute('color', new THREE.BufferAttribute(cor, 3)); geos.push(geo);
  }
  if (!geos.length) return;
  for (const m of lisas) m.parent.remove(m);
  g.add(new THREE.Mesh(mergeGeometries(geos), new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: 0x555555 })));
}

function pintura(fn) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.scale(0.5, 0.5); fn(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function faixas(x, cores) { const g = x.createLinearGradient(0, 0, 512, 0); for (const [p, c] of cores) { g.addColorStop(p, c); g.addColorStop(1 - p, c); } x.fillStyle = g; x.fillRect(0, 0, 512, 512); }
function escamas(x, cor) { x.strokeStyle = cor; x.lineWidth = 3; for (let j = 0; j < 22; j++) for (let i = 0; i < 22; i++) { x.beginPath(); x.arc(i * 26 + (j % 2) * 13, 120 + j * 17, 12, 0.15, Math.PI - 0.15); x.stroke(); } }
function corpo(pai, pontos, tex) { const g = new THREE.LatheGeometry(pontos.map((p) => new THREE.Vector2(...p)), 24); g.rotateX(Math.PI / 2); g.computeVertexNormals(); return peca(pai, g, new THREE.MeshPhongMaterial({ map: tex, shininess: 90, specular: 0x666666 })); }
const METAL = '#c9d1d6';
function argola(pai, p, r = 0.035) { peca(pai, new THREE.TorusGeometry(r, 0.009, 5, 12), METAL, p).rotation.y = Math.PI / 2; }
function garateia(pai, p) {
  const g = new THREE.Group(); g.position.set(...p); pai.add(g); argola(g, [0, 0, 0], 0.028);
  for (let i = 0; i < 3; i++) { const h = new THREE.Group(); h.rotation.y = i * 2.094; g.add(h); peca(h, new THREE.CylinderGeometry(0.01, 0.01, 0.1, 5), METAL, [0, -0.06, 0]); peca(h, new THREE.TorusGeometry(0.038, 0.01, 5, 10, 3.9), METAL, [0, -0.11, 0.038]).rotation.set(0, Math.PI / 2, Math.PI); }
}
function olho(pai, x, y, z, t) {
  for (const l of [-1, 1]) {
    const o = new THREE.Group(); o.position.set(x * l, y, z); pai.add(o); o.lookAt(x * l * 4, y + 0.5, z + 0.4);
    peca(o, bolaG, '#fff2b0', null, [t, t, t * 0.55]); peca(o, bolaG, '#101010', [0, 0, t * 0.42], [t * 0.55, t * 0.55, t * 0.3]); peca(o, bolaG, '#ffffff', [t * 0.18, t * 0.2, t * 0.72], [t * 0.16, t * 0.16, t * 0.1]);
  }
}

function stick() {
  const g = new THREE.Group();
  corpo(g, [[0, -0.42], [0.035, -0.4], [0.065, -0.32], [0.095, -0.18], [0.115, 0], [0.118, 0.14], [0.105, 0.26], [0.078, 0.34], [0.042, 0.39], [0, 0.41]], pintura((x) => {
    faixas(x, [[0, '#f8f4e8'], [0.22, '#f3ead0'], [0.32, '#d9b64a'], [0.4, '#3f7f66'], [0.5, '#173a30']]); escamas(x, 'rgba(255,255,255,.35)'); x.fillStyle = '#d8392b'; x.fillRect(0, 0, 512, 105);
    x.fillStyle = '#14302a'; for (let i = 0; i < 7; i++) for (const u of [196, 316]) { x.beginPath(); x.ellipse(u, 190 + i * 36, 9, 15, 0, 0, 7); x.fill(); }
  }));
  olho(g, 0.082, 0.052, 0.27, 0.04); argola(g, [0, 0.01, 0.43]); garateia(g, [0, -0.11, 0.08]); garateia(g, [0, -0.03, -0.43]); return g;
}
function popper() {
  const g = new THREE.Group();
  corpo(g, [[0, -0.3], [0.04, -0.29], [0.066, -0.2], [0.098, -0.04], [0.132, 0.12], [0.152, 0.25], [0.148, 0.29]], pintura((x) => {
    faixas(x, [[0, '#fdf7e2'], [0.24, '#ffd45a'], [0.34, '#f29a2e'], [0.45, '#c4541f'], [0.5, '#6e2a12']]); escamas(x, 'rgba(255,255,255,.4)'); x.fillStyle = '#d8392b'; x.fillRect(0, 0, 512, 62);
    x.fillStyle = '#3a1a0c'; for (let i = 0; i < 5; i++) for (const u of [176, 336]) { x.beginPath(); x.arc(u, 170 + i * 48, 13 - i, 0, 7); x.fill(); }
  }));
  peca(g, new THREE.CircleGeometry(0.148, 20), '#9c1f17', [0, 0, 0.27]); peca(g, new THREE.TorusGeometry(0.142, 0.018, 7, 24), '#f8f0dd', [0, 0, 0.29]);
  olho(g, 0.122, 0.07, 0.17, 0.048); argola(g, [0, -0.03, 0.3]); garateia(g, [0, -0.135, 0.04]); garateia(g, [0, -0.02, -0.32]);
  g.penas = junta(g, 0, 0, -0.33);
  for (let i = 0; i < 9; i++) { const f = peca(g.penas, new THREE.ConeGeometry(0.018, 0.24, 5), ['#d8392b', '#f8f0dd', '#f2b441'][i % 3], [(i % 3 - 1) * 0.045, ((i / 3 | 0) - 1) * 0.022, -0.11]); f.rotation.set(-Math.PI / 2 + ((i / 3 | 0) - 1) * 0.15, 0, (i % 3 - 1) * 0.3); }
  return g;
}
function sapo() {
  const g = new THREE.Group();
  const pele = new THREE.MeshPhongMaterial({ shininess: 40, map: pintura((x) => {
    const d = x.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, '#3f7a26'); d.addColorStop(0.45, '#69ad3c'); d.addColorStop(0.62, '#c9d85a'); d.addColorStop(1, '#f4efb0'); x.fillStyle = d; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 150; i++) { x.fillStyle = i % 4 ? 'rgba(30,70,20,.55)' : 'rgba(230,240,120,.6)'; x.beginPath(); x.ellipse((i * 137) % 512, (i * 89) % 250, 4 + i % 11, 3 + i % 7, i, 0, 7); x.fill(); }
  }) });
  peca(g, bolaG, pele, [0, 0.015, -0.02], [0.17, 0.11, 0.23]); peca(g, bolaG, pele, [0, 0.03, 0.14], [0.135, 0.085, 0.14]);
  for (const l of [-1, 1]) { peca(g, bolaG, '#4f9130', [l * 0.082, 0.105, 0.15], [0.062, 0.055, 0.06]); peca(g, bolaG, '#d9e86a', [l * 0.07, 0.115, -0.03], [0.016, 0.012, 0.17]).rotation.y = l * 0.09; }
  olho(g, 0.098, 0.135, 0.165, 0.046); argola(g, [0, 0.02, 0.29]); garateia(g, [0, -0.08, -0.08]);
  const osso = (pai, comp, r) => { peca(pai, new THREE.CapsuleGeometry(r, comp, 3, 8), '#4f9130', [0, 0, -comp / 2]).rotation.x = Math.PI / 2; };
  g.pernas = [-1, 1].map((l) => {
    const coxa = junta(g, l * 0.11, 0.01, -0.15); osso(coxa, 0.17, 0.045); const perna = junta(coxa, 0, 0, -0.18); osso(perna, 0.17, 0.03); const pe = junta(perna, 0, 0, -0.18);
    for (const d of [-0.55, 0, 0.55]) { const dedo = new THREE.Group(); dedo.rotation.y = d; pe.add(dedo); peca(dedo, bolaG, '#f2c14a', [0, 0, -0.07], [0.02, 0.013, 0.09]); peca(dedo, bolaG, '#f2c14a', [0, 0, -0.15], [0.024, 0.015, 0.024]); }
    return { coxa, perna, pe, l };
  });
  g.franjas = junta(g, 0, 0.01, -0.2);
  for (let i = 0; i < 12; i++) { const f = peca(g.franjas, new THREE.CylinderGeometry(0.007, 0.003, 0.26, 4), i % 2 ? '#2f6b22' : '#d9e86a', [(i % 6 - 2.5) * 0.04, i > 5 ? 0.02 : -0.005, -0.12]); f.rotation.set(Math.PI / 2, 0, -(i % 6 - 2.5) * 0.12); }
  return g;
}

const ESCALA = 0.8, BOLHAS = 70, suave = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

export function criarIscas3d(cena, fx, nivel) {
  const FAZ = { stick, popper, sapo }, prontas = {};
  const bolhas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6, 0, 6.3, 0, 1.75), new THREE.MeshPhongMaterial({ color: '#d8f7ff', specular: 0xffffff, shininess: 160, transparent: true, opacity: 0.7, depthWrite: false }), BOLHAS);
  const some = new THREE.Matrix4().makeScale(0, 0, 0), m4 = new THREE.Matrix4(), lista = [];
  for (let i = 0; i < BOLHAS; i++) { bolhas.setMatrixAt(i, some); lista.push({ t: 1, vida: 0, r: 0, p: new THREE.Vector3() }); }
  bolhas.frustumCulled = false; bolhas.visible = false; cena.add(bolhas);
  let ib = 0, atual = null, tempo = 0, apertava = false, lado = 1, rumo = 0, giro = 0, x = 0, forte = 0, ciclo = 0, golpe = 9, rastro = 0;
  const ponta = new THREE.Vector3(), atras = new THREE.Vector3(), eixo = new THREE.Vector3(), FRENTE = new THREE.Vector3(0, 0, 1);
  const solta = (p, r, abre = 0.4) => { const o = lista[ib++ % BOLHAS]; o.p.set(p.x + (Math.random() - 0.5) * abre, nivel + 0.025, p.z + (Math.random() - 0.5) * abre); o.t = 0; o.vida = 0.5 + Math.random() * 1.4; o.r = r * (0.4 + Math.random()); };

  function pega(id) {
    let g = prontas[id];
    if (!g) { g = prontas[id] = (FAZ[id] || popper)(); fundir(g); g.scale.setScalar(ESCALA); g.rotation.order = 'YXZ'; cena.add(g); }
    if (atual !== g) { if (atual) atual.visible = false; atual = g; }
    return g;
  }
  function animarBolhas(dt) {
    let vivas = 0;
    lista.forEach((o, i) => {
      if (o.t >= o.vida) return; o.t += dt; if (o.t >= o.vida) { bolhas.setMatrixAt(i, some); return; }
      vivas++; const e = o.r * Math.min(1, o.t * 9) * (1 + (o.t / o.vida) * 0.25); bolhas.setMatrixAt(i, m4.makeScale(e, e, e).setPosition(o.p));
    });
    if (vivas || bolhas.visible) bolhas.instanceMatrix.needsUpdate = true;
    bolhas.visible = vivas > 0;
  }
  return {
    /** Onde a linha prende: a argola do nariz. */
    ponta,
    /**
     * pos: onde a isca está; pe: o pescador; naAgua: nadando; apertando: botão seguro; anda: velocidade do recolhimento;
     * eixoLinha: rumo da linha, para quando ela está pendurada, voando ou na boca do peixe.
     */
    animar(dt, { visivel, modelo, pos, pe, naAgua, apertando, anda, eixoLinha, presa }) {
      animarBolhas(dt);
      if (!visivel) { if (atual) atual.visible = false; return; }
      const g = pega(modelo); g.visible = true; g.scale.setScalar(ESCALA * (presa ? 0.45 : naAgua ? 1 : 0.55)); tempo += dt;
      if (!naAgua) { // pendurada, voando ou fisgada: nariz para a linha
        g.position.copy(pos); g.quaternion.setFromUnitVectors(FRENTE, eixo.copy(eixoLinha).normalize()); x = rumo = giro = forte = 0; golpe = 9; apertava = false;
      } else {
        const toque = apertando && !apertava; apertava = apertando;
        forte += ((apertando ? 1 : 0) - forte) * (1 - Math.exp(-dt * (apertando ? 14 : 4)));
        if (toque) { lado = -lado; golpe = 0; }
        golpe += dt;
        const frente = Math.atan2(pe.x - pos.x, pe.z - pos.z);
        let y = 0.03 + Math.sin(tempo * 2.6) * 0.008, arfa = 0, rola = Math.sin(tempo * 2.3) * 0.06;
        if (modelo === 'stick') { // cada toque vira a cabeça para um lado; ela passa do ponto e volta
          if (apertando && golpe > 0.48) { lado = -lado; golpe = 0; }
          giro += ((lado * 0.55 * Math.min(1, forte * 2) - rumo) * 46 - giro * 7.5) * dt; rumo += giro * dt;
          x += Math.sin(rumo) * forte * dt * 0.6; x -= x * dt * 1.4; rola -= giro * 0.07; arfa = -0.05 * forte;
        } else if (modelo === 'popper') { // o tranco: mergulha o nariz, cospe água e solta bolhas
          if (apertando && golpe > 1.15) golpe = 0;
          const k = golpe < 0.36 ? Math.sin((golpe / 0.36) * Math.PI) : 0;
          arfa = k * 0.3 - 0.34 * suave(1 - Math.abs(golpe - 0.1) / 0.1) - 0.08; y -= 0.04 * k; rola += Math.sin(tempo * 11) * k * 0.25;
          rumo = Math.sin(tempo * 2.7) * 0.14 * forte; x += (Math.sin(tempo * 2.7) * 0.08 - x) * dt * 3;
          if (golpe - dt <= 0 && apertando) { ponta.set(pos.x + Math.sin(frente) * 0.7, nivel, pos.z + Math.cos(frente) * 0.7); fx.respingo(ponta, 10, 0.5); fx.onda(ponta, 1.1, 1.3); for (let i = 0; i < 22; i++) solta(ponta, 0.05, 0.5); }
          if (golpe < 0.8 && Math.random() < dt * 40) solta(pos, 0.035);
          g.penas.rotation.set(Math.cos(tempo * 5) * 0.1, Math.sin(tempo * 7) * (0.12 + 0.3 * (1 - k)), 0);
        } else { // sapinho: recolhe as pernas, chuta e desliza
          ciclo = forte > 0.1 ? (ciclo + dt / 1.05) % 1 : ciclo;
          const c = ciclo, enc = (c < 0.45 ? suave(c / 0.45) : c < 0.62 ? 1 - suave((c - 0.45) / 0.17) : 0) * forte + (1 - forte) * 0.55, chute = c >= 0.45 && c < 0.62 ? Math.sin(((c - 0.45) / 0.17) * Math.PI) * forte : 0;
          for (const { coxa, perna, pe: pata, l } of g.pernas) { coxa.rotation.y = -l * (0.12 + 1.05 * enc); perna.rotation.y = l * (0.08 + 2.15 * enc); pata.rotation.y = -l * (0.05 + 0.95 * enc); }
          g.franjas.scale.x = 1 + enc * 0.9; g.franjas.rotation.y = Math.sin(tempo * 6) * 0.12;
          rumo = Math.sin(tempo * 2.1) * 0.18 * forte; arfa = -chute * 0.2; y += chute * 0.05;
          if (chute > 0.9 && Math.random() < dt * 30) { atras.set(pos.x - Math.sin(frente) * 0.4, nivel, pos.z - Math.cos(frente) * 0.4); fx.onda(atras, 0.6, 1); solta(atras, 0.035, 0.6); }
        }
        const a = frente + rumo;
        g.position.set(pos.x + Math.cos(frente) * x, pos.y + y, pos.z - Math.sin(frente) * x); g.rotation.set(arfa, a, rola);
        // o rastro em V, mais largo quanto mais ela corre
        if ((rastro -= dt) < 0 && anda > 0.25) { rastro = 0.16; for (const s of [-1, 1]) { atras.set(g.position.x - Math.sin(a) * 0.85 + Math.cos(a) * s * 0.3, nivel, g.position.z - Math.cos(a) * 0.85 - Math.sin(a) * s * 0.3); fx.onda(atras, 0.3 + anda * 0.15, 0.7); } if (modelo === 'stick') solta(atras, 0.022, 0.1); }
      }
      g.updateMatrixWorld(); ponta.set(0, 0.01, modelo === 'popper' ? 0.31 : modelo === 'sapo' ? 0.3 : 0.43).applyMatrix4(g.matrixWorld);
    },
  };
}
