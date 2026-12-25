import * as THREE from 'three';
import { criarMundo, NIVEL_AGUA } from './mundo.js';
import { MAPAS, doca, naDoca, pontoNaAgua } from './mapas.js';
import { criarPescador } from './pescador.js';
import { criarSombras, criarParticulas } from './efeitos.js';
import { PEIXES, REGIOES } from './peixes.js';
import './estilo.css';
import { carregar, salvar, novoEstado, vibrar, vibracaoLigada, som, iniciarSom, somLigado, ambiente } from './sistema.js';
import { criarUI } from './ui.js';
import { ROUPA_PADRAO } from './roupas.js';
import { VARAS, ISCAS, xpNecessario, missoesDoDia, peixeDoDia, hoje } from './regras.js';

const estado = carregar();
somLigado(estado.som);
estado.roupa = { ...ROUPA_PADRAO, ...estado.roupa };
vibracaoLigada(estado.vibracao);

// ---------- cena ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);

const cena = new THREE.Scene();
cena.background = new THREE.Color('#98c656');
const camera = new THREE.PerspectiveCamera(32, 1, 1, 200);

const hemi = new THREE.HemisphereLight('#f4fbff', '#7c8f4a', 2.0);
const sol = new THREE.DirectionalLight('#fff2d6', 1.7);
sol.position.set(-9, 18, 7);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -14, right: 14, top: 18, bottom: -18, near: 1, far: 50 });
sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.03;
cena.add(hemi, sol);

let mapa = MAPAS[estado.regiao];
const mundo = criarMundo(cena);
mundo.regiao(estado.regiao);
const pescador = criarPescador(cena);
pescador.raiz.rotation.y = 2.25;
pescador.raiz.scale.setScalar(1.15);
const sombras = criarSombras(cena, mapa);
const fx = criarParticulas(cena);

const lampiao = new THREE.PointLight('#ffb84d', 14, 9, 1.6);
// Luz conforme a hora do aparelho
const hora = new Date().getHours();
if (hora >= 19 || hora < 5) {
  hemi.color.set('#8fa8e0'); hemi.groundColor.set('#24324a'); hemi.intensity = 1.5;
  sol.color.set('#a8c0ff'); sol.intensity = 0.8; mundo.luz('#8598c8'); cena.background.set('#3c5a48');
  cena.add(lampiao);
} else if (hora >= 17 || hora < 7) {
  hemi.color.set('#ffe3c2'); sol.color.set('#ffb469'); sol.intensity = 2.1; sol.position.set(-14, 11, 5); mundo.luz('#ffe2cc');
}

// boia e linha
const boia = new THREE.Group();
const meia = (cor, ini) => new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 10, 0, 6.29, ini, Math.PI / 2), new THREE.MeshLambertMaterial({ color: cor }));
const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 6), new THREE.MeshLambertMaterial({ color: '#ffd447' }));
haste.position.y = 0.24;
boia.add(meia('#e8473f', 0), meia('#fbf6ea', Math.PI / 2), haste);
cena.add(boia);
const PONTOS = 24;
const linhaGeo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: PONTOS }, () => new THREE.Vector3()));
const linha = new THREE.Line(linhaGeo, new THREE.LineBasicMaterial({ color: '#f8fbff', transparent: true, opacity: 0.85 }));
linha.frustumCulled = false; cena.add(linha);

// ---------- jogo ----------
let fase = 'livre'; // livre, arremesso, espera, fisgada, briga, puxando, resultado
let tf = 0, espera = 0, beliscoes = [], peixe = null, peso = 0, zona = 'raso';
let pulso = 0, tensao = 0, progresso = 0, segurando = false, arranco = 0, proxArranco = 0, estalo = 0, iscaUsada = 'minhoca', salto = 0;
const ESTILOS = { calmo: { dura: 0.8, pausa: 1.3, recolhe: 1.05 }, arisco: { dura: 0.6, pausa: 0.6, recolhe: 1.05 }, pesado: { dura: 1.45, pausa: 1.15, recolhe: 0.85 }, saltador: { dura: 0.9, pausa: 1, recolhe: 1 } };
const origem = new THREE.Vector3(), alvo = new THREE.Vector3(), pos = new THREE.Vector3();
vestirRegiao();

