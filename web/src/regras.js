import { PEIXES, REGIOES } from './peixes.js';
import { hoje, numeroDoDia, numeroDaSemana, horaCerta, sorte } from './relogio.js';
export { hoje };

// A ordem é a gravada no progresso: varas novas entram no fim.
// barras: força, velocidade, sensibilidade (1 a 5).
export const VARAS = [
  { nome: 'Vara de bambu', preco: 0, nivel: 1, cor: '#a8823c', resistencia: 1, recolhe: 1, janela: 1, amortece: 1, pesado: 1, barras: [2, 2, 3], texto: 'Equilibrada. Boa para começar.' },
  { nome: 'Vara de fibra', preco: 600, nivel: 4, cor: '#8a3b24', resistencia: 1.25, recolhe: 1.08, janela: 1.1, amortece: 0.6, pesado: 1, barras: [3, 3, 3], texto: 'Amortece os puxões. A mais fácil de usar.' },
  { nome: 'Vara de carbono', preco: 4800, nivel: 9, cor: '#243746', resistencia: 1.75, recolhe: 1.2, janela: 0.85, amortece: 1, pesado: 1, barras: [5, 3, 2], texto: 'Para peixes grandes. Exige fisgar rápido.' },
  { nome: 'Vara de mão', preco: 200, nivel: 2, cor: '#d9b45a', resistencia: 0.85, recolhe: 1.25, janela: 1.4, amortece: 1, pesado: 0.6, barras: [1, 3, 5], texto: 'Leve e fácil de fisgar. Fraca com peixes grandes.' },
  { nome: 'Vara com carretilha', preco: 2200, nivel: 6, cor: '#2f7d8c', resistencia: 0.95, recolhe: 1.55, janela: 1, amortece: 1.15, pesado: 1, barras: [3, 5, 3], texto: 'Puxa muito rápido, mas a linha exige cuidado.' },
  // de colecionador: outra pegada, nunca mais fortes do que a carbono
  { nome: 'Bambu negro', preco: 12000, nivel: 12, cor: '#2b2622', resistencia: 1.45, recolhe: 1.2, janela: 1.15, amortece: 0.8, pesado: 1, barras: [4, 3, 4], colecao: true, texto: 'De colecionador. Bambu escuro com fios de ouro. Equilibrada.' },
  { nome: 'Rainha do rio', preco: 22000, nivel: 15, cor: '#b8860b', resistencia: 1.3, recolhe: 1.4, janela: 1.1, amortece: 0.85, pesado: 1, barras: [3, 5, 4], colecao: true, texto: 'De colecionador. Pintada em escamas de dourado. Rápida e precisa.' },
];

// ---------- tralha: cinco peças, cada uma melhora uma coisa só ----------
/** Preço e nível de jogador para chegar a cada grau (1 a 5). O grau 0 é o que todos têm. */
export const GRAUS = { preco: [0, 90, 300, 1100, 3400, 8500], nivel: [1, 2, 4, 6, 9, 12] };
export const TRALHA = [
  { id: 'linha', nome: 'Linha', icone: 'linha', faz: 'Aguenta mais força', por: 8, sinal: '+', nomes: ['Barbante', 'Náilon fino', 'Náilon grosso', 'Fluorcarbono', 'Multifilamento', 'Trançada de aço'] },
  { id: 'molinete', nome: 'Molinete', icone: 'molinete', faz: 'Recolhe mais rápido', por: 7, sinal: '+', nomes: ['Carretel de lata', 'Molinete simples', 'Com rolamento', 'Freio macio', 'De alumínio', 'De competição'] },
  { id: 'anzol', nome: 'Anzol', icone: 'anzol', faz: 'Mais tempo para fisgar e segura melhor', por: 9, sinal: '+', nomes: ['Arame dobrado', 'Anzol comum', 'Com farpa', 'Aço temperado', 'Afiado a laser', 'Garra de onça'] },
  { id: 'boia', nome: 'Boia', icone: 'boia', faz: 'O peixe chega mais cedo', por: 6, sinal: '-', nomes: ['Rolha', 'Boia de isopor', 'Boia de pena', 'Boia cevadeira', 'Boia com guizo', 'Boia de mestre'] },
  { id: 'caixa', nome: 'Caixa de iscas', icone: 'caixa', faz: 'Chance de não perder a isca', por: 9, sinal: '+', nomes: ['Lata de minhoca', 'Pote de barro', 'Bolsa de lona', 'Caixa de madeira', 'Maleta', 'Maleta de mestre'] },
];
/** Compra única: liga e desliga quando quiser. */
export const EQUIPAMENTO = [
  { id: 'polarizado', nome: 'Óculos polarizado', icone: 'oculos', preco: 650, nivel: 3, texto: 'Deixa as sombras dos peixes mais nítidas e as mostra no minimapa.' },
  { id: 'cadeira', nome: 'Cadeirinha de praia', icone: 'cadeira', preco: 380, nivel: 2, texto: 'Vai com ele para onde lançar, e ele pesca sentado. 10% a mais de XP.' },
];
/** Quanto a peça ajuda no grau dado, de 0 a 0,45. */
export const efeito = (estado, id) => ((estado.tralha?.[id] || 0) * TRALHA.find((t) => t.id === id).por) / 100;
/** Peixe de região adiantada puxa mais: é aí que a tralha faz falta. */
export const DUREZA = { lago: 0.95, jauru: 1.05, pantanal: 1.25, amazonia: 1.5, litoral: 1.75 };

