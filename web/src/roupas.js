// Itens de personalização. Preço 0 = já vem com o jogo.
export const CATEGORIAS = [
  ['chapeu', 'Chapéu', [['bone', 'Boné', 0], ['palha', 'Chapéu de palha', 120], ['pescador', 'Chapéu de pescador', 180], ['gorro', 'Gorro', 150], ['capitao', 'Capitão', 600], ['nenhum', 'Sem chapéu', 0]]],
  ['corChapeu', 'Cor do chapéu', [['#e9663c', 'Laranja', 0], ['#2f7d8c', 'Azul-rio', 60], ['#c23b3b', 'Vermelho', 60], ['#3f8a45', 'Verde', 60], ['#f2b441', 'Sol', 60], ['#2d3440', 'Noite', 120], ['#e86f9d', 'Ipê rosa', 120]]],
  ['camisa', 'Camisa', [['#2f7d8c', 'Azul-rio', 0], ['#f3efe4', 'Areia', 80], ['#c23b3b', 'Vermelha', 80], ['#3f8a45', 'Mata', 80], ['#f2b441', 'Sol', 80], ['#6b4f9e', 'Açaí', 150], ['#2d3440', 'Noite', 150]]],
  ['colete', 'Colete', [['#d9672f', 'Laranja', 0], ['#6e7f45', 'Oliva', 100], ['#b9a27a', 'Caqui', 100], ['#24506b', 'Marinho', 100], ['#8a3b24', 'Couro', 200]]],
  ['calca', 'Calça', [['#b9a27a', 'Caqui', 0], ['#3f6c9e', 'Jeans', 80], ['#4a4f3c', 'Camuflada', 120], ['#2d3440', 'Preta', 120]]],
  ['acessorio', 'Acessório', [['nenhum', 'Nenhum', 0], ['oculos', 'Óculos escuros', 200], ['bigode', 'Bigode', 100], ['barba', 'Barba', 100], ['mochila', 'Mochila', 250], ['lenco', 'Lenço', 90]]],
  ['vara', 'Pintura da vara', [['original', 'Original', 0], ['brasa', 'Brasa', 150], ['mata', 'Mata', 150], ['rio', 'Rio', 150], ['ipe', 'Ipê rosa', 200], ['piranha', 'Piranha', 300], ['onca', 'Onça-pintada', 500], ['ouro', 'Dourado', 900]]],
  ['boia', 'Boia', [['#e8473f', 'Clássica', 0], ['#f2b441', 'Dourada', 90], ['#3f8a45', 'Verde', 90], ['#e86f9d', 'Rosa', 90], ['#6b4f9e', 'Roxa', 90]]],
];
export const ROUPA_PADRAO = Object.fromEntries(CATEGORIAS.map(([id, , itens]) => [id, itens[0][0]]));
export const chaveItem = (cat, valor) => `${cat}:${valor}`;
