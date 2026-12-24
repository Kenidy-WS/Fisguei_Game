// Ícones próprios do Fisguei: traço 2, pontas redondas, um só estilo. Nada de emoji.
const c = 'fill="currentColor" stroke="none"';
const D = {
  album: '<path d="M12 6.5C10 5 7 4.6 3.5 5v13.5c3.500-.4 6.500 0 8.500 1.500 2-1.500 5-1.900 8.500-1.500V5C17 4.6 14 5 12 6.500zM12 6.500V20"/>',
  loja: '<path d="M5 9h14l-1 11H6zM8.500 9V7a3.500 3.500 0 0 1 7 0v2"/><path d="M9.500 14.500c1.500 1.200 3.500 1.200 5 0"/>',
  missoes: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1.200" ' + c + '/>',
  mapa: '<path d="M12 21s-6.500-5.800-6.500-11a6.500 6.500 0 0 1 13 0c0 5.200-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>',
  ajustes: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/>',
  moeda: '<circle cx="12" cy="12" r="9.500" fill="#f2b441" stroke="#b9791a"/><path d="M7.500 12c2-3.200 5.500-3.200 8 0-2.500 3.200-6 3.200-8 0zM15.500 12l2-2v4z" fill="#b9791a" stroke="none"/>',
  fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
  voltar: '<path d="M14.500 5.500L8 12l6.500 6.500"/>',
  cadeado: '<rect x="5.500" y="10.500" width="13" height="10" rx="3"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>',
  certo: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  som: '<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4zM15.500 9.500c1.300 1.400 1.300 3.600 0 5M18.200 7c2.600 2.800 2.600 7.200 0 10"/>',
  vibrar: '<rect x="8" y="4" width="8" height="16" rx="2.500"/><path d="M4.500 9v6M19.500 9v6"/>',
  ajuda: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .9-1 1.700"/><circle cx="12" cy="17" r="1" ' + c + '/>',
  lixo: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
  minhoca: '<path d="M4 16c2-5 5-5 7-2s5 3 6-1c.500-2.500 1.500-4 3-4" stroke-width="3.400"/>',
  massa: '<path d="M5 15c0-5 3-8.500 7-8.500s7 3.500 7 8.500c0 2.500-3 4-7 4s-7-1.500-7-4z"/><circle cx="10" cy="12" r="1" ' + c + '/><circle cx="14.500" cy="14" r="1" ' + c + '/>',
  especial: '<path d="M3.500 12c3-4.500 9-4.500 12 0-3 4.500-9 4.500-12 0zM15.500 12l5-4v8z"/><circle cx="7.500" cy="11" r="1.200" ' + c + '/>',
  anzol: '<path d="M14 3v11.500a4.500 4.500 0 1 1-9 0V12l3 2.500"/><circle cx="14" cy="4" r="1.500"/>',
  peixe: '<path d="M3 12c3.500-5.500 10-5.500 13 0-3 5.500-9.500 5.500-13 0zM16 12l5-4.500v9z"/><circle cx="7" cy="11" r="1.200" ' + c + '/>',
  molinete: '<circle cx="11" cy="12" r="7.500"/><circle cx="11" cy="12" r="2.500"/><path d="M13 10.500l6-4"/><circle cx="20" cy="6" r="1.800" ' + c + '/>',
  folha: '<path d="M19.500 4.500C9 4.500 5 9 5 14.500a5 5 0 0 0 5 5c6 0 9.500-6 9.500-15zM5 20c2-5 5-8 9-10"/>',
  raio: '<path d="M13.500 3L6 13.500h5L10.500 21 18 10.500h-5z"/>',
  estrela: '<path d="M12 3.500l2.600 5.300 5.900.800-4.300 4.100 1.100 5.800-5.300-2.800-5.300 2.800 1.100-5.800-4.300-4.100 5.900-.800z"/>',
  presente: '<path d="M4.500 11h15v9h-15zM3.500 7.500h17V11h-17zM12 7.500V20M12 7.500C10 3 6 4 7.500 7.500M12 7.500C14 3 18 4 16.500 7.500"/>',
  camisa: '<path d="M8.500 4.500L3.500 7.500l2 4.500 2-1V20h9v-9l2 1 2-4.500-5-3c-.5 1.500-1.800 2.500-3.500 2.500S9 6 8.500 4.500z"/>',
};
export const icone = (nome, tam = 24) =>
  `<svg class="ic" width="${tam}" height="${tam}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${D[nome]}</svg>`;