export const ISCAS = {
  minhoca: { nome: 'Minhoca', preco: 0, pacote: 0, nivel: 1, texto: 'Ilimitada. Boa para bagres e peixes pequenos.' },
  massa: { nome: 'Massa', preco: 40, pacote: 5, nivel: 1, texto: 'Preferida de tilápia, carpa e piau.' },
  fruta: { nome: 'Frutinha', preco: 60, pacote: 5, nivel: 3, texto: 'Preferida de pacu e tambaqui.' },
  artificial: { nome: 'Isca artificial', preco: 300, pacote: 1, nivel: 4, dura: true, texto: 'Sem boia, para predadores. Não gasta: só se perde se a linha arrebentar.' },
  especial: { nome: 'Isca especial', preco: 140, pacote: 5, nivel: 2, texto: 'Atrai peixes raros e afasta os comuns. A boia ganha um brilho dourado.' },
};
const GOSTA = {
  massa: 'tilapia cara carpa koi curimbata tambacu carazao sairu jaraqui tainha carapeba pacupeva piau papuda viola tilapiavermelha carpacapim carpacabecuda cascudoabacaxi piavinha cascudochinelo cioba cacao',
  fruta: 'pacu tambaqui piavucu piraputanga matrinxa pacuborracha piapara saua lambari piracanjuba pirapitinga patinga tambatinga piaucatingudo pacuprata aracu jatuarana',
  artificial: 'blackbass traira dourado tucunare robalo anchova xareu bicuda cachorra saicanga aruana piranha pirarucu garoupa jeju tucunareazul joaninha pirambeba borboleta piranhapreta apapa cachorralarga trairao espada cavala douradomar camurupim olhodeboi atum marlim cachorrafacao tucunarepaca badejo sororoca agulhaovela',
};
/** A isca que cada peixe prefere. */
export const iscaDe = (p) => Object.keys(GOSTA).find((i) => GOSTA[i].split(' ').includes(p.id)) || 'minhoca';

/** Os três tipos de artificial (28/12): o estoque é um só, cada tipo tem seu jeito de recolher e seus peixes. */
export const MODELOS = {
  stick: { nome: 'Stick', tecnica: 'toques', preco: 600, nivel: 6 },
  popper: { nome: 'Popper', tecnica: 'pausado', preco: 300, nivel: 4 },
  sapo: { nome: 'Sapinho', tecnica: 'continuo', preco: 450, nivel: 5 },
};
const PEGA = {
  stick: 'dourado robalo bicuda cachorra cachorralarga saicanga apapa pirarucu joaninha espada cavala camurupim cachorrafacao sororoca agulhaovela',
  sapo: 'traira trairao jeju blackbass aruana piranha piranhapreta pirambeba',
};
/** O tipo de artificial que o predador prefere; quem não está nas listas é do popper. */
export const modeloDe = (p) => Object.keys(PEGA).find((m) => PEGA[m].split(' ').includes(p.id)) || 'popper';

/** Risco da briga. As chances da mordida estão em isca.js. A Pesca tranquila (campo "assistida") só alivia, não tira conteúdo. */
export const RISCO = {
  escorrega: 2, // no raso, a linha escorrega estas vezes antes de arrebentar
  fundo: 1.25, // prêmio da água funda
  frouxa: [0, 3.4, 3, 2.6, 2.2], solta: 2.2, // segundos de linha frouxa, por raridade, até avisar; e do aviso até escapar
};
/** Até o nível 4 é uma reta; depois a subida fica mais longa (0.22.0, aprovado em 26/12). */
// ritmo do beta (27/12): a primeira subida não muda e a curva aperta aos poucos
const APERTO = (nivel) => (nivel === 1 ? 1 : nivel < 4 ? 1.25 : nivel < 7 ? 1.6 : 2);
export const xpNecessario = (nivel) => Math.round((120 + 420 * (nivel - 1) + 85 * Math.max(0, nivel - 4) ** 2) * APERTO(nivel));
/** Moedas de um peixe, antes dos bônus do momento. */
export const valorDe = (p, kg) => Math.round(0.75 * (5.8 + p.raridade ** 2 * 6.6) * (1 + (kg - p.min) / (p.max - p.min)));
export const porteDe = (p, kg) => { const k = (kg - p.min) / (p.max - p.min); return k >= 0.72 ? 2 : k >= 0.32 ? 1 : 0; };
export const PORTE = ['Pequeno', 'Bom', 'Troféu'];

