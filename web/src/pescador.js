import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lam = (o) => new THREE.MeshLambertMaterial(typeof o === 'string' ? { color: o } : o);

/** Pescador olhando para +X local. */
export function criarPescador(cena) {
  const raiz = new THREE.Group(), tronco = new THREE.Group();
  const camisa = lam('#2f7d8c'), jeans = lam('#b9a27a'), jeans2 = lam('#d9672f'), pele = lam('#f0b98d'),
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
  const sola = lam('#2c1c12'), cinto = lam('#4a2e1c'), camisaEsc = lam('#256a76'), botao = lam('#fbf3e2');
  const bloco = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
  const torno = (pontos, ini = 0, arco = Math.PI * 2) => new THREE.LatheGeometry(pontos.map(([x, y]) => new THREE.Vector2(x, y)), 28, ini, arco);
  // pernas e botas
  const pernas = [];
  for (const s of [-1, 1]) {
    const quadril = new THREE.Group(), perna = new THREE.Group(); // gira no quadril para andar
    quadril.position.y = 0.96; perna.position.y = -0.96; quadril.add(perna); raiz.add(quadril); pernas.push(quadril);
    m(perna, bloco(0.52, 0.09, 0.31, 0.04), sola, V(0.09, 0.045, s * 0.21));
    m(perna, bloco(0.46, 0.19, 0.29, 0.09), bota, V(0.07, 0.18, s * 0.21));
    m(perna, new THREE.CylinderGeometry(0.15, 0.155, 0.22, 18), bota, V(-0.03, 0.34, s * 0.21));
    m(perna, new THREE.TorusGeometry(0.15, 0.028, 8, 20), cinto, V(-0.03, 0.45, s * 0.21), null, [Math.PI / 2, 0, 0]);
    membro(perna, V(-0.03, 0.46, s * 0.2), V(-0.02, 0.96, s * 0.16), 0.145, jeans);
    m(perna, bloco(0.07, 0.17, 0.17, 0.02), jeans, V(0.12, 0.72, s * 0.22));
  }
  m(raiz, torno([[0.001, -0.14], [0.22, -0.11], [0.31, 0], [0.31, 0.12]]), jeans, V(-0.02, 0.96, 0), V(0.92, 1, 1.12));
  m(raiz, new THREE.CylinderGeometry(0.315, 0.315, 0.09, 28), cinto, V(-0.02, 1.08, 0), V(0.93, 1, 1.13));
  m(raiz, bloco(0.05, 0.09, 0.12, 0.015), ouro, V(0.275, 1.08, 0));
  // tronco, gola e botões
  tronco.position.y = 1.08; raiz.add(tronco);
  m(tronco, torno([[0.3, 0], [0.31, 0.18], [0.36, 0.44], [0.37, 0.6], [0.3, 0.73], [0.17, 0.8], [0.001, 0.81]]), camisa, V(-0.02, 0, 0), V(0.93, 1, 1.14));
  for (let i = 0; i < 4; i++) m(tronco, bola, botao, V(0.29 + i * 0.012, 0.13 + i * 0.15, 0), V(0.022, 0.03, 0.03));
  for (const s of [-1, 1]) m(tronco, bloco(0.2, 0.05, 0.17, 0.02), camisaEsc, V(0.15, 0.78, s * 0.11), null, [s * 0.35, s * 0.5, -0.5]);
  m(tronco, new THREE.CylinderGeometry(0.12, 0.13, 0.16, 16), pele, V(0, 0.83, 0));
  // colete aberto na frente, com bolsos
  m(tronco, torno([[0.325, 0.06], [0.335, 0.2], [0.385, 0.45], [0.395, 0.6], [0.325, 0.72], [0.22, 0.79]], Math.PI / 2 + 0.55, Math.PI * 2 - 1.1), jeans2, V(-0.02, 0, 0), V(0.95, 1, 1.15));
  for (const s of [-1, 1]) {
    m(tronco, bloco(0.08, 0.15, 0.16, 0.025), jeans2, V(0.31, 0.22, s * 0.24), null, [0, -s * 0.62, 0]);
    m(tronco, bloco(0.09, 0.035, 0.17, 0.012), cinto, V(0.32, 0.3, s * 0.24), null, [0, -s * 0.62, 0]);
    m(tronco, bloco(0.06, 0.1, 0.11, 0.02), jeans2, V(0.35, 0.51, s * 0.22), null, [0, -s * 0.55, 0]);
  }
  // braços: manga dobrada, antebraço e mão
  const braco = (ombro, cotovelo, mao) => {
    m(tronco, bola, camisa, ombro, V(0.14, 0.13, 0.14));
    membro(tronco, ombro, cotovelo, 0.105, camisa);
    m(tronco, bola, camisaEsc, cotovelo, V(0.118, 0.11, 0.118));
    membro(tronco, cotovelo, mao, 0.072, pele);
    m(tronco, bola, pele, mao, V(0.105, 0.09, 0.1));
    m(tronco, bola, pele, mao.clone().add(V(0.02, 0.085, 0)), V(0.045, 0.055, 0.045));
  };
  braco(V(0, 0.64, 0.4), V(0.2, 0.3, 0.5), V(0.62, 0.38, 0.2));
  // o braço esquerdo é separado, para poder acenar
  const ombro = V(0, 0.64, -0.4), aceno = new THREE.Group(), antes = tronco.children.length;
  braco(ombro, V(0.36, 0.36, -0.42), V(0.86, 0.54, -0.05));
  aceno.position.copy(ombro);
  for (const o of tronco.children.slice(antes)) { o.position.sub(ombro); aceno.add(o); }
  tronco.add(aceno);
  let acenando = -9;
  let pediu = false, altura = 0.3, passada = 0, andando = 0;

  const cabeca = new THREE.Group(); cabeca.position.set(0.02, 1.2, 0); cabeca.rotation.y = -0.25; cabeca.scale.setScalar(0.84); tronco.add(cabeca);
  m(cabeca, bola, pele, V(0, 0, 0), V(0.46, 0.46, 0.46));
  for (const s of [-1, 1]) {
    m(cabeca, bola, preto, V(0.425, 0.04, s * 0.15), V(0.04, 0.07, 0.048));
    m(cabeca, bola, lam('#ffffff'), V(0.462, 0.065, s * 0.158), V(0.012, 0.018, 0.016));
    m(cabeca, bola, barba, V(0.42, 0.15, s * 0.16), V(0.04, 0.022, 0.085));
    m(cabeca, bola, lam('#ee9379'), V(0.38, -0.09, s * 0.26), V(0.05, 0.055, 0.075));
    m(cabeca, bola, pele, V(-0.02, -0.02, s * 0.45), V(0.09, 0.12, 0.055));
  }
  m(cabeca, bola, lam('#eaa57c'), V(0.465, -0.06, 0), V(0.08, 0.075, 0.08));
  m(cabeca, new THREE.TorusGeometry(0.11, 0.022, 8, 16, Math.PI), preto, V(0.42, -0.17, 0), null, [0, Math.PI / 2, Math.PI]);
  m(cabeca, bola, barba, V(-0.08, 0.06, 0), V(0.44, 0.45, 0.48));
  const chapeu = new THREE.Group(), naCara = new THREE.Group(), noCorpo = new THREE.Group();
  cabeca.add(chapeu, naCara); tronco.add(noCorpo);
  const meia = new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const cil = (r1, r2, h) => new THREE.CylinderGeometry(r1, r2, h, 24);
  const branco = lam('#f7f3e8'), escuro = lam('#22303a'), bege = lam('#e3bd6a');
  const CHAPEUS = {
    bone() {
      m(chapeu, meia, palha, V(-0.02, 0.17, 0), V(0.5, 0.4, 0.5), [0, 0, 0.14]);
      m(chapeu, bola, palha, V(0.43, 0.24, 0), V(0.3, 0.04, 0.3), [0, 0, 0.16]);
      m(chapeu, bola, fita, V(-0.07, 0.56, 0), V(0.06, 0.035, 0.06));
    },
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
    nenhum() {
      m(chapeu, bola, barba, V(-0.05, 0.25, 0), V(0.43, 0.29, 0.45));
      for (const [x, z] of [[0.24, -0.16], [0.3, 0.05], [0.18, 0.22]]) m(chapeu, bola, barba, V(x, 0.36, z), V(0.14, 0.11, 0.14));
    },
  };
  const ACESSORIOS = {
    nenhum() {},
    oculos() {
      for (const s of [-1, 1]) m(naCara, bola, escuro, V(0.46, 0.05, s * 0.15), V(0.035, 0.085, 0.11));
      m(naCara, cil(0.015, 0.015, 0.1), escuro, V(0.47, 0.07, 0), null, [Math.PI / 2, 0, 0]);
    },
    bigode() { for (const s of [-1, 1]) m(naCara, bola, barba, V(0.45, -0.13, s * 0.09), V(0.06, 0.05, 0.13), [s * 0.35, 0, 0]); },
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
    CHAPEUS[r.chapeu](); ACESSORIOS[r.acessorio]();
  }
  cena.add(raiz);

  // Vara em gomos, que enverga
  const GOMOS = 12, gomos = [], matVara = lam('#7a3f1f');
  for (let i = 0; i < GOMOS; i++) {
    const r = 0.055 - i * 0.0036;
    const g = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.003, r, 1, 8), matVara);
    g.castShadow = true; cena.add(g); gomos.push(g);
  }
  const molinete = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 16), lam('#c9d4da'));
  cena.add(molinete);
  const ponta = V(0, 0, 0);

  return {
    raiz, ponta, vestir,
    acenar() { pediu = true; },
    /** Passo: fase da passada (radianos), força de 0 a 1 e altura do chão. */
    andar(fase, forca, y) { passada = fase; andando = forca; altura = y; },
    mostrarVara(v) { for (const g of gomos) g.visible = v; molinete.visible = v; },
    cor(hex) { matVara.color.set(hex); },
    /** balanco: -1 para trás, +1 para a frente. curva: 0 a 1. */
    animar(t, balanco, curva, alvo) {
      if (pediu) { pediu = false; acenando = t; }
      // levanta o braço, balança e baixa
      const k = (t - acenando) / 1.8, sobe = k >= 0 && k < 1 ? Math.min(1, Math.sin(k * Math.PI) * 2) : 0;
      aceno.rotation.set(sobe * (1.7 + Math.sin(t * 13) * 0.35), 0, sobe * 0.7);
      const balanca = Math.sin(passada) * 0.62 * andando;
      pernas[0].rotation.z = balanca; pernas[1].rotation.z = -balanca;
      raiz.position.y = altura + Math.abs(Math.cos(passada)) * 0.07 * andando + (sobe ? Math.abs(Math.sin(t * 9)) * 0.05 : 0);
      tronco.rotation.y = Math.sin(passada) * 0.1 * andando;
      tronco.rotation.z = -0.07 * andando - balanco * 0.22 + curva * 0.14 + Math.sin(t * 1.8) * 0.012;
      tronco.scale.y = 1 + Math.sin(t * 1.8) * 0.008;
      cabeca.rotation.z = Math.sin(t * 0.9) * 0.03;
      raiz.updateMatrixWorld(true);
      const base = tronco.localToWorld(V(0.55, 0.3, 0.22));
      const frente = tronco.localToWorld(V(1.55, 1.55 - balanco * 0.2, -0.3)).sub(base).normalize();
      if (balanco < 0) frente.lerp(V(0.25, 1, 0.1), -balanco).normalize();
      const puxa = alvo.clone().sub(base).normalize();
      let ant = base.clone();
      const comp = 3.0 / GOMOS;
      const dir = frente.clone();
      for (let i = 0; i < GOMOS; i++) {
        dir.lerp(puxa.clone().setY(puxa.y - 0.4).normalize(), curva * 0.02 * (i + 1) * 0.9).normalize();
        const prox = ant.clone().addScaledVector(dir, comp);
        gomos[i].position.copy(ant).add(prox).multiplyScalar(0.5);
        gomos[i].scale.y = comp * 1.04;
        gomos[i].quaternion.setFromUnitVectors(V(0, 1, 0), dir);
        ant = prox;
      }
      ponta.copy(ant);
      molinete.position.copy(base).addScaledVector(frente, 0.42).add(V(0, -0.1, 0));
      molinete.rotation.set(Math.PI / 2, 0, t * (curva > 0.3 ? 14 : 0));
    },
  };
}