const ui = criarUI(estado, {
  mirar: () => { if (fase !== 'livre') return; iniciarSom(); mudar('mirando'); },
  lancar: () => {
    if (fase !== 'mirando') return;
    const f = forca, p = mira(f);
    perfeito = f > 0.8 && f < 0.95;
    ui.forca(null); marca.visible = false; fase = 'livre';
    arremessar(p, true);
  },
  inclinar: (v) => { inclina = v; },
  desistir: () => { if (fase === 'espera' || fase === 'arremesso') recolherLinha(); },
  vestir: (r) => vestirPescador(r),
  provador: (v) => provar(v),
  segurar: (v) => { segurando = v; },
  continuar: () => { mudar('livre'); renovarMissoes(); ui.livre(); },
  viajar: (id) => ui.viagem(REGIOES.find((r) => r.id === id).nome, () => { estado.regiao = id; salvar(estado); vestirRegiao(); ui.livre(); }),
  mudou: () => { vestirPescador(estado.roupa); ambiente({ modo: estado.modo }); salvar(estado); pescador.cor(VARAS[estado.vara].cor); somLigado(estado.som); vibracaoLigada(estado.vibracao); },
  comecar: () => iniciarSom(),
  zerar: () => ui.viagem('Recomeçando', () => {
    const { som: s, vibracao } = estado;
    Object.assign(estado, novoEstado(), { som: s, vibracao, roupa: { ...ROUPA_PADRAO } });
    vestirPescador(estado.roupa);
    estado.missoes = missoesDoDia(estado.nivel);
    salvar(estado); pescador.cor(VARAS[estado.vara].cor); vestirRegiao(); ui.livre();
  }),
});
pescador.cor(VARAS[estado.vara].cor);
vestirPescador(estado.roupa);
function vestirPescador(r) {
  pescador.vestir(r);
  boia.children[0].material.color.set(r.boia);
}
/** Câmera chega perto para ver a roupa. */
function provar(v) {
  if (provando === v) return;
  provando = v;
  if (v && fase === 'mirando') { fase = 'livre'; ui.forca(null); marca.visible = false; }
  pescador.mostrarVara(!v); linha.visible = !v; boia.visible = !v;
  pescador.raiz.rotation.y = v ? -1.25 : 2.25;
}
/** Onde a boia cai para uma força de 0 a 1. */
function mira(f) {
  const base = doca(mapa).ponta, dist = 2 + f * 7;
  for (const g of [0, 0.2, -0.2, 0.4, -0.4, 0.65, -0.65, 0.9, -0.9, 1.2, -1.2]) {
    const ang = Math.atan2(-1, -0.35) + g;
    const p = new THREE.Vector3(base.x + Math.cos(ang) * dist, NIVEL_AGUA, base.z + Math.sin(ang) * dist);
    if (mapa.d(p.x, p.z) > 0.35 && Math.abs(p.x) < 5.3 && p.z > -9) return p;
  }
  return pontoNaAgua(mapa, 0.8);
}
function vestirRegiao() {
  mapa = MAPAS[estado.regiao];
  ambiente({ regiao: estado.regiao, noite: hora >= 19 || hora < 5, modo: estado.modo });
  mundo.regiao(estado.regiao);
  sombras.mudarMapa(mapa);
  lampiao.position.copy(mundo.lampiao);
  pescador.raiz.position.copy(doca(mapa).ponta).addScaledVector(doca(mapa).dir, 0.2);
  alvo.copy(pontoNaAgua(mapa, 1)).setY(NIVEL_AGUA);
}
function renovarMissoes() {
  if (!estado.missoes || estado.missoes.dia !== hoje()) { estado.missoes = missoesDoDia(estado.nivel); salvar(estado); }
}
renovarMissoes();
document.addEventListener('visibilitychange', () => {
  segurando = false;
  if (!document.hidden && fase === 'livre' && !provando) { renovarMissoes(); ui.livre(); }
});
/** Desistiu antes de o peixe fisgar: a isca volta. */
function recolherLinha() {
  if (iscaUsada !== 'minhoca') { estado.iscas[iscaUsada]++; estado.isca = iscaUsada; salvar(estado); }
  sombras.soltar(); mudar('livre'); ui.livre('Linha recolhida.');
}
ui.livre();

