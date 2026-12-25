// Espécies do jogo. Pesos são valores de jogo, não referência biológica.
export const REGIOES = [
  { id: 'lago', nome: 'Lago da Fazenda', nivel: 1, premio: 300, tinta: '#ffffff', agua: ['#1c617a', '#3395a8', '#7accc2'] },
  { id: 'jauru', nome: 'Rio Jauru', nivel: 2, premio: 450, tinta: '#ffffff', agua: ['#3c5a3a', '#73905a', '#c3c994'] },
  { id: 'pantanal', nome: 'Pantanal', nivel: 4, premio: 600, tinta: '#fff0c4', agua: ['#2f5a48', '#5a8f66', '#a9c890'] },
  { id: 'amazonia', nome: 'Amazônia', nivel: 7, premio: 1000, tinta: '#bfe0c0', agua: ['#2a2016', '#5e4526', '#a98a54'] },
  { id: 'litoral', nome: 'Litoral', nivel: 10, premio: 1500, tinta: '#fff3d8', agua: ['#0d4f8c', '#1f8fc4', '#86e0d8'] },
];

export const PEIXES = [
  { id: 'lambari', nome: 'Lambari', regiao: 'lago', zona: 'raso', nivel: 1, raridade: 1, min: 0.02, max: 0.15, forca: 0.08, estilo: 'arisco', noturno: false, arte: { c: '#b9c7c4', b: '#f2f2e6', n: '#f0b429', h: .30, pad: 'faixa', m: '#5d7a74' }, dica: 'Pequeno e ligeiro, anda em cardume pela margem.' },
  { id: 'tilapia', nome: 'Tilápia', regiao: 'lago', zona: 'raso', nivel: 1, raridade: 1, min: 0.3, max: 3, forca: 0.22, estilo: 'calmo', noturno: false, arte: { c: '#8b9a86', b: '#d9dcc8', n: '#c9705a', h: .48, pad: 'barras', m: '#5f6e5c' }, dica: 'De origem africana, se adaptou bem às águas calmas do Brasil.' },
  { id: 'piau', nome: 'Piau', regiao: 'lago', zona: 'ambos', nivel: 1, raridade: 1, min: 0.2, max: 1.8, forca: 0.25, estilo: 'arisco', noturno: false, arte: { c: '#c9b77a', b: '#f3ead0', n: '#d98c3a', h: .34, pad: 'pintas3', m: '#3d3a2c' }, dica: 'Reconhecido pelas três pintas escuras no lado do corpo.' },
  { id: 'cara', nome: 'Cará', regiao: 'lago', zona: 'raso', nivel: 1, raridade: 1, min: 0.1, max: 0.8, forca: 0.15, estilo: 'calmo', noturno: false, arte: { c: '#7f8f63', b: '#cfd3a8', n: '#5f8f7a', h: .56, pad: 'barras', m: '#3d4a2c' }, dica: 'Também chamado de acará, é curioso e cuida dos filhotes.' },
  { id: 'carpa', nome: 'Carpa', regiao: 'lago', zona: 'fundo', nivel: 1, raridade: 2, min: 1, max: 15, forca: 0.40, estilo: 'pesado', noturno: false, arte: { c: '#b9853f', b: '#edd39a', n: '#c0672f', h: .44, pad: 'escamas', m: '#7a4a1c', bigode: true }, dica: 'Vinda da Ásia, revira o fundo atrás de comida.' },
  { id: 'traira', nome: 'Traíra', regiao: 'lago', zona: 'raso', nivel: 2, raridade: 2, min: 0.5, max: 4, forca: 0.45, estilo: 'arisco', noturno: false, arte: { c: '#6b5a3c', b: '#c7b48a', n: '#7d6238', h: .30, pad: 'manchas', m: '#3c3120', redonda: true }, dica: 'Fica imóvel de tocaia e ataca de repente.' },
  { id: 'bagre', nome: 'Bagre', regiao: 'lago', zona: 'fundo', nivel: 2, raridade: 1, min: 0.3, max: 3, forca: 0.30, estilo: 'calmo', noturno: true, arte: { c: '#5d6670', b: '#cfd2cc', n: '#4c545c', h: .30, pad: 'nenhum', m: '#222a30', bigode: true, redonda: true }, dica: 'Usa os barbilhões para achar comida no escuro. Mais ativo à noite.' },
  { id: 'curimbata', nome: 'Curimbatá', regiao: 'lago', zona: 'ambos', nivel: 2, raridade: 1, min: 0.5, max: 5, forca: 0.35, estilo: 'calmo', noturno: false, arte: { c: '#9aa4a0', b: '#e8e6d8', n: '#c8a24a', h: .38, pad: 'listras', m: '#6c7672' }, dica: 'Come o lodo do fundo com sua boca em forma de ventosa.' },
  { id: 'blackbass', nome: 'Black bass', regiao: 'lago', zona: 'ambos', nivel: 2, raridade: 2, min: 0.4, max: 5, forca: 0.55, estilo: 'saltador', noturno: false, arte: { c: '#5f7f3f', b: '#dfe3b4', n: '#6c7f34', h: .40, pad: 'faixa', m: '#25361a' }, dica: 'Esportivo e valente, salta para se livrar do anzol.' },
  { id: 'pacu', nome: 'Pacu', regiao: 'lago', zona: 'raso', nivel: 3, raridade: 2, min: 1, max: 9, forca: 0.50, estilo: 'pesado', noturno: false, arte: { c: '#6f7a80', b: '#e7b25a', n: '#b9822f', h: .62, pad: 'nenhum', m: '#424b50' }, dica: 'Redondo e forte, come frutas que caem na água.' },
  { id: 'tambacu', nome: 'Tambacu', regiao: 'lago', zona: 'fundo', nivel: 3, raridade: 3, min: 3, max: 30, forca: 0.68, estilo: 'pesado', noturno: false, arte: { c: '#4d5a52', b: '#d9b06a', n: '#3a443e', h: .58, pad: 'nenhum', m: '#252d28' }, dica: 'Cruzamento de tambaqui com pacu, comum em pesqueiros.' },
  { id: 'koi', nome: 'Carpa koi', regiao: 'lago', zona: 'fundo', nivel: 3, raridade: 4, min: 1, max: 12, forca: 0.60, estilo: 'saltador', noturno: false, arte: { c: '#f3f0e8', b: '#ffffff', n: '#f08a3c', h: .42, pad: 'koi', m: '#e8542a', bigode: true }, dica: 'Uma joia colorida que raramente aparece no lago.' },
  { id: 'saua', nome: 'Sauá', regiao: 'pantanal', zona: 'raso', nivel: 4, raridade: 1, min: 0.05, max: 0.25, forca: 0.12, estilo: 'arisco', noturno: false, arte: { c: '#c2ccd0', b: '#f6f4ec', n: '#d9533c', h: .36, pad: 'ocelo', m: '#3a4448' }, dica: 'Lambari do rabo vermelho, petisco de peixe grande.' },
  { id: 'piranha', nome: 'Piranha', regiao: 'pantanal', zona: 'raso', nivel: 4, raridade: 1, min: 0.2, max: 1.5, forca: 0.35, estilo: 'arisco', noturno: false, arte: { c: '#7d858c', b: '#e9612f', n: '#b8432a', h: .60, pad: 'pintas', m: '#3f464c', dentes: true }, dica: 'Dentes afiados. Cuidado na hora de tirar do anzol.' },
  { id: 'piavucu', nome: 'Piavuçu', regiao: 'pantanal', zona: 'ambos', nivel: 4, raridade: 1, min: 0.8, max: 6, forca: 0.38, estilo: 'calmo', noturno: false, arte: { c: '#a8a27a', b: '#eee6c4', n: '#d9a02f', h: .36, pad: 'barrasfinas', m: '#55502f' }, dica: 'Primo maior do piau, gosta de frutos e sementes.' },
  { id: 'armau', nome: 'Armau', regiao: 'pantanal', zona: 'fundo', nivel: 4, raridade: 1, min: 0.5, max: 6, forca: 0.35, estilo: 'pesado', noturno: false, arte: { c: '#57503f', b: '#b7ab8b', n: '#474032', h: .32, pad: 'manchas', m: '#2a251b', bigode: true }, dica: "Tem placas ásperas nas laterais e faz barulho fora d'água." },
  { id: 'curvina', nome: 'Curvina', regiao: 'pantanal', zona: 'fundo', nivel: 4, raridade: 2, min: 0.5, max: 8, forca: 0.42, estilo: 'calmo', noturno: false, arte: { c: '#a9b2b8', b: '#f4f1e6', n: '#c9b056', h: .42, pad: 'listras', m: '#6e787e', redonda: true }, dica: 'Emite um ronco que dá para ouvir do barco.' },
  { id: 'barbado', nome: 'Barbado', regiao: 'pantanal', zona: 'fundo', nivel: 5, raridade: 2, min: 1, max: 12, forca: 0.50, estilo: 'pesado', noturno: true, arte: { c: '#8a939a', b: '#eceae2', n: '#6a737a', h: .28, pad: 'nenhum', m: '#3a4248', bigode: true }, dica: 'Dono de barbilhões compridos como fitas.' },
  { id: 'piraputanga', nome: 'Piraputanga', regiao: 'pantanal', zona: 'raso', nivel: 5, raridade: 2, min: 0.5, max: 4, forca: 0.55, estilo: 'saltador', noturno: false, arte: { c: '#d8b63c', b: '#f6e7a0', n: '#d8432c', h: .38, pad: 'manchacauda', m: '#2a2418' }, dica: 'Salta para pegar frutos nos galhos baixos.' },
  { id: 'palmito', nome: 'Palmito', regiao: 'pantanal', zona: 'fundo', nivel: 5, raridade: 2, min: 0.5, max: 5, forca: 0.40, estilo: 'calmo', noturno: false, arte: { c: '#6d6455', b: '#d8cba6', n: '#8a7a5a', h: .26, pad: 'nenhum', m: '#33302a', bigode: true, bico: true }, dica: 'Bagre de focinho largo e carne apreciada.' },
  { id: 'jurupensem', nome: 'Jurupensém', regiao: 'pantanal', zona: 'ambos', nivel: 5, raridade: 3, min: 0.5, max: 4, forca: 0.55, estilo: 'arisco', noturno: true, arte: { c: '#5f6a5a', b: '#e8e4c8', n: '#7a8a5c', h: .24, pad: 'faixa', m: '#1f2a1c', bigode: true, bico: true }, dica: 'Chamado de bico de pato pelo focinho achatado.' },
  { id: 'pintado', nome: 'Pintado', regiao: 'pantanal', zona: 'fundo', nivel: 6, raridade: 3, min: 3, max: 42, forca: 0.68, estilo: 'pesado', noturno: false, arte: { c: '#9aa3a6', b: '#eceae0', n: '#7c858a', h: .26, pad: 'pintas', m: '#1f2628', bigode: true, bico: true }, dica: 'Couro salpicado e bigodes longos. Um clássico do rio.' },
  { id: 'dourado', nome: 'Dourado', regiao: 'pantanal', zona: 'fundo', nivel: 6, raridade: 3, min: 2, max: 22, forca: 0.80, estilo: 'saltador', noturno: false, arte: { c: '#e0a11b', b: '#ffdc6b', n: '#e4572e', h: .40, pad: 'riscas', m: '#8a5a08', dentes: true }, dica: 'O rei do rio. Salta alto e briga até o fim.' },
  { id: 'jau', nome: 'Jaú', regiao: 'pantanal', zona: 'fundo', nivel: 6, raridade: 4, min: 8, max: 90, forca: 0.90, estilo: 'pesado', noturno: true, arte: { c: '#5a4a35', b: '#a8926a', n: '#4a3d2c', h: .38, pad: 'manchas', m: '#2a2116', bigode: true, redonda: true }, dica: 'Gigante dos poços fundos. Exige paciência e vara forte.' },
  { id: 'jaraqui', nome: 'Jaraqui', regiao: 'amazonia', zona: 'raso', nivel: 7, raridade: 1, min: 0.1, max: 0.6, forca: 0.15, estilo: 'arisco', noturno: false, arte: { c: '#bcc6c6', b: '#f2f0e2', n: '#e0b02c', h: .40, pad: 'caudalistrada', m: '#2c3436' }, dica: 'Viaja em grandes cardumes e é querido em Manaus.' },
  { id: 'pacuborracha', nome: 'Pacu-borracha', regiao: 'amazonia', zona: 'raso', nivel: 7, raridade: 1, min: 0.2, max: 1.2, forca: 0.20, estilo: 'calmo', noturno: false, arte: { c: '#aeb8bc', b: '#f4e6c0', n: '#d96b3a', h: .66, pad: 'pintas3', m: '#59666c' }, dica: 'Disco prateado que vive entre a vegetação alagada.' },
  { id: 'matrinxa', nome: 'Matrinxã', regiao: 'amazonia', zona: 'ambos', nivel: 7, raridade: 1, min: 0.8, max: 5, forca: 0.45, estilo: 'saltador', noturno: false, arte: { c: '#8fa3ad', b: '#eef1ee', n: '#d1583f', h: .38, pad: 'ocelo', m: '#33434c' }, dica: 'Arisca e veloz, adora frutos da floresta.' },
  { id: 'aruana', nome: 'Aruanã', regiao: 'amazonia', zona: 'raso', nivel: 7, raridade: 2, min: 1, max: 6, forca: 0.55, estilo: 'saltador', noturno: false, arte: { c: '#9fb8a0', b: '#e8efd0', n: '#c98a5a', h: .24, pad: 'escamas', m: '#4f7a66', bico: true, longa: true }, dica: 'Salta fora da água para caçar insetos nos galhos.' },
  { id: 'acari', nome: 'Acari', regiao: 'amazonia', zona: 'fundo', nivel: 7, raridade: 1, min: 0.2, max: 1.5, forca: 0.25, estilo: 'calmo', noturno: true, arte: { c: '#4a4034', b: '#8d7c60', n: '#5f503c', h: .34, pad: 'pintas', m: '#1c1710', bigode: true }, dica: 'Cascudo de armadura, gruda em troncos submersos.' },
  { id: 'tucunare', nome: 'Tucunaré-açu', regiao: 'amazonia', zona: 'ambos', nivel: 8, raridade: 2, min: 1, max: 13, forca: 0.70, estilo: 'saltador', noturno: false, arte: { c: '#b5a425', b: '#f4d35e', n: '#e8632c', h: .38, pad: 'barras', m: '#2f3d1f', olho: true }, dica: 'Explosivo no ataque. O falso olho na cauda confunde predadores.' },
  { id: 'tambaqui', nome: 'Tambaqui', regiao: 'amazonia', zona: 'fundo', nivel: 8, raridade: 2, min: 3, max: 30, forca: 0.65, estilo: 'pesado', noturno: false, arte: { c: '#3f4a3c', b: '#c9a24c', n: '#2c332a', h: .58, pad: 'meio', m: '#161b14' }, dica: 'Quebra sementes duras com dentes fortes.' },
  { id: 'bicuda', nome: 'Bicuda', regiao: 'amazonia', zona: 'raso', nivel: 8, raridade: 2, min: 0.5, max: 6, forca: 0.60, estilo: 'saltador', noturno: false, arte: { c: '#a7b4a8', b: '#eef0dc', n: '#d8b33a', h: .22, pad: 'ocelo', m: '#34443c', bico: true, longa: true }, dica: 'Fina como uma flecha e campeã de saltos.' },
  { id: 'surubim', nome: 'Surubim', regiao: 'amazonia', zona: 'fundo', nivel: 8, raridade: 3, min: 3, max: 35, forca: 0.72, estilo: 'pesado', noturno: true, arte: { c: '#727a70', b: '#ebe8da', n: '#5c645a', h: .25, pad: 'riscas', m: '#161c18', bigode: true, bico: true }, dica: 'Listrado e noturno, caça junto ao fundo.' },
  { id: 'pirarara', nome: 'Pirarara', regiao: 'amazonia', zona: 'fundo', nivel: 9, raridade: 3, min: 5, max: 55, forca: 0.85, estilo: 'pesado', noturno: false, arte: { c: '#3c342c', b: '#f2e6c4', n: '#e5532a', h: .34, pad: 'faixabranca', m: '#f2e6c4', bigode: true, redonda: true }, dica: 'Cauda cor de fogo e uma força impressionante.' },
  { id: 'piraiba', nome: 'Piraíba', regiao: 'amazonia', zona: 'fundo', nivel: 9, raridade: 4, min: 20, max: 180, forca: 0.95, estilo: 'pesado', noturno: true, arte: { c: '#6c7580', b: '#d8dad6', n: '#58616c', h: .30, pad: 'nenhum', m: '#2e353e', bigode: true }, dica: 'O maior bagre da Amazônia.' },
  { id: 'pirarucu', nome: 'Pirarucu', regiao: 'amazonia', zona: 'ambos', nivel: 9, raridade: 4, min: 20, max: 160, forca: 0.93, estilo: 'saltador', noturno: false, arte: { c: '#55665a', b: '#aab6a0', n: '#c0392b', h: .30, pad: 'escamas', m: '#c0392b', redonda: true, longa: true }, dica: 'Sobe à superfície para respirar ar. Uma lenda das águas.' },
  { id: 'sardinha', nome: 'Sardinha', regiao: 'litoral', zona: 'raso', nivel: 10, raridade: 1, min: 0.02, max: 0.15, forca: 0.10, estilo: 'arisco', noturno: false, arte: { c: '#5f8fae', b: '#eef3f4', n: '#8fb0c0', h: .24, pad: 'faixa', m: '#2f5f80' }, dica: 'Pequena, prateada e sempre em cardume.' },
  { id: 'tainha', nome: 'Tainha', regiao: 'litoral', zona: 'raso', nivel: 10, raridade: 1, min: 0.5, max: 6, forca: 0.35, estilo: 'saltador', noturno: false, arte: { c: '#7e93a0', b: '#eef0ea', n: '#8d9aa2', h: .30, pad: 'listras', m: '#4f6470' }, dica: 'Famosa pelos saltos e pelas migrações no inverno.' },
  { id: 'baiacu', nome: 'Baiacu', regiao: 'litoral', zona: 'raso', nivel: 10, raridade: 1, min: 0.1, max: 1.5, forca: 0.15, estilo: 'calmo', noturno: false, arte: { c: '#b59a4a', b: '#fbf3d8', n: '#c9a84c', h: .72, pad: 'pintas', m: '#4a3c18', redonda: true }, dica: 'Infla quando se sente ameaçado. Devolva com cuidado.' },
  { id: 'carapeba', nome: 'Carapeba', regiao: 'litoral', zona: 'ambos', nivel: 10, raridade: 1, min: 0.2, max: 1.5, forca: 0.25, estilo: 'calmo', noturno: false, arte: { c: '#b4c0c6', b: '#f5f4ea', n: '#e3c34a', h: .52, pad: 'nenhum', m: '#6e7c84' }, dica: 'Prateada, frequenta mangues e estuários.' },
  { id: 'robalo', nome: 'Robalo', regiao: 'litoral', zona: 'raso', nivel: 10, raridade: 2, min: 0.5, max: 15, forca: 0.60, estilo: 'arisco', noturno: true, arte: { c: '#7c8a70', b: '#eef0e0', n: '#a8a04c', h: .32, pad: 'faixa', m: '#151a14' }, dica: 'Caçador de mangue, ataca perto das raízes.' },
  { id: 'anchova', nome: 'Anchova', regiao: 'litoral', zona: 'ambos', nivel: 10, raridade: 2, min: 0.5, max: 10, forca: 0.65, estilo: 'arisco', noturno: false, arte: { c: '#4f86a0', b: '#e6eee8', n: '#6fa0a8', h: .30, pad: 'nenhum', m: '#26506a', dentes: true }, dica: 'Voraz, corta linha fraca com os dentes.' },
  { id: 'linguado', nome: 'Linguado', regiao: 'litoral', zona: 'fundo', nivel: 11, raridade: 2, min: 0.3, max: 8, forca: 0.40, estilo: 'calmo', noturno: false, arte: { c: '#8a7350', b: '#c9b88c', n: '#6f5a3c', h: .62, pad: 'manchas', m: '#46361f', redonda: true }, dica: 'Achatado, se camufla deitado na areia.' },
  { id: 'pampo', nome: 'Pampo', regiao: 'litoral', zona: 'raso', nivel: 11, raridade: 2, min: 0.3, max: 3, forca: 0.50, estilo: 'arisco', noturno: false, arte: { c: '#a8bcc4', b: '#f6e7a8', n: '#e0a832', h: .50, pad: 'nenhum', m: '#5a7884' }, dica: 'Corre a zona de arrebentação atrás de mariscos.' },
  { id: 'corvinamar', nome: 'Corvina-do-mar', regiao: 'litoral', zona: 'fundo', nivel: 11, raridade: 3, min: 1, max: 20, forca: 0.60, estilo: 'pesado', noturno: false, arte: { c: '#b8a878', b: '#f6efd4', n: '#d0a83c', h: .38, pad: 'riscasfinas', m: '#7a6a3c', redonda: true }, dica: 'Ronca forte e anda em fundos de areia.' },
  { id: 'xareu', nome: 'Xaréu', regiao: 'litoral', zona: 'fundo', nivel: 11, raridade: 3, min: 2, max: 30, forca: 0.85, estilo: 'pesado', noturno: false, arte: { c: '#51707a', b: '#efe2a0', n: '#d9b233', h: .46, pad: 'manchaguelra', m: '#162428' }, dica: 'Puxa sem descanso. Um teste de resistência.' },
  { id: 'garoupa', nome: 'Garoupa', regiao: 'litoral', zona: 'fundo', nivel: 12, raridade: 3, min: 3, max: 40, forca: 0.80, estilo: 'pesado', noturno: false, arte: { c: '#7a5540', b: '#c9a282', n: '#5f4030', h: .46, pad: 'manchas', m: '#3a241a', redonda: true }, dica: 'Vive em tocas de pedra e tenta se entocar.' },
  { id: 'mero', nome: 'Mero', regiao: 'litoral', zona: 'fundo', nivel: 12, raridade: 4, min: 30, max: 250, forca: 0.97, estilo: 'pesado', noturno: false, arte: { c: '#5f5a34', b: '#a89c68', n: '#4c4828', h: .48, pad: 'pintas', m: '#27240f', redonda: true }, dica: 'Gigante protegido por lei: tire a foto e solte.' },
  { id: 'saicanga', nome: 'Saicanga', regiao: 'jauru', zona: 'raso', nivel: 2, raridade: 1, min: 0.03, max: 0.25, forca: 0.1, estilo: 'arisco', noturno: false, arte: { c: '#b9c4bd', b: '#eef1ea', n: '#d9b24a', h: 0.34, pad: 'manchaguelra', m: '#3c4a44', dentes: true }, dica: 'Pequena e de dentes à mostra, ataca quase qualquer isca.' },
  { id: 'sairu', nome: 'Sairu', regiao: 'jauru', zona: 'ambos', nivel: 2, raridade: 1, min: 0.05, max: 0.35, forca: 0.14, estilo: 'calmo', noturno: false, arte: { c: '#aeb9c2', b: '#edf1f3', n: '#8b98a3', h: 0.4, pad: 'escamas', m: '#6c7a86' }, dica: 'Anda em cardume nas águas mais paradas.' },
  { id: 'mandi', nome: 'Mandi-amarelo', regiao: 'jauru', zona: 'fundo', nivel: 2, raridade: 1, min: 0.1, max: 1.0, forca: 0.2, estilo: 'calmo', noturno: true, arte: { c: '#b89a3e', b: '#f1e3a3', n: '#8d7430', h: 0.3, pad: 'pintas', m: '#4a3a16', bigode: true }, dica: 'Bagre amarelo do fundo. Cuidado com o ferrão.' },
  { id: 'ximbure', nome: 'Ximburé', regiao: 'jauru', zona: 'raso', nivel: 2, raridade: 1, min: 0.2, max: 1.2, forca: 0.22, estilo: 'arisco', noturno: false, arte: { c: '#c2b58a', b: '#f0e9cf', n: '#b5853c', h: 0.3, pad: 'barras', m: '#56492a' }, dica: 'Belisca de leve nas beiras com galhada.' },
  { id: 'pacupeva', nome: 'Pacu-peva', regiao: 'jauru', zona: 'raso', nivel: 3, raridade: 2, min: 0.1, max: 0.8, forca: 0.3, estilo: 'arisco', noturno: false, arte: { c: '#b7bfc3', b: '#f4efd8', n: '#d98b3a', h: 0.7, pad: 'manchaguelra', m: '#4c5458', redonda: true }, dica: 'O primo pequeno e redondo do pacu.' },
  { id: 'jeju', nome: 'Jeju', regiao: 'jauru', zona: 'raso', nivel: 3, raridade: 2, min: 0.1, max: 1.0, forca: 0.34, estilo: 'calmo', noturno: false, arte: { c: '#6d5a3c', b: '#cdbb8e', n: '#584a32', h: 0.32, pad: 'faixa', m: '#241c10', redonda: true }, dica: 'Gosta de água parada, entre o capim.' },
  { id: 'carazao', nome: 'Cará-açu', regiao: 'jauru', zona: 'ambos', nivel: 3, raridade: 2, min: 0.3, max: 1.4, forca: 0.36, estilo: 'calmo', noturno: false, arte: { c: '#3f4a30', b: '#a9a266', n: '#4f5a38', h: 0.56, pad: 'manchas', m: '#d8702c', redonda: true, olho: true }, dica: 'Tem um olho desenhado na cauda para enganar predadores.' },
  { id: 'tuvira', nome: 'Tuvira', regiao: 'jauru', zona: 'fundo', nivel: 3, raridade: 2, min: 0.05, max: 0.6, forca: 0.25, estilo: 'arisco', noturno: true, arte: { c: '#6a5d52', b: '#b9aa98', n: '#57493f', h: 0.18, pad: 'manchas', m: '#2e261f', longa: true }, dica: 'Peixe elétrico fraquinho, ativo à noite.' },
  { id: 'piapara', nome: 'Piapara', regiao: 'jauru', zona: 'ambos', nivel: 4, raridade: 2, min: 0.5, max: 3.0, forca: 0.45, estilo: 'saltador', noturno: false, arte: { c: '#b8b07e', b: '#f2ecc8', n: '#e0b53a', h: 0.3, pad: 'pintas3', m: '#3d3a22' }, dica: 'Arisca e saltadora, adora ceva de milho.' },
  { id: 'cachorra', nome: 'Peixe-cachorro', regiao: 'jauru', zona: 'fundo', nivel: 4, raridade: 3, min: 0.5, max: 4.0, forca: 0.58, estilo: 'saltador', noturno: false, arte: { c: '#9fb0b8', b: '#eef3f4', n: '#7d8f99', h: 0.24, pad: 'faixa', m: '#44555e', dentes: true, longa: true }, dica: 'As presas longas dão nome ao bicho.' },
  { id: 'jurupoca', nome: 'Jurupoca', regiao: 'jauru', zona: 'fundo', nivel: 5, raridade: 3, min: 1.0, max: 6.0, forca: 0.62, estilo: 'pesado', noturno: true, arte: { c: '#5d5a48', b: '#d9cf9a', n: '#4b4838', h: 0.28, pad: 'manchas', m: '#e0c23c', bigode: true, longa: true }, dica: 'Bagre de manchas amareladas que sai para caçar no escuro.' },
  { id: 'cachara', nome: 'Cachara', regiao: 'jauru', zona: 'fundo', nivel: 6, raridade: 4, min: 4.0, max: 28.0, forca: 0.82, estilo: 'pesado', noturno: true, arte: { c: '#6c7378', b: '#eceae2', n: '#8a5a4a', h: 0.26, pad: 'barrasfinas', m: '#17181a', bigode: true, longa: true }, dica: 'Parente do pintado, riscada como zebra. O troféu do Jauru.' },
];

