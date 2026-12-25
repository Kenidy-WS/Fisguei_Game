import * as THREE from 'three';
import escultura from './modelos/pescador.bin';
import { criarVara } from './varas3d.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lam = (o) => new THREE.MeshLambertMaterial(typeof o === 'string' ? { color: o } : o);

/** Lê as peças esculpidas: cabeçalho em JSON e, em seguida, posição, normal, cor e índice de cada uma. */
function ler(bytes) {
  const b = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), n = new DataView(b).getUint32(0, true), base = 4 + n;
  const quatro = (x) => (x + 3) & ~3;
  return JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))).map(([grupo, mat, nv, ni, ini]) => {
    let p = base + ini;
    const pos = Float32Array.from(new Int16Array(b, p, nv * 3), (v) => v / 12000); p += quatro(nv * 6);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, p, nv * 3), 3, true)); p += quatro(nv * 3);
    g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(b, p, nv * 3), 3, true)); p += quatro(nv * 3);
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, p, ni), 1));
    return [grupo, mat, g];
  });
}

/** Pescador olhando para +X local. */
export function criarPescador(cena) {
  const raiz = new THREE.Group(), tronco = new THREE.Group();
  const camisa = lam('#2f7d8c'), jeans = lam('#b9a27a'), jeans2 = lam('#d9672f'), pele = lam({ color: '#ffcfa8', emissive: '#4d2c1a' }),
    barba = lam('#3d2417'), palha = lam('#e9663c'), fita = lam('#fbf3e2'), bota = lam('#6b4128'), preto = lam('#2a1a10'), ouro = lam('#f4cd55');
  const m = (pai, geo, mat, p, esc, rot) => {
    const o = new THREE.Mesh(geo, mat);
    o.position.copy(p); if (esc) o.scale.copy(esc); if (rot) o.rotation.set(...rot);
    o.castShadow = true; pai.add(o); return o;
  };
  const bola = new THREE.SphereGeometry(1, 20, 14);
  const cap = (r, h) => new THREE.CapsuleGeometry(r, h, 6, 16);
  const membro = (pai, a, b, r, mat) => {
    const d = b.clone().sub(a), o = m(pai, cap(r, d.length()), mat, a.clone().addScaledVector(d, 0.5));
    o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  };
  const pintadas = [];
  const sola = lam('#2c1c12'), cinto = lam('#4a2e1c'), camisaEsc = lam('#256a76'), botao = lam('#fbf3e2');
  const bloco = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
  const torno = (pontos, ini = 0, arco = Math.PI * 2) => new THREE.LatheGeometry(pontos.map(([x, y]) => new THREE.Vector2(x, y)), 28, ini, arco);
  // corpo esculpido (arte/pescador.py): cada peça já vem com cor de sombra nas reentrâncias
  const TINTA = { calca: jeans, bota, sola, fita, camisa, colete: jeans2, ouro, cinto, pele, barba, palha, boca: lam('#8c4334') };
  for (const k of Object.keys(TINTA)) { const c = TINTA[k].clone(); c.vertexColors = true; pintadas.push([c, TINTA[k]]); TINTA[k] = c; }
  const pernas = [], tronco_ = tronco, aceno = new THREE.Group(), cabeca = new THREE.Group(), topete = new THREE.Group(), bone = new THREE.Group();
  tronco.position.y = 1.08; raiz.add(tronco);
  for (let k = 0; k < 2; k++) { // gira no quadril para andar
    const quadril = new THREE.Group(), perna = new THREE.Group();
    quadril.position.y = 0.96; perna.position.y = -0.96; quadril.add(perna); raiz.add(quadril); pernas.push(quadril); quadril.userData.dentro = perna;
  }
  // o braço esquerdo é separado, para poder acenar
  const ombro = V(0, 0.63, -0.4), braco = new THREE.Group();
  aceno.position.copy(ombro); braco.position.copy(ombro).negate(); aceno.add(braco); tronco.add(aceno);
  cabeca.position.set(0.02, 1.14, 0); cabeca.rotation.y = -0.25; cabeca.scale.setScalar(0.76); tronco.add(cabeca); cabeca.add(topete);
  const DESTINO = { perna0: pernas[0].userData.dentro, perna1: pernas[1].userData.dentro, raiz, tronco: tronco_, aceno: braco, cabeca, topete, bone };
  for (const [grupo, mat, geo] of ler(escultura)) { const o = new THREE.Mesh(geo, TINTA[mat]); o.castShadow = o.receiveShadow = true; DESTINO[grupo].add(o); }

  const brilho = new THREE.MeshBasicMaterial({ color: '#ffffff' }), olhos = [];
  for (const s of [-1, 1]) {
    // olho amendoado, inclinado com a curva do rosto
    const olho = new THREE.Group(); olho.position.set(0.41, 0.005, s * 0.158); olho.rotation.y = -s * 0.36; cabeca.add(olho); olhos.push(olho);
    m(olho, bola, preto, V(0, 0, 0), V(0.034, 0.09, 0.062)); m(olho, bola, brilho, V(0.028, 0.034, 0.016), V(0.009, 0.026, 0.021)); m(olho, bola, brilho, V(0.028, -0.036, -0.018), V(0.006, 0.012, 0.01));
  }
  const chapeu = new THREE.Group(), naCara = new THREE.Group(), noCorpo = new THREE.Group();
  cabeca.add(chapeu, naCara); tronco.add(noCorpo);
  let acenando = -9;
  let pediu = false, altura = 0.3, passada = 0, andando = 0;

  const meia = new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const cil = (r1, r2, h) => new THREE.CylinderGeometry(r1, r2, h, 24);
  const branco = lam('#f7f3e8'), escuro = lam('#22303a'), bege = lam('#e3bd6a');
  const CHAPEUS = {
    bone() { chapeu.add(bone); },
    palha() {
      m(chapeu, cil(0.84, 0.88, 0.06), bege, V(-0.03, 0.27, 0), null, [0, 0, 0.16]);
      m(chapeu, cil(0.36, 0.45, 0.34), bege, V(-0.07, 0.46, 0), null, [0, 0, 0.16]);
      m(chapeu, cil(0.43, 0.46, 0.1), palha, V(-0.055, 0.35, 0), null, [0, 0, 0.16]);
    },
    pescador() {
      m(chapeu, cil(0.38, 0.48, 0.32), palha, V(-0.05, 0.42, 0), null, [0, 0, 0.14]);
      m(chapeu, cil(0.5, 0.66, 0.16), palha, V(-0.02, 0.24, 0), null, [0, 0, 0.14]);
      m(chapeu, cil(0.46, 0.48, 0.07), fita, V(-0.035, 0.33, 0), null, [0, 0, 0.14]);
    },
    gorro() {
      m(chapeu, meia, palha, V(-0.03, 0.12, 0), V(0.5, 0.55, 0.51), [0, 0, 0.2]);
      m(chapeu, new THREE.TorusGeometry(0.45, 0.075, 8, 28), fita, V(-0.05, 0.19, 0), null, [Math.PI / 2, 0.2, 0]);
      m(chapeu, bola, fita, V(-0.17, 0.7, 0), V(0.12, 0.12, 0.12));
    },
    capitao() {
      m(chapeu, cil(0.54, 0.45, 0.26), branco, V(-0.05, 0.46, 0), null, [0, 0, 0.14]);
      m(chapeu, cil(0.46, 0.46, 0.13), escuro, V(-0.02, 0.3, 0), null, [0, 0, 0.14]);
      m(chapeu, bola, escuro, V(0.42, 0.25, 0), V(0.24, 0.035, 0.3), [0, 0, 0.12]);
      m(chapeu, bola, ouro, V(0.45, 0.36, 0), V(0.03, 0.07, 0.07));
    },
    nenhum() {},
  };
  const ACESSORIOS = {
    nenhum() {},
    oculos() {
      for (const s of [-1, 1]) m(naCara, bola, escuro, V(0.475, 0.045, s * 0.155), V(0.04, 0.095, 0.115));
      m(naCara, cil(0.015, 0.015, 0.1), escuro, V(0.485, 0.07, 0), null, [Math.PI / 2, 0, 0]);
    },
    bigode() { for (const s of [-1, 1]) m(naCara, bola, barba, V(0.485, -0.14, s * 0.085), V(0.05, 0.045, 0.115), [s * 0.35, 0, 0]); },
    barba() {
      m(naCara, bola, barba, V(0.17, -0.25, 0), V(0.35, 0.27, 0.4));
      for (const s of [-1, 1]) m(naCara, bola, barba, V(0.45, -0.13, s * 0.09), V(0.055, 0.045, 0.12), [s * 0.3, 0, 0]);
    },
    mochila() {
      m(noCorpo, new RoundedBoxGeometry(0.34, 0.62, 0.66, 4, 0.14), lam('#8a5a33'), V(-0.5, 0.36, 0));
      m(noCorpo, new RoundedBoxGeometry(0.12, 0.26, 0.46, 3, 0.05), lam('#a9754a'), V(-0.69, 0.24, 0));
      m(noCorpo, cil(0.12, 0.12, 0.7), lam('#3f8a45'), V(-0.5, 0.74, 0), null, [Math.PI / 2, 0, 0]);
    },
    lenco() {
      m(noCorpo, new THREE.TorusGeometry(0.17, 0.055, 8, 24), lam('#c23b3b'), V(0.01, 0.8, 0), null, [Math.PI / 2, 0, 0]);
      m(noCorpo, new THREE.ConeGeometry(0.15, 0.3, 4), lam('#c23b3b'), V(0.3, 0.66, 0), V(0.4, 1, 1), [Math.PI, 0, 0]);
    },
  };
  function vestir(r) {
    camisa.color.set(r.camisa); jeans2.color.set(r.colete); jeans.color.set(r.calca); palha.color.set(r.corChapeu);
    for (const g of [chapeu, naCara, noCorpo]) g.clear();
    topete.visible = r.chapeu === 'nenhum';
    for (const [c, de] of pintadas) c.color.copy(de.color);
    CHAPEUS[r.chapeu](); ACESSORIOS[r.acessorio]();
  }
  cena.add(raiz);

  // lanterna no cinto, só à noite: a luz do pescador sai dela
  const lanterna = new THREE.Group(), vidro = new THREE.MeshBasicMaterial({ color: '#ffe9a6' });
  m(lanterna, cil(0.075, 0.085, 0.05), escuro, V(0, -0.1, 0)); m(lanterna, cil(0.06, 0.065, 0.13), vidro, V(0, -0.01, 0));
  m(lanterna, new THREE.ConeGeometry(0.09, 0.07, 16), escuro, V(0, 0.09, 0)); m(lanterna, new THREE.TorusGeometry(0.045, 0.01, 6, 16), escuro, V(0, 0.14, 0));
  lanterna.position.set(-0.1, -0.12, 0.5); lanterna.visible = false; tronco.add(lanterna);
  let vara = null, varaVe = true, varaQual = '';
  const ponta = V(0, 0, 0);
  let recolhe = 0, giroM = 0, tAntes = 0;

  return {
    raiz, ponta, vestir,
    acenar() { pediu = true; },
    recolhendo(v) { recolhe += (v - recolhe) * 0.2; },
    /** Passo: fase da passada (radianos), força de 0 a 1 e altura do chão. */
    andar(fase, forca, y) { passada = fase; andando = forca; altura = y; },
    mostrarVara(v) { varaVe = v; if (vara) vara.grupo.visible = v; },
    /** Troca a vara da mão: modelo e pintura. */
    vara(indice, pintura) {
      const q = `${indice}:${pintura}`; if (q === varaQual) return; varaQual = q;
      if (vara) { cena.remove(vara.grupo); vara.descartar(); }
      vara = criarVara(indice, pintura); vara.grupo.visible = varaVe; cena.add(vara.grupo);
    },
    noite(v) { lanterna.visible = v; },
    /** balanco: -1 para trás, +1 para a frente. curva: 0 a 1. */
    animar(t, balanco, curva, alvo) {
      if (pediu) { pediu = false; acenando = t; }
      // levanta o braço, balança e baixa
      const k = (t - acenando) / 1.8, sobe = k >= 0 && k < 1 ? Math.min(1, Math.sin(k * Math.PI) * 2) : 0;
      aceno.rotation.set(sobe * (1.7 + Math.sin(t * 13) * 0.35), 0, sobe * 0.7);
      const balanca = Math.sin(passada) * 0.66 * andando;
      pernas[0].rotation.z = balanca; pernas[1].rotation.z = -balanca;
      raiz.position.y = altura + Math.abs(Math.cos(passada)) * 0.055 * andando + (sobe ? Math.abs(Math.sin(t * 9)) * 0.05 : 0);
      tronco.rotation.y = Math.sin(passada) * 0.1 * andando;
      tronco.rotation.z = -0.07 * andando - balanco * 0.22 + curva * 0.14 + Math.sin(t * 1.8) * 0.012;
      tronco.scale.y = 1 + Math.sin(t * 1.8) * 0.008;
      cabeca.rotation.z = Math.sin(t * 0.9) * 0.03;
      const pisca = t % 3.7; for (const o of olhos) o.scale.y = pisca < 0.14 ? 0.12 + Math.abs(pisca - 0.07) * 12 : 1; // pisca
      raiz.updateMatrixWorld(true);
      const base = tronco.localToWorld(V(0.55, 0.3, 0.22));
      const frente = tronco.localToWorld(V(1.55, 1.55 - balanco * 0.2, -0.3)).sub(base).normalize();
      if (balanco < 0) frente.lerp(V(0.25, 1, 0.1), -balanco).normalize();
      vara.posar(base, frente, alvo.clone().sub(base).normalize(), curva, V(0, 0, 1).transformDirection(tronco.matrixWorld), ponta);
      giroM -= Math.min(0.1, Math.max(0, t - tAntes)) * recolhe * 13; tAntes = t; vara.girar(giroM); // só a manivela gira
    },
  };
}
