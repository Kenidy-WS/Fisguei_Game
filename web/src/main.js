import * as THREE from 'three';
import { tomDe, pintar, criarFacho } from './tons.js';
import { criarMundo, NIVEL_AGUA, furo, bruma, naFoto } from './mundo.js';
import { criarPontos, nomePonto } from './pontos.js';
import { encomendas, aceitar, desistir, entregar, pescou } from './encomendas.js';
import { criarSambura } from './sambura.js';
import { emoldurar } from './molduras.js';
import { criarIscas3d } from './iscas3d.js';
import { NL } from './luzes.js';
import { MAPAS, doca, naDoca, sobreTabua, naPonte, mergulho, cruzaPonte, pontoNaAgua, alturaDe, armazem, extensao } from './mapas.js';
import { criarPescador } from './pescador.js';
import { fotoVara, retrato, carregarFotos } from './varas3d.js';
import { criarSombras, criarParticulas, criarChuva, criarNeblina, criarAr } from './efeitos.js';
import { criarProgresso } from './progresso.js';
import { criarMapinha } from './mapinha.js';
import { emagrecerSombras, escolherSombras, guardarSombras } from './leveza.js';
import { marcar as marcarAvisos } from './avisos.js';
import { criarFlutuantes } from './festas.js';
import { iniciarRelogio, horaCerta } from './relogio.js';
import { PEIXES, REGIOES, RARIDADE, COR_RARIDADE, naHora, moraEm, noMapa, doMapa, pegouEm } from './peixes.js';
import './estilo.css';
import './visual.css';
import { jeitoDe, abrirBriga, passoDaBriga, BRIGA } from './briga.js';
import { rodear } from './obstaculos.js';
import { carregar, salvar, vibrar, vibracaoLigada, som, iniciarSom, prepararSom, somLigado, ambiente, ajustarVolumes, pausarSom } from './sistema.js';
import { criarUI, VERSAO } from './ui.js';
import { criarNuvem } from './nuvem.js';
import { criarPeixe3D, tamanhoNaCena, BOCA, fotoPeixe, centimetros, formaDe } from './peixe3d.js';
import { abrirEspera, esperar, tocar, chanceDe, apelo, melhorIsca, TECNICAS, CHANCE } from './isca.js';
import { criarVitrine } from './vitrine.js';
import { criarPalco } from './palco.js';
import logoSvg from './logo.svg';
import { criarBoia } from './tralha.js';
import { criarPlaca } from './placa.js';
import { ACHADOS, PREMIO_ACHADOS, sortearAchado, criarAchado, fotoAchado } from './achados.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { anotar, cronometrar } from './registro.js';
import { criarNitidez } from './nitidez.js';
import * as medidas from './medidas.js';
import { nativo } from './sistema.js';
import { ROUPA_PADRAO } from './roupas.js';
import { VARAS, ISCAS, RISCO, DUREZA, xpNecessario, maestriaDe, PREMIO_MAESTRIA, peixeDoDia, hoje, valorDe, porteDe, iscaDe, climaDe, luaCheia, eventoDeHoje, efeito, modeloDe, MODELOS, estoque } from './regras.js';

const estado = carregar();
somLigado(estado.som);
ajustarVolumes(estado.volEfeitos, estado.volAmbiente, estado.volMusica);
estado.roupa = { ...ROUPA_PADRAO, ...estado.roupa };
estado.equip = estado.equip || {}; // óculos polarizado e cadeirinha: ausente = não tem; true ou false = usando ou guardado
iniciarRelogio(estado);
const diario = criarProgresso(estado, () => salvar(estado));
let evento = eventoDeHoje(), clima = 'limpo';
vibracaoLigada(estado.vibracao);

// ---------- cena ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, stencil: true, powerPreference: 'high-performance' });
// conferir o erro de cada programa gráfico obriga a esperar a compilação; só o robô de teste precisa disso
renderer.debug.checkShaderErrors = window.__semDesenho !== undefined;
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.CustomToneMapping; // Neutral mais a cor do mapa (tons.js)
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false; // a sombra do que se mexe é refeita a cada 2 quadros; a do cenário fica guardada (leveza.js)
const vitrine = criarVitrine();
document.body.prepend(renderer.domElement);

const cena = new THREE.Scene();
cena.background = new THREE.Color('#98c656');
const camera = new THREE.PerspectiveCamera(32, 1, 1, 200);

const hemi = new THREE.HemisphereLight('#f4fbff', '#7c8f4a', 2.0);
const SOMBRA_X = 15, SOMBRA_Y = 19; // metade da área com sombra
const sol = new THREE.DirectionalLight('#fff2d6', 1.7);
sol.position.set(-9, 18, 7);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -SOMBRA_X, right: SOMBRA_X, top: SOMBRA_Y, bottom: -SOMBRA_Y, near: 1, far: 50 });
sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.03;
cena.add(hemi, sol, sol.target);
const luzDe = new THREE.Vector3(-9, 18, 7);

/** A festa que enfeita o cenário agora; false sem festa ou com o tema desligado nos Ajustes. Prêmios do evento não mudam. */
function festaNaCena() { return estado.temaFesta !== false && evento.festa ? evento.id : false; }
let mapa = MAPAS[estado.regiao];
const mundo = criarMundo(cena);
anotar('--- jogo aberto ---', `${innerWidth}x${innerHeight}`, window.fisgueiRecarregado ? 'recarregado pelo iPhone (memória)' : '');
mundo.regiao(estado.regiao, festaNaCena()); queueMicrotask(() => noAr.vestir(festaNaCena()));
guardarSombras(renderer, sol, cena, () => mundo.fazSombra, () => mundo.soltos);
const pescador = criarPescador(cena);
pescador.raiz.rotation.y = 2.25;
pescador.raiz.scale.setScalar(0.76);
// onde o pescador está, e para onde vai
const pe = new THREE.Vector3().copy(doca(mapa).ponta), praAgua = new THREE.Vector3(-0.35, 0, -0.94), chegada = new THREE.Vector3();
let sentado = 0, caminho = null, rota = [], aoChegar = null, passada = 0, andando = 0, chaoY = 0.3, camPronta = false;
const sombras = criarSombras(cena, mapa, pe);
const fx = criarParticulas(cena), chuva = criarChuva(cena), nevoa = criarNeblina(cena), ar = criarAr(cena), noAr = criarFlutuantes(cena);

const lampiao = new THREE.PointLight('#ffbe5e', 8.5, 9, 1.5);
// lanterna do pescador: sem queda perto da fonte (decay 0), para nunca estourar no boné nem na folhagem
const luzDele = new THREE.PointLight('#ffc873', 0, 6.5, 0);
const CINZA = new THREE.Color('#8fa6b4');
// Luz do dia: segue o relógio do aparelho, ou o que o jogador escolher nos ajustes
let hora = horaCerta();
let periodo = '', regiaoLuz = '', tomAgora = null;
const facho = criarFacho(); cena.add(facho);
function periodoAgora() {
  hora = horaCerta();
  if (hora >= 19 || hora < 5) return 'noite'; // a hora vem do servidor, a mesma para todos
  return hora >= 17 || hora < 7 ? 'tarde' : 'dia';
}
function aplicarLuz() {
  const p = periodoAgora(), c = climaDe(estado.regiao, hora);
  if (p === periodo && c === clima && regiaoLuz === estado.regiao) return;
  periodo = p; clima = c; regiaoLuz = estado.regiao;
  const L = {
    dia: ['#d3e6ff', '#96894c', 1.85, '#ffe3b2', 2.7, [-11, 13, 5], '#ffffff', '#98c656'],
    tarde: ['#d6cdea', '#93704a', 1.65, '#ff9c4c', 3.6, [-14, 9, 4], '#ffe0c8', '#98c656'],
    noite: ['#8fabe6', '#33406a', 1.75, '#b4ccff', 1.9, [8, 14, -4], '#8ea4e0', '#4a7058'],
  }[p];
  const T = tomDe(regiaoLuz, p, c); tomAgora = T; pintar(T);
  if (T) [0, 1, 3, 6].forEach((i, j) => { const hex = T.luz[[0, 1, 3, 5][j]]; if (hex) L[i] = `#${new THREE.Color(L[i]).lerp(new THREE.Color(hex), T.forca).getHexString()}`; }), L[2] += (T.luz[2] - L[2]) * T.forca, L[4] += (T.luz[4] - L[4]) * T.forca;
  [lampiao.intensity, lampiao.distance, lampiao.decay] = T?.lamp || [8.5, 9, 1.5]; facho.visible = !!T?.facho;
  hemi.color.set(L[0]); hemi.groundColor.set(L[1]); hemi.intensity = L[2];
  sol.color.set(L[3]); sol.intensity = L[4]; luzDe.set(...L[5]);
  if (clima === 'chuva') { sol.intensity *= 0.62; hemi.intensity *= 1.02; hemi.color.lerp(CINZA, 0.28); L[6] = `#${new THREE.Color(L[6]).lerp(CINZA, 0.3).getHexString()}`; }
  if (clima === 'neblina') { sol.intensity *= 0.6; hemi.intensity *= 1.12; }
  mundo.luz(L[6], p, c, T); cena.background.set(L[7]);
  if (p === 'noite') cena.add(lampiao, luzDele); else cena.remove(lampiao, luzDele);
  pescador.noite(p === 'noite');
  ambiente({ noite: p === 'noite', chuva: clima === 'chuva' });
}
aplicarLuz();

// boia e linha
const tralha = criarBoia(), boia = tralha.grupo, BOIA = 0.65; // tamanho da boia e da isca no anzol, na proporção dos peixes
cena.add(boia, tralha.chicote);
let iscas3d = null; // as artificiais (criadas quando as partículas já existem)
let placa = criarPlaca(); placa.grupo.visible = false; cena.add(placa.grupo); // botão da tela de início
const PONTOS = 24, FINO = 4, TRACOS = (PONTOS - 1) * FINO + 1; // pontos com peso e pontos desenhados: a curva passa pelos primeiros
// linha com espessura na tela: a de 1 pixel sumia no iPhone
const linhaGeo = new LineGeometry().setPositions(new Array(TRACOS * 3).fill(0));
const linha = new Line2(linhaGeo, new LineMaterial({ color: '#fbfdff', linewidth: 0.85, transparent: true, opacity: 0.85 }));
linha.frustumCulled = false; cena.add(linha);
// atrás de capim, junco ou árvore a linha continua aparecendo, bem leve
const linhaAtras = new Line2(linhaGeo, new LineMaterial({ color: '#fbfdff', linewidth: 0.7, transparent: true, opacity: 0.22, depthTest: false, depthWrite: false }));
linhaAtras.frustumCulled = false; linhaAtras.renderOrder = 5; cena.add(linhaAtras);

// ---------- jogo ----------
let fase = 'livre'; // livre, arremesso, espera, fisgada, briga, puxando, resultado
let tf = 0, vez = null, peixe = null, peso = 0, zona = 'raso';
let alarme = 0, pulso = 0, tensao = 0, progresso = 0, segurando = false, estalo = 0, iscaUsada = 'minhoca', modeloUsado = 'popper', salto = 0, saltoEm = 0;
const INICIO = BRIGA.inicio;
let ultimoSalto = -99;
// quem salta: os de fama saltam muito (chance no fim de cada corrida, segundos entre saltos, altura); os outros, de vez em quando ou quase nunca
const SALTADORES = new Set('dourado tucunare tucunareazul borboleta blackbass matrinxa piraputanga piracanjuba aruana bicuda cachorra cachorralarga apapa tainha anchova cavala douradomar camurupim marlim pirarucu'.split(' '));
const MUITO = { chance: 0.55, pausa: 3, altura: 0.85 }, AS_VEZES = { chance: 0.22, pausa: 5, altura: 0.7 }, RARO = { chance: 0.07, pausa: 9, altura: 0.6 };
const saltoDe = (p) => (SALTADORES.has(p.id) ? MUITO : p.estilo === 'saltador' || jeitoDe(p).lances?.salta ? AS_VEZES : RARO);
const SALTO = 1, RETIRADA = 1.7, POSE = 5.2; // segundos: salto do peixe, arco para fora da água, cena toda
let br = null, sobraAviso = 0, cheio = 0, progressoVisto = 0, lento = 0, metros = 0; // br: a briga em andamento (briga.js)
const origem = new THREE.Vector3(), alvo = new THREE.Vector3(), pos = new THREE.Vector3();
vestirRegiao();

// no navegador, uma conta de mentira (teste/conta-falsa.js) mostra as telas; no app, a de verdade
const contaTeste = !window.webkit?.messageHandlers?.fisguei && window.fisgueiContaTeste;
const nuvem = contaTeste ? contaTeste(estado, () => ui.contaMudou()) : criarNuvem(estado, { reabrir: () => naCapa || (fase === 'livre' && !provando && !parado && !ui.aberta()), mudou: () => ui.contaMudou(), virou: () => { recado = renovarMissoes() || recado; } });
const ui = criarUI(estado, {
  nuvem,
  /** Uma janela fechou: a tela volta para o que está acontecendo de verdade no jogo. */
  retomar: () => telaDaFase(),
  escada: () => (olhando ? levantar() : emCima ? descerEscada() : subirEscada()),
  sentar: () => sentarNaVaranda(),
  inclinar: (v) => { inclina = v; },
  toquinho: () => toquinho(),
  acharPescador: () => enquadrar(),
  fisgar: () => { if (fase === 'fisgada') fisgar(); },
  /** Botão da cadeirinha: guarda, ou abre ali mesmo. */
  cadeira: () => { estado.equip.cadeira = false; montada = null; vibrar('leve'); salvar(estado); if (!ui.dica('guardou', 'Guardada. Para usar de novo: Itens, Equipam.', 1, 5)) ui.breve('Cadeirinha guardada', true); },
  abrirCadeira: () => { abrirAqui = true; },
  cadeiraAberta: () => !!montada || abrirAqui,
  vestir: (r) => { vestirPescador(r); },
  provador: (v, comVara, cat) => { abaProva = cat; provar(v, comVara); },
  fotoPeixe: (p, opc) => { pintar(null); try { return fotoPeixe(renderer, p, opc); } finally { pintar(tomAgora); } },
  vitrine: (p, dourado) => vitrine.peixe(p, dourado),
  fecharVitrine: () => vitrine.fechar(),
  fotografar: (moldura) => fotografar(moldura), soltarFoto: () => soltarFoto(),
  fotoAchado: (id) => fotoAchado(renderer, id),
  fotoVara: (i, pintura) => fotoVara(renderer, i, pintura), ocioso: () => naCapa || fase === 'livre', parado: () => fase === 'livre' && andando < 0.05 && !preparando && desenhados > 120,
  segurar: (v) => { segurando = v; },
  diario, hoje, clima: () => clima, conferirMedalhas: (m) => { const p = diario.registrar({ tipo: 'nada' }, m); if (p.length) ui.faixa(p); }, evento: () => evento,
  retratoDele: (r, c) => retratoDele(r, c), mapinha: (c, opc) => mapinha.montar(c, opc), irNoMapa: (x, z) => irNoMapa(x, z), irAoArmazem: () => irALoja(),
  encomendas: () => encomendas(estado), aceitar: (id) => { aceitar(estado, id); salvar(estado); }, desistir: (id) => { desistir(estado, id); verSambura(); salvar(estado); },
  entregar: () => { const r = entregar(estado); verSambura(); salvar(estado); return r; },
  viveiro: (lista) => cronometrar('viveiro', () => vitrine.viveiro(lista), 0, lista.length, 'peixes'),
  continuar: () => { mudar('livre'); const r = renovarMissoes(); ui.livre(); if (r) novidade(r); ensinar(); },
  viajar: (id) => ui.viagem(id, async () => { estado.regiao = id; salvar(estado); vestirRegiao(); aplicarLuz(); chegando = true; ui.livre(); if (clima !== 'limpo') ui.dica(`c_${clima}`, clima === 'chuva' ? 'Chuva: os peixes mordem mais rápido.' : 'Neblina: peixes grandes aparecem mais.', 1, 5); await null; await Promise.race([prepararTudo(() => {}), new Promise((ok) => setTimeout(ok, 5000))]).catch((e) => anotar('preparo falhou:', String(e))); await Promise.race([assentar(), new Promise((ok) => setTimeout(ok, 2500))]); }),
  tema: () => { salvar(estado); vestirRegiao(); noAr.vestir(festaNaCena()); },
  mudou: () => { aplicarLuz(); ajustarVolumes(estado.volEfeitos, estado.volAmbiente, estado.volMusica); vestirPescador(estado.roupa); salvar(estado); somLigado(estado.som); vibracaoLigada(estado.vibracao); },
  comecarSom: () => iniciarSom(),
  comPlaca: (v) => { if (placa) placa.grupo.visible = v; }, apertarPlaca: (v) => placa?.apertar(v),
  comecar: () => { iniciarSom(); naCapa = false; entrada = { t: 0, cam: camPos.clone(), olhar: olhar.clone() }; ajustarVolumes(estado.volEfeitos, estado.volAmbiente, estado.volMusica); somLigado(estado.som); salvar(estado); if (estado.licao > 1) setTimeout(() => { const r = recado; recado = ''; if (diario.temBrinde() && !ui.aberta()) ui.brindes(); else if (!estado.avisos.convidado && estado.conta.dias >= 2 && !ui.aberta() && fase === 'livre') ui.convite(); else if (r && fase === 'livre') novidade(r); }, 2600); },
});
queueMicrotask(() => vestirPescador(estado.roupa));
let vestido = estado.roupa;
function vestirPescador(r) {
  sombras.nitidez(!!estado.equip.polarizado); mundo.polarizado(!!estado.equip.polarizado);
  vestido = r;
  pescador.vestir(r); pescador.vara(estado.vara, r.vara, estado.tralha.molinete || 0);
  tralha.cor(r.boia);
}
let varaProvada = false, varaGuardada = false, palco = null, abaProva = 'traje'; // palco: a cena de Meus itens e do provador
/** Câmera chega perto para ver a roupa. */
function provar(v, comVara = false) {
  varaProvada = v && comVara;
  if (provando === v) return;
  provando = v; if (v) (palco ??= criarPalco()).entrar();
  if (v && fase === 'mirando') largarMira();
  if (!v) vestirPescador(estado.roupa); // o que só foi experimentado volta
  pescador.raiz.rotation.y = v ? -1.25 : 2.25;
}
const ALCANCE = 15;
/** Onde a linha chega ao tocar em h. Ela passa por cima de ponte e de um pedaço de terra; só precisa cair na água. */
const SOBRE_TERRA = 7;
function pontoDeLance(h, de = pe) {
  const dx = h.x - de.x, dz = h.z - de.z, real = Math.hypot(dx, dz), d = Math.max(2.2, real); // colado no pé: cai um pouco à frente
  const ate = Math.min(d, ALCANCE), ux = dx / (real || 1), uz = dz / (real || 1), Q_ = 0.2;
  let bom = 0, terra = 0;
  for (let r = Math.min(ate, 0.6); ; r = Math.min(ate, r + Q_)) {
    const x = de.x + ux * r, z = de.z + uz * r, agua = mapa.d(x, z), doca_ = naDoca(mapa, x, z);
    if (cruzaPonte(mapa, de, x, z)) break; // a linha não passa por cima de ponte: cai antes dela
    if (agua > 0.35 && !doca_ && !barra(x, z)) bom = r; else if (agua < 0.1 && !doca_ && r > 1.5) terra += Q_;
    if (terra > SOBRE_TERRA || r >= ate) break;
  }
  if (bom < 1.2) return null;
  const p = new THREE.Vector3(de.x + ux * bom, NIVEL_AGUA, de.z + uz * bom);
  p.falta = d - bom; p.curto = p.falta > 0.7;
  return p;
}
// ---------- andar ----------
/** Direção da água mais convidativa em volta: é para lá que ele fica olhando. */
function aguaPerto(p) {
  let x = 0, z = 0;
  for (let a = 0; a < 6.28; a += 0.26) for (let r = 1; r < 6; r += 1) {
    const w = Math.min(2, mapa.d(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r)) / r;
    if (w > 0) { x += Math.cos(a) * w; z += Math.sin(a) * w; }
  }
  const n = Math.hypot(x, z);
  return n > 0.4 ? [x / n, z / n] : null;
}
function parar() {
  rota = []; aoChegar = null; pegada.visible = false; passoV = 0;
  const a = aguaPerto(pe); if (a) praAgua.set(a[0], 0, a[1]);
}
let emCima = false; // subindo, no andar de cima ou descendo
let olhando = false; // sentado na varanda
const naEscada = () => emCima && rota.length > 0 && rota.at(-1).descendo !== undefined;
function seguir(pontos, acao) { rota = pontos; aoChegar = acao; voltando = true; pegada.visible = false; }
function subirEscada() {
  const casa = mundo.rancho; if (!casa || emCima || fase !== 'livre') return;
  const ate = caminho.rota(pe, { x: casa.peDaEscada[0], z: casa.peDaEscada[1] }); if (!ate) return;
  const sobe = casa.subida(); sobe.at(-1).descendo = false; emCima = true; montada = null; seguir([...ate, ...sobe], null);
}
function descerEscada(depois = null) {
  levantar(); const desce = mundo.rancho.descida(); desce.at(-1).descendo = true;
  seguir(desce, () => { emCima = false; depois?.(); });
}
function sentarNaVaranda() {
  const casa = mundo.rancho; if (!casa || !emCima || naEscada() || fase !== 'livre') return;
  seguir([casa.assento.slice()], () => { olhando = true; passeio.set(0, 0, 0); });
}
function levantar() { if (olhando) { olhando = false; suaveAte = tempo + 1; } }
/** Toque com ele lá em cima: anda pela varanda, ou desce e vai até lá. */
function andarEmCima(e) {
  if (naEscada()) return;
  if (olhando) return levantar();
  raio.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
  const p = naVaranda() && mundo.rancho.toqueNaVaranda(raio.ray.origin, raio.ray.direction);
  if (p) { seguir([p], null); vibrar('leve'); return; }
  const h = acharPonto(e); if (!h) return;
  if (naLoja(e)) return irALoja();
  const chao = mapa.d(h.x, h.z) < -0.3 || naDoca(mapa, h.x, h.z, 0);
  vibrar('leve'); descerEscada(chao ? () => irPara(h.x, h.z) : null);
}
const naVaranda = () => emCima && chaoY > 2.4 && !!mundo.rancho?.naFrente(pe.x, pe.z); // lá em cima e fora do quarto
function irPara(x, z, acao = null) {
  if (emCima) { levantar(); if (!naEscada()) descerEscada(() => irPara(x, z, acao)); return true; }
  const r = cronometrar('andar', () => caminho.rota(pe, { x, z }), 40);
  if (!r || !r.length) return false;
  rota = r; aoChegar = acao; voltando = true;
  if (estado.licao === 1) { aoChegar = () => { acao?.(); if (fase === 'livre') aprendeuAndar(); }; farol.visible = false; }
  pegada.position.set(...[r.at(-1)[0], 0, r.at(-1)[1]]).setY(naDoca(mapa, ...r.at(-1), -0.2) ? 0.33 : 0.05); pegada.visible = true;
  return true;
}
/** O lugar mais perto, a pé, de onde dá para lançar no ponto pedido. */
const ANDA_MAX = 24;
const PASSADA = 3.1; // giro das pernas por metro andado; o mesmo número está em pescador.js
function margemPara(h, limite = ANDA_MAX) {
  const longe = caminho.distancias(pe), boas = [];
  for (let r = 1.6; r < ALCANCE - 1; r += 1) for (let a = 0; a < 6.28; a += Math.max(0.16, 0.9 / r)) {
    const c = { x: h.x + Math.cos(a) * r, z: h.z + Math.sin(a) * r }, d = longe(c.x, c.z);
    if (d < limite && caminho.livre(c.x, c.z)) boas.push([d + Math.abs(r - 6) * 0.25, c]);
  }
  for (const [, c] of boas.sort((a, b) => a[0] - b[0])) { const p = pontoDeLance(h, c); if (p && !p.curto) return c; }
  return null;
}
function irELancar(h) {
  const m = margemPara(h, Math.min(ANDA_MAX, 8 + Math.hypot(h.x - pe.x, h.z - pe.z)));
  return !!m && irPara(m.x, m.z, () => { const p = pontoDeLance(h); if (p) { perfeito = false; arremessar(p); } });
}
let montada = null, abrirAqui = false; // onde a cadeirinha foi aberta; abrirAqui: acabou de escolher "Usar"
let riscoMaior = 0;
function caminhar(dt) {
  const anda = rota.length && fase === 'livre' && !provando && !ui.aberta();
  andando += ((anda ? Math.min(1.15, 0.3 + passoV / 5) : 0) - andando) * (1 - Math.exp(-dt * 10));
  if (anda) {
    let resta = Math.hypot(rota[0][0] - pe.x, rota[0][1] - pe.z);
    for (let i = 1; i < rota.length; i++) resta += Math.hypot(rota[i][0] - rota[i - 1][0], rota[i][1] - rota[i - 1][1]);
    // ganha velocidade, alivia na curva fechada e freia antes de chegar
    const vira = Math.abs(Math.atan2(Math.sin(praOnde - rumoDele), Math.cos(praOnde - rumoDele)));
    const quer = Math.min(emCima ? 2.4 : THREE.MathUtils.clamp(3.2 + resta * 0.14, 3.2, 5), Math.sqrt(2 * 13 * resta) + 0.6) * (1 - 0.5 * Math.min(1, vira / 1.6));
    passoV += THREE.MathUtils.clamp(quer - passoV, -24 * dt, 20 * dt);
    let passo_ = dt * passoV;
    const antes_ = passada;
    passada += passo_ * PASSADA; estado.conta.metros = (estado.conta.metros || 0) + passo_;
    if (Math.floor(antes_ / Math.PI) !== Math.floor(passada / Math.PI)) som.passo(naDoca(mapa, pe.x, pe.z, -0.2));
    while (passo_ > 0 && rota.length) {
      const [x, z] = rota[0], d = Math.hypot(x - pe.x, z - pe.z);
      if (d > 0.01) praOnde = Math.atan2(-(z - pe.z), x - pe.x);
      const y = rota[0][2]; if (y !== undefined) chaoY += (y - chaoY) * (d > passo_ ? passo_ / d : 1); // degrau e piso de cima
      if (d <= passo_) { pe.x = x; pe.z = z; passo_ -= d; rota.shift(); } else { pe.x += ((x - pe.x) / d) * passo_; pe.z += ((z - pe.z) / d) * passo_; passo_ = 0; }
    }
    if (!rota.length) { const f = aoChegar; parar(); f?.(); }
  }
  // a cadeirinha: vem para onde ele lança; andar um pouco não mexe nela; longe demais, ela é recolhida
  const longeDela = montada ? Math.hypot(pe.x - montada.x, pe.z - montada.z) : 9; let nova = false;
  if (emCima) abrirAqui = false;
  if (!estado.equip.cadeira || naCapa || emCima || (longeDela > 5 && montada)) montada = null;
  if (estado.equip.cadeira && (abrirAqui || (['arremesso', 'espera', 'fisgada', 'briga'].includes(fase) && (!montada || longeDela > 0.05)))) { montada = { x: pe.x, z: pe.z }; nova = true; }
  abrirAqui = false;
  const noLugar = !!montada && !rota.length && Math.hypot(pe.x - montada.x, pe.z - montada.z) < 0.05;
  ui.cadeira(!!montada);
  const senta = olhando || noLugar && !provando && fase !== 'puxando' && fase !== 'resultado' ? 1 : 0; // só levanta para andar ou mostrar o peixe
  sentado += (senta - sentado) * (1 - Math.exp(-dt * (senta ? 5 : 12))); if (Math.abs(senta - sentado) < 0.004) sentado = senta; pescador.sentar(sentado); pescador.cadeirinha(olhando || !!montada && !provando, olhando || noLugar, nova, dt);
  const alto = sobreTabua(mapa, pe.x, pe.z, -0.1) ? 0.3 : Math.min(0.02, mapa.d(pe.x, pe.z) > -0.4 ? -0.1 : 0.02); // fora do trecho reto da tábua, não flutua
  if (!emCima) chaoY += (alto - chaoY) * (1 - Math.exp(-dt * 10));
  pescador.raiz.position.x = pe.x; pescador.raiz.position.z = pe.z;
  pescador.andar(passada, andando, chaoY);
  if (farol.visible) farol.children.forEach((a, i) => a.scale.setScalar(1 + Math.sin(tempo * 4 - i) * 0.14));
  pegada.scale.setScalar(1 + Math.sin(tempo * 6) * 0.08); pegada.material.opacity = 0.75;
}
let praOnde = 0, rumoDele = 0, passoV = 0, voltando = false;
const pegada = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.32, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff6dc', transparent: true, opacity: 0.75, depthWrite: false }));
pegada.visible = false; cena.add(pegada);

