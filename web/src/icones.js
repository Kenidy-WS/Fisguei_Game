// Ícones do Fisguei: silhuetas cheias, como marcas a fogo na madeira. Desenho em 64 x 64.
// "f" pinta com a cor do texto; "l" abre o recorte claro.
const f = 'fill="currentColor"', l = 'fill="var(--furo,#f7ead0)"', t = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"', r = 'fill="none" stroke="var(--furo,#f7ead0)" stroke-linecap="round" stroke-linejoin="round"';
const peixe = (x, y, s, cor) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-17 1c5-10 19-13 27-3l8-7c1 5 0 7-1 10 2 3 2 6 2 10l-9-6c-8 8-22 7-27-4z" ${cor}/>`;
const D = {
  album: `<path d="M31 17C24 12 15 11 6 13v36c9-2 18-1 25 4zM33 17c7-5 16-6 25-4v36c-9-2-18-1-25 4z" ${f}/>${peixe(45, 30, .5, l)}<path d="M12 22c5-.6 9 0 13 2M12 30c5-.6 9 0 13 2M12 38c5-.6 9 0 13 2" ${r} stroke-width="3"/>`,
  loja: `<path d="M22 21v-5c0-4 2-6 6-6h8c4 0 6 2 6 6v5" ${t} stroke-width="5"/><path d="M9 21h46c2 0 3 1 3 3v8H6v-8c0-2 1-3 3-3zM6 35h52v15c0 2-1 4-4 4H10c-3 0-4-2-4-4z" ${f}/><path d="M27 30h10v10H27z" ${l}/><path d="M32 33v3" ${t} stroke-width="3"/>`,
  camisa: `<path d="M19 33c0-14 5-22 14-22s13 8 13 21c-8 4-19 4-27 1z" ${f}/><path d="M18.500 36c9 4 19 4 28 0 7 3 12 8 14 13-15 7-41 7-57 0 2-5 7-10 15-13z" ${f}/><path d="M46 22l6-8M52 14c5 1 6 7 2 9" ${t} stroke-width="3.500"/><path d="M8 47c14 5 34 5 48 0" ${r} stroke-width="2.200" stroke-dasharray="4 5"/>`,
  missoes: `<path d="M13 15l37-5 4 41-9 4-29 1z" ${f}/><path d="M21 28l4 4 6-8M23 42l4 4 6-8" ${r} stroke-width="4"/><path d="M37 27l9-1M38 41l9-1" ${r} stroke-width="3.500"/><circle cx="31" cy="13" r="6" ${f}/><circle cx="31" cy="13" r="2.500" ${l}/>`,
  mapa: `<path d="M5 16l16-6v39L5 55zM24 10l16 6v39l-16-6zM43 16l16-6v39l-16 6z" ${f}/><path d="M12 42c2-9 9-10 15-9s9-2 10-7" ${r} stroke-width="3.600" stroke-dasharray="4.500 6"/><path d="M47 20l8 8M55 20l-8 8" ${r} stroke-width="4.200"/>`,
  ajustes: `<path d="M27 6h10l1.500 7 5 2 6-4 7 7-4 6 2 5 7 1.500v10L54.500 42l-2 5 4 6-7 7-6-4-5 2L37 65H27l-1.500-7-5-2-6 4-7-7 4-6-2-5-7-1.500v-10L9.500 29l2-5-4-6 7-7 6 4 5-2z" transform="translate(3.200 2.500) scale(.9)" ${f}/><circle cx="32" cy="34" r="8.500" ${l}/>`,
  moeda: `<circle cx="32" cy="32" r="29" fill="#a86a17"/><circle cx="32" cy="30.500" r="27" fill="#f0b43c"/><circle cx="32" cy="30.500" r="20.500" fill="none" stroke="#c98722" stroke-width="2.500"/>${peixe(31, 31, .78, 'fill="#9c5f12"')}`,
  fechar: `<path d="M17 17l30 30M47 17L17 47" ${t} stroke-width="9"/>`,
  voltar: `<path d="M38 14L20 32l18 18" ${t} stroke-width="9"/>`,
  cadeado: `<path d="M20 29v-8c0-16 24-16 24 0v8" ${t} stroke-width="6"/><path d="M13 28h38c3 0 4 1 4 4v19c0 4-2 6-6 6H15c-4 0-6-2-6-6V32c0-3 1-4 4-4z" ${f}/><path d="M32 38a4 4 0 0 1 2.500 7v5h-5v-5a4 4 0 0 1 2.500-7z" ${l}/>`,
  certo: `<path d="M13 34l13 13 25-29" ${t} stroke-width="9"/>`,
  som: `<path d="M6 24h11l15-13v42L17 40H6z" ${f}/><path d="M41 23c5 5 5 13 0 18M49 15c10 10 10 24 0 34" ${t} stroke-width="5"/>`,
  vibrar: `<rect x="20" y="8" width="24" height="48" rx="6" ${f}/><path d="M26 16h12v26H26z" ${l}/><path d="M12 22v20M52 22v20" ${t} stroke-width="5"/>`,
  ajuda: `<circle cx="32" cy="32" r="26" ${f}/><path d="M24 25c0-11 17-10 16 0-1 6-8 6-8 13" ${r} stroke-width="5.500"/><circle cx="32" cy="47" r="3.500" ${l}/>`,
  lixo: `<path d="M11 15h13l2-6h12l2 6h13v7H11zM15 26h34l-3 30H18z" ${f}/><path d="M26 33l1 15M38 33l-1 15" ${r} stroke-width="3.500"/>`,
  minhoca: `<path d="M9 40c5 15 21 11 20-3-1-15 14-21 18-8 2 7 8 7 9-2" ${t} stroke-width="10"/><path d="M14 46l5-5M27 33l6 2M42 22l-1 6" ${r} stroke-width="2.600"/>`,
  massa: `<path d="M8 40c0-7 5-12 11-12 0-9 6-15 14-15s13 6 13 14c7 0 11 5 11 12 0 9-8 13-24 13S8 49 8 40z" ${f}/><circle cx="25" cy="38" r="3.200" ${l}/><circle cx="38" cy="42" r="3" ${l}/><circle cx="36" cy="27" r="3" ${l}/>`,
  especial: `${peixe(33, 25, 1.35, f)}<circle cx="19" cy="22" r="3.200" ${l}/><path d="M27 24c4 2 4 6 1 9" ${r} stroke-width="3"/><path d="M31 38v7M31 45c0 9-12 9-11 0M31 45c0 9 12 9 11 0" ${t} stroke-width="4"/>`,
  anzol: `<circle cx="42" cy="11" r="5.500" ${t} stroke-width="4.500"/><path d="M42 17v22c0 19-28 19-28 0v-8l9 8" ${t} stroke-width="6.500"/>`,
  peixe: `${peixe(32, 32, 1.550, f)}<circle cx="16" cy="29" r="3.200" ${l}/><path d="M26 29c4 2 4 6 1 9" ${r} stroke-width="3"/>`,
  molinete: `<circle cx="28" cy="34" r="22" ${f}/><circle cx="28" cy="34" r="13" ${r} stroke-width="3.500"/><circle cx="28" cy="34" r="4" ${l}/><path d="M28 34L52 14" ${t} stroke-width="6"/><circle cx="54" cy="12" r="6.500" ${f}/>`,
  folha: `<path d="M55 9C24 8 9 21 11 42l-4 12 5 2 4-9c22 6 39-8 39-38z" ${f}/><path d="M17 46c6-13 15-21 27-27" ${r} stroke-width="3.200"/>`,
  raio: `<path d="M38 5L12 36h16l-5 23 29-34H35z" ${f}/>`,
  estrela: `<path d="M32 5l8 17 19 2-14 13 4 19-17-9-17 9 4-19L5 24l19-2z" ${f}/>`,
};
export const icone = (nome, tam = 24) => `<svg class="ic" width="${tam}" height="${tam}" viewBox="0 0 64 64" aria-hidden="true">${D[nome]}</svg>`;

// Rodelas de tronco: três cortes diferentes, para não parecerem carimbo.
const CORTES = [
  ['M50 3c17-1 33 8 41 22 8 15 8 34 0 49C82 90 66 98 49 97 32 97 16 88 8 73 1 58 1 40 10 25 18 11 33 4 50 3z', 47, 53, -8],
  ['M47 3c18-2 35 5 43 20 9 14 9 33 2 48-8 16-24 26-42 26-17 0-34-7-42-22C0 60 2 41 9 27 17 13 31 5 47 3z', 53, 48, 24],
  ['M52 3c16 0 31 9 39 23 8 15 7 33-1 48-9 15-25 23-42 23-16-1-32-10-40-24C1 58 3 39 11 25 20 11 35 3 52 3z', 50, 50, 70],
];
/** Plaquinha de madeira com a marca queimada. */
export function placa(nome, tam = 60, corte = 0) {
  const [borda, x, y, g] = CORTES[corte % 3];
  const anel = (k, o) => `<ellipse cx="${50 + (x - 50) * (1 - k)}" cy="${50 + (y - 50) * (1 - k)}" rx="${40 * k}" ry="${38.500 * k}" transform="rotate(${g} 50 50)" fill="none" stroke="#a8713a" stroke-width="1.500" opacity="${o}"/>`;
  return `<svg class="placa" width="${tam}" height="${tam}" viewBox="0 0 100 104" style="color:#4b2a15;--furo:#e9bd80" aria-hidden="true"><path d="${borda}" transform="translate(0 6)" fill="#3d2413"/><path d="${borda}" fill="#6d4526"/><path d="${borda}" transform="translate(6.500 6.500) scale(.87)" fill="#ddab6b"/>${anel(.95, .55)}${anel(.78, .4)}${anel(.58, .3)}${anel(.36, .3)}<path d="M89 36l-13 4M14 74l10-7" stroke="#8a5a2e" stroke-width="1.800" opacity=".7"/><g transform="translate(22 21) scale(.875)">${D[nome]}</g></svg>`;
}
