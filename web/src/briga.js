// O jeito de cada peixe brigar. A regra é uma só: anel cheio, peixe pego; linha cheia, arrebenta.
// Puxar é segurar o botão; soltar alivia a linha. Peixe comum só corre. Os outros têm no máximo dois truques:
// salta: solte. trava: toques rápidos. enrosca: arraste para o lado indicado.
// dura, pausa e recolhe mexem no ritmo; lances são pesos de sorteio. Comportamento é de jogo, não referência biológica.
export const JEITOS = {
  mansa: { nome: 'Calma', texto: 'Cansa rápido', dura: 0.8, pausa: 1.3, recolhe: 1.05, lances: { corre: 1 } },
  ligeira: { nome: 'Rápida', texto: 'Puxões curtos e frequentes', dura: 0.6, pausa: 0.75, recolhe: 1.05, lances: { corre: 1 } },
  saltadora: { nome: 'Saltadora', texto: 'Salta para fora da água', dura: 0.85, pausa: 1, recolhe: 1, lances: { corre: 2, salta: 2 } },
  fundeira: { nome: 'De fundo', texto: 'Trava no fundo do rio', dura: 1.2, pausa: 1.15, recolhe: 0.92, lances: { corre: 2, trava: 2 } },
  galheira: { nome: 'De galhada', texto: 'Tenta enroscar a linha', dura: 0.8, pausa: 1, recolhe: 1, lances: { corre: 2, enrosca: 2 } },
  brava: { nome: 'Agressiva', texto: 'Salta e tenta enroscar a linha', dura: 0.9, pausa: 1, recolhe: 0.98, lances: { corre: 3, enrosca: 2, salta: 2 } },
  bruta: { nome: 'Forte', texto: 'Arrancadas longas', dura: 1.5, pausa: 1.2, recolhe: 0.88, lances: { corre: 1 } },
};
const DE = {
  mansa: 'tilapia cara curimbata piavucu palmito curvina sairu mandi carazao pacuborracha baiacu carapeba bagre armau acari matrinxa jundia mucum viola tamoata pargo tilapiavermelha cascudoabacaxi mandichorao pacuprata cascudochinelo mapara',
  ligeira: 'lambari piau saua saicanga ximbure pacupeva tuvira jaraqui sardinha pampo piranha tainha papuda joaninha pirambeba espada lambaribocarra ituicavalo sardinhagato piavinha aracu sororoca',
  saltadora: 'piraputanga aruana piapara bicuda dourado cachorra anchova piracanjuba apapa cachorralarga cavala douradomar camurupim piaucatingudo cachorrafacao jatuarana agulhaovela',
  fundeira: 'barbado pintado jurupensem jurupoca surubim pirarara linguado corvinamar arraia douradabagre poraque olhodeboi bagreamericano carpacabecuda bagresapo piramboia piramutaba prejereba',
  galheira: 'traira jeju robalo garoupa piranhapreta trairao surubimlenha cioba badejo',
  brava: 'blackbass tucunare tucunareazul borboleta tucunarepaca',
  bruta: 'carpa pacu tambacu tambaqui xareu pirapitinga bijupira atum patinga carpacapim tambatinga cacao',
};
/** Lendários: três etapas, cada uma com um lance que manda. Entram quando o peixe chega a estas distâncias do fim. */
export const VIRADAS = [0.46, 0.72];
export const LENDARIOS = {
  koi: { nome: 'Lendária', texto: 'Corre, salta e volta a correr', ...ritmo(0.8, 0.8, 1), etapas: [['Etapa 1 de 3', { corre: 1 }], ['Etapa 2: ela salta', { salta: 3, corre: 1 }], ['Etapa final', { corre: 2, salta: 2 }]] },
  cachara: { nome: 'Lendária', texto: 'Trava no fundo e tenta enroscar a linha', ...ritmo(1.2, 1, 0.92), etapas: [['Etapa 1 de 3', { trava: 2, corre: 1 }], ['Etapa 2: rumo à galhada', { enrosca: 3, corre: 1 }], ['Etapa final', { trava: 1, enrosca: 1, corre: 1 }]] },
  jau: { nome: 'Lendária', texto: 'Trava no fundo várias vezes', ...ritmo(1.5, 1.05, 0.88), etapas: [['Etapa 1 de 3', { corre: 1 }], ['Etapa 2: ele desce', { trava: 2, corre: 1 }], ['Etapa final', { trava: 2, corre: 2 }]] },
  piraiba: { nome: 'Lendária', texto: 'Arrancadas longas e travadas no fundo', ...ritmo(1.7, 0.95, 0.9), etapas: [['Etapa 1 de 3', { corre: 1 }], ['Etapa 2: ela desce', { trava: 2, corre: 2 }], ['Etapa final', { corre: 1 }]] },
  pirarucu: { nome: 'Lendária', texto: 'Sobe para respirar e salta', ...ritmo(1.2, 0.95, 0.92), etapas: [['Etapa 1 de 3', { corre: 1 }], ['Etapa 2: ele sobe', { salta: 2, corre: 1 }], ['Etapa final', { salta: 2, corre: 2 }]] },
  mero: { nome: 'Lendária', texto: 'Tenta voltar para a toca', ...ritmo(1.45, 1, 0.9), etapas: [['Etapa 1 de 3', { enrosca: 2, corre: 2 }], ['Etapa 2: ele entra na toca', { trava: 3, corre: 1 }], ['Etapa final', { enrosca: 1, corre: 2 }]] },
  marlim: { nome: 'Lendária', texto: 'Dispara e salta sem parar', ...ritmo(1.6, 0.9, 0.9), etapas: [['Etapa 1 de 3', { corre: 1 }], ['Etapa 2: ele salta', { salta: 3, corre: 1 }], ['Etapa final', { salta: 2, corre: 3 }]] },
};
function ritmo(dura, pausa, recolhe) { return { dura, pausa, recolhe }; }
const JEITO = Object.fromEntries(Object.entries(DE).flatMap(([j, ids]) => ids.split(' ').map((id) => [id, JEITOS[j]])));
for (const [id, j] of Object.entries(JEITOS)) j.id = id;
export const jeitoDe = (p) => LENDARIOS[p.id] || JEITO[p.id] || JEITOS.mansa;

