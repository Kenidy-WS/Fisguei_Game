// Itens de personalização. Preço 0 = já vem com o jogo. nivel: a partir de quando aparece à venda. exclusivo: só como prêmio.
const it = (valor, nome, preco = 0, nivel = 1) => [valor, nome, preco, nivel], premio = (valor, nome, onde) => [valor, nome, -1, 1, onde];
export const CATEGORIAS = [
  ['corpo', 'Pescador', [it('ele', 'Pescador'), it('ela', 'Pescadora')], 'Pessoa'],
  ['pele', 'Pele', [it('#ffcfa8', 'Pêssego'), it('#f3b98a', 'Mel'), it('#d99a68', 'Canela'), it('#b57748', 'Jambo'), it('#8a5636', 'Castanha'), it('#603a25', 'Café')], 'Pessoa'],
  ['cabelo', 'Cabelo', [it('curto', 'Curto'), it('longo', 'Longo'), it('chanel', 'Chanel'), it('rabo', 'Rabo de cavalo'), it('coque', 'Coque'), it('trancas', 'Tranças'), it('black', 'Black'), it('raspado', 'Raspado')], 'Pessoa'],
  ['corCabelo', 'Cor do cabelo', [it('#3d2417', 'Castanho'), it('#17120f', 'Preto'), it('#7a4522', 'Mel escuro'), it('#c98f3e', 'Loiro'), it('#a8401f', 'Ruivo'), it('#c9c6bf', 'Grisalho'), it('#2f8fb0', 'Azul-rio', 150), it('#d9609a', 'Ipê', 150)], 'Pessoa'],
  ['chapeu', 'Chapéu', [it('bone', 'Boné'), it('nenhum', 'Sem chapéu'), it('viseira', 'Viseira', 90), it('palha', 'Chapéu de palha', 160), it('bandana', 'Bandana', 180, 2), it('pescador', 'Chapéu de pescador', 240, 3), it('gorro', 'Gorro', 220, 3), it('flores', 'Coroa de flores', 380, 4), it('pantaneiro', 'Chapéu pantaneiro', 650, 5), it('capitao', 'Capitão', 1200, 8), premio('folha', 'Chapéu de folha', 'Brinde do 7º dia'), premio('natal', 'Gorro de Natal', 'Festa de Natal'), premio('junina', 'Chapéu de arraial', 'Festa junina'), premio('festa', 'Chapéu da virada', 'Ano-Novo'), premio('carnaval', 'Cartola de folião', 'Carnaval'), premio('coelho', 'Orelhas de coelho', 'Páscoa'), premio('helice', 'Boné de hélice', 'Dia das Crianças'), premio('bruxa', 'Chapéu de bruxa', 'Dia das Bruxas')], 'Roupa'],
  ['corChapeu', 'Cor do chapéu', [it('#e9663c', 'Laranja'), it('#2f7d8c', 'Azul-rio', 60), it('#c23b3b', 'Vermelho', 60), it('#3f8a45', 'Verde', 60), it('#f2b441', 'Sol', 60), it('#a9814f', 'Couro', 120, 3), it('#f3efe4', 'Areia', 120, 3), it('#2d3440', 'Noite', 150, 4), it('#e86f9d', 'Ipê rosa', 150, 4), premio('#f7d01e', 'Ipê-amarelo', 'Festa do Ipê')], 'Roupa'],
  ['camisa', 'Camisa', [it('#2f7d8c', 'Azul-rio'), it('#f3efe4', 'Areia', 80), it('#c23b3b', 'Vermelha', 80), it('#3f8a45', 'Mata', 80), it('#f2b441', 'Sol', 80), it('#6b4f9e', 'Açaí', 160, 3), it('#2d3440', 'Noite', 160, 3), it('#f3efe4|listra|#24506b', 'Marinheiro', 320, 3), it('#c23b3b|xadrez|#3a1f1a', 'Xadrez de roça', 380, 4), it('#e9b949|xadrez|#7a4a1f', 'Xadrez de sol', 380, 5), it('#1f8fa0|flor|#ffe08a', 'Florida', 480, 6), it('#3a7a4a|flor|#f7b8cf', 'Mata florida', 480, 7), it('#2d3440|listra|#e9a52b', 'Fim de tarde', 600, 9)], 'Roupa'],
  ['colete', 'Colete', [it('#d9672f', 'Laranja'), it('#6e7f45', 'Oliva', 120), it('#b9a27a', 'Caqui', 120), it('#24506b', 'Marinho', 120), it('#8a3b24', 'Couro', 260, 4), it('#e8e2d2', 'Linho', 260, 5), it('#2a2f36', 'Carvão', 320, 7)], 'Roupa'],
  ['calca', 'Calça', [it('#b9a27a', 'Caqui'), it('#3f6c9e', 'Jeans', 90), it('#4a4f3c', 'Mato', 140, 2), it('#2d3440', 'Preta', 140, 2), it('#f0e6cf', 'Areia', 180, 4), it('#7a3a2a', 'Barro', 180, 5)], 'Roupa'],
  ['acessorio', 'Acessório', [it('nenhum', 'Nenhum'), it('bigode', 'Bigode', 120), it('barba', 'Barba', 120), it('lenco', 'Lenço', 110), it('colar', 'Colar de sementes', 220, 3), it('oculos', 'Óculos escuros', 320, 4), it('mochila', 'Mochila', 420, 5), it('remo', 'Remo nas costas', 520, 6)], 'Roupa'],
  ['vara', 'Pintura da vara', [it('original', 'Original'), it('brasa', 'Brasa', 200), it('mata', 'Mata', 200), it('rio', 'Rio', 200), it('ipe', 'Ipê rosa', 300, 3), it('piranha', 'Piranha', 500, 5), it('onca', 'Onça-pintada', 900, 7), it('ouro', 'Dourado', 2000, 10)], 'Tralha'],
  ['boia', 'Boia', [it('#e8473f', 'Clássica'), it('#f2b441', 'Dourada', 90), it('#3f8a45', 'Verde', 90), it('#e86f9d', 'Rosa', 90), it('#6b4f9e', 'Roxa', 90), it('#2d3440', 'Noite', 140, 3), premio('#d8ff5a', 'Vaga-lume', 'Brinde do 4º dia'), premio('#7fe3ff', 'Gota-d’água', 'Semana da Água')], 'Tralha'],
];
export const ROUPA_PADRAO = Object.fromEntries(CATEGORIAS.map(([id, , itens]) => [id, itens[0][0]]));
export const chaveItem = (cat, valor) => `${cat}:${valor}`;
/** Conjuntos prontos: levam 25% de desconto e pagam só o que falta. */
export const CONJUNTOS = [
  { id: 'ribeirinho', nome: 'Ribeirinho', nivel: 3, pecas: { chapeu: 'palha', corChapeu: '#3f8a45', camisa: '#f3efe4', colete: '#6e7f45', calca: '#4a4f3c', acessorio: 'colar' } },
  { id: 'caicara', nome: 'Caiçara', nivel: 4, pecas: { chapeu: 'pescador', corChapeu: '#f3efe4', camisa: '#f3efe4|listra|#24506b', colete: '#24506b', calca: '#f0e6cf', acessorio: 'remo' } },
  { id: 'pantaneiro', nome: 'Pantaneiro', nivel: 5, pecas: { chapeu: 'pantaneiro', corChapeu: '#a9814f', camisa: '#c23b3b|xadrez|#3a1f1a', colete: '#8a3b24', calca: '#3f6c9e', acessorio: 'lenco' } },
  { id: 'mata', nome: 'Guardiã da mata', nivel: 7, pecas: { chapeu: 'flores', camisa: '#3a7a4a|flor|#f7b8cf', colete: '#e8e2d2', calca: '#7a3a2a', acessorio: 'mochila' } },
  { id: 'capitao', nome: 'Velho capitão', nivel: 9, pecas: { chapeu: 'capitao', camisa: '#2d3440|listra|#e9a52b', colete: '#2a2f36', calca: '#2d3440', acessorio: 'barba' } },
];
export const precoDe = (cat, valor) => CATEGORIAS.find((c) => c[0] === cat)[2].find((i) => i[0] === valor)?.[2] ?? 0;
export const faltaDo = (conj, tem) => Object.entries(conj.pecas).filter(([c, v]) => precoDe(c, v) > 0 && !tem.includes(chaveItem(c, v)));
export const custoDo = (conj, tem) => Math.round(faltaDo(conj, tem).reduce((n, [c, v]) => n + precoDe(c, v), 0) * 0.75);

