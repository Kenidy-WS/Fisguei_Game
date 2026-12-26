// Placa "Pescar" da tela de início: tábua entalhada em dois postes, com corda e um martim-pescador.
import * as THREE from 'three';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), LARG = 1.36, ALT = 0.4, PX = 1088, PY = 320, E = 0.8; // E: desenho feito em 1360 x 400
let semente = 11;
const ac = () => (semente = (semente * 16807) % 2147483647) / 2147483647, en = (a, b) => a + (b - a) * ac();
const NOS = [[1195, 105, 20], [150, 322, 15]];
const ANZOL = new Path2D('M39.5 14V42C39.5 64 6.5 64 6.5 42V33C6.5 27 8 22 11.5 16 14.500 21 15.600 25 15.800 29.500L24.500 40 15 37.200V42C15 53 32.500 53 32.500 42V14z'), LINHA = new Path2D('M41 7C50 1 60 6 58.500 16c-1.500 8-10 10-9 19 .8 7 8 8 7 18');

function tela(desenha) {
  const c = document.createElement('canvas'); c.width = PX; c.height = PY;
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.repeat.set(1 / LARG, 1 / ALT); t.offset.set(0.5, 0.5);
  t.pintar = () => { const x = c.getContext('2d'); x.setTransform(E, 0, 0, E, 0, 0); desenha(x); t.needsUpdate = true; }; t.pintar();
  return t;
}
function veios(x, relevo) {
  semente = 5;
  for (let i = 0; i < 46; i++) {
    const y0 = i * 9 + en(-4, 4), f = en(0, 9), am = en(2, 9); x.beginPath();
    for (let q = 0; q <= 1360; q += 10) {
      let y = y0 + Math.sin(q * 0.0052 + f) * am + Math.sin(q * 0.016 + f) * am * 0.25;
      for (const [nx, ny, nr] of NOS) { const g = Math.exp(-(((q - nx) / (nr * 3.6)) ** 2)); y += (y > ny ? 1 : -1) * g * nr * 1.5 * Math.exp(-(((y - ny) / 60) ** 2)); }
      x[q ? 'lineTo' : 'moveTo'](q, y);
    }
    x.strokeStyle = `rgba(${relevo ? '0,0,0' : '92,46,16'},${en(0.12, 0.42)})`; x.lineWidth = en(1.2, 4.5); x.stroke();
  }
  for (const [nx, ny, nr] of NOS) for (let i = 3; i; i--) { x.beginPath(); x.ellipse(nx, ny, ((nr * i) / 3) * 1.5, (nr * i) / 3, 0, 0, 7); x.fillStyle = `rgba(74,34,12,${0.2 + (3 - i) * 0.16})`; x.fill(); }
  x.strokeStyle = `rgba(${relevo ? '0,0,0' : '60,28,10'},.75)`; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 196); x.bezierCurveTo(90, 190, 130, 206, 205, 200); x.stroke(); // rachadura
}
function letras(x, dy, cor) {
  x.save(); x.translate(0, dy); x.fillStyle = x.strokeStyle = cor; x.font = '232px Lilita'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText('Pescar', 768, 278);
  x.translate(196, 108); x.scale(2.75, 2.75); x.fill(ANZOL); x.lineWidth = 4.4; x.beginPath(); x.arc(36, 8.5, 4.8, 0, 7); x.stroke(); x.lineWidth = 3.8; x.lineCap = 'round'; x.stroke(LINHA); x.restore();
}

