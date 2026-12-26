// Rodar nesta pasta: junta os botões de madeira do jogo ao protótipo da tela de escolha. Precisa das fotos, da cena e das peças (__peca) ao lado.
import { placa } from '../../web/src/icones.js'; import fs from 'fs';
const troca = placa('foto', 64, 1).replace(/(<g transform="translate\(22 21\) scale\(\.875\)">)[\s\S]*<\/g>/, '$1<path d="M20 4h38v38h-9V13H20z" fill="currentColor"/><path d="M6 18h37v42H6zM14 26v26h21V26z" fill="currentColor" fill-rule="evenodd"/><path d="M17 41c3-5 9-6 12-1l4-4v9l-4-3c-4 4-9 3-12-1z" fill="currentColor"/></g>');
const I = { fechar: placa('fechar', 58), guardar: placa('guardar', 74, 1), enviar: placa('enviar', 74), troca };
let h = fs.readFileSync('escolha.html', 'utf8'); for (const k in I) h = h.replaceAll(`@${k}@`, I[k]); fs.writeFileSync('pagina.html', h);