function mudar(f) { fase = f; tf = 0; }
let forca = 0, perfeito = false, inclina = 0, lado = 1, energia = 1, boiaY = 0, boiaV = 0, provando = false;
const marca = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.46, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false }));
marca.visible = false; cena.add(marca);
function arremessar(p, comForca = false) {
  if (fase !== 'livre' || provando) return;
  if (!comForca) perfeito = false;
  iniciarSom(); som.arremesso(); vibrar('leve');
  alvo.copy(p).setY(NIVEL_AGUA);
  zona = mapa.d(p.x, p.z) > mapa.fundo ? 'fundo' : 'raso';
  iscaUsada = estado.isca;
  if (iscaUsada !== 'minhoca') {
    estado.iscas[iscaUsada]--;
    if (estado.iscas[iscaUsada] <= 0) estado.isca = 'minhoca';
    salvar(estado);
  }
  mudar('arremesso');
  ui.pescando(perfeito ? 'Lançamento perfeito!' : zona === 'fundo' ? 'Água funda: peixe maior, briga forte' : 'Água rasa: fisgada tranquila');
}
function sortear() {
  const noite = hora >= 18 || hora < 6;
  const daqui = PEIXES.filter((p) => p.regiao === estado.regiao && p.nivel <= estado.nivel && (estado.modo === 'desafio' || p.raridade < 4));
  let ok = daqui.filter((p) => p.zona === zona || p.zona === 'ambos');
  if (!ok.length) ok = daqui;
  const pesos = ok.map((p) => {
    let w = [0, 100, 45, 18, 4][p.raridade];
    if (!estado.album[p.id]) w *= 1.6; // favorece completar o álbum
    if (perfeito && p.raridade >= 2) w *= 1.35;
    if (p.noturno) w *= noite ? 2.5 : 0.6;
    if (iscaUsada === 'massa' && p.raridade <= 2 && p.estilo !== 'arisco') w *= 2.2;
    if (iscaUsada === 'especial' && p.raridade >= 3) w *= 4;
    if (iscaUsada === 'especial' && p.raridade === 1) w *= 0.3;
    return w;
  });
  let r = Math.random() * pesos.reduce((a, b) => a + b, 0);
  return ok.find((_, i) => (r -= pesos[i]) <= 0) || ok[0];
}
function tocarNaAgua(p) {
  if (fase === 'livre') return arremessar(p);
  if (fase === 'fisgada') {
    som.fisgou(); vibrar('forte');
    fx.respingo(alvo, 20, 1.2); fx.onda(alvo, 1.6);
    energia = 1; tensao = 0.25; progresso = 0.28; arranco = 0; salto = 0; proxArranco = 1 + Math.random() * 1.5; segurando = false;
    mudar('briga'); ui.briga();
  } else if (fase === 'espera') {
    if (beliscoes.feito) return falhar('Cedo demais. Espere a boia afundar.');
    if (tf > 0.6) recolherLinha();
  }
}
/** Ajuda escondida depois de fugas seguidas: 0 a 0,36. */
const ajuda = () => Math.min(estado.fugas, 3) * 0.12;
function falhar(msg) {
  estado.fugas++; salvar(estado);
  som.perdeu(); vibrar('media');
  fx.onda(alvo, 1.2); sombras.soltar(); sombras.esconder(false);
  mudar('livre'); ui.livre(msg);
}
function capturar() {
  const dourado = Math.random() < 0.04;
  const reg = estado.album[peixe.id] || { qtd: 0, recorde: 0, dourado: false };
  const novo = reg.qtd === 0, recorde = peso > reg.recorde;
  reg.qtd++; reg.recorde = Math.max(reg.recorde, peso); reg.dourado ||= dourado;
  estado.album[peixe.id] = reg; estado.total++; estado.fugas = 0;
  const doDia = peixeDoDia(estado.nivel, peixe.regiao).id === peixe.id;
  let moedas = Math.round((8 + peixe.raridade ** 2 * 6) * (1 + (peso - peixe.min) / (peixe.max - peixe.min)));
  if (dourado) moedas *= 5;
  if (doDia) moedas *= 2;
  let xp = 10 + peixe.raridade * 8 + (novo ? 20 : 0);
  if (estado.modo === 'desafio') { moedas = Math.round(moedas * 1.5); xp = Math.round(xp * 1.5); }
  estado.moedas += moedas; estado.xp += xp;
  let subiu = 0;
  while (estado.xp >= xpNecessario(estado.nivel)) { estado.xp -= xpNecessario(estado.nivel); estado.nivel++; subiu = estado.nivel; }
  const missoes = [];
  for (const m of estado.missoes.lista) {
    const antes = m.feito;
    if (m.tipo === 'qualquer' || (m.tipo === 'fundo' && zona === 'fundo') || (m.tipo === 'especie' && m.alvo === peixe.id)) m.feito = Math.min(m.total, m.feito + 1);
    if (antes < m.total && m.feito >= m.total) missoes.push(m.texto);
  }
  let regiaoCompleta = null;
  const reg_ = REGIOES.find((r) => r.id === peixe.regiao);
  if (!estado.premios.includes(reg_.id) && PEIXES.every((p) => p.regiao !== reg_.id || estado.album[p.id])) {
    estado.premios.push(reg_.id); estado.moedas += reg_.premio; regiaoCompleta = reg_;
  }
  const novaRegiao = subiu ? REGIOES.find((r) => r.nivel === subiu) : null;
  salvar(estado);
  som.pegou(); vibrar('forte');
  sombras.soltar(); sombras.esconder(false);
  mudar('resultado');
  ui.captura({ peixe, peso, novo, recorde: recorde && !novo, dourado, moedas, xp, subiu, doDia, regiaoCompleta, novaRegiao, missoes });
}

