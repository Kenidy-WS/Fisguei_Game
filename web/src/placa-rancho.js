// Placa do "Recanto do Guerreiro" (tábua reta nas pontas, com arco no meio, sobre dois pilares).
import * as THREE from 'three';
const NOME = ['Recanto do', 'Guerreiro'];
export function criarPlacaRancho({ vao = 4.3, alto = 2.75, duas = true } = {}) {
  const grupo = new THREE.Group(), L = vao / 2 + 0.32, H = duas ? 0.58 : 0.36, ARCO = duas ? 0.5 : 0.55, C = vao * 0.36;
  /** Linha do meio da tábua: reta, sobe num arco suave, volta a ser reta. */
  const meio = (x) => (Math.abs(x) >= C ? 0 : ARCO * 0.5 * (1 + Math.cos((Math.PI * x) / C)));
  const PX = 1536, alturaTotal = ARCO + H * 2 + 0.1, PY = Math.round((PX * alturaTotal) / (L * 2)), k = PX / (L * 2), y0 = -H - 0.05;
  const cv = document.createElement('canvas'); cv.width = PX; cv.height = PY; const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.repeat.set(1 / (L * 2), 1 / alturaTotal); tex.offset.set(0.5, -y0 / alturaTotal);
  const P = (x, y) => [(x + L) * k, PY - (y - y0) * k];
  let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pintar = () => {
    const g = c.createLinearGradient(0, 0, 0, PY); g.addColorStop(0, '#c98d50'); g.addColorStop(1, '#96602f'); c.fillStyle = g; c.fillRect(0, 0, PX, PY);
    c.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const dy = -H + r() * H * 2, f = r() * 7; c.strokeStyle = r() < 0.7 ? `rgba(84,42,14,${0.14 + r() * 0.3})` : `rgba(255,220,160,${0.1 + r() * 0.16})`; c.lineWidth = 1.5 + r() * 5; c.beginPath(); for (let x = -L; x <= L; x += 0.04) { const [a, b] = P(x, meio(x) + dy + Math.sin(x * 5 + f) * 0.012); c[x === -L ? 'moveTo' : 'lineTo'](a, b); } c.stroke(); }
    for (let i = 0; i < 7; i++) { const x = -L + r() * L * 2, [a, b] = P(x, meio(x) + (r() - 0.5) * H * 1.5); for (let q = 3; q; q--) { c.fillStyle = `rgba(70,32,10,${0.16 + (3 - q) * 0.16})`; c.beginPath(); c.ellipse(a, b, q * 9, q * 4.5, 0, 0, 7); c.fill(); } }
    // friso entalhado acompanhando o arco
    for (const lado of [1, -1]) for (const [dy, cor, w] of [[0, 'rgba(60,28,8,.75)', 7], [-5, 'rgba(255,224,170,.55)', 3]]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); for (let x = -L + 0.13; x <= L - 0.13; x += 0.03) { const [a, b] = P(x, meio(x) + lado * (H - 0.065)); c[x === -L + 0.13 ? 'moveTo' : 'lineTo'](a, b + dy); } c.stroke(); }
    // letras, uma a uma, seguindo a curva
    const linha = (texto, dy, tam) => {
      c.font = `${Math.round(tam * k)}px Lilita`; c.textAlign = 'center'; c.textBaseline = 'middle';
      const larg = c.measureText(texto).width, escala = Math.min(1, ((L * 2 - 0.5) * k) / larg); let px = (PX - larg * escala) / 2;
      for (const ch of texto) {
        const w = c.measureText(ch).width * escala, x = (px + w / 2) / k - L, inc = Math.atan((meio(x + 0.02) - meio(x - 0.02)) / 0.04), [a, b] = P(x, meio(x) + dy);
        c.save(); c.translate(a, b); c.rotate(-inc); c.scale(escala, 1);
        c.lineJoin = 'round'; c.strokeStyle = '#3a1c08'; c.lineWidth = tam * k * 0.2; c.strokeText(ch, 0, 5); c.fillStyle = '#7a4a22'; c.fillText(ch, 0, 5); c.fillStyle = '#fff0cc'; c.fillText(ch, 0, -1); c.restore(); px += w;
      }
    };
    if (duas) { linha(NOME[0], H * 0.34, H * 0.62); linha(NOME[1], -H * 0.32, H * 0.9); } else linha(NOME.join(' '), 0, H * 1.12);
    tex.needsUpdate = true;
  };
  pintar(); if (!document.fonts.check('40px Lilita')) document.fonts.load('40px Lilita').then(pintar, () => {});
  const forma = new THREE.Shape(); const xs = []; for (let x = -L; x < L; x += 0.05) xs.push(x); xs.push(L);
  forma.moveTo(-L, meio(-L) + H); for (const x of xs) forma.lineTo(x, meio(x) + H);
  forma.lineTo(L - 0.05, H * 0.3); forma.lineTo(L, -H * 0.2); forma.lineTo(L - 0.03, -H);
  for (const x of xs.slice().reverse()) if (x < L - 0.05) forma.lineTo(x, meio(x) - H);
  forma.lineTo(-L + 0.04, -H * 0.25); forma.lineTo(-L, H * 0.3); forma.closePath();
  const lam = (cor) => new THREE.MeshLambertMaterial({ color: cor });
  const frente = new THREE.MeshLambertMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.16 });
  const tabua = new THREE.Group(); tabua.position.set(0, alto, 0.1); grupo.add(tabua);
  const m = (pai, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };
  m(tabua, new THREE.ExtrudeGeometry(forma, { depth: 0.13, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 4 }), [frente, lam('#7a4a26')], 0, 0, 0);
  const pau = lam('#6f4527'), casca = lam('#5a371f'), miolo = lam('#d9bd8c'), corda = lam('#dcc08a'), ferro = lam('#3f3631'), pedra = lam('#9ea39c'), folha = lam('#4f8f3c'), flor = lam('#f7c531');
  const topo = alto + H + 0.3;
  for (const lado of [-1, 1]) {
    const x = (lado * vao) / 2;
    m(grupo, new THREE.CylinderGeometry(0.15, 0.19, topo, 14), pau, x, topo / 2, -0.04);
    for (let i = 0; i < 5; i++) { const a = r() * 6; m(grupo, new THREE.BoxGeometry(0.025, 0.25 + r() * 0.5, 0.02), casca, x + Math.sin(a) * 0.17, 0.3 + r() * (topo - 0.7), -0.04 + Math.cos(a) * 0.17, 0, a, 0); }
    m(grupo, new THREE.CylinderGeometry(0.17, 0.17, 0.07, 14), miolo, x, topo + 0.03, -0.04);
    m(grupo, new THREE.ConeGeometry(0.21, 0.19, 14), casca, x, topo + 0.16, -0.04);
    for (const dy of [-H + 0.08, H - 0.08]) m(tabua, new THREE.SphereGeometry(0.045, 10, 8), ferro, x, dy, 0.17);
    for (let i = 0; i < 4; i++) m(grupo, new THREE.TorusGeometry(0.175, 0.022, 8, 20), corda, x, alto - H - 0.07 - i * 0.045, -0.04, Math.PI / 2 + (r() - 0.5) * 0.1, 0, 0);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28; const p = m(grupo, new THREE.IcosahedronGeometry(0.1 + r() * 0.07, 0), pedra, x + Math.sin(a) * 0.26, 0.05, -0.04 + Math.cos(a) * 0.26, r(), r(), r()); p.scale.y = 0.7; }
    for (let i = 0; i < 6; i++) { const fx = x + (r() - 0.5) * 0.7, fz = 0.22 + r() * 0.22; m(grupo, new THREE.IcosahedronGeometry(0.09, 0), folha, fx, 0.1, fz); m(grupo, new THREE.IcosahedronGeometry(0.04, 0), flor, fx, 0.2, fz + 0.02); }
  }
  return { grupo, solidos: [[-vao / 2, -0.04, 0.3], [vao / 2, -0.04, 0.3]] };
}
