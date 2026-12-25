// Desenhos coloridos dos itens da loja e do guarda-roupa (48 x 48).
const svg = (c) => `<svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true">${c}</svg>`;
const traco = (d, cor, w = 3) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const forma = (d, cor) => `<path d="${d}" fill="${cor}"/>`;
const bola = (x, y, r, cor) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}"/>`;

const vara = (cor, cabo, extra = '') => svg(traco('M9 41L40 7', cor, 3.2) + traco('M7 43l8-9', cabo, 6) + traco('M40 7q4 12 0 24', '#8aa0a8', 1) + bola(40, 33, 3, '#e8473f') + extra);

export const VARA = [
  vara('#b98d3f', '#6d4a2a', traco('M17 32l3 3M24 25l3 3M31 17l3 3', '#7c5a22', 1.6)),
  vara('#a8442c', '#3d2a22', bola(18, 36, 4.5, '#c9d4da') + bola(18, 36, 1.5, '#56636b')),
  vara('#2b3b47', '#111b22', bola(18, 36, 5.5, '#2aa5b0') + bola(18, 36, 2, '#0f3b42') + traco('M24 24l3 3', '#f2b441', 2)),
  vara('#e0bd66', '#8a6a34'),
  vara('#2f7d8c', '#22303a', bola(17, 37, 6.5, '#d9dee2') + bola(17, 37, 3.5, '#e9663c') + traco('M17 37l8 3', '#56636b', 2) + bola(26, 41, 2.2, '#22303a')),
];
export const ISCA = {
  minhoca: svg(traco('M9 33c5-13 12-11 16-5s11 6 13-6', '#d9776a', 7) + traco('M14 27l3 4M24 29l-2 4M33 30l3 3', '#b4584e', 1.5) + bola(37, 21, 1.4, '#4a2620')),
  massa: svg(forma('M9 31c0-11 6-18 15-18s15 7 15 18c0 6-7 9-15 9S9 37 9 31z', '#e8c67a') + bola(18, 27, 2.6, '#c99f4e') + bola(29, 31, 2.2, '#c99f4e') + bola(27, 20, 1.6, '#fbe4ac')),
  especial: svg(forma('M6 24c7-10 21-10 27 0-6 10-20 10-27 0z', '#f2b441') + forma('M31 24l11-9v18z', '#e9663c') + forma('M8 25c7 5 17 5 23 0-6 9-17 9-23 0z', '#e9663c') + bola(13, 22, 2.6, '#fff') + bola(13, 22, 1.3, '#22303a') + traco('M19 33v5a3 3 0 0 0 6 0', '#8aa0a8', 1.6)),
};
export function chapeu(tipo, cor) {
  const fita = '#fbf3e2';
  return svg({
    bone: forma('M11 29c0-11 6-17 14-17s13 6 13 17z', cor) + forma('M36 25c7 1 10 3 10 6H20z', cor) + forma('M11 29h27v3H11z', 'rgba(0,0,0,.18)') + bola(25, 12, 2.4, fita),
    palha: '<ellipse cx="24" cy="31" rx="22" ry="7" fill="#e3bd6a"/>' + forma('M13 30c0-12 4-17 11-17s11 5 11 17c-7 3-15 3-22 0z', '#efcd80') + forma('M13.4 25c7 3 14 3 21.2 0l.4 5c-7 3-15 3-22 0z', cor),
    pescador: forma('M14 27l3-13c4-2 10-2 14 0l3 13z', cor) + forma('M7 35l7-9c6 3 14 3 20 0l7 9c-10 4-24 4-34 0z', cor) + forma('M14.5 24c6 2 13 2 19 0l.5 4c-6 3-14 3-20 0z', fita),
    gorro: forma('M11 33c0-14 5-21 13-21s13 7 13 21z', cor) + forma('M9 31h30v8H9z', fita) + bola(24, 10, 5, fita),
    capitao: forma('M9 22c2-10 28-10 30 0l-4 9H13z', '#f7f3e8') + forma('M13 29h22v6H13z', '#22303a') + forma('M14 35c6 6 14 6 20 0z', '#22303a') + bola(24, 29, 3.4, '#f4cd55'),
    nenhum: bola(24, 28, 13, '#f0b98d') + forma('M11 27c0-10 6-15 13-15s13 5 13 15c-6-7-20-7-26 0z', '#3d2417'),
  }[tipo]);
}
export const ACESSORIO = {
  nenhum: svg(traco('M15 15l18 18M33 15L15 33', '#9fb0b5', 4)),
  oculos: svg(forma('M5 18h16v7a8 8 0 0 1-16 0zM27 18h16v7a8 8 0 0 1-16 0z', '#22303a') + traco('M21 20q3-3 6 0', '#22303a') + traco('M9 22l4-1', '#7fc4d0', 2)),
  bigode: svg(forma('M24 24c-4-6-12-5-18 4 6 6 14 6 18 0 4 6 12 6 18 0-6-9-14-10-18-4z', '#3d2417')),
  barba: svg(forma('M10 16c2 6 6 8 14 6 8 2 12 0 14-6 3 14-3 26-14 26S7 30 10 16z', '#3d2417') + traco('M19 27q5 4 10 0', '#f0b98d', 2)),
  mochila: svg(traco('M18 12a6 6 0 0 1 12 0', '#6b4128', 3) + forma('M11 16c0-5 4-7 13-7s13 2 13 7v22a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z', '#8a5a33') + forma('M15 27h18v11H15z', '#a9754a') + bola(24, 27, 2.2, '#f4cd55')),
  lenco: svg(forma('M9 15c9 6 21 6 30 0L24 40z', '#c23b3b') + bola(24, 19, 4, '#9e2a2a') + bola(20, 27, 1.5, '#fbf3e2') + bola(28, 27, 1.5, '#fbf3e2')),
};