// ---------- toque ----------
const raio = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -NIVEL_AGUA);
// no provador, arrastar o dedo gira o pescador
let giro = null;
addEventListener('pointerdown', (e) => { giro = provando && e.target.id === 'janela' ? e.clientX : null; });
addEventListener('pointermove', (e) => {
  if (giro === null || !provando) return;
  pescador.raiz.rotation.y += (e.clientX - giro) * 0.012; giro = e.clientX;
});
addEventListener('pointerup', () => { giro = null; });
renderer.domElement.addEventListener('pointerdown', (e) => {
  iniciarSom();
  if (provando) return;
  if (fase === 'briga') { segurando = true; return; }
  raio.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
  const h = raio.ray.intersectPlane(plano, new THREE.Vector3());
  if (fase === 'livre' && (!h || mapa.d(h.x, h.z) < 0.25 || naDoca(mapa, h.x, h.z))) return;
  tocarNaAgua(h);
});
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { segurando = false; });

function ajustar() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  const meio = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const dist = Math.max(6.4 / (meio * camera.aspect), 12 / meio);
  camera.userData.base = new THREE.Vector3(0, Math.sin(0.8) * dist, Math.cos(0.8) * dist + 2.6);
  camera.position.copy(camera.userData.base);
  camera.lookAt(0, 0, 2.6);
  camera.updateProjectionMatrix();
}
addEventListener('resize', ajustar);
ajustar();

