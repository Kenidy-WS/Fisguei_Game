// Desenhos coloridos dos iscas (48 x 48).
const svg = (c) => `<svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true">${c}</svg>`;
const traco = (d, cor, w = 3) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const forma = (d, cor) => `<path d="${d}" fill="${cor}"/>`;
const bola = (x, y, r, cor) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}"/>`;

export const ISCA = {
  minhoca: svg(traco('M9 33c5-13 12-11 16-5s11 6 13-6', '#d9776a', 7) + traco('M14 27l3 4M24 29l-2 4M33 30l3 3', '#b4584e', 1.5) + bola(37, 21, 1.4, '#4a2620')),
  massa: svg(forma('M9 31c0-11 6-18 15-18s15 7 15 18c0 6-7 9-15 9S9 37 9 31z', '#e8c67a') + bola(18, 27, 2.6, '#c99f4e') + bola(29, 31, 2.2, '#c99f4e') + bola(27, 20, 1.6, '#fbe4ac')),
  fruta: svg(bola(19, 30, 10, '#c9352f') + bola(31, 27, 8.5, '#e2574a') + traco('M20 21c2-7 8-10 15-12', '#6b4128', 2.4) + forma('M24 14c3-7 10-8 15-6-3 6-9 9-15 6z', '#5ca545') + traco('M13 27c1-3 3-4 5-4M27 23c1-2 3-3 5-3', '#ffb9a8', 2)),
  artificial: svg(forma('M5 24c8-12 25-12 33 0l7-6v13l-7-6C30 36 13 36 5 24z', '#2f8fb0') + forma('M7 26c8 8 22 8 30-1-7 9-22 10-30 1z', '#e9eef0') + bola(13, 22, 3, '#fff') + bola(13, 22, 1.5, '#22303a') + traco('M22 17c3 4 3 9 0 13M28 18c2 4 2 8 0 11', '#e9453a', 2) + traco('M19 34v5a3 3 0 0 0 6 0M30 32v4a3 3 0 0 0 5 0', '#8aa0a8', 1.6)),
  stick: svg(forma('M5 25c8-9 27-10 37-1-10 9-29 8-37-1z', '#3f7f66') + forma('M6 26c9 6 25 7 35-1-9 10-28 9-35 1z', '#f3ead0') + forma('M33 18.500c4 1 7 3 9 5.500-2 2.500-5 4.500-9 5.500 2-4 2-7 0-11z', '#d8392b') + bola(34, 22, 2.6, '#fff2b0') + bola(34.500, 22, 1.3, '#111') + traco('M16 32v4a3 3 0 0 0 5 0M31 31v4a3 3 0 0 0 5 0', '#c9d1d6', 1.6)),
  popper: svg(forma('M5 25c8-5 19-10 30-11v22C24 35 13 30 5 25z', '#f29a2e') + forma('M5 25c8 5 19 10 30 11v-7c-12 0-22-1-30-4z', '#ffd45a') + '<ellipse cx="36" cy="25" rx="6" ry="11" fill="#9c1f17" stroke="#f8f0dd" stroke-width="2.500"/>' + bola(28, 20, 2.8, '#fff2b0') + bola(28.600, 20, 1.4, '#111') + traco('M20 34v4a3 3 0 0 0 5 0', '#c9d1d6', 1.6) + bola(43, 13, 2.2, '#cdf4ff') + bola(44, 36, 1.5, '#cdf4ff')),
  sapo: svg(traco('M16 31L7 38l8 3M32 31l9 7-8 3', '#4f9130', 4) + '<ellipse cx="24" cy="26" rx="12" ry="14" fill="#69ad3c"/>' + traco('M19 20v14M29 20v14', '#d9e86a', 2) + bola(17, 15, 5, '#4f9130') + bola(31, 15, 5, '#4f9130') + bola(17, 14, 3, '#fff2b0') + bola(31, 14, 3, '#fff2b0') + bola(17, 14, 1.5, '#111') + bola(31, 14, 1.5, '#111')),
  especial: svg(bola(22, 27, 13, '#f2b441') + bola(18, 22, 4, '#ffe58a') + forma('M22 19l2.4 5.200 5.600.7-4.1 3.9 1.1 5.6-5-2.8-5 2.8 1.1-5.6-4.1-3.9 5.6-.7z', '#fff6d8') + forma('M37 5l2.1 6 6 2.1-6 2.1-2.100 6-2.100-6-6-2.100 6-2.100z', '#ffd34d') + forma('M41 28l1.300 3.700 3.700 1.300-3.700 1.300-1.300 3.700-1.300-3.700-3.700-1.300 3.700-1.300z', '#ffd34d')),
};