// ---------- maestria: cada espécie tem bronze, prata e ouro. Sai do álbum, sem campo novo ----------
/** Capturas para bronze, prata e ouro, por raridade. O ouro pede também um troféu da espécie. */
export const METAS_MAESTRIA = [0, [5, 20, 50], [4, 14, 35], [3, 9, 20], [2, 5, 10]];
export const PREMIO_MAESTRIA = [{ moedas: 40, xp: 30 }, { moedas: 120, xp: 90 }, { moedas: 300, xp: 250 }];
export function maestriaDe(p, reg) { if (!reg) return 0; const [a, b, c] = METAS_MAESTRIA[p.raridade]; return reg.qtd < a ? 0 : reg.qtd < b ? 1 : reg.qtd < c || !reg.trofeu ? 2 : 3; }
/** Quantas espécies já chegaram a cada grau: [bronze ou mais, prata ou mais, ouro]. */
export function maestrias(estado, regiao) { const n = [0, 0, 0]; for (const p of PEIXES) if (!regiao || p.regiao === regiao) { const g = maestriaDe(p, estado.album[p.id]); for (let i = 0; i < g; i++) n[i]++; } return n; }

export function peixeDoDia(nivel, regiao) {
  // lendário nunca: é raro demais para um dia só
  const ok = PEIXES.filter((p) => !p.ponto && p.regiao === regiao && p.raridade < 4 && p.nivel <= Math.max(nivel, REGIOES.find((r) => r.id === regiao).nivel));
  return ok[numeroDoDia() % ok.length];
}

// ---------- clima e eventos ----------
export const CLIMA = {
  limpo: { nome: 'Tempo bom', icone: 'sol', texto: 'Condições normais de pesca.' },
  chuva: { nome: 'Chuva', icone: 'chuva', texto: 'Os peixes mordem mais rápido e há mais bagres.' },
  neblina: { nome: 'Neblina', icone: 'neblina', texto: 'Peixes grandes aparecem mais.' },
};
/** Muda a cada 3 horas, em cada região. Neblina só de manhã cedo ou à noite. */
export function climaDe(regiao, h = horaCerta(), dia = hoje()) {
  const r = sorte(`clima ${dia} ${Math.floor(h / 3)} ${regiao}`);
  if ((h < 9 || h >= 21) && r > 0.74) return 'neblina';
  return r < { lago: 0.16, jauru: 0.18, pantanal: 0.2, amazonia: 0.34, litoral: 0.16 }[regiao] ? 'chuva' : 'limpo';
}
/** Lua cheia de verdade (margem de um dia e meio). */
export const luaCheia = () => { const c = (((Date.now() / 864e5 - 10962.76) % 29.530588) + 29.530588) % 29.530588; return Math.abs(c - 14.765) < 1.6; };