// ---------- pontos de pesca (0.30.0): lugares marcados com peixes que só saem ali ----------
const pontos = criarPontos(cena, NIVEL_AGUA), sambura = criarSambura(cena);
const verSambura = () => sambura.peixes(encomendas(estado).cesto.length);
const pontoAqui = () => pontos.em(alvo)?.tipo || null;
// ---------- cardume: um ponto do mapa onde os peixes estão ativos ----------
const cardume = { p: new THREE.Vector3(0, NIVEL_AGUA, 99), restam: 0, t: 0, vida: 0 };
function moverCardume() {
  for (let i = 0; i < 300; i++) {
    const E = extensao(mapa), x = pe.x + (Math.random() - 0.5) * 40, z = pe.z + (Math.random() - 0.5) * 46; if (Math.abs(x) > E.x - 3 || z < E.z0 + 4 || z > E.z1 - 4) continue;
    if (mapa.d(x, z) < 0.8 || Math.hypot(x - pe.x, z - pe.z) < 8 || naDoca(mapa, x, z, 1)) continue;
    if (!margemPara({ x, z }, 60)) continue;
    if (pontos.lista.some((q) => Math.hypot(x - q.x, z - q.z) < 4.5)) continue;
    cardume.p.set(x, NIVEL_AGUA, z); cardume.restam = 3; cardume.vida = 150 + Math.random() * 90; pontos.bando.por(cardume.p); return;
  }
  cardume.restam = 0; pontos.bando.por(null);
}
const noCardume = () => cardume.restam > 0 && Math.hypot(alvo.x - cardume.p.x, alvo.z - cardume.p.z) < 2;
function animarCardume(dt) {
  if (!cardume.restam) return;
  // o cardume não fica parado o dia todo: muda de lugar, mas nunca no meio de um lance
  if ((cardume.vida -= dt) <= 0 && fase === 'livre') return moverCardume();
  cardume.t -= dt;
  if (cardume.t > 0) return;
  cardume.t = 0.7 + Math.random() * 0.8;
  const p = cardume.p.clone(); p.x += (Math.random() - 0.5) * 2; p.z += (Math.random() - 0.5) * 2;
  fx.onda(p, 0.5 + Math.random() * 0.5, 1.2);
  if (Math.random() < 0.3) fx.respingo(p, 4, 0.6);
}
function vestirRegiao() {
  mapa = MAPAS[estado.regiao];
  queueMicrotask(() => { passeio.set(0, 0, 0); impulso.set(0, 0, 0); voltando = false; });
  ambiente({ regiao: estado.regiao, noite: periodo === 'noite' });
  queueMicrotask(esquecerPeixes);
  mundo.regiao(estado.regiao, festaNaCena()); if (camera.userData.base) ajustar();
  sombras.mudarMapa(mapa);
  lampiao.position.copy(mundo.lampiao); facho.position.copy(mundo.lampiao);
  caminho = mundo.caminho;
  pe.copy(doca(mapa).ponta).addScaledVector(doca(mapa).dir, 0.2);
  rota = []; aoChegar = null; chaoY = 0.3; camPronta = false; emCima = false; olhando = false; montada = null; // a cadeirinha fica no mapa de onde foi aberta
  queueMicrotask(() => { parar(); sambura.mudarMapa(mapa); verSambura(); pontos.mudarMapa(estado.regiao, mapa, (p) => aguaAberta(p) && !!margemPara(p, 40)); moverCardume(); });
  pescador.raiz.position.copy(pe);
  alvo.copy(pontoNaAgua(mapa, 1, pe)).setY(NIVEL_AGUA);
}
function renovarMissoes() {
  const antes_ = festaNaCena(); aplicarLuz(); evento = eventoDeHoje();
  if (festaNaCena() !== antes_) queueMicrotask(vestirRegiao); // a festa chegou (ou acabou) com o jogo aberto
  return diario.virar();
}
let recado = renovarMissoes();
const novidade = (texto) => ui.bilhete({ titulo: 'Novidade', texto, ic: 'missoes', dura: 6 });
/** Mostra os botões certos para a fase atual. É a única fonte de verdade da tela. */
function telaDaFase() {
  if (fase === 'livre') return ui.livre();
  if (fase === 'mirando') return largarMira();
  if (fase === 'arremesso') return ui.pescando('');
  if (fase === 'espera') { ui.pescando(''); return ui.esperando(vez?.artificial); }
  if (fase === 'fisgada') { ui.pescando(''); tf = 0; return ui.fisgada(); }
  if (fase === 'briga') return ui.briga();
  if (fase === 'puxando') return ui.pescando('', true);
}
// parado: app minimizado, bloqueado ou coberto (o iOS avisa por fisgueiPausa)
let parado = false, coberto = false;
let voltou = 0;
function conferirTela() {
  const fora = document.hidden || coberto;
  if (fora === parado) return;
  parado = fora; pausarSom(fora);
  anotar(fora ? 'saiu do app' : 'voltou ao app'); if (fora) { resumir(); marcarAvisos(estado); } if (fora) nuvem.tela?.(true); else setTimeout(() => { if (!parado) nuvem.tela?.(false); }, 1500); // a sincronia não disputa os primeiros quadros
  segurando = false;
  if (!fora) { voltou = performance.now(); // para medir quanto demora o primeiro quadro depois de voltar
    // volta com um respiro, para não perder o peixe na chegada
    if (fase === 'espera' && vez) { vez.interesse = Math.min(vez.interesse, 0.6); vez.belisca = 0; }
    if (fase === 'fisgada') tf = 0;
    if (fase === 'briga' && br) { br.arranco = 0; br.proxArranco = Math.max(br.proxArranco, 1.5); br.tensao = Math.min(br.tensao, 0.3); }
  }
  if (!fora && fase === 'livre' && !provando && !ui.aberta()) { renovarMissoes(); ui.livre(); }
}
document.addEventListener('visibilitychange', conferirTela);
addEventListener('pagehide', () => pausarSom(true));
window.fisgueiPausa = (v) => { coberto = v; conferirTela(); };
/** Desistiu antes de o peixe fisgar: a isca volta. */
/** Contas desta sessão, para o relatório: é com elas que se acerta a dificuldade. */
let conta = { lances: 0, mordidas: 0, pegos: 0, achados: 0, fisgadaPerdida: 0, brigaPerdida: 0, vazios: {} };
function resumir() { medidas.fechar(contexto, true); if (!conta.lances) return; anotar('resumo:', { ...conta, isca: estado.isca, tranquila: estado.assistida }); conta = { lances: 0, mordidas: 0, pegos: 0, achados: 0, fisgadaPerdida: 0, brigaPerdida: 0, vazios: {} }; }
function devolverIsca() {
  delete estado.iscaNaAgua;
  if (gastou) { gastou = false; estado.iscas[iscaUsada]++; estado.isca = iscaUsada; salvar(estado); }
}
function recolherLinha() {
  devolverIsca();
  sombras.soltar(); mudar('livre'); ui.livre();
}
ui.livre();

// ----- explorar o mapa: arrastar e aproximar com dois dedos -----
let zoom = 0.8;
const passeio = new THREE.Vector3(), impulso = new THREE.Vector3(), dedos = new Map();
let gesto = null;
/** Volta a olhar para o pescador, sem mexer no zoom que o jogador escolheu. */
function enquadrar() { voltando = true; impulso.set(0, 0, 0); }
function mudar(f) {
  anotar('fase', `${fase} > ${f}`, f === 'fisgada' && sorte === 'achado' ? 'objeto' : peixe && (f === 'fisgada' || f === 'resultado') ? peixe.id : '');
  fase = f; tf = 0;
  if (f !== 'arremesso' && f !== 'espera' && estado.iscaNaAgua) { delete estado.iscaNaAgua; salvar(estado); }
}
setTimeout(() => nuvem.iniciar?.(), 300); // depois do primeiro quadro, para não pesar na abertura
window.fisgueiNota = (t) => anotar('iPhone:', t);
let escorregou = 0, tremor = 0, forca = 0, perfeito = false, inclina = 0, boiaY = 0, boiaV = 0, provando = false;
// alvo na água: círculo fixo e um aro que fecha e abre em volta dele
const aro = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.5, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: 0.95, depthWrite: false }));
aro.visible = false; cena.add(aro);
const marca = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.5, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false }));
marca.visible = false; cena.add(marca);
/** Dias em que houve pescaria, para o perfil. */
function contarDia() {
  const c = estado.conta, d = hoje();
  c.desde ||= d;
  if (c.ultimoDia !== d) { c.ultimoDia = d; c.dias++; }
}
let gastou = false;
/** Avisa o progresso e mostra, no alto, o que ficou pronto. */
function contar(e, antes_) { const p = diario.registrar(e, antes_); if (p.length && e.tipo !== 'peixe') ui.faixa(p); return p; }
function arremessar(p) {
  if (fase !== 'livre' || provando) return;
  iniciarSom(); setTimeout(som.arremesso, tempoVoo() * 330); vibrar('lancar');
  parar(); contarDia(); estado.conta.lances++; if (perfeito) { const m = diario.medalhasAntes(); estado.conta.perfeitos++; contar({ tipo: 'perfeito' }, m); }
  conta.lances++; proximo = null; saida.copy(boia.position);
  alvo.copy(p).setY(NIVEL_AGUA);
  zona = zonaDe(p);
  iscaUsada = estado.isca; modeloUsado = MODELOS[estado.modelo] ? estado.modelo : 'popper';
  gastou = iscaUsada !== 'minhoca' && !ISCAS[iscaUsada].dura && Math.random() >= efeito(estado, 'caixa'); // a artificial volta sempre, menos quando a linha arrebenta
  if (gastou) {
    estado.iscas[iscaUsada]--; estado.iscaNaAgua = iscaUsada; // fechou antes da mordida: volta ao abrir
    if (estado.iscas[iscaUsada] <= 0) estado.isca = 'minhoca';
    salvar(estado);
  }
  mudar('arremesso'); origem.copy(pescador.ponta);
  ui.pescando('');
  const local = pontos.em(alvo);
  if (local) { ui.dica('ponto', 'Ponto de pesca: há peixes que só saem em lugares assim'); adiantarDoPonto(local.tipo); }
  if (noCardume() || perfeito || local) ui.breve(noCardume() ? 'Cardume!' : local ? local.nome : 'Perfeito!');
  else if (estado.licao) ui.dica(`zona_${zona}`, zona === 'fundo' ? 'Água funda: peixes maiores, linha mais exigida' : 'Água rasa: peixes menores e mais fáceis');
  farol.visible = false;
  enquadrar();
}
/** Quem pode morder neste ponto. */
function peixesDaqui() {
  const aqui = pontoAqui(), daqui = doMapa(estado.regiao).filter((p) => (!p.ponto || p.ponto === aqui) && p.nivel <= estado.nivel && (zona === 'fundo' || p.raridade < 4)), ok = daqui.filter((p) => p.zona === zona || p.zona === 'ambos');
  return ok.length ? ok : daqui;
}
let ultimos = [];
function sortear() {
  const noite = hora >= 18 || hora < 6, ok = peixesDaqui();
  const pesos = ok.map((p) => {
    let w = [0, 100, 45, 18, 4][p.raridade];
    if (!estado.album[p.id]) w *= 1.6; // favorece completar o álbum
    if (p.id === ultimos[0]) w *= 0.3; else if (p.id === ultimos[1]) w *= 0.6; // menos repetição seguida
    if (perfeito && p.raridade >= 2) w *= 1.35;
    if (sombra === 2) w *= [0, 0.15, 1, 4, 5][p.raridade]; // sombra grande, peixe grande
    if (sombra === 0) w *= [0, 1.6, 0.7, 0.2, 0][p.raridade];
    if (noCardume() && p.raridade >= 2) w *= 1.9;
    if (p.ponto) w *= 3.5; // no ponto dele, o peixe do lugar aparece bastante
    if (naHora(p, hora)) w *= 2.5; // morde mais no horário dele
    else if (p.noturno && !noite) w *= 0.6;
    if (iscaUsada === 'artificial') w *= iscaDe(p) !== 'artificial' ? 0.06 : modeloDe(p) === modeloUsado ? 6 : 1.2; // só predador ataca a artificial, e mais o do tipo dele
    else if (iscaDe(p) === iscaUsada) w *= iscaUsada === 'minhoca' ? 1.5 : 2.8; // isca certa
    if (clima === 'chuva' && p.arte.bigode) w *= 1.8;
    if (luaCheia() && noite && (p.noturno || p.raridade === 4)) w *= 1.6;
    if (iscaUsada === 'especial' && p.raridade >= 3) w *= 4;
    if (iscaUsada === 'especial' && p.raridade === 1) w *= 0.3;
    return w;
  });
  let r = Math.random() * pesos.reduce((a, b) => a + b, 0);
  return ok.find((_, i) => (r -= pesos[i]) <= 0) || ok[0];
}
/** Quanto de água há depois da isca, na linha que sai do trapiche: até onde o peixe pode correr. */
/** Para onde o peixe corre: em frente ou em diagonal, rio acima ou abaixo, o que render mais distância com água e dentro do mapa. */
function aguaAlem() {
  const d = fuga.subVectors(alvo, pe).setY(0).normalize(), frente = Math.atan2(d.x, d.z), E = extensao(mapa); // sem passar do fim do mapa, onde não há margem nem cenário (28/12)
  let melhor = 0, sobrou = 0, ang = frente;
  for (const desvio of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.5, -1.5, 1.85, -1.85, 2.2, -2.2]) {
    const sx = Math.sin(frente + desvio), cz = Math.cos(frente + desvio);
    let r = 0;
    while (r < 22) { const x = alvo.x + sx * (r + 0.6), z = alvo.z + cz * (r + 0.6); if (mapa.d(x, z) <= 0.5 || Math.abs(x) > E.x - 1 || z < E.z0 + 1 || z > E.z1 - 1) break; r += 0.25; }
    const longe = Math.hypot(alvo.x + sx * r - pe.x, alvo.z + cz * r - pe.z) - Math.abs(desvio) * 0.8;
    if (longe > melhor) { melhor = longe; sobrou = r; ang = frente + desvio; }
  }
  fuga.set(Math.sin(ang), 0, Math.cos(ang));
  return sobrou;
}
/** Até onde o peixe vem: a primeira água boa entre a isca e o pescador. */
function acharChegada() {
  const d = alvo.clone().sub(pe).setY(0), L = d.length(); d.normalize();
  const em = (r) => [pe.x + d.x * r, pe.z + d.z * r];
  let r = L; // vem pela mesma água até a beirada dela; daí sai no ar até a vara
  const min = Math.min(L, ateAPonta());
  while (r > min && mapa.d(...em(r - 0.15)) > 0.4) r -= 0.15;
  while (r < L && naDoca(mapa, ...em(r), 0.1)) r += 0.15;
  chegada.copy(pe).addScaledVector(d, Math.min(L, Math.max(min, r + 0.2))).setY(NIVEL_AGUA);
}
function fisgar() {
  if (sorte === 'achado') return puxarAchado();
  if (!peixe3d) mostrarPeixe();
  acharChegada();
  som.fisgou(); vibrar('fisguei');
  fx.respingo(alvo, 10, 0.8); fx.onda(alvo, 1.6);
  const rel = THREE.MathUtils.clamp((peso - peixe.min) / (peixe.max - peixe.min), 0, 1);
  porte = 0.7 + Math.min(1, peso / 8) * 0.8 + rel * 0.4; // miúdo corre curto; grande e pesado vai longe
  br = abrirBriga({ peixe, kg: peso, rel, zona, vara: VARAS[estado.vara], linha: efeito(estado, 'linha'), molinete: efeito(estado, 'molinete'), anzol: efeito(estado, 'anzol'), dureza: DUREZA[estado.regiao], calmo: estado.assistida || !estado.licao, licao: !!estado.licao, ajuda: ajuda(), risco: RISCO });
  tensao = tensaoVista = br.tensao; progresso = progressoVisto = trazido = INICIO; sobra = aguaAlem(); salto = 0; saltoEm = 0; desvioPeixe.set(0, 0, 0); escorregou = sobraAviso = cheio = 0; puxada = rumo = corrida = 0; naFlor = false; inclina = 0;
  metros = metrosAte(alvo); lento = estado.licao ? 0.45 : 0; tremor = 0.12 + peixe.forca * 0.12;
  const lenda = br.jeito.etapas;
  mudar('briga'); ui.briga(lenda ? lenda.length : 0); if (lenda) ui.etapa(0, lenda[0][0]); else if (!estado.licao) ui.ensinar('Encha o anel amarelo para pegar o peixe'); else if (!ui.dica('ouro', 'Arco no amarelo: você puxa mais forte. No vermelho, solte.')) ui.dica('corrida', 'Ele vai correr: solte e deixe levar linha.');
}
/** Não era peixe: vem direto na linha, sem briga. */
function puxarAchado() {
  achado = sortearAchado(); peso = 3;
  largarPeixe();
  peixe3d = criarAchado(achado.id); peixe3d.grupo.rotation.order = 'YZX'; cena.add(peixe3d.grupo);
  sombras.soltar(); som.agua(); vibrar('saiu'); fx.respingo(alvo, 9, 0.7); fx.onda(alvo, 1.6);
  origem.copy(alvo).setY(NIVEL_AGUA - 0.1); armarPose(); mudar('puxando'); ui.pescando('', true);
}
/** Cena da captura: ele fica virado para onde brigava; a câmera vai para o lado dele que estiver mais perto. */
let barriga = 0; // giro que deixa a barriga do peixe virada para o pescador, como quem mostra a pesca
let poseGiro = -0.35, poseCam = 0, poseCurso = new THREE.Vector3(1, 0, 0);
function armarPose() {
  const y = Math.atan2(-(alvo.z - pe.z), alvo.x - pe.x), lado_ = Math.cos(y) < 0 ? Math.PI : 0;
  let q = y + lado_; q = Math.atan2(Math.sin(q), Math.cos(q)); // onde a câmera fica, medido a partir do sul
  poseCam = THREE.MathUtils.clamp(q, -1.05, 1.05);
  poseGiro = y + (lado_ ? 0.45 : -0.35) + (poseCam - q) * 0.6; // o corpo abre um pouco para a câmera
  poseCurso.set(Math.cos(y), 0, -Math.sin(y)); barriga = !achado && !lado_ && !formaDe(peixe).deita ? Math.PI : 0; // a arraia mostra as costas
}
function guardarAchado() {
  const a = achado, novo = !estado.achados[a.id], vale = a.moedas * (evento.id === 'aguas' ? 3 : 1), m_ = diario.medalhasAntes(); achado = null;
  estado.achados[a.id] = (estado.achados[a.id] || 0) + 1; estado.moedas += vale; estado.conta.moedas += vale;
  if (evento.id === 'aguas') estado.evento.feito++;
  const bilhetes = [{ titulo: novo ? 'Novo objeto' : 'Você achou', texto: a.nome, ic: 'lupa', moedas: vale }];
  if (a.id === 'garrafa') { // pista de um peixe que falta por aqui
    const p = doMapa(estado.regiao).filter((q) => q.nivel <= estado.nivel && !pegouEm(estado.album, q, estado.regiao)).sort(() => Math.random() - 0.5)[0];
    if (p) bilhetes.push({ titulo: 'Bilhete na garrafa', texto: `${p.nome} morde das ${p.horas[0]}h às ${p.horas[1]}h${p.zona === 'fundo' ? ', no fundo' : p.zona === 'raso' ? ', no raso' : ''}.`, ic: 'peixe', dura: 6 });
  }
  if (novo && ACHADOS.every((q) => estado.achados[q.id])) { estado.moedas += PREMIO_ACHADOS; estado.conta.moedas += PREMIO_ACHADOS; bilhetes.push({ titulo: 'Coleção completa', texto: 'Todos os objetos encontrados', ic: 'medalha', moedas: PREMIO_ACHADOS }); }
  conta.achados++; anotar('achou objeto:', a.id, { moedas: vale });
  largarPeixe(); som.toque(); mudar('livre'); ui.livre(); bilhetes.forEach(ui.bilhete); contar({ tipo: 'achado', id: a.id }, m_); salvar(estado);
}
/** O que este arremesso vai render. As chances estão em isca.js; depois de dois vazios, a mordida é certa. */
function decidirSorte() {
  const s = sombras.perto(alvo); sombra = null; motivo = '';
  if (estado.licao === 0) return 'mordida';
  if (s && s.d < 0.5) { sombras.assustar(s); motivo = 'susto'; }
  else if (s) { sombra = s.c; if (s.c === 2) ui.breve('Peixe grande!'); }
  if (estado.total < 3 || vazios >= CHANCE.vazios) return 'mordida';
  const lugar = sombra !== null || noCardume(), chance = chanceDe({ sombra: sombra !== null, cardume: noCardume(), peixes: peixesDaqui(), isca: iscaUsada, hora, tranquila: estado.assistida }), q = Math.random() - (perfeito ? 0.08 : 0);
  return q < chance ? 'mordida' : !lugar && q < chance + CHANCE.achado ? 'achado' : iscaUsada !== 'artificial' && Math.random() < CHANCE.roubo ? 'roubo' : 'nada';
}
/** Por que não veio: a frase diz o que mudar no próximo lançamento. */
function explicar() {
  if (motivo === 'cedo') return 'O peixe estava provando a isca e você mexeu. Quando beliscar, espere.';
  if (motivo === 'pressa') return 'Muito movimento: o peixe se assustou. Dê um toque de cada vez.';
  if (motivo === 'margem') return vez?.vem ? `Um peixe seguiu a isca. Tente: ${TECNICAS[vez.tecnica].nome.toLowerCase()}.` : 'Nenhum predador por perto. Lance ao lado de uma sombra.';
  if (sorte === 'roubo') return 'O peixe levou a isca.';
  if (motivo === 'susto') return 'O peixe se assustou. Lance ao lado da sombra, não em cima.';
  if (sombra !== null || noCardume()) return 'O peixe olhou a isca e foi embora.';
  const daqui = peixesDaqui(), a = apelo(daqui, iscaUsada, hora), boa = melhorIsca(daqui, (i) => estado.nivel >= ISCAS[i].nivel);
  if (a.isca < 0.25 && boa && boa !== iscaUsada) return `Os peixes daqui preferem ${ISCAS[boa].nome.toLowerCase()}.`;
  if (a.hora < 0.2) return 'Pouco movimento neste horário. Procure uma sombra ou um cardume.';
  return 'Nenhum peixe por perto. Lance ao lado de uma sombra.';
}
/** Arremesso que não rendeu: rápido, claro, e o próximo toque já lança. */
function veioNada(porque = '') {
  motivo = porque || motivo; vazios++; estado.conta.vazios = (estado.conta.vazios || 0) + 1;
  const nome = motivo || sorte, txt = explicar(); conta.vazios[nome] = (conta.vazios[nome] || 0) + 1;
  if (sorte !== 'roubo') devolverIsca(); else { boiaV -= 1.2; vibrar('beliscou'); }
  som.beliscou(); fx.onda(alvo, 0.8); sombras.soltar(); anotar('vazio:', nome);
  mudar('livre'); ui.livre(); // o motivo é explicado nas primeiras vezes; depois, só o nome do que houve
  if (!ui.dica(`v_${nome}`, txt, 1, 4.5)) ui.breve({ nada: 'Nada desta vez', roubo: 'Levou a isca!', cedo: 'Cedo demais!', pressa: 'Assustou!', susto: 'Assustou!', margem: 'Sem mordida' }[nome] || 'Nada desta vez');
}

