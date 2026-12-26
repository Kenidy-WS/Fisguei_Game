// Protótipo da foto da captura (Chat Visual). Entra no fim de main.js da cópia de teste, por preparar-foto.sh.
// Cenário nítido e inteiro (ele recusou o fundo desfocado, 26/12): some o que passa na frente, o capim de perto abaixa e a distância ganha ar.
const RF = 1080, HF = 1920, COR_LUZ = { dia: ['#fff1d2', 1.0], tarde: ['#ffd09a', 1.05], noite: ['#ffe2b4', 0.9] };
let lente = null;
function criarLente() {
  const alvo_ = new THREE.WebGLRenderTarget(RF, HF, { type: THREE.HalfFloatType, samples: 4 }); alvo_.depthTexture = new THREE.DepthTexture(RF, HF);
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); tela.frustumCulled = false;
  // o cenário continua nítido: só ganha ar conforme a distância, como numa pintura, e um clarão atrás dos dois
  const revela = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { cor: { value: null }, fundo: { value: null }, perto: { value: 1 }, longe: { value: 100 }, foco: { value: 8 }, ar: { value: new THREE.Color() }, sol: { value: new THREE.Color() }, centro: { value: new THREE.Vector2(0.5, 0.6) }, nevoa: { value: 0.4 }, clarao: { value: 0.1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 u; uniform sampler2D cor, fundo; uniform float perto, longe, foco, nevoa, clarao; uniform vec3 ar, sol; uniform vec2 centro;
      void main(){ vec3 c = texture2D(cor, u).rgb; float z = texture2D(fundo, u).r, d = 2.0*perto*longe/(longe + perto - (z*2.0 - 1.0)*(longe - perto)), ceu = step(0.99999, z), atras = smoothstep(foco*1.12, foco*3.6, d)*(1.0 - ceu);
        float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(l), c, mix(1.14, 0.86, atras)); // perto, cor viva; longe, cor calma
        c = mix(c, ar, nevoa*atras); vec2 q = (u - centro)*vec2(1.0, 1.4); float e = length(q); c += sol*clarao*exp(-e*e*4.5)*max(atras, ceu*0.6);
        c *= mix(1.0, 0.74, smoothstep(0.45, 1.1, e)); gl_FragColor = vec4(max(c, 0.0), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  return { alvo_, tela, revela, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), cena: new THREE.Scene().add(tela) };
}
/** Quanto a câmera vira para o lado do peixe: o maior giro em que a vara não cruza o rosto e o peixe não tapa o pescador. */
function melhorGiro() {
  const cab = new THREE.Vector3(0, 1.2, 0).multiplyScalar(pescador.raiz.scale.x).add(pescador.raiz.position), mao = window.__vara().getWorldPosition(new THREE.Vector3()), p = pescador.ponta, comp = tam(), R_ = 0.36 * pescador.raiz.scale.x;
  const s0 = Math.sign(Math.cos(poseCam) * (pos.x - cab.x) - Math.sin(poseCam) * (pos.z - cab.z) || 1); let bom = 0.5, nota = -99;
  for (let g = 0.1; g <= 1.05; g += 0.05) {
    const a = poseCam + s0 * g, h = (q) => s0 * (Math.cos(a) * (q.x - cab.x) - Math.sin(a) * (q.z - cab.z)), mx = h(mao), my = mao.y - cab.y, tx = h(p) - mx, ty = p.y - mao.y, u = Math.max(0, Math.min(1, -(mx * tx + my * ty) / (tx * tx + ty * ty))), vara = Math.hypot(mx + tx * u, my + ty * u), vao = h(pos) - comp * 0.17 - R_;
    const n = g * 0.45 - Math.max(0, R_ - vara) * 9 - Math.max(0, 0.05 - vao) * 5; if (n > nota) { nota = n; bom = g; }
  }
  return bom;
}
window.__fotoNova = (opc = {}) => {
  const { caixa = [0.07, 0.17, 0.92, 0.69] } = opc; lente ||= criarLente();
  const a = { asp: camera.aspect, fov: camera.fov, near: camera.near, olho: camera.position.clone(), quat: camera.quaternion.clone() };
  // o corpo todo entra na conta, menos as pernas: retrato da cintura para cima
  const cab = pescador.raiz.getObjectByName('cabeca_') || (() => { let c; pescador.raiz.traverse((o) => { if (!c && o.isGroup && Math.abs(o.position.y - 1.175) < 1e-3) c = o; }); if (c) c.name = 'cabeca_'; return c; })();
  const rot = cab.rotation.clone(), P = pescador.raiz.position, comp = tam();
  // a câmera vai para o lado do peixe: ele vem para a frente e o pescador aparece de rosto, logo atrás
  const lado0 = Math.cos(poseCam) * (pos.x - P.x) - Math.sin(poseCam) * (pos.z - P.z), vira = Math.sign(lado0 || 1) * (opc.vira ?? melhorGiro()), ang_ = poseCam + vira;
  const dir = new THREE.Vector3(Math.sin(ang_), 0, Math.cos(ang_)), lado = new THREE.Vector3(dir.z, 0, -dir.x);
  const gP = peixe3d.grupo, eraP = [gP.position.clone(), gP.quaternion.clone()], giraP = new THREE.Quaternion().setFromAxisAngle(CIMA, vira + (opc.giraPeixe || 0)); gP.position.sub(pos).applyQuaternion(giraP).add(pos); gP.quaternion.premultiply(giraP);
  { const raizY = pescador.raiz.rotation.y, quer = Math.atan2(-dir.z, dir.x), d = Math.atan2(Math.sin(quer - raizY), Math.cos(quer - raizY)); cab.rotation.y = THREE.MathUtils.clamp(d * 0.62, -0.85, 0.85); cab.rotation.z = 0.02; }
  const s = pescador.raiz.scale.x, pts = [];
  const cabP = cab.getWorldPosition(new THREE.Vector3()); for (const [l, y] of [[-0.6, 0.6], [0.6, 0.6], [-0.4, -0.75], [0.4, -0.75]]) pts.push(cabP.clone().addScaledVector(lado, l * s).setY(cabP.y + y * s));
  const g = peixe3d.grupo; g.updateMatrixWorld(true); const meia = comp * 0.24; for (const k of [0, 0.5, 1.02]) { const c = noCorpo(k); for (const l of [-meia, meia]) pts.push(c.clone().addScaledVector(lado, l)); }
  const topo = pos.clone(); topo.y += 0.45; pts.push(topo);
  camera.clearViewOffset(); camera.aspect = RF / HF; camera.fov = opc.fov ?? 40; camera.near = 0.1;
  // acha distância e centro em que tudo cabe na caixa
  let c = pts.reduce((v, p) => v.add(p), new THREE.Vector3()).divideScalar(pts.length), D = 8; const v = new THREE.Vector3();
  const mede = () => { camera.position.copy(c).addScaledVector(dir, D); camera.position.y += D * (opc.alto ?? 0.1); camera.lookAt(c); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of pts) { v.copy(p).project(camera); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return [x0, x1, y0, y1]; };
  const bx = [caixa[0] * 2 - 1, caixa[2] * 2 - 1], by = [1 - caixa[3] * 2, 1 - caixa[1] * 2];
  for (let i = 0; i < 24; i++) { const [x0, x1, y0, y1] = mede(); const k = Math.max((x1 - x0) / (bx[1] - bx[0]), (y1 - y0) / (by[1] - by[0])); D *= 1 + (k - 1) * 0.7; const h = Math.tan(camera.fov * Math.PI / 360) * D; c.addScaledVector(lado, ((x0 + x1) / 2 - (bx[0] + bx[1]) / 2) * h * camera.aspect * 0.7); c.y += ((y0 + y1) / 2 - (by[0] + by[1]) / 2) * h * 0.7; }
  mede();
  const foco = Math.max(...pts.map((p) => v.copy(p).sub(camera.position).dot(dir) * -1)), centro = v.copy(c).project(camera).clone();
  renderer.setPixelRatio(1); renderer.setSize(RF, HF, false);
  const [tomLuz] = COR_LUZ[periodo] || COR_LUZ.dia, furoEra = furo.value.clone(), vis = new Map(cena.children.map((o) => [o, o.visible])), cond = [renderer.autoClear, sol.intensity, hemi.intensity, sol.position.clone(), sol.color.clone(), sol.target.position.clone()];
  // uma cena só, com a mesma luz e as sombras de verdade: os dois pertencem ao lugar
  for (const o of cena.children) if (o === linhaAtras || o.isPoints || (o.isInstancedMesh && !o.frustumCulled) || (o.isMesh && o.geometry?.type === 'RingGeometry')) o.visible = false;
  { const n = P.clone().setY(chaoY + 0.9).applyMatrix4(camera.matrixWorldInverse); furo.value.set(n.x, n.y, n.z, 1); } fotoLigada.value.copy(new THREE.Vector4(...noCorpo(0.5).applyMatrix4(camera.matrixWorldInverse).toArray(), 1));
  const vidro_ = cena.getObjectByProperty('position', mundo.lampiao), vidroEra = vidro_?.visible; if (vidro_) vidro_.visible = false; // o lampião fica fora da foto
  camera.near = 0.5; camera.far = 260; camera.updateProjectionMatrix(); mundo.vista(true);
  sol.target.position.copy(c); sol.position.copy(c).addScaledVector(dir, 11).addScaledVector(lado, -9).setY(c.y + 13); sol.color.set(tomLuz); sol.intensity = cond[1] * (periodo === 'noite' ? 1.4 : 1.12); hemi.intensity = cond[2] * (periodo === 'noite' ? 1.25 : 0.95);
  renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(lente.alvo_); renderer.clear(); renderer.render(cena, camera);
  const R = lente.revela.uniforms; R.cor.value = lente.alvo_.texture; R.fundo.value = lente.alvo_.depthTexture; R.perto.value = camera.near; R.longe.value = camera.far; R.foco.value = foco; R.ar.value.copy(bruma.cor.value); R.sol.value.set(tomLuz); R.nevoa.value = opc.nevoa ?? (periodo === 'noite' ? 0.22 : 0.42); R.clarao.value = periodo === 'noite' ? 0.05 : 0.13; R.centro.value.set((centro.x + 1) / 2, (centro.y + 1) / 2);
  lente.tela.material = lente.revela; renderer.setRenderTarget(null); renderer.render(lente.cena, lente.cam); fotoLigada.value.w = 0; if (vidro_) vidro_.visible = vidroEra;
  const t = document.createElement('canvas'); t.width = RF; t.height = HF; t.getContext('2d').drawImage(renderer.domElement, 0, 0);
  // devolve tudo
  for (const [o, q] of vis) o.visible = q; furo.value.copy(furoEra); [renderer.autoClear, sol.intensity, hemi.intensity] = cond; sol.position.copy(cond[3]); sol.color.copy(cond[4]); sol.target.position.copy(cond[5]); cab.rotation.copy(rot); gP.position.copy(eraP[0]); gP.quaternion.copy(eraP[1]);
  camera.aspect = a.asp; camera.fov = a.fov; camera.near = a.near; camera.position.copy(a.olho); camera.quaternion.copy(a.quat); camera.updateProjectionMatrix(); renderer.shadowMap.needsUpdate = true;
  if (opc.tela) return t;
  return t.toDataURL(opc.png ? 'image/png' : 'image/jpeg', 0.92);
};

// ---------- acabamentos: a foto pronta para guardar, 1080x1920 ----------
const BEGE = '#fffaf0', TINTA = '#43230f';
const semente = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
function borda(x, X, Y, L, A, r, solta = 5) { // contorno cortado à mão
  const p = [], reta = (a, b, c, d, n) => { for (let i = 0; i < n; i++) p.push([a + (c - a) * i / n + (r() - 0.5) * solta, b + (d - b) * i / n + (r() - 0.5) * solta]); };
  reta(X, Y, X + L, Y, 16); reta(X + L, Y, X + L, Y + A, 22); reta(X + L, Y + A, X, Y + A, 16); reta(X, Y + A, X, Y, 22);
  x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath();
}
function tabua(x, X, Y, L, A, sem, claro = '#d9a566') { // uma tábua com veios, luz em cima e lateral escura embaixo
  const r = semente(sem); x.save(); x.shadowColor = 'rgba(20,10,4,.55)'; x.shadowBlur = 22; x.shadowOffsetY = 12; borda(x, X, Y + 9, L, A, semente(sem)); x.fillStyle = '#3d2413'; x.fill(); x.restore();
  x.save(); borda(x, X, Y, L, A, semente(sem)); const g = x.createLinearGradient(0, Y, 0, Y + A); g.addColorStop(0, '#e7b97a'); g.addColorStop(0.12, claro); g.addColorStop(1, '#c08a4c'); if (A > L) { const h = x.createLinearGradient(X, 0, X + L, 0); h.addColorStop(0, '#e7b97a'); h.addColorStop(0.2, claro); h.addColorStop(1, '#b98245'); x.fillStyle = h; } else x.fillStyle = g; x.fill(); x.clip(); x.lineCap = 'round';
  const deitada = L > A, C = deitada ? L : A, E_ = deitada ? A : L; const ponto = (a, b) => (deitada ? [X + a, Y + b] : [X + b, Y + a]);
  for (let i = 0; i < E_ / 7; i++) { const b = r() * E_, a = r() * C * 0.6 - 40, c = a + C * (0.25 + r() * 0.6), o = (r() - 0.5) * 16; x.strokeStyle = r() < 0.75 ? '#9a6430' : '#f0ca90'; x.globalAlpha = 0.12 + r() * 0.3; x.lineWidth = 1 + r() * 2.6; x.beginPath(); x.moveTo(...ponto(a, b)); x.bezierCurveTo(...ponto(a + (c - a) * 0.33, b + o), ...ponto(a + (c - a) * 0.66, b - o), ...ponto(c, b + o * 0.4)); x.stroke(); }
  x.globalAlpha = 0.5; for (let k = 0; k < Math.max(1, C / 700); k++) { const [nx, ny] = ponto(C * (0.12 + r() * 0.76), E_ * (0.2 + r() * 0.6)); for (let i = 0; i < 3; i++) { x.strokeStyle = '#8a5a2e'; x.lineWidth = 2.4; x.beginPath(); x.ellipse(nx, ny, (deitada ? 17 : 8) * (1 - i * 0.3), (deitada ? 8 : 17) * (1 - i * 0.3), 0, 0, 7); x.stroke(); } }
  x.restore();
}
function corda(x, pts, l = 15) { // corda torcida ao longo de uma curva
  x.save(); x.lineCap = 'round'; x.lineJoin = 'round'; const risca = (cor, w, dy = 0) => { x.strokeStyle = cor; x.lineWidth = w; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b + dy) : x.moveTo(a, b + dy))); x.stroke(); };
  x.shadowColor = 'rgba(20,10,4,.5)'; x.shadowBlur = 10; x.shadowOffsetY = 8; risca('#6d4a26', l + 4); x.shadowColor = 'transparent'; risca('#cfa468', l); risca('#ecd09a', l * 0.3, -l * 0.22);
  x.strokeStyle = '#8a6233'; x.lineWidth = 3; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], q = Math.atan2(d - b, c - a); x.save(); x.translate((a + c) / 2, (b + d) / 2); x.rotate(q); x.beginPath(); x.moveTo(-5, l * 0.46); x.quadraticCurveTo(0, 0, 6, -l * 0.46); x.stroke(); x.restore(); } x.restore();
}
/** Texto queimado na madeira. */
function aFogo(x, t, X, Y, fonte, cor = '#4b2712') { x.save(); x.font = fonte; x.fillStyle = 'rgba(255,226,170,.65)'; x.fillText(t, X, Y + 3); x.shadowColor = 'rgba(90,40,10,.55)'; x.shadowBlur = 9; x.fillStyle = cor; x.fillText(t, X, Y); x.restore(); }
function cabe(x, t, corpo, L, fam = 'Lilita') { do x.font = `${corpo}px ${fam}`; while (x.measureText(t).width > L && corpo-- > 20); return `${corpo}px ${fam}`; }
function porMarca(x, X, Y, w) { if (marcaImg.complete && marcaImg.naturalWidth) x.drawImage(marcaImg, X, Y, w, w * marcaImg.naturalHeight / marcaImg.naturalWidth); }
function carimbo(x, t, X, Y, cor, giro = -0.13) { x.save(); x.translate(X, Y); x.rotate(giro); x.font = '40px Lilita'; const w = x.measureText(t).width + 50; x.globalAlpha = 0.86; x.strokeStyle = x.fillStyle = cor; x.lineWidth = 6; x.beginPath(); x.roundRect(-w / 2, -36, w, 72, 13); x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 0, 3); x.restore(); }
const dadosFoto = () => { const reg = estado.album[peixe.id]; return { nome: peixe.nome, medidas: `${peso < 1 ? `${Math.round(peso * 1000)} g` : `${peso.toFixed(1).replace('.', ',')} kg`}  ·  ${centimetros(peixe, peso)} cm`, pe: `${estado.nome ? `${estado.nome} · ` : ''}${REGIOES.find((r) => r.id === estado.regiao).nome} · ${new Date().toLocaleDateString('pt-BR')}`, rar: RARIDADE[peixe.raridade], cor: COR_RARIDADE[peixe.raridade], selo: reg && reg.recorde <= peso && reg.qtd > 1 ? 'Recorde' : porteDe(peixe, peso) === 2 ? 'Troféu' : '' }; };
window.__giro = melhorGiro;
window.__acabar = (estilo, opc = {}) => {
  const f = __fotoNova({ ...(estilo === 1 ? { caixa: [0.07, 0.19, 0.92, 0.72] } : {}), ...opc, tela: true }), d = dadosFoto(), t = document.createElement('canvas'); t.width = RF; t.height = HF; const x = t.getContext('2d'); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  if (estilo === 1) { // retrato: só a cena, com o nome sobre a sombra de baixo
    x.drawImage(f, 0, 0); const g = x.createLinearGradient(0, 1240, 0, HF); g.addColorStop(0, 'rgba(38,20,9,0)'); g.addColorStop(0.42, 'rgba(38,20,9,.78)'); g.addColorStop(1, 'rgba(30,15,6,.96)'); x.fillStyle = g; x.fillRect(0, 1240, RF, HF - 1240);
    x.font = cabe(x, d.nome, 128, 610); x.fillStyle = BEGE; x.fillText(d.nome, 72, 1572); x.font = '64px Lilita'; x.fillStyle = '#ffd34d'; x.fillText(d.medidas, 72, 1656); x.font = '600 38px Baloo'; x.fillStyle = 'rgba(255,250,240,.85)'; x.fillText([d.rar, d.selo].filter(Boolean).join(' · '), 72, 1452 - 0); x.fillText(d.pe, 72, 1722); porMarca(x, 736, 1478, 280);
  } else if (estilo === 2) { // foto revelada, presa na corda
    for (let i = 0; i < 4; i++) tabua(x, i * 270 + 3, -30, 264, HF + 60, 5 + i * 7); x.fillStyle = 'rgba(52,26,10,.62)'; x.fillRect(0, 0, RF, HF);
    const fio = Array.from({ length: 91 }, (_, i) => [i * 12, 262 + Math.sin(i / 90 * Math.PI) * 46]); 
    x.save(); x.translate(RF / 2, 300); x.rotate(-0.022); x.translate(-RF / 2, -300); x.save(); x.shadowColor = 'rgba(15,8,3,.6)'; x.shadowBlur = 46; x.shadowOffsetY = 26; borda(x, 84, 300, 912, 1376, semente(31), 4); x.fillStyle = '#fbf0d8'; x.fill(); x.restore();
    const r = semente(9); x.save(); borda(x, 84, 300, 912, 1376, semente(31), 4); x.clip(); const pg = x.createLinearGradient(84, 300, 996, 1676); pg.addColorStop(0, 'rgba(255,255,255,.5)'); pg.addColorStop(1, 'rgba(190,140,80,.25)'); x.fillStyle = pg; x.fillRect(84, 300, 912, 1376); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(150,105,55,${0.05 + r() * 0.1})`; x.fillRect(84 + r() * 912, 300 + r() * 1376, 2 + r() * 7, 2); } x.restore();
    x.save(); x.beginPath(); x.roundRect(126, 346, 828, 1010, 8); x.clip(); x.drawImage(f, 0, 196, RF, RF * 1010 / 828, 126, 346, 828, 1010); x.strokeStyle = 'rgba(60,30,10,.35)'; x.lineWidth = 6; x.strokeRect(126, 346, 828, 1010); x.restore();
    x.fillStyle = TINTA; x.font = cabe(x, d.nome, 104, 530); x.fillText(d.nome, 134, 1470); x.font = '58px Lilita'; x.fillStyle = '#c8431c'; x.fillText(d.medidas, 134, 1546); x.font = '600 36px Baloo'; x.fillStyle = '#7a5636'; x.fillText(d.pe, 134, 1610); porMarca(x, 716, 1470, 236); carimbo(x, d.selo || d.rar, 822, 1418 - 6, d.cor);
    x.restore(); corda(x, fio, 17);
    for (const X of [176, 912]) { x.save(); x.translate(X, X < 500 ? 296 : 288); x.rotate(X < 500 ? 0.05 : -0.06); for (const [o, c] of [[-13, '#c99455'], [13, '#e0b074']]) { x.fillStyle = '#4a2c15'; x.beginPath(); x.roundRect(o - 14, -78, 28, 158, 8); x.fill(); x.fillStyle = c; x.beginPath(); x.roundRect(o - 11, -75, 22, 152, 6); x.fill(); } x.fillStyle = '#8d9498'; x.fillRect(-29, -18, 58, 11); x.fillStyle = '#dfe5e6'; x.fillRect(-29, -18, 58, 4); x.restore(); }
  } else { // quadro de madeira, com o nome marcado a fogo
    for (let i = 0; i < 4; i++) tabua(x, i * 270 + 3, -30, 264, HF + 60, 5 + i * 7); x.fillStyle = 'rgba(52,26,10,.62)'; x.fillRect(0, 0, RF, HF);
    x.drawImage(f, 0, 90, RF, 1330, 54, 200, 972, 1197); x.save(); const s = x.createLinearGradient(0, 200, 0, 290); s.addColorStop(0, 'rgba(25,12,4,.6)'); s.addColorStop(1, 'rgba(25,12,4,0)'); x.fillStyle = s; x.fillRect(54, 200, 972, 90); x.restore();
    tabua(x, 22, 170, 62, 1260, 13); tabua(x, 996, 170, 62, 1260, 17); tabua(x, 6, 140, 1068, 74, 21); tabua(x, 6, 1376, 1068, 372, 27);
    for (const [a, b] of [[52, 176], [1028, 176], [52, 1424], [1028, 1424], [52, 1700], [1028, 1700]]) { x.fillStyle = '#3a2a20'; x.beginPath(); x.arc(a, b + 2, 13, 0, 7); x.fill(); x.fillStyle = '#8f8a84'; x.beginPath(); x.arc(a, b, 11, 0, 7); x.fill(); x.fillStyle = '#d9d6cf'; x.beginPath(); x.arc(a - 3, b - 4, 4, 0, 7); x.fill(); }
    aFogo(x, d.nome, 98, 1536, cabe(x, d.nome, 124, 575)); aFogo(x, d.medidas, 98, 1622, '64px Lilita', '#8a2f12'); aFogo(x, d.pe, 98, 1690, '600 37px Baloo', '#5d3518'); porMarca(x, 716, 1476, 268); carimbo(x, d.selo || d.rar, 850, 1432, '#6b2a10', -0.06);
  }
  return t.toDataURL('image/jpeg', 0.9);
};