const FAMILIA = {
  couro: ['Semana do Couro', 'Bagres e outros peixes de couro', (p) => p.arte.bigode && !['carpa', 'koi'].includes(p.id)],
  saltador: ['Semana dos Saltadores', 'Peixes que saltam', (p) => p.estilo === 'saltador'],
  gigantes: ['Semana dos Gigantes', 'Espécies que passam de 10 kg', (p) => p.max >= 10],
  beira: ['Semana da Água Rasa', 'Peixes de água rasa', (p) => p.zona === 'raso'],
  noite: ['Semana Noturna', 'Peixes noturnos', (p) => p.noturno || p.horas[0] >= 17],
};
/** Páscoa do ano (regra do calendário gregoriano). Carnaval é contado a partir dela. */
export function pascoa(a) { const c = Math.floor(a / 100), g = a % 19, k = Math.floor((c - 17) / 25), h0 = (c - Math.floor(c / 4) - Math.floor((c - k) / 3) + 19 * g + 15) % 30, h = h0 - Math.floor(h0 / 28) * (1 - Math.floor(29 / (h0 + 1)) * Math.floor((21 - g) / 11)), l = h - ((a + Math.floor(a / 4) + h + 2 - c + Math.floor(c / 4)) % 7), m = 3 + Math.floor((l + 40) / 44); return new Date(Date.UTC(a, m - 1, l + 28 - 31 * Math.floor(m / 4))); }
const aPartirDaPascoa = (dias) => (a) => { const d = new Date(pascoa(a).getTime() + dias * 864e5); return (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
/** Festas do ano: chegam sozinhas pela data do aparelho, enfeitam o mapa inteiro e dão uma peça que só existe nelas. A primeira da lista que servir é a que vale. */
export const FESTAS = [
  { id: 'natal', nome: 'Natal na Beira do Rio', de: 1201, ate: 1227, brinde: ['chapeu', 'natal', 'Gorro de Natal'], texto: 'Decoração de Natal em todo o mapa. Peixes vermelhos e dourados valem o dobro.', vale: (p) => ['dourado', 'piraputanga', 'piranha', 'saua', 'tambacu', 'tilapia', 'koi', 'pirarara', 'matrinxa', 'tucunare', 'garoupa', 'pacupeva', 'carazao', 'pargo', 'piracanjuba', 'douradabagre', 'pirapitinga'].includes(p.id) },
  { id: 'anonovo', nome: 'Virada na Beira do Rio', de: 1228, ate: 108, brinde: ['chapeu', 'festa', 'Chapéu da virada'], texto: 'Fogos à noite e balões pelo mapa. Peixes de escama valem o dobro.', vale: (p) => !p.arte.bigode },
  { id: 'carnaval', nome: 'Bloco do Anzol', de: aPartirDaPascoa(-58), ate: aPartirDaPascoa(-46), brinde: ['chapeu', 'carnaval', 'Cartola de folião'], texto: 'Confete e sombrinhas pelo mapa. Peixes que saltam valem o dobro.', vale: (p) => p.estilo === 'saltador' || p.estilo === 'arisco' },
  { id: 'pascoa', nome: 'Páscoa no Rancho', de: aPartirDaPascoa(-16), ate: aPartirDaPascoa(1), brinde: ['chapeu', 'coelho', 'Orelhas de coelho'], texto: 'Coelhos e ovos espalhados pelo mapa. Peixes de água rasa valem o dobro.', vale: (p) => p.zona === 'raso' },
  { id: 'aguas', nome: 'Semana da Água', de: 318, ate: 326, brinde: ['boia', '#7fe3ff', 'Boia gota-d’água'], texto: 'Cada objeto retirado do rio vale o triplo.', vale: () => false },
  { id: 'junina', nome: 'Arraial do Pescador', de: 601, ate: 705, brinde: ['chapeu', 'junina', 'Chapéu de arraial'], texto: 'Fogueira e bandeirinhas pelo mapa. Peixes pegos com massa valem o dobro.', vale: (p, isca) => isca === 'massa' },
  { id: 'ipe', nome: 'Festa do Ipê', de: 901, ate: 930, brinde: ['chapeu', 'ipe', 'Coroa de ipê'], texto: 'Ipês floridos por todo o mapa. Peixes de escama valem o dobro.', vale: (p) => !p.arte.bigode },
  { id: 'criancas', nome: 'Semana da Criançada', de: 1003, ate: 1013, brinde: ['chapeu', 'helice', 'Boné de hélice'], texto: 'Pipas e cata-ventos pelo mapa. Peixes pequenos valem o dobro.', vale: (p) => p.max < 3 },
  { id: 'halloween', nome: 'Noite das Bruxas', de: 1017, ate: 1102, brinde: ['chapeu', 'bruxa', 'Chapéu de bruxa'], texto: 'Abóboras e fantasmas pelo mapa. Bagres e peixes noturnos valem o dobro.', vale: (p) => p.arte.bigode || p.noturno },
];
export const diaDaFesta = (v, ano) => (typeof v === 'function' ? v(ano) : v);
export function eventoDeHoje() {
  const [ano, m, d] = hoje().split('-').map(Number), n = m * 100 + d, dia = (v) => diaDaFesta(v, ano);
  for (const f of FESTAS) { const de = dia(f.de), ate = dia(f.ate), vira = de > ate; if (vira ? n >= de || n <= ate : n >= de && n <= ate) return { ...f, de, ate, festa: true, chave: `${f.id}-${vira && n <= ate ? ano - 1 : ano}` }; }
  const ids = Object.keys(FAMILIA), id = ids[numeroDaSemana() % ids.length], [nome, texto, vale] = FAMILIA[id];
  return { id, nome, texto: `${texto} valem 50% a mais.`, vale, chave: `${id}-${numeroDaSemana()}` };
}

export const META_EVENTO = 15;
/** Prêmio do evento pela chave guardada no progresso: serve também para o evento que já passou. */
export function premioDoEvento(chave) {
  const f = FESTAS.find((q) => new RegExp(`^${q.id}-\\d+$`).test(chave)), item = f?.brinde;
  return item ? { moedas: 300, item } : { moedas: f ? 300 : 200, isca: 'especial', qtd: 3 };
}
export const VAGAS = [0, 0, 0, 0, 200, 350, 600, 1000, 1600]; // preço da 4ª à 8ª vaga do viveiro

// ---------- missões ----------
/* n: quantidade; conta(e): este acontecimento vale? pode(ctx): dá para cumprir com o que o jogador tem? */
const P = (f = () => true) => (e) => e.tipo === 'peixe' && f(e);
export const MISSOES = {
  qualquer: { n: 6, grau: 1, texto: 'Pesque 6 peixes', conta: P() },
  raso: { n: 4, grau: 1, texto: 'Pesque 4 peixes na água rasa', conta: P((e) => e.zona === 'raso') },
  massa: { n: 3, grau: 1, texto: 'Pesque 3 peixes usando massa', conta: P((e) => e.isca === 'massa') },
  minhoca: { n: 5, grau: 1, texto: 'Pesque 5 peixes com minhoca', conta: P((e) => e.isca === 'minhoca') },
  especies: { n: 3, grau: 1, texto: 'Pesque 3 espécies diferentes', conta: P(), unico: (e) => e.p.id },
  bons: { n: 3, grau: 1, texto: 'Pesque 3 peixes de porte bom ou troféu', conta: P((e) => e.porte >= 1) },
  andar: { n: 2, grau: 1, texto: 'Pesque em 2 lugares longe do trapiche', conta: P((e) => e.longe), unico: (e) => e.lugar },
  fundo: { n: 3, grau: 2, texto: 'Pesque 3 peixes na água funda', conta: P((e) => e.zona === 'fundo') },
  especie: { n: 1, grau: 2, alvo: true, conta: (e, m) => e.tipo === 'peixe' && e.p.id === m.alvo },
  perfeitos: { n: 3, grau: 2, texto: 'Faça 3 lançamentos perfeitos', conta: (e) => e.tipo === 'perfeito', pode: (c) => c.nivel >= 2 },
  cardume: { n: 2, grau: 2, texto: 'Pesque 2 peixes no cardume', conta: P((e) => e.cardume) },
  achado: { n: 1, grau: 2, texto: 'Encontre um objeto na água', conta: (e) => e.tipo === 'achado' },
  incomuns: { n: 3, grau: 2, texto: 'Pesque 3 peixes incomuns ou melhores', conta: P((e) => e.p.raridade >= 2) },
  seguidos: { n: 4, grau: 2, texto: 'Pesque 4 peixes seguidos, sem perder nenhum', conta: P(), zera: (e) => e.tipo === 'fugiu' },
  hora: { n: 2, grau: 2, texto: 'Pesque 2 peixes no horário preferido', conta: P((e) => e.naHora) },
  iscacerta: { n: 3, grau: 2, texto: 'Pesque 3 peixes com a isca preferida', conta: P((e) => e.iscaCerta) },
  sombrona: { n: 2, grau: 2, texto: 'Pesque 2 peixes em sombras grandes', conta: P((e) => e.sombra === 2) },
  trofeu: { n: 1, grau: 3, texto: 'Pesque um troféu', conta: P((e) => e.porte === 2) },
  raro: { n: 1, grau: 3, texto: 'Pesque um peixe raro ou lendário', conta: P((e) => e.p.raridade >= 3), pode: (c) => c.nivel >= 4 },
  quilos: { n: 20, grau: 3, texto: 'Junte 20 kg de peixe', conta: P(), quanto: (e) => e.kg, pode: (c) => c.nivel >= 3 },
  viagem: { n: 2, grau: 3, texto: 'Pesque em 2 regiões', conta: P(), unico: (e) => e.regiao, pode: (c) => c.nivel >= 2 },
  recorde: { n: 1, grau: 3, texto: 'Bata um recorde pessoal', conta: P((e) => e.recorde), pode: (c) => c.especies >= 4 },
  evento: { n: 4, grau: 3, texto: 'Pesque 4 peixes do evento', conta: P((e) => e.doEvento), pode: (c) => c.evento },
};
const PREMIO = [0, 30, 50, 90];
export const SEMANAIS = {
  s40: { n: 40, texto: 'Pesque 40 peixes', conta: P() }, sfundo: { n: 18, texto: 'Pesque 18 peixes na água funda', conta: P((e) => e.zona === 'fundo') },
  sespecies: { n: 14, texto: 'Pesque 14 espécies diferentes', conta: P(), unico: (e) => e.p.id }, strofeu: { n: 6, texto: 'Pesque 6 troféus', conta: P((e) => e.porte === 2) },
  sincomum: { n: 20, texto: 'Pesque 20 peixes incomuns ou melhores', conta: P((e) => e.p.raridade >= 2) }, sperfeito: { n: 15, texto: 'Faça 15 lançamentos perfeitos', conta: (e) => e.tipo === 'perfeito' },
};
export const PREMIO_SEMANAL = { moedas: 350, isca: 'especial', qtd: 5 };
/** Três por dia, uma de cada grau, sempre possíveis com o que o jogador já abriu. */
export function missoesDoDia(nivel, estado = {}) {
  const aberta = REGIOES.filter((r) => r.nivel <= nivel).at(-1), alvo = peixeDoDia(nivel, aberta.id), ev = eventoDeHoje();
  const abertos = PEIXES.filter((p) => p.nivel <= nivel), ctx = { nivel, especies: Object.keys(estado.album || {}).length, evento: abertos.filter((p) => p.raridade < 3 && ev.vale(p, 'massa')).length >= 2 };
  const ontem = (estado.missoes?.lista || []).map((m) => m.tipo);
  const lista = [1, 2, 3].map((g) => {
    const ok = Object.keys(MISSOES).filter((k) => MISSOES[k].grau === g && !ontem.includes(k) && (!MISSOES[k].pode || MISSOES[k].pode(ctx)));
    const tipo = ok[Math.floor(sorte(`missao ${hoje()} ${g}`) * ok.length)] || 'qualquer', m = MISSOES[tipo];
    return { tipo, ...(m.alvo ? { alvo: alvo.id, texto: `Pesque ${alvo.nome} (${aberta.nome})` } : { texto: m.texto }), total: m.n, feito: 0, premio: PREMIO[g] + Math.min(60, nivel * 4), pago: false };
  });
  return { dia: hoje(), lista };
}
export function missaoDaSemana() {
  const k = Object.keys(SEMANAIS), tipo = k[Math.floor(sorte(`semana ${numeroDaSemana()}`) * k.length)];
  return { semana: numeroDaSemana(), tipo, texto: SEMANAIS[tipo].texto, total: SEMANAIS[tipo].n, feito: 0, pago: false };
}

// ---------- brindes dos 7 primeiros dias e carimbo da semana ----------
export const BRINDES = [
  { moedas: 50, texto: '50 moedas', icone: 'moeda' }, { isca: 'massa', qtd: 3, texto: '3 massas', icone: 'massa' }, { moedas: 100, texto: '100 moedas', icone: 'moeda' },
  { item: ['boia', '#d8ff5a'], texto: 'Boia vaga-lume', icone: 'boia', raro: true }, { isca: 'especial', qtd: 2, texto: '2 iscas especiais', icone: 'especial' }, { moedas: 150, texto: '150 moedas', icone: 'moeda' },
  { item: ['chapeu', 'folha'], texto: 'Chapéu de folha', icone: 'folha', raro: true },
];
export const CARIMBO = { dias: 5, moedas: 200, isca: 'especial', qtd: 3 };

// ---------- conquistas ----------
/* conta(e, album): número atual; metas: bronze, prata e ouro. Tudo sai do progresso já gravado. */
const A = (est) => Object.entries(est.album), PX = Object.fromEntries(PEIXES.map((p) => [p.id, p]));
export const CONQUISTAS = [
  { g: 'Coleção', id: 'especies', nome: 'Colecionador', texto: 'Espécies no álbum', metas: [10, 45, PEIXES.length], conta: (e) => A(e).length },
  { g: 'Coleção', id: 'regioes', nome: 'Explorador', texto: 'Regiões completas', metas: [1, 3, 5], conta: (e) => e.premios.length },
  { g: 'Coleção', id: 'raros', nome: 'Caçador de raros', texto: 'Espécies raras ou lendárias', metas: [2, 10, 28], conta: (e) => A(e).filter(([k]) => PX[k]?.raridade >= 3).length },
  { g: 'Coleção', id: 'lendas', nome: 'Lendário', texto: 'Espécies lendárias', metas: [1, 3, 7], conta: (e) => A(e).filter(([k]) => PX[k]?.raridade === 4).length },
  { g: 'Coleção', id: 'dourados', nome: 'Dourados', texto: 'Exemplares dourados', metas: [1, 6, 20], conta: (e) => A(e).filter(([, r]) => r.dourado).length },
  { g: 'Coleção', id: 'maestria', nome: 'Especialista', texto: 'Graus de maestria nos peixes', metas: [10, 60, 150], conta: (e) => maestrias(e).reduce((a, b) => a + b, 0) },
  { g: 'Coleção', id: 'trofeus', nome: 'Sala de troféus', texto: 'Espécies com troféu', metas: [3, 15, 40], conta: (e) => A(e).filter(([, r]) => r.trofeu).length },
  { g: 'Habilidade', id: 'perfeitos', nome: 'Pontaria', texto: 'Lançamentos perfeitos', metas: [10, 60, 250], conta: (e) => e.conta.perfeitos },
  { g: 'Habilidade', id: 'seguidos', nome: 'Mão firme', texto: 'Peixes seguidos sem perder', metas: [8, 20, 50], conta: (e) => e.conta.melhorSerie || 0 },
  { g: 'Habilidade', id: 'fundo', nome: 'Água funda', texto: 'Peixes pescados no fundo', metas: [15, 80, 300], conta: (e) => e.conta.fundo || 0 },
  { g: 'Habilidade', id: 'maior', nome: 'Peso pesado', texto: 'Maior peixe, em kg', metas: [10, 40, 120], conta: (e) => Math.floor(Math.max(0, ...A(e).map(([, r]) => r.recorde))) },
  { g: 'Habilidade', id: 'isca', nome: 'Isca certa', texto: 'Peixes com a isca preferida', metas: [15, 80, 300], conta: (e) => e.conta.iscaCerta || 0 },
  { g: 'Habilidade', id: 'torneio', nome: 'Pódio', texto: 'Medalhas no torneio semanal', metas: [1, 4, 12], conta: (e) => e.conta.podios || 0 },
  { g: 'Exploração', id: 'abertas', nome: 'Pé na estrada', texto: 'Regiões abertas', metas: [2, 4, 5], conta: (e) => REGIOES.filter((r) => r.nivel <= e.nivel).length },
  { g: 'Exploração', id: 'passos', nome: 'Sola gasta', texto: 'Metros andados', metas: [500, 4000, 20000], conta: (e) => Math.floor(e.conta.metros || 0) },
  { g: 'Exploração', id: 'achados', nome: 'Rio limpo', texto: 'Coisas tiradas da água', metas: [5, 40, 150], conta: (e) => Object.values(e.achados).reduce((a, b) => a + b, 0) },
  { g: 'Exploração', id: 'chuva', nome: 'Debaixo de chuva', texto: 'Peixes pescados na chuva', metas: [5, 40, 150], conta: (e) => e.conta.chuva || 0 },
  { g: 'Exploração', id: 'noite', nome: 'Coruja', texto: 'Peixes pescados à noite', metas: [10, 60, 250], conta: (e) => e.conta.noite || 0 },
  { g: 'Dedicação', id: 'total', nome: 'Mão na linha', texto: 'Peixes pescados', metas: [25, 250, 1500], conta: (e) => e.total },
  { g: 'Dedicação', id: 'dias', nome: 'Todo santo dia', texto: 'Dias de pescaria', metas: [3, 15, 60], conta: (e) => e.conta.dias },
  { g: 'Dedicação', id: 'missoes', nome: 'Palavra cumprida', texto: 'Missões cumpridas', metas: [5, 40, 200], conta: (e) => e.conta.missoes || 0 },
  { g: 'Dedicação', id: 'nivel', nome: 'Mestre do anzol', texto: 'Nível de pescador', metas: [5, 12, 25], conta: (e) => e.nivel },
  { g: 'Dedicação', id: 'tralha', nome: 'Tralha de respeito', texto: 'Melhorias na tralha', metas: [3, 12, 25], conta: (e) => Object.values(e.tralha || {}).reduce((a, b) => a + b, 0) },
];
export const MEDALHA = ['Bronze', 'Prata', 'Ouro'], PREMIO_MEDALHA = [60, 200, 600];
export const grauDe = (c, estado) => c.metas.filter((m) => c.conta(estado) >= m).length;
/** Molduras do retrato, liberadas pelo total de medalhas (ou por um feito). */
export const MOLDURAS = [
  { id: 'madeira', nome: 'Madeira', cor: ['#9a6238', '#5b3820'], pede: 0 }, { id: 'corda', nome: 'Corda', cor: ['#e3c58a', '#a57d42'], pede: 5 }, { id: 'agua', nome: 'Rio', cor: ['#4cc0c6', '#1a6a7c'], pede: 12 },
  { id: 'mata', nome: 'Mata', cor: ['#8cc653', '#3f6e25'], pede: 20 }, { id: 'prata', nome: 'Prata', cor: ['#eef3f4', '#8fa0a8'], pede: 32 }, { id: 'ouro', nome: 'Ouro', cor: ['#ffd95c', '#b4780f'], pede: 48 },
  // por maestria: tantas espécies em ouro
  { id: 'armazem', nome: 'Armazém', cor: ['#f28a4c', '#8f3a1c'], encomendas: 1 }, { id: 'escama', nome: 'Escama', cor: ['#ffb347', '#8f3f12'], ouros: 3 }, { id: 'noite', nome: 'Noite no rio', cor: ['#5d7bd6', '#1a2350'], ouros: 12 }, { id: 'onca', nome: 'Onça', cor: ['#f0b65a', '#3a2010'], ouros: 30 },
];
export const temMoldura = (m, estado, medalhas) => (m.encomendas ? (estado.conta?.grandes || 0) >= m.encomendas : m.ouros ? maestrias(estado)[2] >= m.ouros : medalhas >= m.pede);
/** Títulos que se ganham pela maestria. Quem não escolhe nenhum mostra o do nível. */
export const TITULOS_MAESTRIA = [
  ...REGIOES.map((r) => ({ id: r.id, nome: { lago: 'Mestre do Lago', jauru: 'Mestre do Jauru', pantanal: 'Mestre do Pantanal', amazonia: 'Mestre da Amazônia', litoral: 'Mestre do Litoral' }[r.id], pede: `Prata em todos os peixes: ${r.nome}`, tem: (e) => maestrias(e, r.id)[1] >= PEIXES.filter((p) => p.regiao === r.id).length })),
  { id: 'ouro5', nome: 'Mão de ouro', pede: 'Ouro em 5 espécies', tem: (e) => maestrias(e)[2] >= 5 }, { id: 'ouro20', nome: 'Domador de rios', pede: 'Ouro em 20 espécies', tem: (e) => maestrias(e)[2] >= 20 }, { id: 'todos', nome: 'Grande mestre', pede: 'Ouro em todas as espécies', tem: (e) => maestrias(e)[2] >= PEIXES.length },
];

// ---------- torneio da semana: marcas de peso (sem jogadores inventados; com nomes reais só quando o servidor conduzir) ----------
export const MARCAS_TORNEIO = [{ nome: 'Ouro', parte: 0.76 }, { nome: 'Prata', parte: 0.58 }, { nome: 'Bronze', parte: 0.4 }];
export const PREMIO_TORNEIO = [500, 300, 180, 40]; // ouro, prata, bronze e participação
/** O torneio abre ao alcançar o terceiro mapa. O sorteio da semana é entre os três primeiros, o mesmo para todos (27/12). */
export const MAPAS_TORNEIO = REGIOES.slice(0, 3);
export const ENTRADA_TORNEIO = MAPAS_TORNEIO.at(-1);
/** Maior peixe da semana, numa região só. As marcas cabem no que o jogador já alcança. */
export function torneio(estado) {
  const s = numeroDaSemana(), r = MAPAS_TORNEIO[Math.floor(sorte(`torneio ${s}`) * MAPAS_TORNEIO.length)];
  const niv = Math.max(ENTRADA_TORNEIO.nivel, estado.torneio?.semana === s ? estado.torneio.nivel : estado.nivel);
  const teto = Math.max(...PEIXES.filter((p) => !p.ponto && p.regiao === r.id && p.raridade < 4 && p.nivel <= niv).map((p) => p.max));
  return { semana: s, regiao: r, liberado: estado.nivel >= ENTRADA_TORNEIO.nivel, marcas: MARCAS_TORNEIO.map((m) => ({ nome: m.nome, kg: +(teto * m.parte).toFixed(2) })), nivel: niv };
}
/** 1 ouro, 2 prata, 3 bronze, 4 participou, 0 ainda não pescou. */
export function lugarPorPeso(T, kg) { if (!kg) return 0; const i = T.marcas.findIndex((m) => kg >= m.kg); return i < 0 ? 4 : i + 1; }

/** O estoque da artificial é por tipo (28/12). O estoque antigo, um só, vira popper. */
export function migrarIscas(iscas) { if (iscas && 'artificial' in iscas) { if (iscas.artificial > 0) iscas.popper = (iscas.popper || 0) + iscas.artificial; delete iscas.artificial; } return iscas; }
/** Quantas o jogador tem da isca em uso; na artificial, do tipo escolhido. */
export const estoque = (estado, id = estado.isca, modelo = estado.modelo) => estado.iscas[id === 'artificial' ? modelo : id] || 0;
