// Ícones do Fisguei: silhuetas cheias, como marcas a fogo na madeira. Desenho em 64 x 64.
// "f" pinta com a cor do texto; "l" abre o recorte claro.
const f = 'fill="currentColor"', l = 'fill="var(--furo,#f7ead0)"', t = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"', r = 'fill="none" stroke="var(--furo,#f7ead0)" stroke-linecap="round" stroke-linejoin="round"';
const peixe = (x, y, s, cor) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-17 1c5-10 19-13 27-3l8-7c1 5 0 7-1 10 2 3 2 6 2 10l-9-6c-8 8-22 7-27-4z" ${cor}/>`;
/** Anzol com argola, haste, curva, ponta afiada e farpa. */
const gancho = (cor = 'currentColor') => `<circle cx="42" cy="9" r="5" fill="none" stroke="${cor}" stroke-width="4.200"/><path d="M42 14.500v23.500c0 17.500-27 17.500-27 0.500" fill="none" stroke="${cor}" stroke-width="6.600" stroke-linecap="butt"/><path d="M11.700 39.500c0-7 0.800-13 3.700-19.500 1.800 4 2.600 7.200 2.900 10.200l6.200 6.300-6.200-0.300v3.300z" fill="${cor}"/>`;
const D = {
  amigos: `<circle cx="42" cy="18" r="10" fill="currentColor" opacity=".72"/><path d="M27 50c0-22 31-23 34-2 0 3-1 4-4 4H30c-2 0-3-1-3-2z" fill="currentColor" opacity=".72"/><circle cx="22" cy="25" r="12" fill="currentColor" stroke="var(--furo,#f7ead0)" stroke-width="3"/><path d="M2 55c0-25 40-25 40 0 0 3-1 4-4 4H6c-3 0-4-1-4-4z" fill="currentColor" stroke="var(--furo,#f7ead0)" stroke-width="3"/>`,
  copiar: `<path d="M22 6h30c3 0 4 1 4 4v34h-8V14H22z" fill="currentColor"/><rect x="8" y="20" width="34" height="38" rx="5" fill="currentColor"/>`,
  lapis: `<path d="M8 56l4-15L42 11l11 11-30 30zM46 7l4-3 11 11-3 4z" fill="currentColor"/>`,
  pontos: `<circle cx="14" cy="32" r="6" fill="currentColor"/><circle cx="32" cy="32" r="6" fill="currentColor"/><circle cx="50" cy="32" r="6" fill="currentColor"/>`,
  album: `<path d="M31 17C24 12 15 11 6 13v36c9-2 18-1 25 4zM33 17c7-5 16-6 25-4v36c-9-2-18-1-25 4z" ${f}/>${peixe(45, 30, .5, l)}<path d="M12 22c5-.6 9 0 13 2M12 30c5-.6 9 0 13 2M12 38c5-.6 9 0 13 2" ${r} stroke-width="3"/>`,
  loja: `<path d="M10 34h44v22c0 1-1 2-2 2H12c-1 0-2-1-2-2z" ${f}/><path d="M17 40h12v18H17zM35 40h13v10H35z" ${l}/><path d="M12 8h40l8 17H4z" ${f}/><path d="M4 25c0 11 14 11 14 0 0 11 14 11 14 0 0 11 14 11 14 0 0 11 14 11 14 0z" ${f}/><path d="M22 10l-4 15M32 10v15M42 10l4 15" ${r} stroke-width="3.200"/>`,
  camisa: `<path d="M21 7c2 7 5 11 11 14 6-3 9-7 11-14l9 5c3 2 4 4 3 7l-3 10v26c0 2-1 3-3 3H15c-2 0-3-1-3-3V29L9 19c-1-3 0-5 3-7z" ${f}/><path d="M32 24v34" ${r} stroke-width="3"/><path d="M17 38h10v11H17zM37 38h10v11H37z" ${l}/><path d="M17 42h10M37 42h10" ${t} stroke-width="2.200"/><path d="M38 28h8" ${r} stroke-width="3"/>`,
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
  minhoca: `<path d="M7 42c4 11 17 11 20 0 3-12 4-22 14-22 8 0 12 6 11 14" ${t} stroke-width="12"/><path d="M12 53l4-7M27 34l7 3M37 16l3 7" ${r} stroke-width="2.600"/><circle cx="50" cy="31" r="2" ${l}/><circle cx="55" cy="32" r="2" ${l}/>`,
  massa: `<circle cx="21" cy="42" r="14" ${f}/><circle cx="44" cy="43" r="13" ${f}/><circle cx="33" cy="22" r="13.500" ${f}/><path d="M14 38c1-3 3-5 6-5M38 39c1-3 3-4 5-4M26 19c1-3 3-5 6-5" ${r} stroke-width="3"/><path d="M27 34c2 2 5 3 8 2M32 45v-8" ${r} stroke-width="2.200"/>`,
  especial: `<circle cx="28" cy="38" r="19" ${f}/><path d="M28 27l3.200 7 7.600.9-5.600 5.200 1.500 7.500-6.700-3.800-6.700 3.800 1.500-7.500-5.600-5.200 7.600-.9z" ${l}/><path d="M50 6l2.800 8.200L61 17l-8.200 2.800L50 28l-2.800-8.200L39 17l8.200-2.800zM55 37l1.700 4.800 4.800 1.700-4.800 1.700L55 50l-1.700-4.800-4.800-1.700 4.800-1.700z" ${f}/>`,
  iscas: `<path d="M39.500 14V42C39.500 64 6.500 64 6.500 42V33C6.500 27 8 22 11.500 16 14.500 21 15.600 25 15.800 29.500L24.500 40 15 37.200V42C15 53 32.500 53 32.500 42V14z" ${f} stroke="currentColor" stroke-width="1.200" stroke-linejoin="round"/><circle cx="36" cy="8.500" r="4.800" fill="none" stroke="currentColor" stroke-width="4.400"/><path d="M41 7C50 1 60 6 58.500 16c-1.500 8-10 10-9 19 .8 7 8 8 7 18" ${t} stroke-width="3.800"/><path d="M30.500 20.500l11-3M30.500 26.500l11-3" ${r} stroke-width="2.600"/>`,
  trofeu: `<path d="M17 8h30v13c0 10-6 17-15 17s-15-7-15-17z" ${f}/><path d="M17 13H7c0 10 4 15 12 16M47 13h10c0 10-4 15-12 16" ${t} stroke-width="4.500"/><path d="M28 36h8v10h-8zM19 46h26v9H19z" ${f}/>`,
  lupa: `<circle cx="27" cy="27" r="17" ${t} stroke-width="7"/><path d="M41 41l15 15" ${t} stroke-width="10"/><path d="M18 26c1-5 4-8 9-8" ${t} stroke-width="3.600"/>`,
  oculos: `<path d="M3 19c0-2 1-3 3-3l20 1c3 0 5 2 6 2s3-2 6-2l20-1c2 0 3 1 3 3v5l-3 17c-1 4-3 6-7 6H42c-4 0-6-2-7-6l-2-11h-2l-2 11c-1 4-3 6-7 6H13c-4 0-6-2-7-6L3 24z" ${f}/><path d="M10 22h16l-2 15c0 3-2 4-4 4h-5c-3 0-4-1-4-4zM38 22h16l-1 15c0 3-1 4-4 4h-5c-2 0-4-1-4-4z" ${l} opacity=".35"/><path d="M13 25l-1 6M41 25l-1 6" ${r} stroke-width="3"/>`,
  cadeira: `<path d="M14 6l10 30h28M14 40l34 18M48 36L18 58" ${t} stroke-width="6"/><path d="M12 7l10 28 6-2L18 5zM24 32h26v8H24z" ${f}/>`,
  sino: `<path d="M32 6c12 0 18 9 18 20 0 12 4 16 8 20H6c4-4 8-8 8-20C14 15 20 6 32 6z" ${f}/><path d="M25 51c1 8 13 8 14 0" ${t} stroke-width="5"/>`,
  boia: `<path d="M32 3v14" ${t} stroke-width="5"/><path d="M12 36a20 20 0 0 1 40 0z" ${f}/><path d="M12 40h40a20 20 0 0 1-40 0z" ${f} opacity=".62"/><path d="M19 30c2-5 5-8 9-9" ${r} stroke-width="3.500"/><path d="M3 55c5-4 9-4 14 0s9 4 14 0 9-4 14 0 9 4 14 0" ${t} stroke-width="4.500"/>`,
  fisgar: `<g transform="translate(-1 1)">${gancho()}</g><path d="M53 25l8-4M55 36.500h8M52 48l7 5" ${t} stroke-width="5"/>`,
  anzol: gancho(),
  peixe: `${peixe(32, 32, 1.550, f)}<circle cx="16" cy="29" r="3.200" ${l}/><path d="M26 29c4 2 4 6 1 9" ${r} stroke-width="3"/>`,
  molinete: `<circle cx="32" cy="35" r="22" ${f}/><circle cx="32" cy="35" r="15.500" ${r} stroke-width="3"/><path d="M22 6h20v7H22z" ${f}/><g class="manivela"><path d="M32 35L51 20" stroke="var(--furo,#f7ead0)" stroke-width="11" stroke-linecap="round"/><path d="M32 35L51 20" ${t} stroke-width="6.500"/><circle cx="53" cy="18.500" r="7" ${f} stroke="var(--furo,#f7ead0)" stroke-width="2.500"/><circle cx="32" cy="35" r="5.500" ${l}/></g>`,
  folha: `<path d="M55 9C24 8 9 21 11 42l-4 12 5 2 4-9c22 6 39-8 39-38z" ${f}/><path d="M17 46c6-13 15-21 27-27" ${r} stroke-width="3.200"/>`,
  raio: `<path d="M38 5L12 36h16l-5 23 29-34H35z" ${f}/>`,
  linha: `<circle cx="28" cy="34" r="22" ${f}/><circle cx="28" cy="34" r="8" ${l}/><path d="M14 27a16 16 0 0 1 14-9M42 41a16 16 0 0 1-14 9M12 35a16 16 0 0 0 5 11" ${r} stroke-width="3"/><path d="M48 24C62 20 60 8 50 8" ${t} stroke-width="4.500"/>`,
  correio: `<rect x="5" y="13" width="54" height="40" rx="6" ${f}/><path d="M10 19l22 18 22-18" ${r} stroke-width="5"/><path d="M11 47l14-13M53 47L39 34" ${r} stroke-width="3.500"/>`,
  presente: `<path d="M32 18C27 4 11 3 13 12c1 5 11 6 19 6zM32 18C37 4 53 3 51 12c-1 5-11 6-19 6z" ${t} stroke-width="5"/><path d="M8 18h48c2 0 3 1 3 3v10H5V21c0-2 1-3 3-3zM9 35h46v19c0 2-1 3-3 3H12c-2 0-3-1-3-3z" ${f}/><path d="M28 18h8v13h-8zM28 35h8v22h-8z" ${l}/>`,
  caixa: `<path d="M22 18c0-13 20-13 20 0" ${t} stroke-width="5"/><path d="M8 18h48c2 0 3 1 3 3v11H5V21c0-2 1-3 3-3zM5 36h54v17c0 2-1 3-3 3H8c-2 0-3-1-3-3z" ${f}/><path d="M27 31h10v11H27z" ${l}/>`,
  fruta: `<circle cx="22" cy="42" r="15" ${f}/><circle cx="44" cy="38" r="13" ${f}/><path d="M24 28C26 14 38 10 50 8 48 20 38 24 26 26M43 26C42 18 45 12 50 8" ${t} stroke-width="4"/><path d="M14 38c1-4 4-6 7-6M37 34c1-3 4-5 7-5" ${r} stroke-width="3.200"/>`,
  artificial: `<path d="M8 30c10-16 34-16 44-2l8-6v20l-8-6C42 50 18 48 8 30z" ${f}/><circle cx="20" cy="27" r="4" ${l}/><path d="M31 20c4 6 4 15 0 21M40 22c3 5 3 11 0 16" ${r} stroke-width="3.500"/><path d="M27 44v7c0 6 8 6 8 0M20 51c0 5 7 5 7 0" ${t} stroke-width="3.500"/>`,
  sol: `<circle cx="32" cy="32" r="14" ${f}/><path d="M32 5v8M32 51v8M5 32h8M51 32h8M13 13l6 6M45 45l6 6M13 51l6-6M45 19l6-6" ${t} stroke-width="6"/>`,
  chuva: `<path d="M17 40c-15-1-14-20 1-20C21 5 45 6 46 21c14 0 14 19 1 19z" ${f}/><path d="M20 47l-4 11M33 47l-4 11M46 47l-4 11" ${t} stroke-width="5"/>`,
  neblina: `<path d="M8 20h34M20 32h38M6 44h30M44 44h10M50 20h6M6 32h6" ${t} stroke-width="6.500"/>`,
  lua: `<path d="M41 6A27 27 0 1 0 58 42 23 23 0 0 1 41 6z" ${f}/>`,
  foto: `<path d="M22 12h20l4 8h9c3 0 4 1 4 4v25c0 3-1 4-4 4H9c-3 0-4-1-4-4V24c0-3 1-4 4-4h9z" ${f}/><circle cx="32" cy="36" r="11" ${l}/><circle cx="32" cy="36" r="6" ${f}/>`,
  enviar: `<path d="M32 40V8M20 19L32 7l12 12" ${t} stroke-width="7"/><path d="M16 30h-5v26h42V30h-5" ${t} stroke-width="7"/>`,
  guardar: `<path d="M32 7v32M20 28l12 12 12-12M11 45v11h42V45" ${t} stroke-width="7"/>`,
  nuvem: `<path d="M18 52c-20 0-19-25-2-26C18 6 45 5 48 24c17 1 16 28-2 28z" ${f}/><path d="M22 36l8 8 14-15" ${r} stroke-width="5.500"/>`,
  sair: `<path d="M9 7h30c2 0 3 1 3 3v12h-8V15H17v34h17v-7h8v12c0 2-1 3-3 3H9c-2 0-3-1-3-3V10c0-2 1-3 3-3z" ${f}/><path d="M26 32h30M46 21l11 11-11 11" ${t} stroke-width="7"/>`,
  medalha: `<path d="M17 4h12l7 18-9 4zM47 4H35l-7 18 9 4z" ${f} opacity=".75"/><circle cx="32" cy="42" r="18" ${f}/><path d="M32 31l3.500 7 7.500 1-5.500 5.300 1.300 7.500L32 48.200l-6.800 3.600 1.300-7.500L21 39l7.500-1z" ${l}/>`,
  carimbo: `<rect x="7" y="12" width="50" height="45" rx="7" ${f}/><path d="M19 6v11M45 6v11" ${t} stroke-width="6"/><path d="M13 25h38v26H13z" ${l}/><path d="M22 38l7 7 14-14" ${t} stroke-width="6"/>`,
  viveiro: `<path d="M8 12h48v38c0 4-2 6-6 6H14c-4 0-6-2-6-6z" ${f}/><path d="M13 20c5-4 8-4 13 0s8 4 13 0 8-4 12 0" ${r} stroke-width="3.500"/>${peixe(33, 38, .72, l)}`,
  camisas: `<path d="M21 7c2 7 5 11 11 14 6-3 9-7 11-14l9 5c3 2 4 4 3 7l-3 10v26c0 2-1 3-3 3H15c-2 0-3-1-3-3V29L9 19c-1-3 0-5 3-7z" ${f}/>`,
  vara: `<path d="M8 58L52 8" ${t} stroke-width="5.500"/><path d="M8 58l11-13" ${t} stroke-width="11"/><circle cx="29" cy="43" r="8" ${f}/><path d="M52 8c4 14 2 24-1 34" ${t} stroke-width="2.600"/><path d="M51 42c0 8-9 8-8 1" ${t} stroke-width="3.500"/>`,
  solta: `<path d="M18 62c-6-6-10-13-14-20-2-4 3-7 6-4l6 6V24c0-5 7-5 7 0v14h2V18c0-5 7-5 7 0v20h2V21c0-5 7-5 7 0v18h2V27c0-5 7-5 7 0v18c0 8-3 13-7 17z" ${f}/><path d="M56 26V6M48 13l8-9 8 9" transform="translate(-3 0)" ${t} stroke-width="5"/>`,
  relogio: `<circle cx="32" cy="34" r="25" ${f}/><path d="M32 19v16l11 7" ${r} stroke-width="6"/><path d="M25 5h14" ${t} stroke-width="6"/>`,
  dedo: `<path d="M23 62c-5-7-10-12-14-19-2-4 3-8 7-4l6 6V20c0-6 9-6 9 0v16c12 0 24 2 24 12 0 6-2 10-4 14z" ${f}/><path d="M14 20a13 13 0 1 1 25 0M6 22a21 21 0 1 1 41 0" ${t} stroke-width="4.500"/>`,
  arrasta: `<path d="M26 32H6M14 21L4 32l10 11M38 32h20M50 21l10 11-10 11" ${t} stroke-width="7.500"/><circle cx="32" cy="32" r="8" ${f}/>`,
  perdeu: `${peixe(38, 38, 1.15, f)}<path d="M8 4c2 14 14 12 14 24M4 8c6 4 10 4 14 2" ${t} stroke-width="4.500"/>`,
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

/** Botão de ação: tampo de tronco com o miolo pintado e um sulco em volta, onde corre o medidor. */
export const tampo = () => `<svg viewBox="0 0 128 134" aria-hidden="true">
  <path d="M64 6c21-1 41 9 51 28 10 18 10 42 0 60-10 19-30 29-52 28-21 0-40-11-50-29C3 75 4 52 14 34 24 16 42 7 64 6z" transform="translate(0 7)" fill="#2f1b0e"/>
  <path d="M64 4c21-1 41 9 51 28 10 18 10 42 0 60-10 19-30 29-52 28-21 0-40-11-50-29C3 73 4 50 14 32 24 14 42 5 64 4z" fill="#6d4526"/>
  <path d="M13 45l-4 12M10 74l5 11M116 44l4 13M118 78l-5 10M46 7l12-1M78 117l-13 1" stroke="#4d2f19" stroke-width="3" stroke-linecap="round"/>
  <circle cx="64" cy="62" r="52.500" fill="#ddab6b"/><circle cx="64" cy="62" r="50" fill="none" stroke="#b98146" stroke-width="1.200"/>
  <circle cx="64" cy="62" r="46" fill="none" stroke="#54331b" stroke-width="8.500"/><circle cx="64" cy="62.800" r="46" fill="none" stroke="#7d5230" stroke-width="5.500"/>
  <circle id="prazo" cx="64" cy="62" r="46" pathLength="289" fill="none" transform="rotate(-90 64 62)"/>
  <circle cx="64" cy="62" r="40" fill="#54331b"/><circle class="miolo" cx="64" cy="61" r="38.500"/>
  <g fill="none" stroke="#fff" opacity=".13" stroke-width="2" stroke-linecap="round"><path d="M34 46c12-7 44-9 61-2M30 60c18-4 50-5 68 0M33 76c16-4 44-4 62 1"/></g>
  <path d="M34 80a36 36 0 0 0 60 0" fill="none" stroke="#000" opacity=".16" stroke-width="5" stroke-linecap="round"/></svg>`;
