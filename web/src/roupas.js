// Itens de personalização. Preço 0 = já vem com o jogo. nivel: a partir de quando aparece à venda. exclusivo: só como prêmio.
const it = (valor, nome, preco = 0, nivel = 1) => [valor, nome, preco, nivel], premio = (valor, nome, onde) => [valor, nome, -1, 1, onde];
export const CATEGORIAS = [
  ['corpo', 'Pescador', [it('ele', 'Pescador'), it('ela', 'Pescadora')], 'Pessoa'],
  ['pele', 'Pele', [it('#ffcfa8', 'Pêssego'), it('#f3b98a', 'Mel'), it('#d99a68', 'Canela'), it('#b57748', 'Jambo'), it('#8a5636', 'Castanha'), it('#603a25', 'Café')], 'Pessoa'],
  ['cabelo', 'Cabelo', [it('curto', 'Curto'), it('longo', 'Longo'), it('chanel', 'Chanel'), it('rabo', 'Rabo de cavalo'), it('coque', 'Coque'), it('trancas', 'Tranças'), it('black', 'Black'), it('raspado', 'Raspado')], 'Pessoa'],
  ['corCabelo', 'Cor do cabelo', [it('#3d2417', 'Castanho'), it('#17120f', 'Preto'), it('#7a4522', 'Mel escuro'), it('#c98f3e', 'Loiro'), it('#a8401f', 'Ruivo'), it('#c9c6bf', 'Grisalho'), it('#2f8fb0', 'Azul-rio'), it('#d9609a', 'Ipê')], 'Pessoa'],
  // 28/12: a barba cheia e o lenço vêm com o personagem; a loja vende os outros estilos
  ['barba', 'Barba', [it('cheia', 'Cheia'), it('nenhuma', 'Sem barba'), it('cavanhaque', 'Cavanhaque', 150), it('bigode', 'Bigode', 120)], 'Pessoa'],
  ['traje', 'Roupas', [it('original', 'Original'), it('ribeirinho', 'Ribeirinho', 320, 2), it('sol', 'Dia de sol', 380, 3), it('caicara', 'Caiçara', 520, 4), it('pantaneiro', 'Pantaneiro', 680, 5), it('roca', 'Da roça', 700, 5), it('mare', 'Maré alta', 760, 6), it('mata', 'Guardião da mata', 900, 7), it('acai', 'Açaí', 1000, 8), it('capitao', 'Velho capitão', 1300, 9), it('coral', 'Coral', 3500, 10), it('lua', 'Lua cheia', 5000, 11), it('arara', 'Arara', 7500, 12), it('ouropreto', 'Ouro do rio', 11000, 14), it('rei', 'Rei do rio', 18000, 16)], 'Roupa'],
  ['chapeu', 'Chapéus', [it('bone', 'Boné'), it('nenhum', 'Sem chapéu'), it('viseira', 'Viseira', 90), it('palha', 'Chapéu de palha', 160), it('bandana', 'Bandana', 180, 2), it('pescador', 'Chapéu de pescador', 240, 3), it('gorro', 'Gorro', 220, 3), it('flores', 'Coroa de flores', 380, 4), it('pantaneiro', 'Chapéu pantaneiro', 650, 5), it('capitao', 'Capitão', 1200, 8), premio('folha', 'Chapéu de folha', 'Brinde do 7º dia'), premio('natal', 'Gorro de Natal', 'Festa de Natal'), premio('junina', 'Chapéu de arraial', 'Festa junina'), premio('festa', 'Chapéu da virada', 'Ano-Novo'), premio('carnaval', 'Cartola de folião', 'Carnaval'), premio('coelho', 'Orelhas de coelho', 'Páscoa'), premio('helice', 'Boné de hélice', 'Dia das Crianças'), premio('bruxa', 'Chapéu de bruxa', 'Dia das Bruxas'), premio('ipe', 'Coroa de ipê', 'Festa do Ipê')], 'Roupa'],
  ['corChapeu', 'Cor do chapéu', [it('propria', 'Original'), it('#e9663c', 'Laranja'), it('#2f7d8c', 'Azul-rio', 60), it('#c23b3b', 'Vermelho', 60), it('#3f8a45', 'Verde', 60), it('#f2b441', 'Sol', 60), it('#a9814f', 'Couro', 120, 3), it('#f3efe4', 'Areia', 120, 3), it('#2d3440', 'Noite', 150, 4), it('#e86f9d', 'Ipê rosa', 150, 4), premio('#f7d01e', 'Ipê-amarelo', 'Festa do Ipê')], 'Roupa'],
  ['acessorio', 'Acessórios', [it('nenhum', 'Nenhum'), it('colar', 'Colar de sementes', 220, 3), it('oculos', 'Óculos escuros', 320, 4), it('mochila', 'Mochila', 420, 5), it('remo', 'Remo nas costas', 520, 6)], 'Roupa'],
  ['vara', 'Pintura da vara', [it('original', 'Original'), it('brasa', 'Brasa', 200), it('mata', 'Mata', 200), it('rio', 'Rio', 200), it('ipe', 'Ipê rosa', 300, 3), it('piranha', 'Piranha', 500, 5), it('onca', 'Onça-pintada', 900, 7), it('ouro', 'Dourado', 2000, 10), it('vitoria', 'Vitória-régia', 4500, 11), it('aurora', 'Aurora', 8000, 13), it('lenda', 'Lenda do rio', 14000, 15)], 'Pesca'],
  ['boia', 'Boia', [it('#e8473f', 'Clássica'), it('#f2b441', 'Dourada', 90), it('#3f8a45', 'Verde', 90), it('#e86f9d', 'Rosa', 90), it('#6b4f9e', 'Roxa', 90), it('#2d3440', 'Noite', 140, 3), premio('#d8ff5a', 'Vaga-lume', 'Brinde do 4º dia'), premio('#7fe3ff', 'Gota-d’água', 'Semana da Água')], 'Pesca'],
];
/** Cada roupa é um conjunto de camisa, colete e calça, com cores fixas: outra cor é outra roupa (decisão do Kenidy, 25/12). */
export const TRAJES = {
  original: ['#2f7d8c', '#d9672f', '#b9a27a'], ribeirinho: ['#f3efe4', '#6e7f45', '#4a4f3c'], sol: ['#f2b441', '#e8e2d2', '#3f6c9e'], caicara: ['#f3efe4|listra|#24506b', '#24506b', '#f0e6cf'], pantaneiro: ['#c23b3b|xadrez|#3a1f1a', '#8a3b24', '#3f6c9e'],
  roca: ['#e9b949|xadrez|#7a4a1f', '#b9a27a', '#4a4f3c'], mare: ['#1f8fa0|flor|#ffe08a', '#e8e2d2', '#f0e6cf'], mata: ['#3a7a4a|flor|#f7b8cf', '#e8e2d2', '#7a3a2a'], acai: ['#6b4f9e', '#2a2f36', '#2d3440'], capitao: ['#2d3440|listra|#e9a52b', '#2a2f36', '#2d3440'],
  coral: ['#ff7f6a|flor|#fff1df', '#1f6f80', '#f3e6cc'], lua: ['#dfe6f2|listra|#6d7fb0', '#27315a', '#1d2444'], arara: ['#d8322c|xadrez|#f6c52e', '#1f5fae', '#24406e'], ouropreto: ['#1f1d1c|flor|#e8b23a', '#b9831f', '#1f1d1c'], rei: ['#7a1530|xadrez|#e8b23a', '#f0c04a', '#2a1a24'],
};
/** Só os chapéus lisos trocam de cor. Esta é a cor original de cada um. */
export const COR_CHAPEU = { bone: '#e9663c', viseira: '#2f7d8c', palha: '#3f8a45', bandana: '#c23b3b', pescador: '#8a9a5b', gorro: '#24506b', pantaneiro: '#a9814f' };
/** Onde cada acessório vai. Lugares diferentes se combinam; no mesmo lugar, um troca o outro. */
const LUGAR = { oculos: 'olhos', colar: 'pescoco', mochila: 'costas', remo: 'costas' };
export const acessoriosDe = (r) => r.acessorios || (r.acessorio && r.acessorio !== 'nenhum' ? [r.acessorio] : []);
/** "acessorio" continua gravado com um só, para versões antigas do app. O polarizado é equipamento, mas ocupa os olhos. */
const comAcessorios = (r, l, polarizado = r.polarizado) => ({ ...r, acessorios: l, acessorio: l.at(-1) || 'nenhum', polarizado: !!polarizado && !l.includes('oculos') });
export const semAcessorio = (r, v) => comAcessorios(r, acessoriosDe(r).filter((a) => a !== v), v !== 'polarizado' && r.polarizado);
function pondo(r, v) {
  if (v === 'nenhum') return comAcessorios(r, [], false);
  if (v === 'polarizado') return comAcessorios(r, acessoriosDe(r).filter((a) => a !== 'oculos'), true);
  return comAcessorios(r, [...acessoriosDe(r).filter((a) => LUGAR[a] !== LUGAR[v]), v]);
}
const PECAS = ['camisa', 'colete', 'calca'], pecasDe = (id) => Object.fromEntries(PECAS.map((k, i) => [k, TRAJES[id][i]]));
/** A roupa com um item trocado. */
export const com = (roupa, cat, v) => (cat === 'traje' ? { ...roupa, ...pecasDe(v) } : cat === 'acessorio' ? pondo(roupa, v) : cat === 'corpo' ? { ...roupa, corpo: v, cabelo: v === 'ela' && roupa.cabelo === 'curto' ? 'longo' : v === 'ele' && roupa.cabelo === 'longo' ? 'curto' : roupa.cabelo } : { ...roupa, [cat]: v });
/** O que está em uso nesta categoria. */
export const emUso = (roupa, cat) => (cat === 'traje' ? Object.keys(TRAJES).find((id) => TRAJES[id].every((v, i) => roupa[PECAS[i]] === v)) : cat === 'barba' ? roupa.barba || 'cheia' : roupa[cat]);
/** Este item está vestido? É daqui que saem todas as marcas de "Em uso". */
export function usando(roupa, cat, v) {
  if (cat !== 'acessorio') return emUso(roupa, cat) === v;
  const l = acessoriosDe(roupa), pol = !!roupa.polarizado && !l.includes('oculos');
  return v === 'nenhum' ? !l.length && !pol : v === 'polarizado' ? pol : l.includes(v);
}
export const ROUPA_PADRAO = { corpo: 'ele', pele: '#d99a68', cabelo: 'curto', corCabelo: '#3d2417', chapeu: 'bone', corChapeu: 'propria', ...pecasDe('original'), acessorio: 'nenhum', vara: 'original', boia: '#e8473f' };
export const chaveItem = (cat, valor) => `${cat}:${valor}`;
export const precoDe = (cat, valor) => CATEGORIAS.find((c) => c[0] === cat)[2].find((i) => i[0] === valor)?.[2] ?? 0;
/** É do jogador? Quem comprou as peças soltas antes da 0.21.0 fica com a roupa inteira. */
export function temItem(estado, cat, v) {
  const g = estado.guardaRoupa; if (!precoDe(cat, v) || g.includes(chaveItem(cat, v))) return true;
  if (cat === 'chapeu' && v === 'ipe') return g.includes('corChapeu:#f7d01e');
  return cat === 'traje' && PECAS.every((k, i) => TRAJES[v][i] === TRAJES.original[i] || g.includes(chaveItem(k, TRAJES[v][i])));
}
/** Barba, bigode e lenço eram acessórios até a 0.27.0. Quem comprou fica com um estilo no lugar; o lenço devolve as moedas (uma vez só). */
export function migrarBarba(estado) {
  const g = estado.guardaRoupa || [], ganha = (k) => { if (!g.includes(k)) g.push(k); };
  if (g.includes(chaveItem('acessorio', 'bigode'))) ganha(chaveItem('barba', 'bigode'));
  if (g.includes(chaveItem('acessorio', 'barba'))) ganha(chaveItem('barba', 'cavanhaque'));
  if (g.includes(chaveItem('acessorio', 'lenco')) && !g.includes('reembolso:lenco')) { estado.moedas += 110; g.push('reembolso:lenco'); }
  let roupa = estado.roupa;
  for (const v of acessoriosDe(roupa || {}).filter((a) => ['bigode', 'barba', 'lenco'].includes(a))) { roupa = semAcessorio(roupa, v); if (v === 'bigode') roupa.barba = 'bigode'; }
  estado.roupa = roupa;
  return estado;
}