// ---------- primeira pescaria: aprende fazendo ----------
const farol = new THREE.Group(); farol.visible = false; cena.add(farol);
for (const [r, o] of [[0.62, 0.95], [0.95, 0.5]]) farol.add(new THREE.Mesh(new THREE.RingGeometry(r - 0.13, r, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: o, depthWrite: false })));
function ensinar() {
  document.body.classList.toggle('aprendendo', estado.licao < 2);
  farol.visible = false;
  if (naCapa || fase !== 'livre' || estado.licao > 1) return;
  if (estado.licao === 0 && !estado.dicas.suaCara) return ui.suaCara(); // nome, aparência e só então o primeiro peixe
  if (estado.licao === 0) {
    const p = pontoDeLance({ x: pe.x + praAgua.x * 4.2, z: pe.z + praAgua.z * 4.2 }) || pontoDeLance(alvo);
    if (p) { farol.position.copy(p).setY(NIVEL_AGUA + 0.04); farol.visible = true; }
    ui.ensinar('Toque na água para lançar');
  } else {
    const d = doca(mapa), r = caminho.rota(pe, { x: d.ponta.x + d.dir.x * 6.5, z: d.ponta.z + d.dir.z * 6.5 })?.at(-1);
    if (r) { farol.position.set(r[0], 0.06, r[1]); farol.visible = true; }
    ui.ensinar('Agora toque no chão para andar');
  }
}
function aprendeuAndar() {
  estado.licao = 9; estado.moedas += 50; salvar(estado); document.body.classList.remove('aprendendo'); farol.visible = false; som.pegou();
  ui.livre(); ui.tutorialFeito();
}
/** Sem conta, o convite aparece uma vez por dia, com o pescador parado e nada aberto. */
let paradoDesde = 0;
function lembrarConta() {
  if (estado.licao < 2 || naCapa || fase !== 'livre' || rota.length || ui.aberta() || provando) { paradoDesde = 0; return; }
  if (performance.now() - (paradoDesde ||= performance.now()) > 3500) { paradoDesde = performance.now(); ui.conviteConta(); }
}
/** Enquanto ensina: o objetivo fica no alto, e a instrução volta sempre que ele fica parado sem nada aberto (peixe que escapou, tela fechada). */
let ocioso = 0, ensinado = false, arcoVisto = false; // ocioso: desde quando está parado, em tempo de relógio
function guiar() {
  if (estado.licao > 1) return ui.objetivo('');
  if (!naCapa) document.body.classList.add('aprendendo'); // sem os botões desde o primeiro quadro
  const semTela = !naCapa && !ui.aberta(), pode = semTela && fase === 'livre' && !rota.length;
  ui.objetivo(semTela && fase !== 'resultado' ? (estado.licao ? 'Aprenda a andar' : 'Pesque seu primeiro peixe') : '', estado.licao ? 2 : 1);
  if (!pode) { ocioso = 0; ensinado = false; } else if (!ensinado && performance.now() - (ocioso ||= performance.now()) > 800) { ensinado = true; ensinar(); }
  // no meio da primeira briga, com o tempo devagar: o que é o arco de cima
  if (fase !== 'briga') { if (arcoVisto) document.getElementById('fio').classList.remove('olhe'); arcoVisto = false; }
  else if (!estado.licao && !arcoVisto && progresso > 0.45) { arcoVisto = true; lento = 3.2; ui.ensinar('O arco de cima é a força da linha. Se ficar vermelho, solte o botão.'); document.getElementById('fio').classList.add('olhe'); }
}
/** Ajuda escondida depois de fugas seguidas: 0 a 0,36. */
const ajuda = () => Math.min(estado.fugas, 3) * 0.12;
function falhar(msg, titulo = 'O peixe escapou', chave = '') {
  conta[fase === 'fisgada' ? 'fisgadaPerdida' : 'brigaPerdida']++;
  estado.fugas++; estado.conta.fugiram++; contar({ tipo: 'fugiu' }); salvar(estado);
  anotar('perdeu:', msg, { peixe: sorte === 'achado' ? 'objeto' : peixe?.id, tensao: +tensao.toFixed(2), progresso: +progresso.toFixed(2), zona, assistida: estado.assistida, vara: estado.vara });
  som.perdeu(); vibrar('perdeu');
  fx.onda(alvo, 1.2); sombras.soltar(); sombras.esconder(false);
  const k = `f_${titulo.replace(/\W/g, '').slice(0, 12)}${chave}`, n = estado.dicas[k] = (estado.dicas[k] || 0) + 1;
  mudar('livre'); ui.livre(); ui.falha(titulo, n <= 1 ? msg : '');
}
/** A linha arrebentou: a artificial fica com o peixe, a não ser que a caixa de iscas salve. */
function arrebentar() {
  let msg = zona === 'fundo' ? 'No fundo a linha não perdoa. Solte assim que o botão ficar vermelho.' : 'Solte assim que o botão ficar vermelho.';
  if (iscaUsada === 'artificial') {
    if (Math.random() < efeito(estado, 'caixa')) msg = 'A caixa de iscas salvou a sua artificial. ' + msg;
    else { estado.iscas[modeloUsado] = Math.max(0, estoque(estado, 'artificial', modeloUsado) - 1); if (!estoque(estado, 'artificial')) estado.isca = 'minhoca'; msg = `O ${MODELOS[modeloUsado].nome} foi junto. ` + msg; }
  }
  falhar(msg, 'A linha arrebentou');
}
function capturar() {
  conta.pegos++;
  const medalhas = diario.medalhasAntes();
  const reg = estado.album[peixe.id] || { qtd: 0, recorde: 0, dourado: false }, cm = centimetros(peixe, peso), porte = porteDe(peixe, peso);
  const novo = reg.qtd === 0, recorde = peso > reg.recorde, mestreAntes = maestriaDe(peixe, reg);
  reg.top = [...(reg.top || (reg.recorde ? [{ kg: reg.recorde }] : [])), { kg: +peso.toFixed(3), cm, dia: hoje(), dourado: dourado || undefined }].sort((a, b) => b.kg - a.kg).slice(0, 5); // os maiores de cada espécie
  if (porte === 2) reg.trofeu = true;
  reg.qtd++; reg.recorde = Math.max(reg.recorde, peso); reg.dourado ||= dourado;
  // cada mapa marca as próprias capturas; registro antigo (sem "mapas") já vale em todos
  const novoAqui = !novo && !!reg.mapas && !reg.mapas.includes(estado.regiao);
  if (novo) reg.mapas = [estado.regiao]; else if (novoAqui) reg.mapas = [...reg.mapas, estado.regiao];
  estado.album[peixe.id] = reg; estado.total++; estado.fugas = 0;
  const pedido = pescou(estado, peixe, peso, estado.regiao); if (pedido) verSambura();
  const doDia = peixeDoDia(estado.nivel, peixe.regiao).id === peixe.id;
  const doEvento = evento.vale(peixe, iscaUsada);
  let moedas = valorDe(peixe, peso);
  if (porte === 2) moedas = Math.round(moedas * 1.4);
  if (dourado) moedas *= 5;
  if (doDia) moedas *= 2;
  if (doEvento) moedas = Math.round(moedas * (evento.festa ? 2 : 1.5));
  let xp = 16 + peixe.raridade * 11 + (novo ? 28 : 0);
  if (zona === 'fundo') { moedas = Math.round(moedas * RISCO.fundo); xp = Math.round(xp * RISCO.fundo); }
  if (estado.equip.cadeira) xp = Math.round(xp * 1.1);
  const mestre = maestriaDe(peixe, reg); for (let g = mestreAntes; g < mestre; g++) { moedas += PREMIO_MAESTRIA[g].moedas; xp += PREMIO_MAESTRIA[g].xp; reg.premiado = g + 1; }
  estado.moedas += moedas; estado.conta.moedas += moedas; estado.xp += xp;
  let subiu = 0;
  while (estado.xp >= xpNecessario(estado.nivel)) { estado.xp -= xpNecessario(estado.nivel); estado.nivel++; subiu = estado.nivel; }
  let regiaoCompleta = null;
  const reg_ = REGIOES.find((r) => r.id === peixe.regiao);
  if (!estado.premios.includes(reg_.id) && PEIXES.every((p) => p.regiao !== reg_.id || pegouEm(estado.album, p, reg_.id))) {
    estado.premios.push(reg_.id); estado.moedas += reg_.premio; regiaoCompleta = reg_;
  }
  const D_ = doca(mapa).ponta, missoes = diario.registrar({ tipo: 'peixe', p: peixe, kg: peso, cm, porte, zona, isca: iscaUsada, iscaCerta: iscaDe(peixe) === iscaUsada, cardume: noCardume(), sombra, recorde: recorde && !novo, naHora: naHora(peixe, hora), clima, noite: periodo === 'noite', doEvento, regiao: estado.regiao,
    longe: Math.hypot(pe.x - D_.x, pe.z - D_.z) > 9, lugar: `${Math.round(pe.x / 7)},${Math.round(pe.z / 7)}` }, medalhas);
  if (noCardume() && --cardume.restam <= 0) moverCardume();
  const novaRegiao = subiu ? REGIOES.find((r) => r.nivel === subiu) : null;
  salvar(estado);
  anotar('pegou', peixe.id, { zona, vara: estado.vara });
  vibrar('pegou'); ultimos = [peixe.id, ultimos[0]]; // o som já tocou quando o anel fechou
  sombras.trocar();
  if (!estado.licao) { estado.licao = 1; salvar(estado); }
  mudar('resultado');
  destaque = 0; giro360 = 0; giroV = 0; giroParado = 0; zoomPeixe = 1;
  ui.captura({ pedido: pedido?.texto, peixe, peso, cm, porte, lugar: reg.top.findIndex((q) => q.kg === +peso.toFixed(3)) + 1, novo, novoAqui: novoAqui ? REGIOES.find((r) => r.id === estado.regiao).nome : null, recorde: recorde && !novo, dourado, moedas, xp, subiu, doDia, doEvento: doEvento && evento.nome, isca: iscaDe(peixe) === iscaUsada, regiaoCompleta, novaRegiao, missoes, maestria: mestre > mestreAntes ? mestre : 0 });
}