export const RARIDADE = ['', 'Comum', 'Incomum', 'Raro', 'Lendário'];
export const COR_RARIDADE = ['', '#6b8f71', '#3c7dc4', '#8e5bd1', '#d98a12'];

/** Desenha um peixe num canvas 2D (álbum e cartão de captura). */
export function desenharPeixe(canvas, peixe, { silhueta = false, dourado = false } = {}) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const a = peixe.arte;
  const L = W * (a.longa ? 0.68 : a.h > 0.55 ? 0.52 : 0.62), A = Math.min(L * a.h, H * 0.62);
  const cx = W * 0.54, cy = H * 0.52, x0 = cx - L / 2, x1 = cx + L / 2;
  const cor = (c) => (silhueta ? '#a9b2ad' : c);
  const corpoCor = dourado ? '#e8b020' : a.c, barriga = dourado ? '#fff0a8' : a.b;

  const corpo = () => {
    ctx.beginPath();
    ctx.moveTo(x0 - (a.bico ? L * 0.07 : 0), cy);
    if (a.bico) ctx.lineTo(x0 + L * 0.1, cy - A * 0.28);
    ctx.bezierCurveTo(x0 + L * 0.12, cy - A * 0.72, x0 + L * 0.62, cy - A * 0.72, x1, cy - A * 0.11);
    ctx.lineTo(x1, cy + A * 0.11);
    ctx.bezierCurveTo(x0 + L * 0.62, cy + A * 0.68, x0 + L * 0.14, cy + A * 0.62, x0 - (a.bico ? L * 0.07 : 0), cy);
    ctx.closePath();
  };
  /** Nadadeira com raios e ponta mais clara. "raiz" é de onde os raios saem. */
  const nad = (desenha, raiz, ate) => {
    ctx.beginPath(); desenha(); ctx.closePath();
    ctx.fillStyle = cor(dourado ? '#d99a1c' : a.n); ctx.fill();
    if (silhueta) return;
    ctx.save(); ctx.clip();
    const luz = ctx.createRadialGradient(raiz[0], raiz[1], 0, raiz[0], raiz[1], L * 0.24);
    luz.addColorStop(0, 'rgba(40,20,10,.32)'); luz.addColorStop(0.55, 'rgba(255,255,255,0)'); luz.addColorStop(1, 'rgba(255,255,255,.28)');
    ctx.fillStyle = luz; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(40,20,10,.26)'; ctx.lineWidth = Math.max(1, W * 0.0035);
    for (let i = 0; i <= 9; i++) { const k = i / 9; ctx.beginPath(); ctx.moveTo(raiz[0] + (ate[0][2] || 0) * (k - 0.5), raiz[1]); ctx.lineTo(ate[0][0] + (ate[1][0] - ate[0][0]) * k, ate[0][1] + (ate[1][1] - ate[0][1]) * k); ctx.stroke(); }
    ctx.restore();
  };
  const pt = (x, y) => [x0 + L * x, cy + A * y], M = (x, y) => ctx.moveTo(...pt(x, y)), C = (...q) => ctx.bezierCurveTo(...pt(q[0], q[1]), ...pt(q[2], q[3]), ...pt(q[4], q[5]));
  if (a.redonda) nad(() => { M(0.96, -0.12); C(1.04, -0.3, 1.18, -0.34, 1.21, 0); C(1.18, 0.34, 1.04, 0.3, 0.96, 0.12); }, pt(0.94, 0), [pt(1.2, -0.4), pt(1.2, 0.4)]);
  else nad(() => { M(0.96, -0.11); C(1.03, -0.16, 1.1, -0.42, 1.2, -0.52); C(1.18, -0.26, 1.13, -0.1, 1.11, 0); C(1.13, 0.1, 1.18, 0.26, 1.2, 0.52); C(1.1, 0.42, 1.03, 0.16, 0.96, 0.11); }, pt(0.93, 0), [pt(1.2, -0.56), pt(1.2, 0.56)]);
  nad(() => { M(0.32, -0.42); C(0.38, -0.7, 0.44, -0.84, 0.5, -0.8); C(0.58, -0.66, 0.68, -0.5, 0.75, -0.26); }, pt(0.52, -0.2), [[...pt(0.4, -0.95), L * 0.3], pt(0.82, -0.5)]);
  nad(() => { M(0.56, 0.32); C(0.59, 0.58, 0.63, 0.74, 0.68, 0.72); C(0.7, 0.52, 0.74, 0.36, 0.8, 0.2); }, pt(0.66, 0.15), [[...pt(0.6, 0.85), L * 0.18], pt(0.84, 0.5)]);
  nad(() => { M(0.3, 0.34); C(0.31, 0.56, 0.36, 0.68, 0.42, 0.66); C(0.43, 0.52, 0.42, 0.42, 0.42, 0.36); }, pt(0.36, 0.2), [[...pt(0.32, 0.75), L * 0.08], pt(0.46, 0.65)]);

  const g = ctx.createLinearGradient(0, cy - A / 2, 0, cy + A / 2);
  g.addColorStop(0, cor(corpoCor)); g.addColorStop(0.45, cor(corpoCor)); g.addColorStop(1, cor(barriga));
  corpo(); ctx.fillStyle = g; ctx.fill();
  if (silhueta) return;

  ctx.save(); corpo(); ctx.clip();
  ctx.fillStyle = ctx.strokeStyle = a.m; ctx.globalAlpha = 0.75;
  const ponto = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
  if (a.pad === 'faixa') ctx.fillRect(x0 + L * 0.28, cy - A * 0.06, L * 0.72, A * 0.12);
  if (a.pad === 'barras') for (let i = 0; i < 4; i++) { ctx.globalAlpha = 0.5; ctx.fillRect(x0 + L * (0.36 + i * 0.14), cy - A, L * 0.05, A * 1.3); }
  if (a.pad === 'pintas3') for (let i = 0; i < 3; i++) ponto(x0 + L * (0.4 + i * 0.2), cy, A * 0.1);
  if (a.pad === 'listras' || a.pad === 'riscasfinas') { ctx.lineWidth = A * 0.025; for (let i = -3; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x0 + L * 0.2, cy + i * A * 0.1); ctx.quadraticCurveTo(cx, cy + i * A * (a.pad === 'listras' ? 0.11 : 0.19), x1, cy + i * A * 0.04); ctx.stroke(); } }
  if (a.pad === 'barrasfinas') for (let i = 0; i < 8; i++) ctx.fillRect(x0 + L * (0.28 + i * 0.085), cy - A, L * 0.022, A * 1.5);
  if (a.pad === 'manchacauda') { ctx.fillRect(x0 + L * 0.72, cy - A * 0.07, L * 0.3, A * 0.14); ponto(x0 + L * 0.93, cy, A * 0.11); }
  if (a.pad === 'caudalistrada') for (let i = -2; i <= 2; i++) ctx.fillRect(x0 + L * 0.82, cy + i * A * 0.1, L * 0.2, A * 0.04);
  if (a.pad === 'meio') { ctx.globalAlpha = 0.85; ctx.fillRect(x0, cy + A * 0.04, L, A); }
  if (a.pad === 'faixabranca') { ctx.globalAlpha = 0.95; ctx.fillRect(x0, cy - A * 0.06, L * 0.86, A * 0.2); ctx.fillStyle = a.n; ctx.fillRect(x0 + L * 0.86, cy - A, L * 0.2, A * 2); }
  if (a.pad === 'manchaguelra') { ponto(x0 + L * 0.27, cy + A * 0.02, A * 0.07); ctx.globalAlpha = 0.4; ctx.fillRect(x0, cy - A, L, A * 0.62); }
  if (a.pad === 'koi') for (let i = 0; i < 7; i++) ponto(x0 + L * (0.12 + i * 0.14), cy - A * 0.3 + A * 0.4 * ((i * 0.618) % 1), A * (0.16 + 0.12 * ((i * 0.37) % 1)));
  if (a.pad === 'ocelo') ponto(x0 + L * 0.36, cy - A * 0.08, A * 0.13);
  if (a.pad === 'pintas') for (let i = 0; i < 46; i++) ponto(x0 + L * (0.2 + ((i * 0.381) % 0.8)), cy - A * 0.45 + A * 0.7 * ((i * 0.617) % 1), A * 0.055);
  if (a.pad === 'manchas') for (let i = 0; i < 12; i++) ponto(x0 + L * (0.25 + ((i * 0.381) % 0.72)), cy - A * 0.3 + A * 0.5 * ((i * 0.617) % 1), A * 0.13);
  if (a.pad === 'riscas') { ctx.lineWidth = A * 0.045; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(x0 + L * (0.26 + i * 0.105), cy - A * 0.5); ctx.quadraticCurveTo(x0 + L * (0.34 + i * 0.105), cy, x0 + L * (0.27 + i * 0.105), cy + A * 0.34); ctx.stroke(); } }
  if (a.pad === 'escamas') { ctx.lineWidth = 2.5; for (let i = 0; i < 40; i++) { const x = x0 + L * (0.5 + (i % 8) * 0.065), y = cy - A * 0.34 + Math.floor(i / 8) * A * 0.17; ctx.globalAlpha = 0.25 + (i % 8) * 0.09; ctx.beginPath(); ctx.arc(x, y, A * 0.1, -1.4, 1.4); ctx.stroke(); } }
  // escamas miúdas em quem tem escama; sombra na barriga e no dorso para dar volume
  if (!a.bigode && a.pad !== 'escamas') {
    ctx.globalAlpha = 0.13; ctx.strokeStyle = '#1d2a22'; ctx.lineWidth = Math.max(0.8, W * 0.0028);
    const e = Math.max(5, L * 0.03);
    for (let y = cy - A * 0.6, li = 0; y < cy + A * 0.6; y += e * 0.62, li++) for (let x = x0 + L * 0.24 + (li % 2) * e * 0.5; x < x1; x += e) { ctx.beginPath(); ctx.arc(x, y, e * 0.52, -1.2, 1.2); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
  const volume = ctx.createLinearGradient(0, cy - A * 0.55, 0, cy + A * 0.5);
  volume.addColorStop(0, 'rgba(15,25,20,.34)'); volume.addColorStop(0.28, 'rgba(15,25,20,0)'); volume.addColorStop(0.78, 'rgba(60,40,20,0)'); volume.addColorStop(1, 'rgba(60,40,20,.3)');
  ctx.fillStyle = volume; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.28; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(x0 + L * 0.45, cy - A * 0.24, L * 0.28, A * 0.08, -0.05, 0, 7); ctx.fill();
  ctx.restore();

  // peitoral, por cima do corpo
  nad(() => { M(0.23, 0.1); C(0.27, 0.08, 0.36, 0.14, 0.39, 0.26); C(0.34, 0.33, 0.26, 0.28, 0.23, 0.18); }, pt(0.21, 0.13), [pt(0.4, 0.12), pt(0.34, 0.36)]);
  // guelra, boca, olho
  ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = Math.max(2, W * 0.006); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x0 + L * 0.14, cy, A * 0.34, -0.9, 0.9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x0, cy); ctx.quadraticCurveTo(x0 + L * 0.05, cy + A * 0.1, x0 + L * 0.09, cy + A * 0.06); ctx.stroke();
  const r = Math.max(3, Math.min(A * 0.11, W * 0.024));
  const ox = x0 + L * 0.11, oy = cy - A * 0.13;
  for (const [cr, c] of [[r * 1.3, '#fff'], [r * 0.85, '#1b1b1b'], [r * 0.3, '#fff']]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(ox - (cr < r * 0.5 ? r * 0.25 : 0), oy - (cr < r * 0.5 ? r * 0.25 : 0), cr, 0, 7); ctx.fill();
  }
  if (a.dentes) { ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const x = x0 + L * (0.02 + i * 0.024); ctx.beginPath(); ctx.moveTo(x, cy + A * 0.03 * i); ctx.lineTo(x + L * 0.012, cy + A * (0.1 + 0.03 * i)); ctx.lineTo(x + L * 0.022, cy + A * 0.03 * (i + 1)); ctx.fill(); } }
  if (a.bigode) {
    ctx.strokeStyle = a.m; ctx.lineWidth = Math.max(1.5, W * 0.005);
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x0 + L * 0.03, cy + d * A * 0.08); ctx.quadraticCurveTo(x0 - L * 0.12, cy + d * A * 0.3, x0 + L * 0.04, cy + d * A * 0.75 + A * 0.2); ctx.stroke(); }
  }
  if (a.olho) for (const [cr, c] of [[A * 0.11, '#f4d35e'], [A * 0.075, '#15200f']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x1 - L * 0.06, cy - A * 0.03, cr, 0, 7); ctx.fill(); }
}