/** Sorteia o próximo lance. Truque nunca vem duas vezes seguidas, para dar respiro. */
export function sortearLance(jeito, etapa, anterior) {
  const pesos = Object.entries(jeito.etapas ? jeito.etapas[etapa][1] : jeito.lances), livres = pesos.filter(([l]) => l === 'corre' || l !== anterior), lista = livres.length ? livres : [['corre', 1]];
  let r = Math.random() * lista.reduce((n, [, p]) => n + p, 0);
  for (const [l, p] of lista) if ((r -= p) <= 0) return l;
  return lista[0][0];
}
/** Começa um lance. lado: para onde o peixe foge (1 direita, -1 esquerda). */
export function abrirLance(tipo, peixe, lado, assistida) {
  const folga = assistida ? 1 : 0;
  return { tipo, lado, t: 0, certo: 0, errado: 0, segurava: true,
    dura: { salta: 1.1, trava: 5 + folga * 2, enrosca: 3 - peixe.forca * 0.4 + folga * 1.2 }[tipo],
    pede: { trava: 3 + Math.round(peixe.forca) - folga, enrosca: 0.45 - folga * 0.15 }[tipo] || 0 };
}
/** Um instante do lance. Devolve 'venceu', 'perdeu' ou '' enquanto dura. */
export function passoDoLance(l, dt, { segurando, inclina }) {
  l.t += dt;
  const bateu = segurando && !l.segurava; l.segurava = segurando; l.bateu = bateu;
  if (l.tipo === 'trava') { if (bateu && ++l.certo >= l.pede) return 'venceu'; }
  else if (l.tipo === 'enrosca') { if (segurando && inclina === -l.lado) l.certo += dt; if (l.certo >= l.pede) return 'venceu'; }
  else if (l.t > 0.45 && segurando) l.errado += dt; // o tempo de reagir não conta
  if (l.t < l.dura) return '';
  return l.tipo === 'trava' || l.tipo === 'enrosca' || l.errado > 0.25 ? 'perdeu' : 'venceu';
}