// ---------- peixe na cena, mira e toque na isca ----------
let sorte = 'mordida', sombra = null, vazios = 0, motivo = '', arrasto = 1, achado = null;
let peixe3d = null, proximo = null, tensaoVista = 0, sobra = 0, corrida = 0, puxada = 0, rumo = 0, nado = 0, trazido = 0, naFlor = false, porte = 1; const fuga = new THREE.Vector3(); // porte: o quanto o tamanho dele estica a corrida
const guia = Array.from({ length: 11 }, () => {
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.085, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false }));
  m.visible = false; cena.add(m); return m;
});
/** Peixes da região ficam prontos de antemão, montados um a um com o jogo parado: a isca cai na água sem travar. */
const prontos = new Map(); let dourado = false, proxPronto = 0;
function pegarPeixe(p, ouro) {
  if (ouro) return criarPeixe3D(p, { dourado: true });
  if (!prontos.has(p.id)) prontos.set(p.id, criarPeixe3D(p));
  const m = prontos.get(p.id); m.guardado = true; return m;
}
function largarPeixe() { if (!peixe3d) return; cena.remove(peixe3d.grupo); if (!peixe3d.guardado) peixe3d.descartar(); peixe3d = null; }
function adiantarPeixes() {
  // só quem apareceu ao subir de nível, e enquanto ele olha a captura: durante a pescaria nada é montado
  if (fase !== 'resultado' || tf < 1 || tempo < proxPronto) return;
  proxPronto = tempo + 0.5;
  const p = PEIXES.find((q) => !q.ponto && moraEm(q, estado.regiao) && q.nivel <= estado.nivel && !prontos.has(q.id)); if (!p) { proxPronto = tempo + 4; return; }
  montarPeixe(p);
}
/** Os peixes do ponto são montados na hora em que a isca cai nele: não pesam na abertura do mapa. */
function adiantarDoPonto(tipo) {
  const faltam = doMapa(estado.regiao).filter((p) => p.ponto === tipo && p.nivel <= estado.nivel && !prontos.has(p.id));
  faltam.forEach((p, i) => setTimeout(() => { if (moraEm(p, estado.regiao) && !prontos.has(p.id)) montarPeixe(p); }, 900 + i * 500));
}
function montarPeixe(p) { const m = criarPeixe3D(p); m.quente = true; prontos.set(p.id, m); m.grupo.traverse((o) => { if (o.material?.map) renderer.initTexture(o.material.map); }); renderer.compile(m.grupo, camera, cena); }
/** Atrás da tela de carregar ou da viagem: monta os peixes da região, materiais e texturas, um pouco por quadro. */
const cofre = Promise.race([carregarFotos(VERSAO).then((n) => anotar('fotos guardadas:', n)), new Promise((ok) => setTimeout(ok, 1500))]);
async function prepararTudo(passo_ = (k) => ui.carga(k)) {
  const t0 = performance.now(); let maior = 0;
  const faltam = PEIXES.filter((q) => !q.ponto && moraEm(q, estado.regiao) && q.nivel <= estado.nivel && !prontos.has(q.id)), folga = () => new Promise((ok) => setTimeout(ok, 0));
  await emagrecerSombras(() => mundo.fazSombra, folga); const dele = []; pescador.raiz.traverse((o) => { if (o.isMesh && o.castShadow && o.geometry.index?.count > 300) dele.push(o); }); await emagrecerSombras(() => dele, folga); await emagrecerSombras(() => mundo.soltos, folga); renderer.compile(cena, camera); await folga(); const vistas = new Set();
  cena.traverse((o) => { for (const m of [].concat(o.material || [])) for (const k of ['map', 'alphaMap', 'emissiveMap', 'normalMap']) if (m[k]?.image && !vistas.has(m[k])) { vistas.add(m[k]); renderer.initTexture(m[k]); } });
  for (const [i, p] of faltam.entries()) { await folga(); if (!moraEm(p, estado.regiao)) return anotar('preparo interrompido: trocou de mapa'); if (!prontos.has(p.id)) { const t = performance.now(); montarPeixe(p); maior = Math.max(maior, performance.now() - t); } passo_((i + 1) / faltam.length); }
  // o que só apareceria ao tocar na placa fica pronto aqui: o material sem recorte e a foto do mapinha
  mundo.vista(false); renderer.compile(cena, camera); mundo.vista(true); await folga(); (palco ??= criarPalco()).aquecer(renderer, pescador); await folga();
  mapinha.preparar(); if (naCapa) { await folga(); prepararSom(estado.regiao); ui.adiantar(); }
  // o primeiro retrato prepara o desenhista das fotos: melhor aqui, atrás do carregamento, que ao abrir uma tela
  if (naCapa) { await cofre; await folga(); cronometrar('retratos do começo', () => { retratoDele(); fotoVara(renderer, estado.vara, estado.roupa.vara); fotoPeixe(renderer, doMapa(estado.regiao)[0], { solto: true }); }, 100); }
  passo_(1); await folga();
  anotar('tempo preparo', Math.round(performance.now() - t0), 'ms', estado.regiao, faltam.length, 'peixes, o maior', Math.round(maior), 'ms'); anotarMemoria();
}
function anotarMemoria() { const { memory: q, programs } = renderer.info; anotar('memória:', q.geometries, 'formas', q.textures, 'texturas', programs?.length, 'programas'); }
function esquecerPeixes() { largarPeixe(); for (const m of prontos.values()) m.descartar(); prontos.clear(); }
// ---------- depois da captura: girar o peixe e tirar foto ----------
let destaque = 0, giro360 = 0, giroV = 0, giroParado = 0, zoomPeixe = 1;
const marcaImg = new Image(); marcaImg.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(logoSvg.replace('<svg ', '<svg width="1040" height="563" '))}`;
/** Quanto a câmera vira para o lado do peixe: o maior giro em que a vara não cruza o rosto e o peixe não tapa o pescador. */
function melhorGiro() {
  const cab = new THREE.Vector3(0, 1.2, 0).multiplyScalar(pescador.raiz.scale.x).add(pescador.raiz.position), mao = pescador.aVara.getWorldPosition(new THREE.Vector3()), p = pescador.ponta, comp = tam(), R_ = 0.36 * pescador.raiz.scale.x;
  const s0 = Math.sign(Math.cos(poseCam) * (pos.x - cab.x) - Math.sin(poseCam) * (pos.z - cab.z) || 1); let bom = 0.5, nota = -99;
  for (let g = 0.1; g <= 1.05; g += 0.05) {
    const a = poseCam + s0 * g, h = (q) => s0 * (Math.cos(a) * (q.x - cab.x) - Math.sin(a) * (q.z - cab.z)), mx = h(mao), my = mao.y - cab.y, tx = h(p) - mx, ty = p.y - mao.y, u = Math.max(0, Math.min(1, -(mx * tx + my * ty) / (tx * tx + ty * ty))), vara = Math.hypot(mx + tx * u, my + ty * u), vao = h(pos) - comp * 0.17 - R_;
    const n = g * 0.45 - Math.max(0, R_ - vara) * 9 - Math.max(0, 0.05 - vao) * 5; if (n > nota) { nota = n; bom = g; }
  }
  return bom;
}
/** Cena da foto, 1080x1920: os dois de frente, no lugar em que estão, com o caminho limpo. `ponta_`: a ponta da vara também precisa caber (a marca fica acima dela). */
const FOTO = { W: 1080, H: 1920 };
function cenaDaFoto(caixa, ponta_ = false) {
  const { W, H } = FOTO, cab = pescador.cabeca, P = pescador.raiz.position, comp = tam(), gP = peixe3d.grupo, v = new THREE.Vector3();
  const era = { asp: camera.aspect, fov: camera.fov, near: camera.near, far: camera.far, olho: camera.position.clone(), quat: camera.quaternion.clone(), rot: cab.rotation.clone(), pP: gP.position.clone(), qP: gP.quaternion.clone(), furo: furo.value.clone(), faixa: bruma.faixa.value.clone(), sol: sol.position.clone(), mira: sol.target.position.clone(), forca: sol.intensity, geral: hemi.intensity, vidro: mundo.vidro.visible, vis: cena.children.map((o) => [o, o.visible]) };
  const t = document.createElement('canvas'); t.width = W; t.height = H;
  try {
    // a câmera vai para o lado do peixe: ele vem para a frente e o pescador aparece de rosto, logo atrás
    const vira = Math.sign(Math.cos(poseCam) * (pos.x - P.x) - Math.sin(poseCam) * (pos.z - P.z) || 1) * melhorGiro(), ang = poseCam + vira, dir = new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang)), lado = new THREE.Vector3(dir.z, 0, -dir.x), giraP = new THREE.Quaternion().setFromAxisAngle(CIMA, vira);
    gP.position.sub(pos).applyQuaternion(giraP).add(pos); gP.quaternion.premultiply(giraP); gP.updateMatrixWorld(true);
    const q = Math.atan2(-dir.z, dir.x) - pescador.raiz.rotation.y; cab.rotation.y = THREE.MathUtils.clamp(Math.atan2(Math.sin(q), Math.cos(q)) * 0.62, -0.85, 0.85); cab.rotation.z = 0.02;
    // o que precisa caber: cabeça e corpo dele, o peixe inteiro e a linha
    const s = pescador.raiz.scale.x, pts = [], cabP = cab.getWorldPosition(new THREE.Vector3());
    for (const [l, y] of [[-0.6, 0.6], [0.6, 0.6], [-0.4, -0.75], [0.4, -0.75]]) pts.push(cabP.clone().addScaledVector(lado, l * s).setY(cabP.y + y * s));
    for (const k of [0, 0.5, 1.02]) for (const l of [-0.24, 0.24]) pts.push(noCorpo(k).addScaledVector(lado, l * comp));
    pts.push(pos.clone().setY(pos.y + 0.45)); if (ponta_) pts.push(pescador.ponta.clone());
    camera.clearViewOffset(); camera.aspect = W / H; camera.fov = 40; camera.near = 0.5; camera.far = 260;
    const c = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(pts.length), bx = [caixa[0] * 2 - 1, caixa[2] * 2 - 1], by = [1 - caixa[3] * 2, 1 - caixa[1] * 2]; let D = 8;
    const mede = () => {
      camera.position.copy(c).addScaledVector(dir, D); camera.position.y += D * 0.1; camera.lookAt(c); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const p of pts) { v.copy(p).project(camera); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return [x0, x1, y0, y1];
    };
    for (let i = 0; i < 24; i++) { const [x0, x1, y0, y1] = mede(), k = Math.max((x1 - x0) / (bx[1] - bx[0]), (y1 - y0) / (by[1] - by[0])); D *= 1 + (k - 1) * 0.7; const h = Math.tan(camera.fov * Math.PI / 360) * D; c.addScaledVector(lado, ((x0 + x1) / 2 - (bx[0] + bx[1]) / 2) * h * camera.aspect * 0.7); c.y += ((y0 + y1) / 2 - (by[0] + by[1]) / 2) * h * 0.7; }
    mede(); const foco = Math.max(...pts.map((p) => -v.copy(p).sub(camera.position).dot(dir))), noite = periodo === 'noite';
    // caminho limpo, ar conforme a distância e luz do lado da câmera; as sombras são as da cena
    for (const o of cena.children) if (o === linhaAtras || o.isPoints || (o.isInstancedMesh && !o.frustumCulled) || o.geometry?.type === 'RingGeometry') o.visible = false;
    mundo.vidro.visible = facho.visible = false; mundo.vista(true); v.copy(P).setY(chaoY + 0.9).applyMatrix4(camera.matrixWorldInverse); furo.value.set(v.x, v.y, v.z, 1); v.copy(noCorpo(0.5)).applyMatrix4(camera.matrixWorldInverse); naFoto.value.set(v.x, v.y, v.z, 1);
    bruma.faixa.value.set(foco * 1.15, foco * 4, noite ? 0.24 : 0.5); sol.target.position.copy(c); sol.position.copy(c).addScaledVector(dir, 11).addScaledVector(lado, -9).setY(c.y + 13); sol.intensity = era.forca * (noite ? 1.4 : 1.12); hemi.intensity = era.geral * (noite ? 1.25 : 0.97);
    renderer.setPixelRatio(1); renderer.setSize(W, H, false); escolherSombras(mundo.fazSombra, camera, v.copy(sol.position).sub(sol.target.position)); renderer.shadowMap.needsUpdate = true; NL.nlForca.value = periodo === 'noite' ? 1 : 0; renderer.render(cena, camera);
    // ele, a vara, a linha e o peixe são redesenhados por cima: poste, bicho ou balão nenhum atravessa a foto
    const dois = [pescador.raiz, pescador.aVara, gP, linha, boia, tralha.chicote], fundo_ = cena.background;
    for (const o of cena.children) if (!o.isLight && o !== sol.target && !dois.includes(o)) o.visible = false;
    cena.background = null; renderer.autoClear = false; renderer.clearDepth(); renderer.render(cena, camera); renderer.autoClear = true; cena.background = fundo_; NL.nlForca.value = 0;
    const x = t.getContext('2d'); x.drawImage(renderer.domElement, 0, 0); const g = x.createRadialGradient(W / 2, H * 0.45, W * 0.55, W / 2, H * 0.45, H * 0.72); g.addColorStop(0, 'rgba(10,20,30,0)'); g.addColorStop(1, 'rgba(10,20,30,.3)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  } finally { // devolve tudo, mesmo se algo falhar
    for (const [o, q] of era.vis) o.visible = q; mundo.vidro.visible = era.vidro; renderer.autoClear = true; naFoto.value.w = 0; furo.value.copy(era.furo); bruma.faixa.value.copy(era.faixa); sol.position.copy(era.sol); sol.target.position.copy(era.mira); sol.intensity = era.forca; hemi.intensity = era.geral; cab.rotation.copy(era.rot); gP.position.copy(era.pP); gP.quaternion.copy(era.qP);
    camera.aspect = era.asp; camera.fov = era.fov; camera.near = era.near; camera.far = era.far; camera.position.copy(era.olho); camera.quaternion.copy(era.quat); renderer.setPixelRatio(nitidez.valor); ajustar(); camera.updateMatrixWorld(true); escolherSombras(mundo.fazSombra, camera, luzDe); renderer.shadowMap.needsUpdate = true; renderer.render(cena, camera);
  }
  return t;
}
/** Foto da captura numa moldura (`molduras.js`), pronta para guardar. A cena é tirada uma vez por enquadramento e solta ao fechar. */
const cenasFoto = {}, soltarFoto = () => { for (const k of Object.keys(cenasFoto)) { cenasFoto[k].width = 0; delete cenasFoto[k]; } };
const fotografar = (moldura_) => cronometrar('foto da captura', () => revelarFoto(moldura_), 150);
function revelarFoto(moldura_) {
  const alta = moldura_ === 'retrato', f = cenasFoto[alta ? 'alta' : 'baixa'] ||= cenaDaFoto(alta ? [0.07, 0.185, 0.93, 0.73] : [0.07, 0.17, 0.92, 0.69], alta), reg = estado.album[peixe.id], grande = porteDe(peixe, peso) === 2;
  const t = emoldurar(moldura_, f, { nome: peixe.nome, medidas: `${peso < 1 ? `${Math.round(peso * 1000)} g` : `${peso.toFixed(1).replace('.', ',')} kg`}  ·  ${centimetros(peixe, peso)} cm`, pe: `${estado.nome ? `${estado.nome} · ` : ''}${REGIOES.find((r) => r.id === estado.regiao).nome} · ${new Date().toLocaleDateString('pt-BR')}`, rar: RARIDADE[peixe.raridade], cor: COR_RARIDADE[peixe.raridade], selo: reg && reg.recorde <= peso && reg.qtd > 1 ? 'Recorde' : grande ? 'Troféu' : '' }, marcaImg), img = t.toDataURL('image/jpeg', 0.9);
  t.width = 0; return img;
}
function mostrarPeixe() {
  largarPeixe();
  peixe3d = pegarPeixe(peixe, dourado);
  peixe3d.grupo.scale.setScalar(tam() / 1.3);
  peixe3d.grupo.rotation.order = 'YZX';
  cena.add(peixe3d.grupo);
  if (!peixe3d.guardado || !peixe3d.quente) { peixe3d.quente = true; renderer.compile(peixe3d.grupo, camera, cena); } // materiais prontos antes da fisgada
  peixe3d.grupo.visible = false;
}
/** Põe o peixe com a boca no ponto dado: a linha, o anzol e o peixe ficam sempre ligados.
 *  `eixo`: para onde aponta o focinho. `flanco`: para onde vira o lado do corpo. A virada é macia, com a boca presa no lugar. */
const qPeixe = new THREE.Quaternion(), qQuer = new THREE.Quaternion(), qGinga = new THREE.Quaternion(), exP = new THREE.Vector3(), eyP = new THREE.Vector3(), ezP = new THREE.Vector3(), baseP = new THREE.Matrix4(), bocaP = new THREE.Vector3(), FRENTE = new THREE.Vector3(0, 0, 1);
function porPeixe(boca, eixo, flanco, dt, { nado: nado_ = tempo * 8, aumento = 1, forca: forca_ = 1, ginga = 0, pressa = 9 } = {}) {
  if (!peixe3d) return;
  const g = peixe3d.grupo, e = (tam() / 1.3) * aumento;
  exP.copy(eixo).normalize(); ezP.copy(flanco).addScaledVector(exP, -flanco.dot(exP)); if (ezP.lengthSq() < 1e-4) ezP.crossVectors(exP, CIMA); ezP.normalize(); eyP.crossVectors(ezP, exP);
  qQuer.setFromRotationMatrix(baseP.makeBasis(exP, eyP, ezP)); if (ginga) qQuer.multiply(qGinga.setFromAxisAngle(FRENTE, ginga));
  if (g.visible) qPeixe.slerp(qQuer, 1 - Math.exp(-dt * pressa)); else qPeixe.copy(qQuer);
  g.visible = true; g.scale.setScalar(e); g.quaternion.copy(qPeixe);
  g.position.copy(boca).sub(bocaP.copy(peixe3d.boca || BOCA).multiplyScalar(e).applyQuaternion(qPeixe));
  peixe3d.rabo(nado_, forca_);
}
/** Rumo da linha saindo da boca: é ele que alinha anzol, peixe e boia. */
const rumoLinha = new THREE.Vector3(0, 1, 0), flancoP = new THREE.Vector3(), eixoP = new THREE.Vector3(), dorsoP = new THREE.Vector3(), fimLinha = new THREE.Vector3(), noFio = new THREE.Vector3(), rumoFio = new THREE.Vector3();
const paraCamera = (giro_ = 0) => flancoP.set(Math.sin(poseCam + giro_), 0, Math.cos(poseCam + giro_)).multiplyScalar(barriga ? -1 : 1);
/** Peixe no alto: vara à frente, longe do corpo dele. O gigante pede a vara mais em pé e menos linha, para não raspar no trapiche. */
const varaAlta = (comp) => -THREE.MathUtils.clamp((comp - 1.4) * 0.22, 0, 0.28), pende = (comp) => 1.12 - THREE.MathUtils.clamp((comp - 1.4) * 0.27, 0, 0.34);
/** Ponto do corpo, de 0 (boca) a 1 (cauda), para a água escorrer do lugar certo. */
const noCorpo = (k) => new THREE.Vector3(BOCA.x - k * 1.3, 0, 0).applyMatrix4(peixe3d.grupo.matrixWorld);
/** Dedo parado na água: mostra o alvo. Soltar com o aro em cima do círculo é lançamento perfeito. */
function mirar() {
  const p = pontoDeLance(gesto.h);
  if (!p || p.falta > 1.5) return false;
  gesto.p = p; gesto.fora = false; voltando = false; mudar('mirando'); ui.mirando(); vibrar('leve');
  ui.dica('mira', 'Arraste para mirar. Solte quando os círculos se encontrarem.');
  return true;
}
/** A cada quadro: o alvo segue o dedo, e perto da borda a vista anda junto. Dedo no chão guarda a mira: soltar ali cancela. */
const BORDA = { lado: 46, cima: 120, baixo: 120 }, VISTA_ANDA = 7;
function seguirMira(dt) {
  if (gesto.arrastou) {
    const x = gesto.tx, y = gesto.ty, puxa = (v, de, ate) => (v < de ? (v - de) / de : v > ate ? (v - ate) / (innerHeight - ate || 1) : 0);
    const vx = x < BORDA.lado ? x / BORDA.lado - 1 : x > innerWidth - BORDA.lado ? 1 - (innerWidth - x) / BORDA.lado : 0, vz = THREE.MathUtils.clamp(puxa(y, BORDA.cima, innerHeight - BORDA.baixo), -1, 1);
    // só até onde a linha alcança: a vista não foge do pescador
    const dx = passeio.x + vx * VISTA_ANDA * dt, dz = passeio.z + vz * VISTA_ANDA * dt;
    if (vx && (Math.abs(dx) < ALCANCE - 3 || Math.abs(dx) < Math.abs(passeio.x))) passeio.x = dx;
    if (vz && (Math.abs(dz) < ALCANCE - 3 || Math.abs(dz) < Math.abs(passeio.z))) passeio.z = dz;
  }
  // arrastando, o alvo sobe um pouco: o dedo não esconde onde a linha vai cair
  const h = acharPonto({ clientX: gesto.tx, clientY: gesto.ty - Math.min(38, gesto.arrastou * 0.5) }); if (!h) return;
  const p = pontoDeLance(h), chao = mapa.d(h.x, h.z) < 0.1 || naDoca(mapa, h.x, h.z, 0);
  gesto.fora = !p || (chao && p.falta > 0.9);
  if (!gesto.fora) gesto.p = p;
}
function largarMira() { marca.visible = aro.visible = false; if (fase === 'mirando') { mudar('livre'); ui.livre(); } }
/** Solta a linha no ponto tocado. */
function lancarEm(h) {
  if (fase === 'mirando' && gesto.fora) return largarMira();
  const p = fase === 'mirando' ? gesto.p : pontoDeLance(h);
  if (fase === 'livre' && (!p || p.falta > 1.5)) { // fora do alcance: chega só o necessário e lança de lá
    if (irELancar(h)) return;
    if (!p || p.falta > 4) { marca.visible = aro.visible = false; return ui.dizer('Longe demais. Toque no chão para chegar mais perto.'); }
  }
  perfeito = fase === 'mirando' && noPonto();
  marca.visible = aro.visible = false;
  if (!p) { if (fase === 'mirando') largarMira(); return; }
  fase = 'livre';
  arremessar(p);
  if (p.curto) ui.dica('curto', 'A linha só chega até aqui');
}
const noPonto = () => forca > 0.78 && forca < 0.97;
/** Toque na isca com boia: um de cada vez chama o peixe; muitos seguidos assustam. */
function toquinho() {
  if (fase !== 'espera' || !vez || vez.artificial) return;
  boiaV = Math.max(-2.2, boiaV - 0.9); fx.onda(alvo, 0.75, 0.8); vibrar('leve'); som.beliscou();
  const novo = passoIsca(0.3, 2.2); // o toquinho também dá a volta no que estiver no caminho
  if (novo) iscaVai.copy(novo);
  if (!estado.licao) return;
  const q = tocar(vez);
  if (q === 'pressa' && !ui.dica('pressa', 'Devagar: muito movimento assusta o peixe')) ui.breve('Devagar!');
  if (q === 'cedo' && !ui.dica('cedo_', 'Cedo demais. Espere a boia afundar.')) ui.breve('Cedo demais!');
  if (q === 'fugiu') { sorte = 'nada'; motivo = vez.motivo; }
}
/** A isca ainda tem água pela frente? */
const podeAndar = (p, margem = 2.2) => mapa.d(p.x, p.z) > 0.28 && !naDoca(mapa, p.x, p.z) && Math.hypot(p.x - pe.x, p.z - pe.z) > margem;
let plocou = 0;
/** Artificial: anda enquanto se recolhe. Chegou à margem sem mordida, acabou. */
// A isca recolhida dá a volta no que tem volta; no que não tem (ponte, passagem fechada), a linha é recolhida de uma vez.
const barra = (x, z) => mundo.obstaculo(x, z) > 0.12 || mundo.naAgua(x, z);
/** Um ponto de pesca precisa de água sem jangada, pedra ou enfeite em volta. */
function aguaAberta(p) {
  if (barra(p.x, p.z)) return false;
  let presos = 0;
  for (const r of [1, 1.8]) for (let a = 0; a < 8; a++) { const x = p.x + Math.cos(a * 0.785) * r, z = p.z + Math.sin(a * 0.785) * r; if (barra(x, z)) presos++; }
  return presos <= 4; // uma folha solta não atrapalha; jangada e pedral, sim
}
const aguaLivre = (x, z) => mapa.d(x, z) > 0.3 && !naDoca(mapa, x, z) && ![[0, 0], [0.18, 0], [-0.18, 0], [0, 0.18], [0, -0.18]].some(([a, b]) => barra(x + a, z + b));
let volta = null; // caminho calculado para este recolhimento
/** A linha só vem até a ponta da vara: nem a isca nem o peixe passam dela para trás, em lançamento nenhum. */
const ateAPonta = () => Math.hypot(pescador.ponta.x - pe.x, pescador.ponta.z - pe.z) + 0.3;
const paraEm = (margem) => Math.max(margem, ateAPonta());
/** Há barranco (e nenhuma ponte) entre a isca e ele? Devolve o caminho pela água até perto dele. */
function alemDoBarranco(margem) {
  const de = pe.clone().sub(iscaVai).setY(0), D = de.length(); de.normalize();
  let terra = false;
  for (let k = 0.2; k < D - margem; k += 0.2) { const x = iscaVai.x + de.x * k, z = iscaVai.z + de.z * k; if (naPonte(mapa, x, z)) return null; if (mapa.d(x, z) <= 0.3) terra = true; }
  if (!terra) return null;
  // a água mais perto dele, começando pelo lado da isca; só vale se houver caminho até lá
  const rumo_ = Math.atan2(-de.z, -de.x); let tentativas = 0;
  for (let r = margem + 0.2; r < D - 0.6; r += 0.6) for (let i = 0; i <= 12 && tentativas < 6; i++) {
    const a = rumo_ + Math.ceil(i / 2) * (i % 2 ? 0.35 : -0.35), p = new THREE.Vector3(pe.x + Math.cos(a) * r, iscaVai.y, pe.z + Math.sin(a) * r);
    if (!aguaLivre(p.x, p.z)) continue;
    tentativas++; const pts = rodear(aguaLivre, iscaVai, p); if (pts) return pts;
  }
  return null;
}
/** Próxima posição da isca ao andar "dist" rumo a ele, ou null se acabou o caminho. */
function passoIsca(dist, base) {
  const margem = paraEm(base);
  if (!volta || volta.em.distanceTo(iscaVai) > 0.4) {
    const rumo_ = pe.clone().sub(iscaVai).setY(0).normalize(), fim = iscaVai.clone();
    for (let k = 0; k < 90 && Math.hypot(fim.x - pe.x, fim.z - pe.z) > margem + 0.2; k++) { const p = fim.clone().addScaledVector(rumo_, 0.2); if (mapa.d(p.x, p.z) <= 0.35) break; fim.copy(p); }
    while (fim.distanceTo(iscaVai) > 0.3 && !aguaLivre(fim.x, fim.z)) fim.addScaledVector(rumo_, -0.2); // o destino não pode cair em cima de nada
    volta = { em: iscaVai.clone(), pts: alemDoBarranco(margem) || rodear(aguaLivre, iscaVai, fim) };
  }
  const novo = iscaVai.clone();
  if (!volta.pts) novo.add(pe.clone().sub(iscaVai).setY(0).setLength(dist)); // sem volta: segue reto até encostar
  else for (let resta = dist; resta > 0 && volta.pts.length;) {
    const [x, z] = volta.pts[0], d = Math.hypot(x - novo.x, z - novo.z);
    if (d <= resta) { novo.x = x; novo.z = z; resta -= d; volta.pts.shift(); } else { novo.x += ((x - novo.x) / d) * resta; novo.z += ((z - novo.z) / d) * resta; resta = 0; }
  }
  if (!podeAndar(novo, margem) || (barra(novo.x, novo.z) && !barra(iscaVai.x, iscaVai.z)) || novo.distanceTo(iscaVai) < dist * 0.2) return null;
  volta.em.copy(novo);
  return novo;
}
/** Peixe fisgado não atravessa barco nem pedra: passa pelo lado (folha e ponte, ele passa por baixo). */
const desvioPeixe = new THREE.Vector3(), alvoDesvio = new THREE.Vector3();
function contornarPeixe(p, dt) {
  alvoDesvio.set(0, 0, 0);
  if (mundo.naAgua(p.x, p.z, true)) busca: for (let r = 0.2; r <= 2; r += 0.2) for (let a = 0; a < 6.28; a += 0.4) { const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (mapa.d(x, z) > 0.2 && !mundo.naAgua(x, z, true)) { alvoDesvio.set(x - p.x, 0, z - p.z); break busca; } }
  desvioPeixe.lerp(alvoDesvio, 1 - Math.exp(-dt * 9)); p.add(desvioPeixe);
}
function puxarArtificial(dt) {
  const quer = segurando ? arrasto : 0; andaIsca += (quer - andaIsca) * (1 - Math.exp(-dt * (segurando ? 12 : 5)));
  if (andaIsca > 0.05) {
    const prox = passoIsca(andaIsca * dt, 1.7);
    if (!prox) return false;
    iscaVai.copy(prox); if ((rastro -= dt * andaIsca) < 0) { rastro = 0.34; fx.onda(alvo, 0.5, 0.8); if (tempo - plocou > 0.45) { plocou = tempo; som.artificial(); } }
  }
  return true;
}
/** Com boia: segurar o botão recolhe a linha aos poucos, como no molinete. Devolve true enquanto recolhe. */
function recolherBoia(dt) {
  if (!segurando || !estado.licao) { if (puxaHa > 0.3) ui.recolhendo(null); puxaHa = 0; return false; }
  const antes_ = puxaHa; puxaHa += dt; if (puxaHa <= 0.3) return false;
  if (antes_ <= 0.3) { recolheV = Math.max(2.6, alvo.distanceTo(pe) / 2.6); if (vez.belisca > 0) { vez.belisca = 0; vez.interesse = Math.max(0.1, vez.interesse - 0.3); ui.breve('Cedo demais!'); } }
  const novo = passoIsca(recolheV * Math.min(1, (puxaHa - 0.3) * 4) * dt + 1e-4, 1.9); vez.interesse = Math.max(0, vez.interesse - dt * 0.12);
  if (!novo) { puxaHa = 0; segurando = false; fx.onda(alvo, 0.9); vibrar('leve'); recolherLinha(); return true; }
  iscaVai.copy(novo); ui.recolhendo(metrosAte(novo)); boiaV -= dt * 2;
  if ((rastro -= dt * recolheV) < 0) { rastro = 0.5; fx.onda(alvo, 0.5, 0.7); }
  return true;
}
/** Linha na água, em metros: a distância que se vê na tela. Ele tem 1,75 na cena, então uma unidade é um metro. */
const metrosAte = (p) => Math.max(0.3, Math.hypot(p.x - pe.x, p.z - pe.z) - 0.9);
let miraPasso = -1, miraCerta = false, andaIsca = 0, rastro = 0, puxaHa = 0, recolheV = 3;
const sortearPeso = () => { const g = Math.random(); return peixe.min + (peixe.max - peixe.min) * (sombra === 2 ? 0.35 + 0.65 * g : g ** ((sombra === 0 ? 3 : 2) - (clima === 'neblina' ? 0.8 : 0))); }; // sombra grande puxa o peso para cima; pequena, para baixo
const iscaVai = new THREE.Vector3(), saida = new THREE.Vector3();
/** Tocar em outro ponto com a linha na água: recolhe e lança lá, sem voltar ao menu. */
function relancar(h) {
  const p = h && pontoDeLance(h);
  if (!p) return;
  if (fase === 'arremesso') {
    if (tf < tempoVoo() * SOLTA) { alvo.copy(p).setY(NIVEL_AGUA); zona = zonaDe(p); } else proximo = h; // já saiu: lança de novo ao cair
    return;
  }
  if (vez && vez.vem && vez.interesse > 0.95) return; // o peixe já está mordendo
  devolverIsca(); sombras.soltar(); perfeito = false; fase = 'livre';
  arremessar(p);
}
/** Tamanho na cena do que está na linha. */
const tam = () => (achado ? 1.4 : tamanhoNaCena(peixe, peso));
const SOLTA = 0.42, antesIsca = new THREE.Vector3();
/** Arremesso: ângulo da vara (0 na horizontal à frente, passa de 90 graus atrás do ombro) e a ponta como mola, que atrasa na ida, chicoteia e treme até parar. */
const golpe = { ang: 0.9, vel: 0, verga: 0, vv: 0, peso: 0 };
function vergar(dt, k) {
  const suave_ = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, forca_ = perfeito ? 1.12 : 1;
  const quer = k === null ? 0.9 : k < 0.3 ? 0.9 + 1.55 * forca_ * suave_(k / 0.3) : k < 0.35 ? 0.9 + 1.55 * forca_ : k < 0.47 ? 0.9 + 1.55 * forca_ - (1.55 * forca_ + 0.72) * Math.min(1, (k - 0.35) / 0.12) ** 1.7 : k < 0.68 ? 0.18 + 0.1 * suave_((k - 0.47) / 0.21) : 0.28 + 0.62 * suave_((k - 0.68) / 0.32);
  const v = (quer - golpe.ang) / Math.max(dt, 1e-3), acel = Math.max(-420, Math.min(420, (v - golpe.vel) / Math.max(dt, 1e-3))); golpe.ang = quer; golpe.vel = v;
  for (let i = 0, h = dt / 4; i < 4; i++) { golpe.vv += (-acel * 0.95 - 270 * golpe.verga - 5.5 * golpe.vv) * h; golpe.verga = Math.max(-1.25, Math.min(1.25, golpe.verga + golpe.vv * h)); }
  golpe.peso = k === null ? Math.max(0, golpe.peso - dt * 4) : Math.min(1, golpe.peso + dt * 9); pescador.lancar(golpe.ang, golpe.verga, golpe.peso);
}
const tempoVoo = () => 1.1 + pe.distanceTo(alvo) * 0.03;
const zonaDe = (p) => (mapa.d(p.x, p.z) > mapa.fundo ? 'fundo' : 'raso');
const suave = (k) => k * k * (3 - 2 * k);

// ---------- toque ----------
const raio = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -NIVEL_AGUA);
// no provador, arrastar o dedo gira o pescador
let giro = null, giroY = 0, vendo = false, giroVer = 0, verAte = 0; const parar_ = () => { vendo = false; };
addEventListener('pointerdown', (e) => { giro = (provando || vitrine.ativa) && e.target.id === 'janela' ? e.clientX : null; giroY = e.clientY; });
addEventListener('pointermove', (e) => {
  if (giro !== null && vitrine.ativa) { vitrine.girar(e.clientX - giro, e.clientY - giroY); giro = e.clientX; giroY = e.clientY; return; }
  if (giro === null || !provando) return;
  pescador.raiz.rotation.y += (e.clientX - giro) * 0.012; giro = e.clientX;
});
addEventListener('pointerup', () => { giro = null; });
const acharPonto = (e) => {
  raio.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
  return raio.ray.intersectPlane(plano, new THREE.Vector3());
};
/** O dedo caiu no armazém? Vale o prédio inteiro, não só o chão. */
const caixaLoja = new THREE.Sphere();
function naLoja(e) { acharPonto(e); const a = armazem(mapa); caixaLoja.center.set(a.x, 1.3, a.z); caixaLoja.radius = 1.9; return raio.ray.intersectsSphere(caixaLoja); }
function irALoja() {
  const a = armazem(mapa), entra = () => { praAgua.set(a.x - pe.x, 0, a.z - pe.z).normalize(); setTimeout(() => { if (fase === 'livre' && !ui.aberta()) ui.loja(true); }, 450); };
  vibrar('leve'); if (Math.hypot(a.porta.x - pe.x, a.porta.z - pe.z) < 1.2) return entra();
  if (!irPara(a.porta.x, a.porta.z, entra)) ui.dizer('Não dá para chegar ao armazém daqui.');
}
// ---------- mapa da região, para o cantinho da tela e para a janela ----------
/** O cenário visto de cima, com luz de dia e tempo limpo: a base do mapa, feita uma vez por região. Só o mundo aparece. */
function fotoDoMapa(x0, z0, LW, LH, PPU) {
  const cam = new THREE.OrthographicCamera(-LW / 2, LW / 2, LH / 2, -LH / 2, 1, 300); cam.position.set(x0 + LW / 2, 120, z0 + LH / 2); cam.up.set(0, 0, -1); cam.lookAt(x0 + LW / 2, 0, z0 + LH / 2); cam.updateMatrixWorld(true);
  const sombra = sol.shadow.camera, era = { periodo, furo: furo.value.clone(), faixa: bruma.faixa.value.clone(), sol: sol.position.clone(), mira: sol.target.position.clone(), lados: [sombra.left, sombra.right, sombra.top, sombra.bottom, sombra.far], vis: cena.children.map((o) => [o, o.visible]) };
  const c = document.createElement('canvas'); c.width = Math.round(LW * PPU); c.height = Math.round(LH * PPU);
  const sombrear = (l, r, t, b, far) => { Object.assign(sombra, { left: l, right: r, top: t, bottom: b, far }); sombra.updateProjectionMatrix(); };
  try {
    for (const o of cena.children) if (o !== mundo.grupo && o !== hemi && o !== sol && o !== sol.target) o.visible = false;
    pintar(null); mundo.luz('#ffffff', 'dia', 'limpo'); mundo.vista(true); furo.value.set(0, 0, -1, 0); bruma.faixa.value.set(900, 1000, 0);
    hemi.color.set('#d3e6ff'); hemi.groundColor.set('#96894c'); hemi.intensity = 2.15; sol.color.set('#ffe3b2'); sol.intensity = 2.6;
    sol.target.position.set(0, 0, z0 + LH / 2); sol.target.updateMatrixWorld(); sol.position.set(-60, 75, z0 + LH / 2 - 28); sombrear(-80, 80, 80, -80, 260);
    renderer.setPixelRatio(1); renderer.setSize(c.width, c.height, false); escolherSombras(mundo.fazSombra, cam, new THREE.Vector3().copy(sol.position).sub(sol.target.position)); renderer.shadowMap.needsUpdate = true; NL.nlForca.value = periodo === 'noite' ? 1 : 0; renderer.render(cena, cam); NL.nlForca.value = 0;
    const x = c.getContext('2d'); x.drawImage(renderer.domElement, 0, 0);
    // um pouco mais de cor e contraste (o filtro do canvas não existe no iPhone)
    const im = x.getImageData(0, 0, c.width, c.height), D = im.data;
    for (let i = 0; i < D.length; i += 4) { const cinza = D[i] * 0.21 + D[i + 1] * 0.72 + D[i + 2] * 0.07; for (let k = 0; k < 3; k++) D[i + k] = (cinza + (D[i + k] - cinza) * 1.12 - 128) * 1.04 + 128; }
    x.putImageData(im, 0, 0);
  } finally { // devolve tudo, mesmo se algo falhar
    for (const [o, q] of era.vis) o.visible = q; mundo.vista(false); furo.value.copy(era.furo); bruma.faixa.value.copy(era.faixa); sol.position.copy(era.sol); sol.target.position.copy(era.mira); sol.target.updateMatrixWorld(); sombrear(...era.lados);
    periodo = null; aplicarLuz(); // repõe sol, céu e água do horário
    renderer.setPixelRatio(nitidez.valor); renderer.setSize(innerWidth, innerHeight); escolherSombras(mundo.fazSombra, camera, luzDe); renderer.shadowMap.needsUpdate = true; renderer.render(cena, camera);
  }
  return c;
}
const mapinha = criarMapinha({ mundo, foto: (...a) => cronometrar('foto do mapa', () => fotoDoMapa(...a), 0, estado.regiao), regiao: () => estado.regiao, mapa: () => mapa, pe, rumo: () => pescador.raiz.rotation.y, cardume, locais: () => pontos.lista, vistas: () => (estado.equip.polarizado ? sombras.onde() : []) });
/** Toque no mapa: vai a pé até lá. */
function irNoMapa(x, z) {
  const E = extensao(mapa), a = armazem(mapa); x = THREE.MathUtils.clamp(x, -E.x + 1, E.x - 1); z = THREE.MathUtils.clamp(z, E.z0 + 1, E.z1 - 1);
  if (Math.hypot(x - a.x, z - a.z) < 3) return irALoja();
  if (mapa.d(x, z) > 0.4 && !naDoca(mapa, x, z)) { const m = margemPara({ x, z }, 200); if (m && irPara(m.x, m.z)) return; }
  if (!irPara(x, z)) ui.dizer('Não dá para chegar até lá.');
}
/** Foto dele com uma roupa: só o rosto, ou de corpo inteiro. */
function retratoDele(roupa = estado.roupa, corpo = false) {
  const r = pescador.raiz, antes_ = r.rotation.y, y_ = r.position.clone(), e_ = r.scale.x; let nova = false;
  const f = retrato(renderer, `ele:${corpo}:${JSON.stringify(roupa)}`, () => { nova = true; pescador.vestir(roupa); pescador.aprumar(); pescador.relaxar(); r.rotation.y = corpo === 'costas' ? 0.9 : -1.2; r.position.set(0, corpo ? -1.56 : -2.42, 0); r.scale.setScalar(1); r.updateMatrixWorld(true); return r; }, corpo ? 150 : 110, corpo ? 160 : 110, corpo ? 1.72 : 0.96, '#a5dad4', true);
  if (nova) { cena.add(r); pescador.vestir(vestido); } r.rotation.y = antes_; r.position.copy(y_); r.scale.setScalar(e_); return f;
}
function toque(e) {
  if (emCima) { if (fase === 'livre') andarEmCima(e); return; }
  const h = acharPonto(e);
  if (!h) return;
  if (naLoja(e) && (fase === 'livre' || fase === 'espera')) { if (fase === 'espera') recolherLinha(); return irALoja(); }
  if (fase === 'espera' && noPescador(e)) { recolherLinha(); vibrar('leve'); return; } // um toque no pescador recolhe tudo de uma vez, sem lançar de novo
  const chao = mapa.d(h.x, h.z) < -0.3 || naDoca(mapa, h.x, h.z, 0);
  if (fase === 'livre' && chao) { if (irPara(h.x, h.z)) { vibrar('leve'); ui.dica('andar', 'Toque no chão para andar', 1); } }
  else if (fase === 'espera' && chao) { recolherLinha(); irPara(h.x, h.z); }
  else if (fase === 'espera' || fase === 'arremesso') relancar(h);
}
const tela = renderer.domElement;
/** Toque no pescador: área generosa e fixa em volta do corpo na tela (o boneco é pequeno demais para acertar o desenho). */
const peTela = new THREE.Vector3(), topoTela = new THREE.Vector3();
function noPescador(e) {
  const p = pescador.raiz.position;
  peTela.copy(p).project(camera); topoTela.copy(p).setY(p.y + 1.7).project(camera);
  const y0 = (1 - peTela.y) * innerHeight / 2, y1 = (1 - topoTela.y) * innerHeight / 2, x = (peTela.x + 1) * innerWidth / 2;
  const meiaAlt = Math.max(30, Math.abs(y0 - y1) / 2 + 8), meiaLarg = Math.max(26, meiaAlt * 0.6);
  return ((e.clientX - x) / meiaLarg) ** 2 + ((e.clientY - (y0 + y1) / 2) / meiaAlt) ** 2 < 1;
}
// segurar o dedo no jogo não abre a lupa nem o menu do iPhone
for (const alvo_ of [tela, document.getElementById('btAcao')]) for (const ev of ['touchstart', 'touchend']) alvo_.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
for (const ev of ['contextmenu', 'selectstart', 'dblclick']) document.addEventListener(ev, (e) => { if (!e.target.closest?.('input, .registro')) e.preventDefault(); });
tela.addEventListener('pointerdown', (e) => {
  iniciarSom(); impulso.set(0, 0, 0);
  if (provando || vitrine.ativa) return;
  if (fase === 'resultado') { dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); return; }
  // na ação, o toque vale na hora
  if (fase === 'briga') { segurando = true; return; }
  if (fase === 'fisgada') return fisgar();
  if (fase === 'puxando') { if (tf > 1.2) (achado ? guardarAchado : capturar)(); return; }
  try { tela.setPointerCapture(e.pointerId); } catch {}
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const soFecha = ui.fecharIscas() || ui.acabouDeFechar(); // o toque que fecha algo não anda nem lança
  if (dedos.size > 1) { if (gesto) { gesto.andou = true; gesto.mira = false; largarMira(); } return; }
  gesto = { x: e.clientX, y: e.clientY, tx: e.clientX, ty: e.clientY, t: tempo, andou: false, mira: false, arrastou: 0, soFecha };
  if (soFecha || fase !== 'livre' || vendo) return;
  const h = acharPonto(e);
  if (emCima || naLoja(e)) { /* decide ao soltar */ }
  else if (noPescador(e)) gesto.boneco = true; // guarda ou pega a vara ao soltar; arrastar continua passeando
  else if (h && mapa.d(h.x, h.z) > 0.1 && !naDoca(mapa, h.x, h.z, 0)) { gesto.mira = true; gesto.h = h; }
});
tela.addEventListener('pointermove', (e) => {
  const d = dedos.get(e.pointerId);
  if (d && fase === 'resultado') {
    if (dedos.size === 2) { const a_ = distancia(); d.x = e.clientX; d.y = e.clientY; zoomPeixe = THREE.MathUtils.clamp(zoomPeixe * (a_ / Math.max(1, distancia())), 0.6, 1.3); return; }
    const m = e.clientX - d.x; d.x = e.clientX; d.y = e.clientY; giro360 += m * 0.012; giroV = m * 0.5; giroParado = 0; return;
  }
  if (!d || !gesto) return;
  const antesDist = dedos.size === 2 ? distancia() : 0;
  let dx = e.clientX - d.x, dy = e.clientY - d.y;
  d.x = e.clientX; d.y = e.clientY;
  if (dedos.size > 2) return;
  if (dedos.size === 2) { // aproxima e, com os dois dedos juntos, passeia
    zoom = THREE.MathUtils.clamp(zoom * (antesDist / Math.max(1, distancia())), 0.55, zoomMax); if (fase !== 'livre') return; dx /= 2; dy /= 2;
  } else {
    gesto.tx = e.clientX; gesto.ty = e.clientY; const andado = Math.hypot(e.clientX - gesto.x, e.clientY - gesto.y);
    if (fase === 'mirando') { if (andado > 8) gesto.arrastou = Math.max(gesto.arrastou, andado); return; }
    if (!gesto.andou && andado < 10) return;
    // começou na água ao alcance da linha: arrastar é mirar. No chão, ou longe demais, é passear
    if (!gesto.andou && gesto.mira && fase === 'livre' && mirar()) { gesto.arrastou = andado; return; }
  }
  if (vendo || (gesto.boneco && fase === 'livre' && !rota.length && !emCima)) { if (!vendo) { vendo = true; giroVer = -1.35; vibrar('leve'); } else giroVer += dx * 0.012; verAte = tempo + 7; gesto.andou = true; impulso.set(0, 0, 0); return; } // arrastar nele: olhar de perto e girar
  if (naVaranda()) return;
  if (!gesto.andou && fase === 'livre') { passeio.x += olhar.x - olharAlvo.x; passeio.z += olhar.z - olharAlvo.z; } // pega a câmera de onde ela está, sem tranco
  gesto.andou = true; gesto.mira = false; voltando = false;
  // o chão acompanha o dedo, na mesma velocidade
  const k = (camera.userData.base.y / Math.sin(0.8)) * zoom * 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / innerHeight;
  const mx = -dx * k, mz = -(dy * k) / Math.sin(0.8), q = Math.max(0.004, (e.timeStamp - (gesto.quando || e.timeStamp - 16)) / 1000); gesto.quando = e.timeStamp;
  passeio.x += mx; passeio.z += mz;
  impulso.x += (mx / q - impulso.x) * 0.35; impulso.z += (mz / q - impulso.z) * 0.35; impulso.clampLength(0, 16);
});
const distancia = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
function soltarDedo(e, valeToque) {
  segurando = false;
  if (!dedos.delete(e.pointerId)) return;
  if (dedos.size) return;
  if (gesto?.andou && (e.timeStamp - (gesto.quando || 0) > 90 || fase !== 'livre')) impulso.set(0, 0, 0); // parou o dedo antes de soltar
  if (vendo) { if (valeToque && gesto && !gesto.andou) { if (noPescador(e)) verAte = tempo + 7; else parar_(); } gesto = null; return; }
  if (valeToque && gesto && !gesto.andou && gesto.boneco && fase === 'livre') { varaGuardada = !varaGuardada; vibrar('leve'); som.toque(); ui.dica('guardarVara', 'Toque no pescador para guardar ou pegar a vara', 1); }
  else if (valeToque && gesto && !gesto.andou && !gesto.soFecha) { if (gesto.mira && (fase === 'livre' || fase === 'mirando')) lancarEm(gesto.h); else toque(e); } else largarMira();
  gesto = null;
}
tela.addEventListener('pointerup', (e) => soltarDedo(e, true));
tela.addEventListener('pointercancel', (e) => soltarDedo(e, false));
addEventListener('pointerup', () => { segurando = false; });

const CHAO = {}, ANDAVEL = {}, visao = {};
let zoomMax = 1.15;
function ajustar() {
  const E = extensao(mapa); Object.assign(CHAO, { x: E.x + 15, z0: E.z0 - 15, z1: E.z1 + 25 }); Object.assign(ANDAVEL, E);
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  const meio = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const dist = Math.max(7 / (meio * camera.aspect), 13 / meio);
  camera.userData.base = new THREE.Vector3(0, Math.sin(0.8) * dist, Math.cos(0.8) * dist + 2.6);
  camera.updateProjectionMatrix();
  // quanto do chão cabe na tela, para cada unidade de altura da câmera
  const inclinado = Math.atan2(Math.sin(0.8), Math.cos(0.8)), abre = THREE.MathUtils.degToRad(camera.fov / 2);
  visao.cima = 1 / Math.tan(inclinado - abre) - 1 / Math.tan(inclinado);
  visao.baixo = 1 / Math.tan(inclinado) - 1 / Math.tan(inclinado + abre);
  visao.lado = (Math.cos(abre) / Math.sin(inclinado - abre)) * meio * camera.aspect;
  const alto = camera.userData.base.y;
  zoomMax = Math.max(0.56, Math.min(1.15, (CHAO.z1 - CHAO.z0) / ((visao.cima + visao.baixo) * alto), CHAO.x / (visao.lado * alto)));
  zoom = Math.min(zoom, zoomMax);
}
/** Limite do passeio: até onde se anda, sem mostrar o fim do cenário. O arrasto para na borda e volta na hora. */
function conterVista(olha, altura) {
  const lado = Math.min(ANDAVEL.x, Math.max(0, CHAO.x - visao.lado * altura));
  const x = THREE.MathUtils.clamp(olha.x, -lado, lado);
  const z = Math.max(Math.max(ANDAVEL.z0, CHAO.z0 + visao.cima * altura), Math.min(Math.min(ANDAVEL.z1 + 3, CHAO.z1 - visao.baixo * altura), olha.z));
  if ((fase === 'livre' || fase === 'mirando') && passeio.lengthSq() > 0.01) { passeio.x += x - olha.x; passeio.z += z - olha.z; if (x !== olha.x) impulso.x = 0; if (z !== olha.z) impulso.z = 0; }
  camAlvo.x += x - olha.x; camAlvo.z += z - olha.z; olha.x = x; olha.z = z;
}
/** Lançamento longo: afasta a câmera até caber o pescador e o peixe, e volta a aproximar conforme ele chega. */
const sonda = new THREE.PerspectiveCamera(), recuo = new THREE.Vector3(), ponto = new THREE.Vector3();
const QUADRO = { x: 0.78, y0: -0.3, y1: 0.68 }; // a parte da tela livre do botão de baixo e do topo
function caberOsDois(olha, cam, peixe) {
  const eu = pescador.raiz.position;
  recuo.subVectors(cam, olha); const d0 = recuo.length(), a0 = Math.atan2(recuo.y, recuo.z);
  sonda.fov = camera.fov; sonda.aspect = camera.aspect; sonda.updateProjectionMatrix();
  const meio = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  let d = d0, a = a0;
  for (let i = 0; i < 14; i++) {
    sonda.position.set(olha.x, olha.y + Math.sin(a) * d, olha.z + Math.cos(a) * d); sonda.lookAt(olha); sonda.updateMatrixWorld(true);
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const [x, y, z] of [[eu.x, eu.y, eu.z], [eu.x, eu.y + 2.2, eu.z], [peixe.x, 0, peixe.z]]) {
      ponto.set(x, y, z).project(sonda); x0 = Math.min(x0, ponto.x); x1 = Math.max(x1, ponto.x); y0 = Math.min(y0, ponto.y); y1 = Math.max(y1, ponto.y);
    }
    const k = Math.max((x1 - x0) / (2 * QUADRO.x), (y1 - y0) / (QUADRO.y1 - QUADRO.y0));
    const junta = Math.min(1, (d / d0 - 1) * 2), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - (QUADRO.y0 + QUADRO.y1) / 2; // quanto mais afastada, mais centraliza os dois
    let dx = x1 > QUADRO.x ? (x0 < -QUADRO.x ? cx : x1 - QUADRO.x) : x0 < -QUADRO.x ? x0 + QUADRO.x : 0;
    let dy = y1 > QUADRO.y1 ? (y0 < QUADRO.y0 ? cy : y1 - QUADRO.y1) : y0 < QUADRO.y0 ? y0 - QUADRO.y0 : 0;
    dx += (cx - dx) * junta; dy += (cy - dy) * junta;
    if (k <= 1.002 && Math.abs(dx) + Math.abs(dy) < 0.004) break;
    olha.x += dx * meio * camera.aspect * d * 0.9; olha.z -= dy * meio * d / Math.sin(a) * 0.9;
    if (k > 1) { d = Math.min(d0 * 3.2, d * (1 + (k - 1) * 0.8)); a = Math.min(0.9, a0 + (d / d0 - 1) * 0.6); } // ao afastar, sobe um pouco: árvore na frente não esconde
  }
  cam.set(olha.x, olha.y + Math.sin(a) * d, olha.z + Math.cos(a) * d);
}
addEventListener('resize', ajustar);
ajustar();

// ---------- laço ----------
/** De onde a tela de início olha o pescador, em cada região: sempre com a água à vista e a placa livre. */
const ENTRADA = 2.1; // segundos da placa até o jogo
const VISTA_CAPA = { lago: [11.2, 6.5], jauru: [7, 11], pantanal: [4.5, 12], outra: [9.5, 8.8] }, PERTO = camera.near; let placaEm = '';
let naCapa = true, entrada = null, suaveAte = 0, chegando = false, pertoS = 1, naAguaCapa = null;
/** Na capa, a isca já está na água, do lado direito. */
function aguaDaCapa() {
  for (let r = 2.7; r > 1.7; r -= 0.3) for (const a of [0.15, 0.4, -0.1, 0.7, -0.4, -0.8]) { const x = pe.x + Math.cos(a) * r, z = pe.z + Math.sin(a) * r; if (mapa.d(x, z) > 0.4 && !naDoca(mapa, x, z)) return new THREE.Vector3(x, NIVEL_AGUA, z); }
  return null;
}
let antes = performance.now(), tempo = 0, conferido = 0;
// O que a fala do pescador não pode cobrir, em pontos da tela: ele, a vara, a linha, a boia e o peixe.
const naTela_ = new THREE.Vector3(), ponto_ = (x, y, z) => { naTela_.set(x, y, z).project(camera); return [(naTela_.x + 1) / 2 * innerWidth, (1 - naTela_.y) / 2 * innerHeight]; };
function cenaNaTela() {
  const topo_ = ponto_(pe.x, chaoY + 1.75, pe.z), pes = ponto_(pe.x, chaoY, pe.z), alto = Math.max(20, Math.hypot(topo_[0] - pes[0], topo_[1] - pes[1])), r = Math.min(90, alto * 0.42), evitar = [], linha_ = [];
  for (const k of [0, 0.5, 1]) evitar.push([topo_[0] + (pes[0] - topo_[0]) * k, topo_[1] + (pes[1] - topo_[1]) * k, r + 8]);
  const mao = [(topo_[0] + pes[0]) / 2, (topo_[1] + pes[1]) / 2], p = pescador.ponta, ponta = ponto_(p.x, p.y, p.z), fim = ponto_(pos.x, pos.y, pos.z);
  for (let i = 1; i <= 6; i++) { const k = i / 6; linha_.push([mao[0] + (ponta[0] - mao[0]) * k, mao[1] + (ponta[1] - mao[1]) * k, 14], [ponta[0] + (fim[0] - ponta[0]) * k, ponta[1] + (fim[1] - ponta[1]) * k, 14]); }
  const comp = peixe3d?.grupo.visible ? tam() * alto / 1.75 : 0; evitar.push(...linha_, [fim[0], fim[1], Math.max(34, Math.min(120, comp * 0.8 + 20))]);
  return { boca: topo_, pes, raio: r, evitar, linha: linha_ };
}
function passo(dt) {
  tempo += dt; tf += dt;
  let balanco = 0, curva = 0;
  caminhar(dt); animarCardume(dt);
  pos.copy(alvo);
  if (gesto?.mira && fase === 'livre' && !provando && tempo - gesto.t > 0.2) mirar();
  if (fase === 'mirando' && gesto && dedos.size === 1) seguirMira(dt);
  // guia da mira: pontinhos até o alvo
  const base_ = pe, noAlvo = fase === 'mirando' && !gesto?.fora ? gesto?.p : null, longe = noAlvo ? noAlvo.distanceTo(base_) : 0;
  guia.forEach((d, i) => {
    const r = 1.2 + i * Math.max(0.55, (longe - 1.6) / guia.length);
    d.visible = !!noAlvo && r < longe - 0.6;
    if (d.visible) d.position.lerpVectors(base_, noAlvo, r / longe).setY(NIVEL_AGUA + 0.03);
  });
  if (fase === 'mirando') {
    const passo_ = Math.round(longe / 0.8); if (noAlvo && passo_ !== miraPasso) { miraPasso = passo_; som.mira(longe); } // um estalo a cada trecho de linha
    const certo = !gesto?.fora && noPonto(); if (certo && !miraCerta) som.noPonto(); miraCerta = certo;
    const ciclo = (tf / 1.1) % 2;
    forca = ciclo < 1 ? ciclo : 2 - ciclo;
    marca.visible = aro.visible = !gesto?.fora;
    marca.position.copy(gesto?.p || marca.position).setY(NIVEL_AGUA + 0.03); aro.position.copy(marca.position).y += 0.01;
    aro.scale.setScalar(1 + (0.88 - forca) * 2.6);
    marca.material.color.set(noPonto() ? '#7ee06a' : '#ffffff');
    balanco = -forca;
    pos.copy(pescador.ponta).add(new THREE.Vector3(0.2, -1.1, 0.2));
  } else if (naCapa && (naAguaCapa ||= aguaDaCapa())) {
    pos.copy(naAguaCapa); pos.y += Math.sin(tempo * 2.4) * 0.03; curva = 0.06;
    if (Math.random() < dt * 0.5) fx.onda(pos, 0.7, 1.4);
  } else if (fase === 'resultado' && peixe3d) { // o peixe na mão: gira com o dedo; parado, volta à posição de foto e só balança
    giroParado += dt; if (giroParado > 3.5 && !dedos.size) giro360 += (Math.round(giro360 / 6.2832) * 6.2832 + Math.sin(tempo * 0.7) * 0.22 - giro360) * (1 - Math.exp(-dt * 1.6)); else { giro360 += giroV * dt; giroV *= Math.exp(-dt * 3); }
    const comp = tam(); balanco = varaAlta(comp); curva = 0.28 + comp * 0.05; destaque += (1 - destaque) * (1 - Math.exp(-dt * 3.2)); // o peixe vem para a frente e cresce: a cena é dele
    pos.copy(pescador.ponta); pos.y -= pende(comp); pos.x += Math.sin(tempo * 1.7) * 0.03; // no prumo da ponta da vara
    porPeixe(pos, rumoLinha, paraCamera(giro360), dt, { nado: tempo * 4, forca: 0.3, ginga: Math.sin(tempo * 1.9) * 0.025, pressa: 14 });
    if (Math.random() < dt * (peixe.raridade >= 3 || dourado ? 6 : 0.8)) fx.respingo(noCorpo(Math.random()), 1, 0.3, dourado || peixe.raridade >= 3 ? '#ffe08a' : undefined);
  } else if (fase === 'livre' || fase === 'resultado') {
    balanco = -0.3 * andando;
    pos.copy(pescador.ponta).add(new THREE.Vector3(-0.1, -1.1 + Math.sin(tempo * 2) * 0.05, 0));
  } else if (fase === 'arremesso') {
    const k = Math.min(tf / tempoVoo(), 1);
    if (k < SOLTA) { // a isca vai para trás do ombro, atrasada em relação à ponta, com a linha esticada

      const v = suave(Math.min(1, k / 0.34)), ang = -Math.PI / 2 - v * Math.PI * 0.53 - Math.max(0, k - 0.34) * 1.6, comp = THREE.MathUtils.lerp(1.0, 1.95, v);
      origem.copy(alvo).sub(pe).setY(0).normalize().multiplyScalar(Math.cos(ang) * comp).add(pescador.ponta); origem.y = Math.max(chaoY + 0.35, origem.y + Math.sin(ang) * comp);
      pos.lerpVectors(saida, origem, suave(Math.min(1, k / 0.16))); origem.copy(pos);
    } else { // sai com a velocidade que tinha e faz um arco só até a água
      const x0 = (k - SOLTA) / (1 - SOLTA), g_ = (q) => q - 0.07 * (1 - Math.exp(-q / 0.07)), x = g_(x0) / g_(1), v = 1 - (1 - x) ** 1.75, D = origem.distanceTo(alvo), w = 1 - v;
      antesIsca.lerpVectors(origem, alvo, 0.30).setY(origem.y + 1.6 + D * 0.10);
      pos.copy(origem).multiplyScalar(w * w * w).addScaledVector(antesIsca, 3 * w * w * v);
      antesIsca.lerpVectors(alvo, origem, 0.20).setY(alvo.y + 2.2 + D * 0.18); pos.addScaledVector(antesIsca, 3 * w * v * v).addScaledVector(alvo, v * v * v);
    }
    if (k >= 1) {
      som.agua(); vibrar('agua'); fx.respingo(alvo, 12, 0.7); fx.onda(alvo, 1.1); boiaY = 0; boiaV = -1.6;
      if (proximo) { const h = proximo; fase = 'espera'; vez = null; tf = 0; proximo = null; relancar(h); return; }
      iscaVai.copy(alvo); achado = null; sorte = decidirSorte();
      if (sorte !== 'nada' && sorte !== 'roubo') vazios = 0;
      if (sorte !== 'achado') sombras.atrair(alvo);
      peixe = sortear(); peso = sortearPeso();
      vez = abrirEspera({ sorte, artificial: iscaUsada === 'artificial', tecnica: MODELOS[modeloUsado].tecnica, tranquila: estado.assistida, ritmo: (perfeito ? 1.3 : 1) * (noCardume() ? 1.35 : 1) * (clima === 'chuva' ? 1.2 : 1) / (1 - efeito(estado, 'boia')) });
      vez.longe = alvo.distanceTo(pe);
      arrasto = Math.max(0.45, (alvo.distanceTo(pe) - 1.7) / 6.5); andaIsca = 0; segurando = false; volta = null; // o trajeto dura uns 6,5 s segurando, perto ou longe
      if (estado.licao === 0) { peixe = PEIXES.find((p) => p.id === 'tilapia'); peso = 0.8; vez = abrirEspera({ sorte: 'mordida', tranquila: true, ritmo: 2 }); }
      dourado = estado.licao > 0 && Math.random() < 0.04; largarPeixe();
      mudar('espera');
      ui.esperando(vez.artificial); if (!estado.licao) ui.ensinar('Espere a boia afundar...');
      else if (vez.artificial) ui.dica(`art_${modeloUsado}`, `${MODELOS[modeloUsado].nome}: ${TECNICAS[vez.tecnica].texto.replace(/^./, (q) => q.toLowerCase())}`);
      else ui.dica('recolher', 'Toque no pescador para recolher a linha', 1);
    }
  } else if (fase === 'espera') {
    alvo.lerp(iscaVai, 1 - Math.exp(-dt * 7));
    sombras.rodear(alvo, vez.interesse * (vez.vem ? 1 : 0.6), vez.belisca > 0, tempo);
    if (!peixe3d && tf > 0.55) mostrarPeixe(); // longe do respingo
    if (vez.artificial && !puxarArtificial(dt)) { if (vez.vem && vez.interesse > 0.7) vez.interesse = 1; else return veioNada('margem'); }
    const puxou = !vez.artificial && recolherBoia(dt); if (fase !== 'espera') return;
    const q = puxou ? '' : esperar(vez, dt, segurando);
    if (q === 'beliscou') { boiaV -= 1.1; ui.dica('belisca', 'Beliscou. Não mexa: espere a boia afundar.', 2); som.beliscou(); vibrar('beliscou'); fx.onda(alvo, 0.55, 0.8); }
    if (vez.belisca > 0 && Math.random() < dt * 7) { boiaV -= 0.7; fx.onda(alvo, 0.4, 0.6); } // a boia treme enquanto ele prova
    if (!puxou) ui.espera(vez.belisca > 0 ? 'belisca' : '');
    // boia: mola na água, com o balanço das ondas
    boiaV += (-70 * boiaY - 5 * boiaV) * dt; boiaY += boiaV * dt;
    pos.y += (boiaY + Math.sin(tempo * 2.4) * 0.025) * (vez.artificial ? 0.35 : 1);
    if (vez.artificial) { curva = 0.05 + andaIsca * 0.09; pos.y -= 0.04; }
    if (q === 'vazio') return veioNada();
    if (q === 'mordeu') {
      conta.mordidas++;
      if (sorte === 'mordida' && vez.bons >= (vez.artificial ? 1.5 : 2) && vez.cedo + vez.pressa < 1) { peso = Math.max(peso, sortearPeso()); ui.dica('capricho', 'Boa técnica: atrai peixes maiores'); }
      sombras.tamanho(sorte === 'achado' ? 0.6 : 0.7 + peixe.raridade * 0.32); segurando = false;
      vibrar('fisgada'); fx.respingo(alvo, 8, 0.7); fx.onda(alvo, 1.3);
      mudar('fisgada'); ui.fisgada();
    }
  } else if (fase === 'fisgada') {
    pos.y -= 0.22; curva = 0.3;
    if (tf % 0.3 < dt) fx.onda(alvo, 0.8, 0.6);
    const prazo = (1.3 - peixe.forca * 0.4) * VARAS[estado.vara].janela * (1 + efeito(estado, 'anzol')) * (1 + ajuda()) + (estado.assistida ? 0.9 : zona === 'raso' ? 0.45 : 0.2) + (vez?.artificial ? 0.35 : 0) + (estado.licao ? 0 : 5); // na artificial a mão está ocupada
    const tela = alvo.clone().project(camera);
    ui.sinal((tela.x + 1) * innerWidth / 2, (1 - tela.y) * innerHeight / 2, Math.max(0, 1 - tf / prazo));
    if (tf > prazo) falhar(vez?.artificial ? 'Quando o peixe atacar a isca e o ! aparecer, toque em Fisgar na hora.' : 'Quando a boia afundar e o ! aparecer, toque em Fisgar na hora.', 'Você não fisgou a tempo', vez?.artificial ? '_art' : '');
  } else if (fase === 'briga') {
    const fatos = cheio ? [] : passoDaBriga(br, dt, { segurando, inclina }), tem = (q) => fatos.includes(q), lance = br.lance, truque = lance?.tipo, puxando = br.arranco > 0, preso = truque === 'trava', lado = br.lado, vigor = 0.45 + 0.55 * br.energia, soltando = br.soltando;
    ({ tensao, progresso, puxada } = br);
    if (tem('primeira') || tem('corre') || tem('ultima')) {
      vibrar(tem('corre') ? 'corrida' : 'forte'); som.puxao(); tremor = (tem('corre') ? 0.09 : 0.2) + peixe.forca * 0.12; fx.respingo(pos, tem('corre') ? 5 : 14, 0.8); fx.onda(pos, 1.3);
      if (!['fundeira', 'bruta'].includes(br.jeito.id) && (tem('ultima') || (tempo - ultimoSalto > saltoDe(peixe).pausa && Math.random() < saltoDe(peixe).chance))) saltoEm = 0.22; // de vez em quando a corrida acaba no ar
      if (tem('ultima')) { lento = 0.5; ui.lance('Última arrancada!'); }
    }
    if (tem('parou') && !lance) vibrar('leve'); // pode voltar a puxar
    if (tem('truque')) {
      vibrar('corrida'); som.puxao(); tremor = 0.08 + peixe.forca * 0.1;
      if (truque === 'salta') { if (salto <= 0) salto = SALTO; saltoEm = 0; ultimoSalto = tempo; som.salto(); fx.respingo(pos, 12, 1); }
      const chaveDica = `t_${truque}`, vezes = estado.dicas[chaveDica] || 0; // na primeira vez, o tempo anda devagar e a tela explica
      if (vezes < 1) { estado.dicas[chaveDica] = vezes + 1; lento = 2.4; ui.truque(lance); }
    }
    sobraAviso = Math.max(0, sobraAviso - dt);
    if (tem('toque')) { vibrar('linha', 0.9); fx.onda(pos, 0.7, 0.8); som.beliscou(); }
    if (tem('venceu')) { vibrar('leve'); som.moeda(); sobraAviso = 0.9; }
    if (tem('perdeu')) { vibrar('limite'); fx.onda(pos, 1.2); sobraAviso = 0.9; }
    if (tem('etapa')) { tremor = 0.2; fx.respingo(pos, 14, 1); fx.onda(pos, 1.8); som.salto(); vibrar('forte'); lento = 0.5; ui.etapa(br.etapa, br.jeito.etapas[br.etapa][0]); }
    if (tem('escorregou')) { escorregou = 1.3; vibrar('limite'); som.puxao(); tremor = 0.14; }
    if (puxada > 0.35) { estalo -= dt; if (estalo <= 0) { som.fricao(peixe.forca); estalo = 0.085 - Math.min(1, puxada) * 0.035; } } // a linha saindo do carretel
    // vibração acompanha a linha: quanto mais esticada, mais rápida e firme
    pulso -= dt;
    if (pulso <= 0 && segurando && !puxando) { // cliques do molinete, mais juntos e firmes com a linha esticada
      vibrar(tensao > 0.8 ? 'limite' : 'linha', 0.45 + tensao * 0.55);
      pulso = tensao > 0.8 ? 0.42 : 0.34 - Math.min(1, tensao) * 0.17;
    }
    escorregou = Math.max(0, escorregou - dt);
    if (tensao > 0.8) { alarme -= dt; if (alarme <= 0) { som.alerta(); alarme = 0.28; } }
    if (soltando && ((br.frouxa * 2.5) | 0) !== (((br.frouxa - dt) * 2.5) | 0)) { vibrar('limite', 0.7); fx.onda(pos, 0.5, 0.6); }
    // o peixe se debate e vem na direção do trapiche
    const perto = chegada;
    trazido += (Math.max(0, progresso) - trazido) * (1 - Math.exp(-dt * 4)); // a distância na tela nunca pula
    // vem até o trapiche ou corre rio adentro, além de onde a isca caiu
    { const cheia = (3 + peixe.forca * 5) * porte, avanco = (puxada * (0.35 + 0.65 * vigor) * cheia - corrida) * (1 - Math.exp(-dt * (puxando ? 3 : 0.9 / porte))), teto = (cheia * 1.08 / (0.7 + peixe.forca * 0.9)) * dt;
      corrida += Math.min(avanco, teto); } // corre em ritmo firme (sem disparada) e volta devagar; o grande demora mais a voltar
    const total = Math.max(0.8, alvo.distanceTo(perto)), quanto = Math.max(-sobra / total, (trazido - INICIO) * 1.2 - corrida / total);
    if (quanto < 0) pos.copy(alvo).addScaledVector(fuga, -quanto * total); else pos.lerpVectors(alvo, perto, Math.min(1, quanto));
    pos.setY(NIVEL_AGUA);
    pos.x += rumo + Math.sin(nado) * 0.22;
    pos.z += Math.cos(nado * 0.8) * (0.15 + puxada * 0.15);
    contornarPeixe(pos, dt);
    { const dx = pos.x - pe.x, dz = pos.z - pe.z, d = Math.hypot(dx, dz), min = Math.min(ateAPonta(), alvo.distanceTo(pe)); // a ginga também não leva o peixe para trás da ponta
      if (d < min && d > 0.01) { pos.x = pe.x + (dx / d) * min; pos.z = pe.z + (dz / d) * min; } }
    { const E = extensao(mapa); pos.x = THREE.MathUtils.clamp(pos.x, 1 - E.x, E.x - 1); pos.z = THREE.MathUtils.clamp(pos.z, E.z0 + 1, E.z1 - 1); }
    const embaixo = naPonte(mapa, pos.x, pos.z, 0.5); // debaixo da ponte ele fica fundo e não salta
    pos.y -= embaixo ? 0.4 : 0.12 + (preso ? 0.35 : 0); if (embaixo) salto = saltoEm = 0;
    if (Math.random() < dt * (puxando ? 14 : 4)) fx.onda(pos, 0.6, 0.6);
    if (saltoEm > 0) { saltoEm -= dt; if (saltoEm <= 0 && salto <= 0) { salto = SALTO; ultimoSalto = tempo; fx.respingo(pos, 8, 0.8); som.salto(); } } // no ar, não recomeça o pulo (era o engasgo)
    if (salto > 0) { // o peixe pula fora d'água
      salto -= dt;
      const k = 1 - Math.max(0, salto) / SALTO;
      pos.y += Math.sin(k * Math.PI) * (saltoDe(peixe).altura + 0.35 * peixe.forca); // os saltadores sobem mais; no máximo 1,2
      { const y_ = lado > 0 ? 0.25 : Math.PI - 0.25, e_ = Math.cos(k * Math.PI) * 0.9; eixoP.set(Math.cos(y_) * Math.cos(e_), Math.sin(e_), -Math.sin(y_) * Math.cos(e_)); porPeixe(pos, eixoP, flancoP.crossVectors(eixoP, CIMA), dt, { nado: tempo * 20, aumento: 1.45, pressa: 14 }); }
      if (salto <= 0) { fx.respingo(pos, 12, 0.9); fx.onda(pos, 1.5); som.salto(); }
    } else if (naFlor = !embaixo && progresso > (naFlor ? 0.36 : 0.46)) { // cansado, aparece na flor d'água
      // vem de focinho para a linha; na corrida, vira de lado e leva
      pos.y = NIVEL_AGUA + 0.02 + Math.sin(tempo * 8) * 0.06; eixoP.subVectors(pescador.ponta, pos).setY(0).normalize().applyAxisAngle(CIMA, lado * puxada * 1.9 + Math.sin(nado * 0.7) * 0.3); eixoP.y = 0.3 * (1 - puxada) + Math.sin(tempo * 7) * 0.12;
      porPeixe(pos, eixoP, flancoP.crossVectors(eixoP, CIMA), dt, { nado: tempo * 16, aumento: 1.45, pressa: 6 });
      if (Math.random() < dt * 7) fx.respingo(pos, 6, 0.5);
    } else if (peixe3d) peixe3d.grupo.visible = false;
    sombras.esconder(!!peixe3d?.grupo.visible);
    curva = 0.3 + tensao * 1.45 + (salto > 0 ? 0.2 : 0); // quanto mais forte a briga, mais a vara arqueia
    tensaoVista += (tensao - tensaoVista) * (1 - Math.exp(-dt * 7));
    progressoVisto += (progresso - progressoVisto) * (1 - Math.exp(-dt * 12));
    ui.luta(tensaoVista, cheio || progresso >= 1 ? 1 : Math.max(0, progressoVisto), cheio || progresso >= 1 ? 'pego' : soltando ? 'soltando' : escorregou > 0 ? 'tomou' : lance ? { salta: segurando ? 'pulou' : 'noAr', trava: 'travou', enrosca: lance.lado > 0 ? 'esquerda' : 'direita' }[lance.tipo] : sobraAviso > 0 && br.ultimo ? br.ultimo[1] : puxando ? (segurando ? 'puxando' : 'correndo') : br.proxArranco < 0.6 ? 'aviso' : tensao > BRIGA.limite - 0.02 ? 'esticada' : segurando && tensao > BRIGA.ouro ? 'forte' : br.energia < 0.35 ? 'cansado' : 'calma', preso ? [lance.certo, lance.pede] : null, (metros += (metrosAte(pos) - metros) * (1 - Math.exp(-dt * 5))));
    if (cheio || tem('pego')) { // o anel fecha por inteiro à vista, e só então o peixe sai da água
      if (!cheio) { vibrar('fisguei'); som.pegou(); } cheio += dt; progresso = 1; tensao = Math.min(tensao, 0.6);
      if (cheio > 0.35) {
        cheio = 0; origem.copy(pos).setY(Math.max(NIVEL_AGUA - 0.1, pos.y)); armarPose(); mudar('puxando');
        fx.respingo(origem, 9, 0.7); fx.onda(origem, 1.6); som.salto(); vibrar('saiu'); tremor = 0;
        ui.pescando('', true);
      }
    } else if (tem('soltou')) falhar('A linha ficou frouxa. Volte a puxar assim que ele parar de correr.', 'O anzol soltou');
    else if (tem('arrebentou')) arrebentar();
    else if (tem('fugiu')) falhar('Ele levou toda a linha. Puxe mais entre uma corrida e outra.');
  } else if (fase === 'puxando') {
    // sai da água num arco, balança como pêndulo na ponta da linha e é mostrado
    const k = Math.min(tf / RETIRADA, 1), v = suave(k), comp = tam(), depois = Math.max(0, tf - RETIRADA);
    const pendurado = pescador.ponta.clone(), vai = Math.exp(-depois * 0.75);
    pendurado.y -= pende(comp); pendurado.x += Math.sin(depois * 3.4) * 0.34 * vai; pendurado.z += Math.sin(depois * 2.7) * 0.12 * vai;
    pos.lerpVectors(origem, pendurado, v); pos.y += Math.sin(k * Math.PI) * 0.8;
    const debate = achado ? 0.06 : tf < 3.4 ? 1 - tf / 4.6 : 0.26, tranco = Math.max(0, Math.sin(tf * 1.9)) ** 3; // se debate em trancos, não sem parar
    balanco = varaAlta(comp) * v; curva = (0.28 + comp * 0.05) * (1 + Math.sin(tempo * 7) * 0.12 * debate);
    porPeixe(pos, rumoLinha, paraCamera(Math.sin(tempo * 2.1) * 0.32 * (0.4 + debate) * v), dt, { nado: tempo * (7 + 9 * debate), aumento: 1.45 - 0.45 * v, forca: 0.35 + debate * (0.5 + tranco), ginga: Math.sin(tempo * 8) * 0.13 * debate * (0.35 + tranco) });
    peixe3d.grupo.updateMatrixWorld();
    if (Math.random() < dt * (k < 1 ? 16 : 9 * vai)) fx.respingo(noCorpo(0.4 + Math.random() * 0.6), 1, 0.18); // água escorrendo
    if (k < 1 && k > 0.12 && Math.random() < dt * 8) fx.onda(origem.clone().setY(NIVEL_AGUA), 0.5 + Math.random() * 0.7, 1.2);
    if (!achado && peixe.raridade >= 3 && k >= 1 && Math.random() < dt * 7) fx.respingo(noCorpo(Math.random()), 1, 0.35, '#ffe08a');
    if (k >= 1 && tf - dt < RETIRADA) { vibrar('leve'); if (achado) ui.trofeu(achado.nome, achado.texto); else ui.trofeu(peixe.nome, `${peso.toFixed(peso < 1 ? 2 : 1).replace('.', ',')} kg`); }
    if (!achado && tf > 2.3 && tf - dt <= 2.3) vibrar('leve');
    if (achado ? tf > 4.2 : tf > POSE) (achado ? guardarAchado : capturar)();
  }

  // o pescador se vira para onde está a linha
  if (!provando) {
    const virado = fase === 'mirando' ? marca.position : ['arremesso', 'espera', 'fisgada', 'briga'].includes(fase) ? alvo : null;
    const b = pescador.raiz.position;
    const quer = vendo ? giroVer : olhando ? mundo.rancho.frente : naCapa ? -0.35 : virado ? Math.atan2(-(virado.z - b.z), virado.x - b.x) : fase === 'puxando' || fase === 'resultado' ? poseGiro : rota.length ? praOnde : Math.atan2(-praAgua.z, praAgua.x);
    const atual = pescador.raiz.rotation.y;
    pescador.raiz.rotation.y = atual + Math.atan2(Math.sin(quer - atual), Math.cos(quer - atual)) * (1 - Math.exp(-dt * (fase === 'puxando' ? 3 : vendo ? 14 : rota.length ? 9 : 6)));
    rumoDele = pescador.raiz.rotation.y;
  }
  // vara e corpo nunca mudam de pose de uma vez
  balancoS += (balanco - balancoS) * (1 - Math.exp(-dt * 14)); curvaS += (curva - curvaS) * (1 - Math.exp(-dt * 9));
  vergar(Math.min(dt, 0.034), fase === 'arremesso' ? Math.min(1, tf / tempoVoo()) : null);
  pescador.luta(fase === 'briga' && br ? { segurando, tensao, puxada, forca: peixe.forca, tam: Math.min(1, Math.max(0, (tam() - 0.4) / 1.5)) } : null);
  pescador.animar(tempo, balancoS, curvaS, pos);
  const fisgado = !!peixe3d?.grupo.visible && (fase === 'briga' || fase === 'puxando' || fase === 'resultado');
  tralha.isca(naCapa || fase === 'livre' || fase === 'mirando' ? estado.isca : iscaUsada);
  som.recolhe(segurando && ((fase === 'briga' && puxada < 0.35) || (fase === 'espera' && (vez?.artificial || puxaHa > 0.3))) ? (fase === 'briga' ? 0.6 + Math.min(1, tensao) * 0.4 : 0.6) : fase === 'puxando' && tf < RETIRADA ? 0.5 : 0);
  pescador.recolhendo(segurando && (fase === 'briga' || (fase === 'espera' && (vez?.artificial || puxaHa > 0.3))) ? 1 : fase === 'puxando' && tf < RETIRADA ? 0.8 : 0);
  if (peixe3d && !['briga', 'puxando', 'resultado'].includes(fase)) peixe3d.grupo.visible = false;
  const folga = naCapa ? 0.05 : fase === 'espera' ? 0.07 : fase === 'briga' ? Math.max(0, 0.6 - tensao) * 0.08 * (1 - puxada) : fase === 'arremesso' ? 0.07 : 0.004;
  // a linha termina na argola do anzol, na boca do peixe; sem peixe, na haste da boia
  rumoLinha.subVectors(pescador.ponta, pos).normalize();
  if (fisgado) { rumoLinha.lerp(noFio.subVectors(fio[PONTOS - 5].p, pos).normalize(), folga * 6).normalize(); tralha.prende(pos, rumoLinha, dorsoP.set(0, 1, 0).applyQuaternion(peixe3d.grupo.quaternion), tam(), fimLinha); }
  else { fimLinha.copy(pos); fimLinha.y += tralha.semBoia() ? 0.06 : 0.33 * BOIA; tralha.solta(pos); }
  // a vara: ele guarda ou pega com um toque; dentro de casa fica guardada; para pescar, sempre volta
  if (fase !== 'livre') varaGuardada = false;
  const comVara = provando ? varaProvada : naCapa || fase !== 'livre' || !(varaGuardada || emCima || mundo.rancho?.dentro(pe.x, pe.z));
  pescador.mostrarVara(comVara);
  const art = tralha.semBoia(), naAgua = !fisgado && (fase === 'espera' || fase === 'fisgada' || (fase === 'puxando' && pos.y < NIVEL_AGUA + 0.25));
  (iscas3d ??= criarIscas3d(cena, fx, NIVEL_AGUA)).animar(dt, { visivel: art && comVara && !provando && !naCapa, modelo: fase === 'livre' || fase === 'mirando' ? estado.modelo : modeloUsado, pos, pe, naAgua, apertando: segurando && fase === 'espera', anda: fase === 'espera' ? andaIsca : 0, eixoLinha: rumoLinha, presa: fisgado });
  if (art && !fisgado && !naCapa && comVara && !provando) fimLinha.copy(iscas3d.ponta);
  linha.visible = linhaAtras.visible = comVara && !provando; tralha.chicote.visible = linha.visible && !art;
  frouxidao += ((fase === 'briga' ? THREE.MathUtils.clamp(1 - tensao * 1.8, 0, 1) : fase === 'espera' ? (segurando ? 0.35 : 1) : 0) - frouxidao) * (1 - Math.exp(-dt * 6));
  firme += ((fisgado || fase === 'espera' || fase === 'briga' ? 1 : 0) - firme) * (1 - Math.exp(-dt * 7)); if (firme > 0.985) firme = 1; // na briga vale mesmo com o peixe mergulhado, fora da vista
  simularLinha(fimLinha, folga, dt);
  if (fisgado) { noLinha(0.5, noFio, rumoFio); boia.position.copy(noFio); boia.quaternion.setFromUnitVectors(CIMA, rumoFio); } else { boia.position.copy(pos); boia.quaternion.identity(); }
  tralha.animar(tempo); boia.scale.setScalar(fisgado ? 0.4 : BOIA); boia.visible = comVara && !provando && !art;
  // câmera: visão do jogo ou de perto, no provador
  // olha um pouco à frente: para a água, ou para onde ele anda
  if (rota.length) rumoVista.set(Math.cos(rumoDele), 0, -Math.sin(rumoDele)).multiplyScalar(0.45 * passoV); else rumoVista.copy(praAgua).multiplyScalar(1.6);
  adiante.lerp(rumoVista, 1 - Math.exp(-dt * 1.7));
  if (!dedos.size && impulso.lengthSq() > 0.01) { passeio.addScaledVector(impulso, dt); impulso.multiplyScalar(Math.exp(-dt * 5)); if (impulso.lengthSq() < 0.05 || rota.length || fase !== 'livre') impulso.set(0, 0, 0); }
  if (voltando) { passeio.multiplyScalar(Math.exp(-dt * 3.2)); if (passeio.lengthSq() < 0.0004) { passeio.set(0, 0, 0); voltando = false; } }
  const perto = provando ? pescador.raiz.position : null;
  olharAlvo.set(perto ? perto.x : pe.x + adiante.x + passeio.x, perto ? -0.1 : 0, perto ? perto.z : pe.z + adiante.z + 1.6 + passeio.z);
  camAlvo.copy(perto ? perto.clone().add(new THREE.Vector3(0, 5.2, 14.5)) : camera.userData.base.clone().sub(new THREE.Vector3(0, 0, 2.6)).multiplyScalar(zoom).add(olharAlvo));
  const naAcao = fase === 'briga' || fase === 'fisgada';
  if (naAcao || fase === 'arremesso' || fase === 'espera') { // acompanha a boia e aproxima da ação
    const meio = (fase === 'briga' ? pos : alvo).clone().lerp(pescador.raiz.position, 0.4).setY(0);
    camAlvo.sub(olharAlvo).multiplyScalar(naAcao ? Math.min(1, (fase === 'fisgada' ? 0.66 : 0.56 - puxada * 0.04 - (br?.final ? 0.05 : 0)) / zoom) : 1);
    if (fase === 'briga') { const L = Math.hypot(camAlvo.y, camAlvo.z), a = 0.5; camAlvo.y = Math.sin(a) * L; camAlvo.z = Math.cos(a) * L; } // desce, para ver a vara vergar e o peixe saltar
    olharAlvo.lerp(meio, fase === 'briga' ? 0.88 : naAcao ? 0.7 : 0.45); olharAlvo.z += 1.2 + Math.max(0, (fase === 'briga' ? pos.z : alvo.z) - pe.z) * 0.85; camAlvo.add(olharAlvo); // para baixo, a boia não some atrás do botão
  }
  if (fase === 'puxando' || fase === 'resultado') { // close no peixe
    // abre um pouco de lado e vai girando devagar em volta dos dois
    const c = pescador.raiz.position.clone(), g_ = fase === 'resultado' ? 1 : Math.min(1, tf / POSE); c.addScaledVector(poseCurso, 1.3); c.y = 1.5;
    camAlvo.copy(c).add(new THREE.Vector3((-2.2 + 2.8 * g_) * (poseCurso.x < 0 ? -1 : 1), 4.6 - 0.9 * g_, 13.4 - 0.9 * g_).applyAxisAngle(CIMA, poseCam)); olharAlvo.copy(c);
    if (fase === 'resultado') { // enquadra o peixe acima do cartão
      const p_ = pos.clone(); p_.y -= tam() * 0.56; const d = (7.4 + tam() * 2.9) * zoomPeixe * Math.max(1, 0.46 / camera.aspect);
      olharAlvo.copy(p_).lerp(c, 0.1); olharAlvo.y = p_.y - d * 0.155;
      camAlvo.set(Math.sin(poseCam) * d, d * 0.1 + 0.4, Math.cos(poseCam) * d).add(olharAlvo);
    }
  } else if (naCapa) {
    const [x_, z_] = VISTA_CAPA[estado.regiao] || VISTA_CAPA.outra;
    olharAlvo.set(pe.x + 0.95, 1.98, pe.z); camAlvo.set(olharAlvo.x + (x_ - 0.95) * 1.133, 1.549, olharAlvo.z + z_ * 1.133);
  } else if (!perto) conterVista(olharAlvo, camAlvo.y);
  if (vendo && (fase !== 'livre' || rota.length || provando || ui.aberta() || tempo > verAte)) vendo = false;
  if (vendo) { const d_ = 4.5 / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))); olharAlvo.set(pe.x, chaoY + 0.95, pe.z); camAlvo.set(pe.x, chaoY + 0.95 + d_ * 0.16, pe.z + d_); }
  if (!perto && (naAcao || fase === 'espera')) caberOsDois(olharAlvo, camAlvo, fase === 'briga' ? pos : alvo);
  if (naVaranda() && !naCapa && !provando && fase === 'livre') mundo.rancho.vista(camera.aspect, camera.fov, camAlvo, olharAlvo);
  // acelera e freia, em vez de arrancar; com o dedo na tela, responde na hora
  const calma = !camPronta ? 0 : dedos.size && gesto?.andou ? (fase === 'livre' ? 0 : 0.09) : fase === 'livre' && impulso.lengthSq() > 0.01 ? 0 : tempo < suaveAte ? 0.36 + 0.79 * THREE.MathUtils.smoothstep(suaveAte - tempo, 0, 1.4) : fase === 'puxando' || fase === 'resultado' ? 0.7 : fase === 'livre' ? 0.36 : 0.45;
  if (chegando && !camPronta) { // chegou numa região: abre a vista a partir do pescador
    chegando = false; camPronta = true; suaveAte = tempo + 2.6; olhar.copy(olharAlvo); camPos.lerpVectors(olharAlvo, camAlvo, 0.62); camVel.set(0, 0, 0); olharVel.set(0, 0, 0);
  }
  if (entrada && (fase !== 'livre' || (dedos.size && gesto?.andou))) entrada = null;
  if (entrada) { // da placa ao pescador: um movimento só, que parte e chega parado
    const k = Math.min(1, (entrada.t += dt) / ENTRADA), e = k * k * k * (k * (k * 6 - 15) + 10); camPos.lerpVectors(entrada.cam, camAlvo, e); olhar.lerpVectors(entrada.olhar, olharAlvo, e); camVel.set(0, 0, 0); olharVel.set(0, 0, 0); if (k === 1) entrada = null;
  } else { amortecer(camPos, camAlvo, camVel, calma, dt); amortecer(olhar, olharAlvo, olharVel, calma, dt); }
  camPronta = true;
  camera.position.copy(camPos); camera.lookAt(olhar);
  if (naCapa || camera.near !== PERTO) { // no início, nada fica entre a câmera e a placa: cerca, milho e folhas de perto são cortados
    const quer = naCapa ? 5.3 : PERTO, n_ = naCapa ? quer : camera.near + (quer - camera.near) * (1 - Math.exp(-dt * 7)); camera.near = Math.abs(n_ - quer) < 0.02 ? quer : n_; camera.updateProjectionMatrix();
  }
  if (placa) {
    if (naCapa) { if (placaEm !== `${innerWidth}x${innerHeight}${estado.regiao}`) { placaEm = `${innerWidth}x${innerHeight}${estado.regiao}`; placa.fincar(camAlvo, olharAlvo); camera.position.copy(camAlvo); camera.lookAt(olharAlvo); camera.updateMatrixWorld(); ui.lugarDaPlaca(placa.naTela(camera)); } placa.animar(tempo, dt); }
    else if (placa.afundar(dt)) { cena.remove(placa.grupo); placa.descartar(); placa = null; }
  }
  // a sombra acompanha a vista
  // em passos de 96 pontos do mapa de sombras (1,4 x 1,8): entre um passo e outro, a sombra guardada do cenário serve (leveza.js); e ela não treme
  const pX = SOMBRA_X * 2 / 2048 * 96, pY = SOMBRA_Y * 2 / 2048 * 96; paraLuz.lookAt(luzDe, ZERO, CIMA); deLuz.copy(paraLuz).invert();
  const foco_ = entrada ? olharAlvo : olhar; // na entrada, a sombra já nasce no lugar de chegada
  sombraEm.set(foco_.x, 0, foco_.z - (naCapa ? 0 : 2.6)).applyMatrix4(deLuz); sombraEm.x = Math.round(sombraEm.x / pX) * pX; sombraEm.y = Math.round(sombraEm.y / pY) * pY; sombraEm.z = 0; sombraEm.applyMatrix4(paraLuz);
  sol.target.position.copy(sombraEm); sol.position.copy(luzDe).add(sombraEm);
  lampiao.position.copy(mundo.lampiao); facho.position.copy(mundo.lampiao);
  luzDele.position.set(pe.x + 0.4, 1.5, pe.z + 1.3); luzDele.intensity = 1.15 * THREE.MathUtils.smoothstep(pe.distanceTo(mundo.lampiao), 2, 6); luzDele.distance = 6.5;
  if (periodo === 'noite' && (fase === 'puxando' || fase === 'resultado')) { luzDele.position.copy(camera.position).sub(pos).setLength(3.2).add(pos); luzDele.position.y += 0.6; luzDele.distance = 9; luzDele.intensity = 2.6 * Math.min(1, tf * 1.5 + (fase === 'resultado' ? 1 : 0)); } // a lanterna vira para o peixe
  NL.nlDele.value.set(pe.x + 0.55, chaoY + 1.75, pe.z + 1.15, periodo === 'noite' && !naCapa ? 1.5 : 0); // a lanterna do cinto clareia ele e o chão em volta
  tremor = Math.max(0, tremor - dt * 0.7);
  camera.position.x += Math.sin(tempo * 61) * tremor * 0.5; camera.position.y += Math.sin(tempo * 47) * tremor * 0.3;
  camera.updateMatrixWorld(); vistaPe.set(pe.x, chaoY + 0.9, pe.z).applyMatrix4(camera.matrixWorldInverse);
  pertoS += ((naCapa || provando || vendo || fase === 'puxando' || fase === 'resultado' ? 1 : 0) - pertoS) * (1 - Math.exp(-dt * (entrada ? 10 : 4))); // na entrada, o recorte da folhagem (caro) sai antes de a câmera acelerar
  furo.value.set(vistaPe.x, vistaPe.y, vistaPe.z, pertoS); // de perto, nada fica na frente dele
  if ((tempo * 6 | 0) !== ((tempo - dt) * 6 | 0)) {
    mundo.vista(pertoS > 0.02 || naCapa); pescador.coberto(pertoS < 0.02 && !naCapa && !emCima && mundo.tapado(camera.position, { x: pe.x, y: chaoY + 1.1, z: pe.z }));
    vistaTela.set(pe.x, 0.8, pe.z).project(camera); ui.cantinho(fase === 'livre' && !naCapa && !provando); ui.longeDele(fase === 'livre' && !naCapa && !provando && (Math.abs(vistaTela.x) > 0.98 || Math.abs(vistaTela.y) > 0.9));
  }
  ui.mapear(dt);
  const risco = fase === 'briga' ? Math.max(0, (tensaoVista - 0.7) / 0.5) : 0;
  if (Math.abs(risco - riscoVisto) > 0.02 || (!risco && riscoVisto)) { riscoVisto = risco; elPerigo.style.display = risco ? 'block' : 'none'; elPerigo.style.opacity = risco.toFixed(2); }
  linha.material.color.set('#f8fbff').lerp(vermelho, risco);
  // no registro: quanto a borda vermelha apareceu em cada briga (ela escurece os cantos e vai e volta com a tensão)
  if (risco > riscoMaior) riscoMaior = risco;
  if (fase !== 'briga' && riscoMaior) { anotar('briga: borda de linha tensa até', Math.round(Math.min(1, riscoMaior) * 100) + '%', clima, periodo); riscoMaior = 0; }
  ar.animar(tempo, olhar, periodo === 'noite', clima === 'limpo' ? 1 : 0, dt, renderer.getPixelRatio()); noAr.animar(tempo, olhar, periodo === 'noite', pertoS < 0.5); nevoa.animar(tempo, olhar, pe, clima === 'neblina' && pertoS < 0.5 ? 1 : 0, dt); chuva.animar(tempo, olhar, clima === 'chuva' ? 1 : 0, dt); if (clima === 'chuva' && Math.random() < dt * 9) { const x = pe.x + (Math.random() - 0.5) * 13, z = pe.z + (Math.random() - 0.6) * 16; if (mapa.d(x, z) > 0.2) fx.onda({ x, z }, 0.35, 0.6); }
  { const d = camera.position.distanceTo(olhar), t_ = fase === 'resultado' ? 1 : 0; brumaF += (t_ - brumaF) * (1 - Math.exp(-dt * 2)); bruma.faixa.value.set(d + 6, d + (naCapa ? 62 : 48) - brumaF * 14, 0.36 + brumaF * 0.24 + (clima === 'neblina' ? 0.2 : 0)); }
  if (fase === 'resultado' && peixe3d?.grupo.visible && (gotaEm -= dt) < 0) { // o peixe ainda pinga
    gotaEm = 0.28 + Math.random() * 0.4; const r_ = noCorpo(1); fx.pinga(r_); if (mapa.d(r_.x, r_.z) > 0.1) fx.onda(r_, 0.5, 0.9);
  }
  guiar(); lembrarConta();
  { const casa = mundo.rancho, ve = casa && fase !== 'resultado' && !naCapa, dentro = !!ve && casa.dentro(pe.x, pe.z);
    casa?.cortar(dentro && !naVaranda() ? (emCima && chaoY > 2 ? 'cima' : 'dentro') : '', dt);
    const pode = dentro && fase === 'livre' && !provando && !naEscada();
    ui.escada(!pode ? '' : olhando ? 'Levantar' : emCima ? 'Descer' : 'Subir', pode && emCima && !olhando); }
  mundo.animar(tempo, naCapa || provando || fase === 'puxando' || fase === 'resultado', camera.position);
  sombras.animar(tempo, dt); pontos.animar(tempo, dt);
  fx.animar(dt);
}
// linha de verdade: pontos com peso, presos na ponta da vara e na boia, que boiam na água
const fio = Array.from({ length: PONTOS }, () => ({ p: new THREE.Vector3(), a: new THREE.Vector3() }));
let fioPronto = false, firme = 0, frouxidao = 0, arco = 0; const sobeFio = new Float32Array(PONTOS), traco = Array.from({ length: PONTOS }, () => new THREE.Vector3()), dFio = new THREE.Vector3();
const fioP = []; const SINO = Array.from({ length: 7 }, (_, i) => Math.cos((i / 7) * Math.PI / 2) ** 2);
/** Tira as dobras: cada ponto cede para o meio dos vizinhos. */
function alisar(pts, vezes, k) { for (let v = 0; v < vezes; v++) for (let i = 1; i < pts.length - 1; i++) { const a = pts[i - 1], b = pts[i], c = pts[i + 1]; b.x += ((a.x + c.x) / 2 - b.x) * k; b.y += ((a.y + c.y) / 2 - b.y) * k; b.z += ((a.z + c.z) / 2 - b.z) * k; } }
const meio = new THREE.Vector3();
/** Distribui os pontos da linha por um caminho dobrado, pelo comprimento. */
function dobrar(destino, pts) {
  const partes = pts.slice(1).map((p, i) => p.distanceTo(pts[i])), total = partes.reduce((a, b) => a + b, 0) || 1;
  for (let i = 0; i < destino.length; i++) {
    let r = (i / (destino.length - 1)) * total, j = 0; while (j < partes.length - 1 && r > partes[j]) r -= partes[j++];
    destino[i].lerpVectors(pts[j], pts[j + 1], Math.min(1, r / (partes[j] || 1)));
  }
}
function simularLinha(fim, folga, dt) {
  const ini = pescador.ponta, ate = fim;
  if (!fioPronto) { fio.forEach((n, i) => { n.p.lerpVectors(ini, ate, i / (PONTOS - 1)); n.a.copy(n.p); }); fioPronto = true; }
  const q = Math.min(dt, 0.033), trecho = (ini.distanceTo(ate) * (1 + folga)) / (PONTOS - 1);
  for (let i = 1; i < PONTOS - 1; i++) {
    const n = fio[i], v = n.p.clone().sub(n.a).multiplyScalar(0.9);
    n.a.copy(n.p); n.p.add(v); n.p.y -= 14 * q * q;
  }
  fio[0].p.copy(ini); fio[PONTOS - 1].p.copy(ate);
  const d = dFio;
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
  for (let i = 0; i < PONTOS; i++) fioP[i] = fio[i].p; alisar(fioP, 3, 0.4); // fio tem corpo: não dobra em ponta
  if (firme > 0.001) { // na água (esperando ou com o peixe), uma curva única: reta quando esticada, barriga suave quando frouxa
    const D = ini.distanceTo(ate), barriga = D * 0.008 + frouxidao * Math.min(D * 0.055, Math.max(0, ini.y - ate.y) * 0.16); for (let i = 1; i < PONTOS - 1; i++) { const k = i / (PONTOS - 1), n = fio[i]; d.lerpVectors(ini, ate, k); d.y -= Math.sin(k * Math.PI) * barriga; n.p.lerp(d, firme); n.a.lerp(d, firme); }
  }
  // o que se desenha é uma cópia alisada: o cálculo dos pontos não herda os empurrões do terreno
  for (let i = 0; i < PONTOS; i++) traco[i].copy(fio[i].p); alisar(traco, fase === 'arremesso' || fase === 'livre' ? 22 : 6, 0.6); // no ar ela chicoteia: precisa de mais
  const naAguaAinda = (fase === 'briga' || fase === 'espera') && ate.y < NIVEL_AGUA + 0.1 && mapa.d(ate.x, ate.z) > 0.2; // com o peixe já no ar, nada de mergulhar
  const desce = firme > 0.5 && naAguaAinda ? mergulho(mapa, pe, ate) : null;
  if (desce) dobrar(traco, [ini, desce.corrimao && meio.set(desce.corrimao[0], 1.08, desce.corrimao[1]).clone(), new THREE.Vector3(desce.agua[0], NIVEL_AGUA, desce.agua[1]), ate].filter(Boolean));
  // por cima de barranco, deck e objetos; na ponte com o peixe embaixo, ela segue por baixo
  const sobra_ = (p) => { const h = Math.max(alturaDe(mapa, p.x, p.z, NIVEL_AGUA), mundo.obstaculo(p.x, p.z)); return h > 0.12 ? h + 0.05 - p.y : -1; }, precisa = (i) => sobra_(traco[i]); // // a água não empurra a linha: era o degrau perto da ponta
  if (desce || fase === 'puxando' || fase === 'resultado') arco = 0; // tirando o peixe, a linha vai direto da vara a ele
  else if (firme > 0.5) { // um arco só, do tamanho do que for preciso: nunca um calombo que vira segunda curva
    let h = 0; for (let i = 1.5; i <= PONTOS - 2.5; i += 0.25) { const a = Math.floor(i), f = i - a; meio.lerpVectors(traco[a], traco[a + 1], f); h = Math.max(h, sobra_(meio) / Math.max(0.4, Math.sin((i / (PONTOS - 1)) * Math.PI))); }
    arco += (Math.min(h, 1.5) - arco) * (1 - Math.exp(-dt * 8));
    for (let i = 1; i < PONTOS - 1; i++) traco[i].y += Math.sin((i / (PONTOS - 1)) * Math.PI) * arco;
  } else { // no ar ou pendurada: sobe só onde encosta, com a subida espalhada em sino, sem degrau
    arco = 0;
    let alto = 0; for (let i = 0; i < PONTOS; i++) { sobeFio[i] = i && i < PONTOS - 1 ? Math.max(0, precisa(i)) : 0; alto = Math.max(alto, sobeFio[i]); }
    if (alto > 0) { for (let i = 1; i < PONTOS - 1; i++) { let q = 0; for (let j = Math.max(0, i - 6); j <= Math.min(PONTOS - 1, i + 6); j++) q = Math.max(q, sobeFio[j] * SINO[Math.abs(i - j)]); traco[i].y += q; } alisar(traco, 2, 0.5); }
  }
  const pontas = linhaGeo.attributes.instanceStart.data, arr = pontas.array;
  for (let i = 0, n = 0; i < PONTOS - 1; i++) { // curva suave (Catmull-Rom) que passa por todos os pontos
    const a = traco[Math.max(0, i - 1)], b = traco[i], c = traco[i + 1], e = traco[Math.min(PONTOS - 1, i + 2)];
    for (let j = 0; j < FINO; j++, n++) {
      const u = j / FINO, u2 = u * u, u3 = u2 * u, A = (-u3 + 2 * u2 - u) / 2, B = (3 * u3 - 5 * u2 + 2) / 2, C = (-3 * u3 + 4 * u2 + u) / 2, D = (u3 - u2) / 2, o = n * 6;
      arr[o] = a.x * A + b.x * B + c.x * C + e.x * D; arr[o + 1] = a.y * A + b.y * B + c.y * C + e.y * D; arr[o + 2] = a.z * A + b.z * B + c.z * C + e.z * D;
      if (n) { arr[o - 3] = arr[o]; arr[o - 2] = arr[o + 1]; arr[o - 1] = arr[o + 2]; }
    }
  }
  traco[PONTOS - 1].toArray(arr, (TRACOS - 2) * 6 + 3);
  pontas.needsUpdate = true;
}
/** Ponto da linha a uma distância do anzol e o rumo dela ali: a boia corre na linha e se inclina com ela. */
function noLinha(dist, em, rumo_) {
  let falta = Math.min(dist, traco[0].distanceTo(traco[PONTOS - 1]) * 0.6);
  for (let i = PONTOS - 1; i > 0; i--) { const a = traco[i], b = traco[i - 1], c = a.distanceTo(b); if (falta <= c || i === 1) { em.lerpVectors(a, b, c ? Math.min(1, falta / c) : 0); break; } falta -= c; }
  rumo_.subVectors(traco[PONTOS - 8], traco[PONTOS - 1]); if (rumo_.lengthSq() < 1e-6) rumo_.copy(CIMA); rumo_.normalize();
}
/** Segue o alvo como uma mola sem rebote (tempo em segundos). */
function amortecer(v, quer, vel, s, dt) {
  if (!s) { v.copy(quer); vel.set(0, 0, 0); return; }
  const w = 2 / s, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  for (const i of ['x', 'y', 'z']) {
    const dif = v[i] - quer[i], t = (vel[i] + w * dif) * dt;
    vel[i] = (vel[i] - w * t) * e; v[i] = quer[i] + (dif + t) * e;
  }
}
let brumaF = 0, gotaEm = 0; let balancoS = 0, curvaS = 0, riscoVisto = 0; const elPerigo = document.getElementById('perigo');
const camPos = new THREE.Vector3(), camVel = new THREE.Vector3(), olharVel = new THREE.Vector3();
const CIMA = new THREE.Vector3(0, 1, 0), ZERO = new THREE.Vector3(), sombraEm = new THREE.Vector3(), paraLuz = new THREE.Matrix4(), deLuz = new THREE.Matrix4();
const vistaTela = new THREE.Vector3(), vistaPe = new THREE.Vector3(), adiante = new THREE.Vector3(-0.5, 0, -1.5), rumoVista = new THREE.Vector3();
const vermelho = new THREE.Color('#ff4a2e');
const camAlvo = new THREE.Vector3(), olhar = new THREE.Vector3(0, 0, 2.6), olharAlvo = new THREE.Vector3();
// se o aparelho não acompanhar, desenha com um pouco menos de pontos em vez de engasgar
const nitidez = criarNitidez([Math.min(devicePixelRatio, 2), 1.6, 1.35].filter((v, i) => !i || v < Math.min(devicePixelRatio, 2)));
let soma = 0, quadros = 0, primeiro = 0, dtS = 1 / 60, emCalma = false, calculoMs = 0;
// o último botão tocado acompanha a travada no registro: diz o que ele estava fazendo
let botao = '', botaoEm = -1e9;
addEventListener('click', (e) => { const b = e.target.closest?.('button'); if (b) { botao = (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 24); botaoEm = performance.now(); } }, true);
let travadas = 0, travouEm = 0, memoriaEm = 300000;
function medir(dt) {
  const agora = performance.now();
  if (agora > memoriaEm) { memoriaEm = agora + 300000; anotarMemoria(); }
  // travada de verdade (acima de um décimo de segundo): anota o que ele estava fazendo; até 40 por sessão, uma a cada 2 s
  if (dt > 0.1 && dt < 15 && !document.hidden && !voltou && desenhados > 60 && travadas < 40 && agora - travouEm > 2000) { travadas++; travouEm = agora; anotar('travada', Math.round(dt * 1000), 'ms', estado.regiao, fase, ui.tela() || 'sem janela', agora - botaoEm < dt * 1000 + 3000 ? `· depois de tocar em "${botao}"` : ''); }
  if (dt > 1 || document.hidden) return;
  if (dt > 0.2) return;
  soma += dt; if (++quadros < 150) return;
  const media = soma / quadros; soma = quadros = 0;
  const mudou = nitidez.avaliar(media, fase === 'livre' && !emCalma);
  if (mudou) { renderer.setPixelRatio(nitidez.valor); ajustar(); }
  if (mudou === 'fixo30') anotar('30 quadros fixos (economia de energia ou calor): nitidez mantida');
  if (!primeiro || mudou === 'desce' || mudou === 'sobe') { primeiro = 1; anotar(mudou === 'sobe' ? 'nitidez voltou:' : 'quadros por segundo:', estado.regiao, Math.round(1 / media), 'nitidez', nitidez.valor.toFixed(2)); }
}
/** Onde e como o jogo estava, para a linha do minuto. */
function contexto() { return [estado.regiao, periodo, clima, festaNaCena() || '', 'nitidez', nitidez.valor.toFixed(2), `cena ${renderer.info.render.calls}/${Math.round(renderer.info.render.triangles / 1000)}mil`].filter(Boolean).join(' '); }
const perguntarAparelho = () => nativo()?.postMessage({ tipo: 'aparelho' });
window.fisgueiAparelho = medidas.doAparelho;
perguntarAparelho();
let desenhados = 0, quadro = 0, preparando = false, aquecendo = 0, firmes = 0, quadroAntes = 0;
let abriu = false;
function abrir() { preparando = false; aquecendo = 0; if (!abriu) { abriu = true; anotar('tempo abrir o jogo', Math.round(performance.now()), 'ms'); } setTimeout(() => ui.pronto(), Math.max(0, 1900 - performance.now())); } // dá tempo de ler a frase
// materiais compilados em paralelo, antes do primeiro quadro: desenhar logo travava o aparelho inteiro, com a tela de carregar junto
let compilando = true; const compilou = () => { compilando = false; }; renderer.compileAsync(cena, camera).then(compilou, compilou); setTimeout(compilou, 5000);
/** Resolve quando a cena roda alguns quadros seguidos sem engasgo: só então a viagem descobre a tela. */
let ultimoDesenho = 0, ultimoToque = performance.now(); for (const e of ['pointerdown', 'pointermove', 'pointerup']) addEventListener(e, () => { ultimoToque = performance.now(); }, { passive: true, capture: true });
let assentando = null; const assentar = () => new Promise((ok) => { assentando = { firmes: 0, n: 0, ok }; });
renderer.setAnimationLoop(() => {
  const agora = performance.now();
  const intervalo = (agora - antes) / 1000; calculoMs = 0;
  medir(intervalo);
  // com janela aberta a pescaria espera; e, se a tela desencontrar do jogo, ela se conserta sozinha
  const esperando = ui.aberta() && fase !== 'livre' && fase !== 'resultado';
  if (!parado && !esperando && (tempo * 2 | 0) !== conferido) { conferido = tempo * 2 | 0; if (!ui.confere(fase)) { anotar('tela consertada na fase', fase); telaDaFase(); } }
  if (!parado && !esperando) { // o relógio do quadro oscila um pouco: suaviza para a câmera não tremer
    const q = Math.min((agora - antes) / 1000, 0.05); dtS = Math.abs(q - dtS) < 0.008 ? dtS + (q - dtS) * 0.15 : q; if (lento > 0) lento -= dtS; const c0 = performance.now(); passo(lento > 0 && fase === 'briga' ? dtS * 0.3 : dtS); calculoMs = performance.now() - c0; if (!naCapa) ui.recados(dtS, fase, cenaNaTela);
  }
  antes = agora;
  if (!parado && !esperando) adiantarPeixes();
  if (vitrine.ativa) { pintar(null); if (!window.__semDesenho) vitrine.desenhar(renderer, dtS); return; }
  // atrás de uma janela, ou com o jogo largado há um tempo, 30 quadros bastam; com a cena parada, 4
  const calma = esperando || parado ? 240 : ui.aberta() || agora - ultimoToque > 25000 ? 30 : 0;
  emCalma = calma > 0;
  if (calma && agora - ultimoDesenho < calma && desenhados > 60 && !aquecendo && !assentando && !preparando) { quadroAntes = agora; return; }
  if (ui.animando() && !provando && !aquecendo && !assentando && !preparando && desenhados > 60) { quadroAntes = agora; return; } // a janela está deslizando: fica o último quadro
  ultimoDesenho = agora; pintar(tomAgora);
  if (voltou) { anotar('primeiro quadro ao voltar:', Math.round(performance.now() - voltou), 'ms'); voltou = 0; }
  renderer.shadowMap.needsUpdate = ++quadro % 2 === 0;
  if (compilando) { quadroAntes = agora; return; }
  const d0 = performance.now();
  if (!window.__semDesenho && !preparando && provando) palco.desenhar(renderer, pescador, abaProva, dtS);
  else if (!window.__semDesenho && !preparando) { NL.nlForca.value = periodo === 'noite' ? 1 : 0; renderer.render(cena, camera); NL.nlForca.value = 0; } // enquanto prepara, a tela de carregar fica com a máquina só para ela
  // só conta quadro desenhado de verdade, sem os 30 ou 4 quadros da calma
  if (!calma && !preparando && !provando && desenhados > 60) { medidas.quadro(intervalo, fase, calculoMs, performance.now() - d0); if (medidas.fechar(contexto)) perguntarAparelho(); }
  if (++desenhados === 3) { preparando = true; setTimeout(abrir, 12000); prepararTudo().catch((e) => anotar('preparo falhou:', String(e))).then(() => { preparando = false; aquecendo = 1; }); } // nunca fica preso no carregamento
  // só abre depois de alguns quadros seguidos sem engasgo: a subida da água não trava
  if (aquecendo) { firmes = agora - quadroAntes < 34 ? firmes + 1 : 0; if (firmes >= 8 || ++aquecendo > 70) abrir(); }
  if (assentando) { const s = assentando; s.firmes = agora - quadroAntes < 34 ? s.firmes + 1 : 0; if (s.firmes >= 6 || ++s.n > 60) { assentando = null; s.ok(); } }
  quadroAntes = agora;
});

// usado nos testes automáticos
window.__fisguei = { obstaculo: (x, z) => mundo.obstaculo(x, z), agua: (x, z) => mapa.d(x, z), get casa() { return [pe.x, pe.z, chaoY, emCima]; }, irPara, subirEscada, sentarNaVaranda, nuvem, get linha() { return [...linhaGeo.attributes.instanceStart.data.array]; }, get desenho() { const r = renderer.info.render; return { chamadas: r.calls, triangulos: r.triangles }; }, olhar(x, z) { passeio.set(x, 0, z); }, medir(n = 6) { const g = renderer.getContext(), p = new Uint8Array(4), t = []; for (let i = 0; i < n; i++) { const a = performance.now(); renderer.render(cena, camera); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, p); t.push(performance.now() - a); } return t.sort((x, y) => x - y)[n >> 1]; }, get provando() { return provando; }, get regiao() { return estado.regiao; }, get fase() { return fase; }, estado, get m() { return br && { tensao, progresso, arranco: br.arranco, lance: br.lance, final: br.final }; }, get vez() { return vez; }, get conta() { return conta; }, get peixe() { return peixe; }, zona: () => zona,
  verSambura: () => verSambura(), async mudar(id) { estado.regiao = id; const t = performance.now(); vestirRegiao(); aplicarLuz(); await null; const montagem = performance.now() - t; await prepararTudo(() => {}); return [Math.round(montagem), Math.round(performance.now() - t)]; }, get memoria() { const { memory: q, programs } = renderer.info; return [q.geometries, q.textures, programs.length]; }, enc: () => encomendas(estado), armazem: () => irALoja(), cardume: () => cardume.restam && [cardume.p.x, cardume.p.z], pontos: () => pontos.lista, irLancar: (x, z) => lancarEm(new THREE.Vector3(x, NIVEL_AGUA, z)), lancar: (x, z) => lancarEm(new THREE.Vector3(pe.x + x, NIVEL_AGUA, pe.z + z)), por: (id, kg, sorte_ = 'mordida') => { peixe = PEIXES.find((p) => p.id === id); peso = kg; sorte = sorte_; vez = abrirEspera({ sorte, artificial: iscaUsada === 'artificial', tecnica: MODELOS[modeloUsado].tecnica, ritmo: 2 }); largarPeixe(); } };