// Horário em que cada peixe morde mais. Valores de jogo, inspirados em hábitos gerais.
const JANELA = { calmo: [6, 10], arisco: [15, 18], pesado: [17, 21], saltador: [5, 9] };
const PROPRIO = { pacu: [9, 11], dourado: [5, 8], piaucu: [7, 11], matrinxa: [7, 10], piapara: [8, 11], curimbata: [10, 14], tilapia: [11, 15] };
for (const p of PEIXES) p.horas = PROPRIO[p.id] || (p.noturno ? [18, 5] : JANELA[p.estilo]);
export const naHora = (p, h) => (p.horas[0] <= p.horas[1] ? h >= p.horas[0] && h < p.horas[1] : h >= p.horas[0] || h < p.horas[1]);
export const textoHora = (p) => `das ${p.horas[0]}h às ${p.horas[1]}h`;

/** Medidas do corpo na pintura (canvas de w por h): altura de cima e de baixo ao longo do comprimento, de 0 (boca) a 1 (cauda). */
export function contorno(peixe, W, H) {
  const a = peixe.arte, L = W * (a.longa ? 0.68 : a.h > 0.55 ? 0.52 : 0.62), A = Math.min(L * a.h, H * 0.62), cy = H * 0.52, x0 = W * 0.54 - L / 2;
  const curva = (c) => (u) => { // bezier: acha o ponto na posição u
    let t0 = 0, t1 = 1; const b = (t, k) => (1 - t) ** 3 * c[0][k] + 3 * (1 - t) ** 2 * t * c[1][k] + 3 * (1 - t) * t * t * c[2][k] + t ** 3 * c[3][k];
    for (let i = 0; i < 24; i++) { const m = (t0 + t1) / 2; if (b(m, 0) < u) t0 = m; else t1 = m; }
    return b(t0, 1);
  };
  return { L, A, cy, x0, cima: curva([[0, 0], [0.12, -0.72], [0.62, -0.72], [1, -0.11]]), baixo: curva([[0, 0], [0.14, 0.62], [0.62, 0.68], [1, 0.11]]) };
}