export function criarPlaca() {
  const grupo = new THREE.Group(), tabua = new THREE.Group(), ave = new THREE.Group(); grupo.add(tabua, ave);
  const m = (pai, g, mt, p, r, e) => { const o = new THREE.Mesh(g, mt); if (p) o.position.copy(p); if (r) o.rotation.set(...r); if (e) o.scale.set(...e); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };
  const cor = tela((x) => { const g = x.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, '#e2b277'); g.addColorStop(1, '#c98f52'); x.fillStyle = g; x.fillRect(0, 0, 1360, 400); veios(x); letras(x, 4, '#f3c98a'); letras(x, -3, '#1f0b03'); letras(x, 0, '#43200d'); });
  cor.colorSpace = THREE.SRGBColorSpace;
  const relevo = tela((x) => { x.fillStyle = '#c8c8c8'; x.fillRect(0, 0, 1360, 400); veios(x, true); });
  if (!document.fonts.check('40px Lilita')) document.fonts.load('40px Lilita').then(cor.pintar, () => {});
  // a tábua tem um pouco de luz própria: é o botão, e precisa ser lida de noite
  const frente = new THREE.MeshPhongMaterial({ map: cor, bumpMap: relevo, bumpScale: 5, emissive: '#ffb068', emissiveMap: cor, emissiveIntensity: 0.52, shininess: 14, specular: '#6b4a2c' }), lado = new THREE.MeshLambertMaterial({ color: '#9a6236', emissive: '#4a230c' });
  const s = new THREE.Shape(), L = LARG / 2 - 0.03, A = ALT / 2 - 0.03;
  s.moveTo(-L, A - 0.02); s.bezierCurveTo(-L * 0.5, A + 0.012, L * 0.3, A - 0.014, L - 0.01, A);
  for (const [x, y] of [[L + 0.006, A * 0.5], [L - 0.028, A * 0.34], [L, A * 0.1], [L - 0.014, -A * 0.45], [L + 0.004, -A * 0.6], [L - 0.02, -A]]) s.lineTo(x, y);
  s.bezierCurveTo(L * 0.4, -A - 0.012, -L * 0.4, -A + 0.012, -L + 0.02, -A - 0.004);
  for (const [x, y] of [[-L - 0.004, -A * 0.55], [-L + 0.026, -A * 0.3], [-L - 0.004, A * 0.05], [-L + 0.014, A * 0.55]]) s.lineTo(x, y);
  s.closePath();
  m(tabua, new THREE.ExtrudeGeometry(s, { depth: 0.055, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.016, bevelSegments: 4, curveSegments: 24 }), [frente, lado]);
  const ferro = new THREE.MeshPhongMaterial({ color: '#4c423c', shininess: 70, specular: '#a89a8c' }), prego = new THREE.SphereGeometry(0.0165, 14, 10);
  for (const x of [-1, 1]) for (const y of [-1, 1]) m(tabua, prego, ferro, V(x * (L - 0.055), y * (A - 0.05), 0.074), null, [1, 1, 0.55]);
  const lam = (c) => new THREE.MeshLambertMaterial({ color: c }), madeira = lam('#5b3a22'), topo = lam('#d8c4a8'), corda = lam('#e0c48e'), sisal = lam('#b08e58'), volta = new THREE.TorusGeometry(0.077, 0.0125, 8, 26);
  for (const x of [-1, 1]) {
    const X = x * 0.47, h = x < 0 ? 0.335 : 0.3; m(grupo, new THREE.CylinderGeometry(0.062, 0.07, 1.5, 22), madeira, V(X, h - 0.75, -0.075), [0, 0, x * 0.012]); m(grupo, new THREE.CylinderGeometry(0.071, 0.071, 0.042, 22), topo, V(X, h + 0.012, -0.075));
    for (let i = 0; i < 4; i++) m(grupo, volta, i % 2 ? sisal : corda, V(X, 0.222 + i * 0.021, -0.055), [Math.PI / 2 + en(-0.09, 0.09), en(-0.09, 0.09), 0], [1, 1.32, 1]);
  }
  // martim-pescador
  ave.position.set(0.47, 0.345, -0.07); ave.scale.setScalar(1.08);
  const pena = (c) => new THREE.MeshPhongMaterial({ color: c, shininess: 30, specular: '#444455' }), azul = pena('#1f7f8f'), escuro = pena('#17606f'), branco = pena('#fdf3e0'), ferrugem = pena('#d2622a'), preto = pena('#2a1c14'), esfera = new THREE.SphereGeometry(1, 22, 14);
  const bola = (mt, p, e, r) => m(ave, esfera, mt, V(...p), r, e);
  bola(azul, [0, 0.098, 0], [0.066, 0.082, 0.058], [0, 0, -0.35]); bola(ferrugem, [0.024, 0.088, 0], [0.05, 0.064, 0.049], [0, 0, -0.35]); bola(branco, [0.026, 0.145, 0], [0.05, 0.03, 0.049]); bola(azul, [0.022, 0.185, 0], [0.058, 0.05, 0.049]);
  bola(escuro, [-0.02, 0.222, 0], [0.05, 0.022, 0.02], [0, 0, -0.55]); bola(escuro, [-0.045, 0.218, 0], [0.034, 0.014, 0.014], [0, 0, -0.2]); bola(escuro, [-0.075, 0.03, 0], [0.045, 0.011, 0.022], [0, 0, 0.85]);
  for (const z of [-1, 1]) { bola(escuro, [-0.02, 0.093, z * 0.05], [0.062, 0.044, 0.014], [0, z * 0.12, -0.75]); bola(preto, [0.05, 0.196, z * 0.039], [0.0115, 0.0125, 0.008]); bola(branco, [0.056, 0.2, z * 0.044], [0.0035, 0.0035, 0.003]); m(ave, new THREE.CylinderGeometry(0.005, 0.005, 0.035, 6), preto, V(0.006, 0.014, z * 0.02)); }
  m(ave, new THREE.ConeGeometry(0.0165, 0.135, 14), preto, V(0.137, 0.178, 0), [0, 0, -Math.PI / 2 - 0.06]);

  // a folha ou a cerca que ficar entre a câmera e a placa não cobre o botão: na profundidade, a placa inteira vem para a frente
  const feitos = new Set(); grupo.traverse((o) => { for (const q of [o.material].flat()) if (q && !feitos.has(q)) { feitos.add(q); q.customProgramCacheKey = () => 'placa'; q.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n gl_Position.z = gl_Position.z*0.1 - gl_Position.w*0.9;'); }; } });

  const suave = (x) => x * x * (3 - 2 * x), dir = V(0, 0); let apertada = 0, descida = 0;
  const canto = V(0, 0);
  return {
    grupo,
    /** Fica na frente da câmera do início, um pouco virada, com os postes saindo por baixo da tela. */
    fincar(camera, olha) { dir.subVectors(olha, camera).setY(0).normalize(); grupo.position.copy(camera).addScaledVector(dir, 6.515); grupo.position.y = 0.369; grupo.rotation.y = Math.atan2(-dir.x, -dir.z) + 0.1; descida = 0; },
    apertar(v) { apertada = v; },
    animar(t, dt) {
      const o = suave(Math.min(1, Math.max(0, Math.sin(t * 0.9)) * 1.3)); ave.rotation.y = -2.15 + 0.42 * o; ave.rotation.z = Math.sin(t * 2.6) * 0.012;
      const quer = apertada ? 1 : 0, p = (tabua.userData.p || 0) + (quer - (tabua.userData.p || 0)) * (1 - Math.exp(-dt * 26)); tabua.userData.p = p;
      tabua.position.set(0, -0.012 * p, -0.03 * p); tabua.rotation.set(-0.05 * p, 0, -0.012); frente.emissiveIntensity = 0.52 - 0.2 * p;
    },
    /** Na saída, afunda e some; devolve verdadeiro quando acabou. */
    afundar(dt) { descida += dt * 2.6; grupo.position.y -= descida * dt * 2.4; return grupo.position.y < -0.75; },
    /** Retângulo da tábua na tela, de 0 a 1, para o toque. */
    naTela(camera) { let x0 = 1, x1 = 0, y0 = 1, y1 = 0; grupo.updateMatrixWorld(true); for (const x of [-1, 1]) for (const y of [-1, 1]) { canto.set((x * LARG) / 2, (y * ALT) / 2, 0.05).applyMatrix4(tabua.matrixWorld).project(camera); const X = canto.x / 2 + 0.5, Y = 0.5 - canto.y / 2; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } return [x0, y0, x1 - x0, y1 - y0]; },
    descartar() { grupo.traverse((o) => { o.geometry?.dispose(); for (const q of [o.material].flat()) q?.dispose(); }); cor.dispose(); relevo.dispose(); },
  };
}