// ---------- laço ----------
let antes = performance.now(), tempo = 0;
function passo(dt) {
  tempo += dt; tf += dt;
  let balanco = 0, curva = 0;
  pos.copy(alvo);
  if (fase === 'mirando') {
    const ciclo = (tf / 1.1) % 2;
    forca = ciclo < 1 ? ciclo : 2 - ciclo;
    ui.forca(forca);
    marca.visible = true; marca.position.copy(mira(forca)).y += 0.03;
    marca.scale.setScalar(1 + Math.sin(tempo * 9) * 0.1);
    balanco = -forca;
    pos.copy(pescador.ponta).add(new THREE.Vector3(0.2, -1.1, 0.2));
  } else if (fase === 'livre' || fase === 'resultado') {
    pos.copy(pescador.ponta).add(new THREE.Vector3(-0.1, -1.1 + Math.sin(tempo * 2) * 0.05, 0));
  } else if (fase === 'arremesso') {
    const k = Math.min(tf / 1.05, 1);
    balanco = k < 0.3 ? -(k / 0.3) : k < 0.55 ? -1 + ((k - 0.3) / 0.25) * 2 : 1 - (k - 0.55) / 0.45;
    if (k < 0.4) { origem.copy(pescador.ponta); pos.copy(origem); }
    else { const v = (k - 0.4) / 0.6; pos.lerpVectors(origem, alvo, v); pos.y += Math.sin(v * Math.PI) * 2.6; }
    if (k >= 1) {
      som.agua(); vibrar('suave'); fx.respingo(alvo, 12, 0.7); fx.onda(alvo, 1.1); boiaY = 0; boiaV = -1.6;
      espera = (1.8 + Math.random() * 3.2) * (perfeito ? 0.6 : 1);
      const n = 1 + Math.floor(Math.random() * 2);
      beliscoes = Array.from({ length: n }, (_, i) => espera - (n - i) * 0.75);
      beliscoes.feito = false;
      sombras.atrair(alvo);
      mudar('espera');
      ui.esperando();
    }
  } else if (fase === 'espera') {
    if (beliscoes.length && tf >= beliscoes[0]) { beliscoes.shift(); beliscoes.feito = true; boiaV -= 0.9; som.beliscou(); vibrar('leve'); fx.onda(alvo, 0.55, 0.8); }
    // boia: mola na água, com o balanço das ondas
    boiaV += (-70 * boiaY - 5 * boiaV) * dt; boiaY += boiaV * dt;
    pos.y += boiaY + Math.sin(tempo * 2.4) * 0.025;
    if (tf >= espera) {
      peixe = sortear();
      peso = peixe.min + (peixe.max - peixe.min) * Math.random() ** 2;
      sombras.tamanho(0.7 + peixe.raridade * 0.32);
      som.fisgou(); vibrar('forte'); fx.respingo(alvo, 10, 0.6); fx.onda(alvo, 1.3);
      mudar('fisgada'); ui.fisgada();
    }
  } else if (fase === 'fisgada') {
    pos.y -= 0.22; curva = 0.3;
    if (tf % 0.3 < dt) fx.onda(alvo, 0.8, 0.6);
    if (tf > (1.25 - peixe.forca * 0.45) * VARAS[estado.vara].janela * (1 + ajuda()) + (estado.modo === 'tranquilo' ? 0.5 : 0)) falhar('Escapou. Toque assim que a boia afundar.');
  } else if (fase === 'briga') {
    const vara = VARAS[estado.vara];
    proxArranco -= dt;
    const e = ESTILOS[peixe.estilo];
    const vigor = 0.45 + 0.55 * energia; // peixe cansado puxa menos
    if (proxArranco <= 0) {
      arranco = (0.6 + peixe.forca * 0.8) * e.dura * vigor;
      lado = Math.random() < 0.5 ? -1 : 1;
      proxArranco = arranco + (1.1 + Math.random() * (2.4 - peixe.forca)) * e.pausa;
      vibrar('forte'); fx.respingo(pos.copy(alvo), 10, 0.7);
      if (peixe.estilo === 'saltador') { salto = 0.6; som.agua(); }
    }
    const puxando = arranco > 0; arranco = Math.max(0, arranco - dt);
    const calmo = estado.modo === 'tranquilo';
    // no desafio, quanto mais raro, mais duro (equilíbrio testado por simulação)
    const duro = calmo ? 1 : 1 + (peixe.raridade - 1) * 0.25;
    // puxar a vara para o lado contrário ao do peixe alivia a linha e cansa ele
    const contra = puxando && inclina === -lado;
    energia = Math.max(0, energia - dt * (puxando ? 0.09 : 0.035) * (segurando ? 1 : 0.4) * (contra ? 2.4 : 1) / (0.5 + peixe.forca));
    if (segurando) {
      tensao += dt * (0.18 + peixe.forca * 0.2 + (puxando ? (0.45 + peixe.forca * 0.55) * vara.amortece * vigor * duro * (contra ? 0.55 : 1) : 0)) * (1 - ajuda()) * (calmo ? 0.75 : 1) / vara.resistencia;
      progresso += (dt / Math.sqrt(duro)) * (0.25 - peixe.forca * 0.15) * e.recolhe * vara.recolhe * (peixe.forca > 0.5 ? vara.pesado : 1) * (puxando ? 0.35 : 1);
      estalo -= dt; if (estalo <= 0) { som.molinete(); estalo = 0.07; }
    } else {
      tensao -= dt * 0.75;
      progresso -= dt * (0.015 + peixe.forca * 0.045 + (puxando ? 0.05 : 0)) * (calmo ? 0.4 : duro);
    }
    // vibração acompanha a linha: quanto mais esticada, mais rápida e firme
    pulso -= dt;
    if (pulso <= 0 && (segurando || puxando)) {
      vibrar(tensao > 0.75 ? 'rigida' : puxando ? 'media' : 'suave', Math.min(1, 0.35 + tensao * 0.7));
      pulso = puxando ? 0.13 : 0.4 - Math.min(1, tensao) * 0.3;
    }
    tensao = Math.max(0, Math.min(tensao, calmo ? 0.96 : 2));
    if (calmo) progresso = Math.max(progresso, 0.06); // no modo tranquilo o peixe não se solta
    // o peixe se debate e vem na direção do trapiche
    const perto = doca(mapa).ponta.clone().add(new THREE.Vector3(-1.4, -0.46, -0.9));
    pos.lerpVectors(alvo, perto, Math.max(0, progresso) * 0.8);
    pos.x += (puxando ? lado * 0.9 : 0) + Math.sin(tempo * (puxando ? 9 : 3)) * (puxando ? 0.25 : 0.2);
    pos.z += Math.cos(tempo * (puxando ? 7 : 2.3)) * (puxando ? 0.35 : 0.15);
    pos.y -= 0.12;
    if (Math.random() < dt * (puxando ? 14 : 4)) fx.onda(pos, 0.6, 0.6);
    if (salto > 0) { salto -= dt; pos.y += Math.sin((1 - Math.max(0, salto) / 0.6) * Math.PI) * 1.5; if (salto <= 0) { fx.respingo(pos, 16, 1); fx.onda(pos, 1.3); } }
    curva = 0.25 + tensao * 0.75;
    ui.medidores(tensao, progresso, puxando, puxando && !contra ? lado : 0, energia < 0.35);
    if (tensao >= 1) {
      if (iscaUsada !== 'especial') falhar('A linha arrebentou. Solte quando ele puxar.');
      else falhar('A linha arrebentou e levou a isca especial.');
    } else if (progresso <= 0) falhar('O peixe se soltou.');
    else if (progresso >= 1) { origem.copy(pos); mudar('puxando'); fx.respingo(pos, 26, 1.4); ui.pescando('Peguei!'); }
  } else if (fase === 'puxando') {
    const k = Math.min(tf / 0.7, 1);
    pos.lerpVectors(origem, pescador.ponta, k * 0.75); pos.y += Math.sin(k * Math.PI) * 2.2;
    balanco = -Math.sin(k * Math.PI) * 0.6;
    if (k >= 1) capturar();
  }

  pescador.animar(tempo, balanco, curva, pos);
  boia.position.copy(pos);
  boia.visible = fase !== 'puxando' && !provando;
  const folga = fase === 'espera' ? 0.07 : fase === 'briga' ? Math.max(0, 0.6 - tensao) * 0.08 : fase === 'arremesso' ? 0.03 : 0.004;
  simularLinha(pos, folga, dt);
  // câmera: visão do jogo ou de perto, no provador
  const perto = provando ? pescador.raiz.position : null;
  camAlvo.copy(perto ? perto.clone().add(new THREE.Vector3(0, 5.2, 14.5)) : camera.userData.base);
  olharAlvo.set(perto ? perto.x : 0, perto ? -0.1 : 0, perto ? perto.z : 2.6);
  const k = 1 - Math.exp(-dt * 6);
  camera.position.lerp(camAlvo, k); olhar.lerp(olharAlvo, k); camera.lookAt(olhar);
  mundo.animar(tempo);
  sombras.animar(tempo, dt);
  fx.animar(dt);
}
// linha de verdade: pontos com peso, presos na ponta da vara e na boia, que boiam na água
const fio = Array.from({ length: PONTOS }, () => ({ p: new THREE.Vector3(), a: new THREE.Vector3() }));
let fioPronto = false;
function simularLinha(fim, folga, dt) {
  const ini = pescador.ponta, ate = fim.clone().setY(fim.y + 0.12);
  if (!fioPronto) { fio.forEach((n, i) => { n.p.lerpVectors(ini, ate, i / (PONTOS - 1)); n.a.copy(n.p); }); fioPronto = true; }
  const q = Math.min(dt, 0.033), trecho = (ini.distanceTo(ate) * (1 + folga)) / (PONTOS - 1);
  for (let i = 1; i < PONTOS - 1; i++) {
    const n = fio[i], v = n.p.clone().sub(n.a).multiplyScalar(0.9);
    n.a.copy(n.p); n.p.add(v); n.p.y -= 14 * q * q;
  }
  fio[0].p.copy(ini); fio[PONTOS - 1].p.copy(ate);
  const d = new THREE.Vector3();
  for (let it = 0; it < 24; it++) {
    for (let i = 0; i < PONTOS - 1; i++) {
      const a = fio[i].p, b = fio[i + 1].p;
      d.subVectors(b, a);
      const c = d.length();
      if (c < 1e-5) continue;
      d.multiplyScalar((c - trecho) / c);
      const pa = i === 0 ? 0 : i + 1 === PONTOS - 1 ? 1 : 0.5, pb = i + 1 === PONTOS - 1 ? 0 : i === 0 ? 1 : 0.5;
      a.addScaledVector(d, pa); b.addScaledVector(d, -pb);
    }
  }
  const arr = linhaGeo.attributes.position;
  fio.forEach((n, i) => { n.p.y = Math.max(n.p.y, NIVEL_AGUA + 0.015); arr.setXYZ(i, n.p.x, n.p.y, n.p.z); });
  arr.needsUpdate = true;
}
const camAlvo = new THREE.Vector3(), olhar = new THREE.Vector3(0, 0, 2.6), olharAlvo = new THREE.Vector3();
renderer.setAnimationLoop(() => {
  const agora = performance.now();
  passo(Math.min((agora - antes) / 1000, 0.05));
  antes = agora;
  if (!window.__semDesenho) renderer.render(cena, camera);
});

// usado nos testes automáticos
window.__fisguei = { get provando() { return provando; }, get regiao() { return estado.regiao; }, get fase() { return fase; }, estado, get m() { return { tensao, progresso, arranco }; } };