// ---------- a briga inteira, sem desenho nem som: main.js mostra, ferramentas/pesca.js mede ----------
// Três atos: a primeira corrida, o cabo de guerra e a última arrancada, já perto da margem.
// Faixa dourada do arco (linha esticada, sem chegar ao vermelho): puxa bem mais. É a escolha de cada segundo.
export const BRIGA = { inicio: 0.25, ritmo: 0.6, ouro: 0.5, limite: 0.78, frouxo: 0.6, dourado: 1.55, peso: [0, 0.6, 0.55, 0.44, 0.45] };
/** rel: tamanho do exemplar na espécie, de 0 a 1. calmo: Pesca tranquila ou tutorial. */
export function abrirBriga({ peixe, kg = 1, rel = 0.5, zona, vara, linha = 0, molinete = 0, anzol = 0, dureza = 1, calmo = false, licao = true, ajuda = 0, risco }) {
  const jeito = jeitoDe(peixe), grande = peixe.raridade >= 2 || rel > 0.55;
  return { peixe, zona, vara, linha, molinete, anzol, dureza, calmo, licao, ajuda, risco, jeito, t: 0, tensao: 0.1, progresso: BRIGA.inicio, energia: 1, arranco: 0, puxada: 0, reagir: 0, lado: 1, lance: null, proxArranco: licao ? 0.3 : 2.4, proxLance: 'corre',
    etapa: 0, deslizes: 0, frouxa: 0, soltando: false, ultimo: null, primeira: licao, guarda: licao && grande, final: false,
    folego: BRIGA.peso[peixe.raridade] * (1.2 - 0.38 * rel) * (kg < 0.3 ? 1.25 : 1) };
}
/** Um instante. Devolve o que aconteceu: primeira, corre, parou, truque, venceu, perdeu, etapa, ultima, escorregou, afrouxou, pego, soltou, arrebentou, fugiu. */
export function passoDaBriga(b, dt, { segurando, inclina = 0 }) {
  const fatos = [], f = b.peixe.forca, e = b.jeito, R = BRIGA.ritmo, vigor = 0.45 + 0.55 * b.energia; b.t += dt; b.proxArranco -= dt;
  if (b.proxArranco <= 0 && b.proxLance !== 'corre') { // um truque: pede outra resposta
    b.lado = -b.lado; b.lance = abrirLance(b.proxLance, b.peixe, b.lado, b.calmo); fatos.push('truque');
    b.proxLance = 'corre'; b.proxArranco = b.lance.dura + (1.6 + Math.random() * 0.6 - f * 0.4) * e.pausa;
  } else if (b.proxArranco <= 0) {
    b.arranco = (0.7 + f * 0.9) * e.dura * vigor * (b.primeira ? 1.35 : 1); b.lado = -b.lado; fatos.push(b.primeira ? 'primeira' : 'corre'); b.primeira = false; b.final = false;
    b.proxArranco = b.arranco + (1.9 + Math.random() * 0.8 - f * 0.5) * e.pausa; b.proxLance = b.licao ? sortearLance(e, b.etapa, b.proxLance) : 'corre';
  }
  const truque = b.lance?.tipo;
  if (b.lance) {
    const fim = passoDoLance(b.lance, dt, { segurando, inclina });
    if (truque === 'trava' && b.lance.bateu) { b.tensao = Math.min(0.92, b.tensao + 0.05); fatos.push('toque'); }
    if (fim === 'venceu') { b.energia = Math.max(0, b.energia - 0.14); b.progresso = Math.min(0.99, b.progresso + 0.04); b.tensao *= 0.55; }
    if (fim === 'perdeu') { const leve = b.calmo ? 0.5 : 1; b.energia = Math.min(1, b.energia + 0.06); b.tensao = Math.min(0.66, b.tensao + 0.2 * leve); b.progresso = Math.max(0.08, b.progresso - 0.1 * leve); }
    if (fim) { fatos.push(fim); b.proxArranco = Math.min(b.proxArranco, 1.5 * e.pausa); b.ultimo = [truque, fim === 'venceu' ? 'boa' : 'errou']; b.lance = null; }
  }
  if (e.etapas && b.etapa < VIRADAS.length && b.progresso > VIRADAS[b.etapa]) { // lendário: ao chegar mais perto ele vira outro peixe
    b.etapa++; b.energia = Math.min(1, b.energia + 0.3); b.progresso -= 0.06; b.proxLance = sortearLance(e, b.etapa, ''); if (!b.lance) b.proxArranco = 1.1; fatos.push('etapa');
  }
  if (b.guarda && b.progresso > 0.84 && !b.lance) { // viu a margem: última arrancada
    b.guarda = false; b.final = true; b.energia = Math.min(1, b.energia + 0.35); b.arranco = 1.1 + f * 1.1; b.reagir = 0; b.lado = -b.lado; b.proxArranco = b.arranco + 1.8; b.proxLance = 'corre'; fatos.push('ultima');
  }
  const preso = truque === 'trava' && !!b.lance, corre = b.arranco > 0; b.arranco = Math.max(0, b.arranco - dt); if (corre && !b.arranco) fatos.push('parou');
  b.reagir = corre ? b.reagir + dt : 0; b.puxada += ((corre ? 1 : 0) - b.puxada) * (1 - Math.exp(-dt * 5));
  const pux = b.puxada, perdoa = b.calmo || (b.zona === 'raso' && b.deslizes < b.risco.escorrega), duro = b.calmo || b.zona === 'raso' ? 1 : 1 + (b.peixe.raridade - 1) * 0.2, contra = corre && inclina === -b.lado, l = b.lance;
  b.energia = Math.max(0, b.energia - R * dt * (corre ? 0.1 : 0.036) * (segurando ? 1 : 0.7) * (contra ? 2 : 1) / (0.6 + f * 0.6));
  if (segurando) {
    b.tensao += (l?.tipo === 'salta' && l.t > 0.35 ? 0.75 : l?.tipo === 'enrosca' ? 0.15 : 1) * R * dt * (0.27 + f * 0.2 + (l?.tipo === 'salta' ? 0.8 : 0) + pux * (corre && b.reagir < 0.45 ? 0.3 : 1) * (0.72 + f * 0.6) * b.vara.amortece * vigor * duro * (contra ? 0.55 : 1)) * (1 - b.ajuda) * (b.calmo ? 0.7 : 1) * b.dureza / (b.vara.resistencia * (1 + b.linha));
    if (!preso) b.progresso += R * dt * (l ? 0.6 : 1) * (0.23 - f * 0.08) * b.folego * (b.tensao > BRIGA.ouro ? BRIGA.dourado : BRIGA.frouxo + 0.3) * e.recolhe * b.vara.recolhe * (1 + b.molinete) * (f > 0.5 ? b.vara.pesado : 1) * (1 - pux) * (b.energia < 0.35 ? 1.6 : 1); // cansado, vem mais fácil
  } else {
    b.tensao -= dt * 0.6;
    if (!preso) b.progresso -= dt * (0.008 + f * 0.02 + pux * vigor * (0.055 + f * 0.05)) * (b.calmo ? 0.8 : 1); // corre e leva linha
  }
  if (pux > 0.25 || !b.licao) b.progresso = Math.max(b.progresso, b.licao ? 0.07 : 0.1); // soltar na corrida é o certo: ela sozinha não acaba com a briga
  if (l) b.tensao = Math.min(b.tensao, 0.95); // truque mal respondido aperta, mas quem arrebenta a linha é a corrida
  if (perdoa && b.tensao >= 1) { b.deslizes++; b.tensao = 0.45; b.progresso = Math.max(0.06, b.progresso - 0.2); fatos.push('escorregou'); }
  b.tensao = Math.max(0, b.tensao);
  // linha frouxa: avisa e, se ninguém reagir, o anzol solta. Enquanto ele corre, soltar é o certo e não conta.
  if (segurando) b.frouxa = Math.max(0, b.frouxa - dt * 5); else if (!corre && pux < 0.4 && !preso && l?.tipo !== 'salta') b.frouxa += dt;
  const folga = b.risco.frouxa[b.peixe.raridade] * (b.calmo ? 1.9 : 1) * (1 + b.ajuda) * (1 + b.anzol); b.soltando = b.licao && b.frouxa > folga;
  if (b.progresso >= 1) { b.progresso = 1; fatos.push('pego'); } else if (b.soltando && b.frouxa > folga + b.risco.solta) fatos.push('soltou'); else if (b.tensao >= 1) fatos.push('arrebentou'); else if (b.progresso <= 0) fatos.push('fugiu');
  return fatos;
}