// ---------- Cor trocável por peça lisa: estudo de 25/12, ainda fora da loja (docs/VISUAL.md) ----------
/** Uma tinta comprada vale para todas as peças lisas. No guarda-roupa: `tinta:#cor`. */
export const TINTAS = [['#d9672f', 'Laranja'], ['#c23b3b', 'Vermelho'], ['#8a3b24', 'Couro'], ['#f2b441', 'Sol'], ['#3f8a45', 'Mata'], ['#6e7f45', 'Oliva'], ['#2f7d8c', 'Azul-rio'], ['#7cc4a4', 'Menta'], ['#7fb4cf', 'Céu'], ['#3f6c9e', 'Jeans'], ['#24506b', 'Marinho'], ['#6b4f9e', 'Açaí'], ['#e86f9d', 'Ipê rosa'], ['#f3efe4', 'Areia'], ['#b9a27a', 'Caqui'], ['#2d3440', 'Noite']];
/** Campo da roupa que guarda a cor de cada peça lisa, ou nulo se a peça não aceita tinta (estampa, óculos, barba). */
export function campoDaTinta(cat, r) {
  if (cat === 'camisa') return r.camisa.includes('|') ? null : 'camisa';
  if (cat === 'colete' || cat === 'calca') return cat;
  if (cat === 'bota') return 'corBota';
  if (cat === 'acessorio') return ['lenco', 'mochila'].includes(r.acessorio) ? 'corAcessorio' : null;
  return cat === 'chapeu' && ['bone', 'viseira', 'palha', 'bandana', 'pescador', 'gorro', 'pantaneiro'].includes(r.chapeu) ? 'corChapeu' : null;
}
/** Tintas que o jogador já tem: as compradas e as cores de qualquer peça que já é dele. */
export const tintasDe = (guardaRoupa) => TINTAS.filter(([cor]) => guardaRoupa.some((x) => x.slice(x.indexOf(':') + 1) === cor) || CATEGORIAS.some(([c, , l]) => CORES_DE_PANO.includes(c) && l.some((i) => i[0] === cor && !i[2])));
const CORES_DE_PANO = ['corChapeu', 'camisa', 'colete', 'calca'];
