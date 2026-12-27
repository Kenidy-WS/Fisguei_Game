// Recados sobre a cena (26/12, escolha do Kenidy). Fala: dicas da pescaria, num balão que desvia da ação.
// Bilhete: novidades (missão, conquista, objeto), preso no anzol que desce ao lado do mapinha.
import { icone } from './icones.js';

const limite = (v, a, b) => Math.max(a, Math.min(b, v));
const calmo = matchMedia('(prefers-reduced-motion:reduce)');
/** Mola que chega sem estourar. forca: rapidez; freio 1: não passa do ponto. */
const mola = (s, k, alvo, forca, freio, dt) => { for (let q = Math.min(dt, 0.05); q > 0; q -= 1 / 120) { const d = Math.min(q, 1 / 120); s[`v${k}`] += ((alvo - s[k]) * forca * forca - s[`v${k}`] * 2 * freio * forca) * d; s[k] += s[`v${k}`] * d; } };

export function criarRecados({ topo, som, abrirDiario, moedas }) {
  // ---------- fala ----------
  const fala = document.createElement('div'); fala.id = 'fala'; fala.setAttribute('role', 'status');
  fala.innerHTML = '<svg aria-hidden="true"><path class="sombra"/><path class="borda"/><path class="borda"/><path class="miolo"/><path class="miolo"/></svg><div><i></i><p><b></b><span></span></p></div>';
  document.getElementById('hud').append(fala);
  const corpo = fala.querySelector('div'), [sombra, bordaA, bordaB, mioloA, mioloB] = fala.querySelectorAll('path');
  const F = { k: 0, vk: 0, x: 0, vx: 0, y: 0, vy: 0 }; let atual = null, proxima = null, espera = 0, resta = 0, W = 0, H = 0, lugar = null, rever = 0, desenho = '', idade = 0;

  function escrever(r) {
    corpo.querySelector('i').innerHTML = r.ic ? icone(r.ic, 25) : ''; corpo.querySelector('i').hidden = !r.ic;
    corpo.querySelector('b').textContent = r.titulo || ''; corpo.querySelector('span').textContent = r.txt || '';
    corpo.classList.toggle('so', !r.txt); W = corpo.offsetWidth; H = corpo.offsetHeight; lugar = null; rever = 0; idade = 0;
  }
  /** Quanto custa pôr o balão ali: cobrir a ação é caro; ficar longe de quem fala, um pouco. */
  function custo(x, y, c) {
    const e = x - W / 2, d = x + W / 2, t = y - H / 2, b = y + H / 2; let v = 0;
    for (const [px, py, r] of c.evitar) { const dx = Math.max(e - px, 0, px - d), dy = Math.max(t - py, 0, py - b), falta = r - Math.hypot(dx, dy); if (falta > 0) v += 300 + falta * 30; }
    for (const [re, rt, rd, rb] of c.telas) { const l = Math.min(d, rd) - Math.max(e, re), a = Math.min(b, rb) - Math.max(t, rt); if (l > 0 && a > 0) v += 500 + Math.min(l, a) * 25; }
    const [bx, by] = c.boca, qx = limite(bx, e, d), qy = limite(by, t, b), dist = Math.hypot(bx - qx, by - qy);
    const mx = (bx + qx) / 2, my = (by + qy) / 2; for (const [px, py, r] of c.linha) if (Math.hypot(mx - px, my - py) < r) { v += 12; break; }
    return v + Math.abs(dist - c.raio - 26) * 1.5 + (y - H / 2 > by ? 170 : 0);
  }
  function procurar(c) {
    const m = 12; let melhor = null, menor = Infinity;
    for (let y = c.alto + H / 2; y <= innerHeight - m - H / 2; y += 14) for (let x = m + W / 2; x <= innerWidth - m - W / 2 + 0.1; x += 14) {
      const v = custo(x, y, c) + (lugar ? Math.hypot(x - lugar[0], y - lugar[1]) * 0.6 : 0); if (v < menor) { menor = v; melhor = [x, y]; }
    }
    return melhor;
  }
  function desenhar(c) {
    const x = F.x, y = F.y + (calmo.matches ? 0 : Math.sin(idade * 1.9) * 1.4), k = 0.86 + F.k * 0.14;
    fala.style.transform = `translate(${(x - W / 2).toFixed(1)}px,${(y - H / 2 + (1 - F.k) * 9).toFixed(1)}px) scale(${k.toFixed(3)})`; fala.style.opacity = limite(F.k * 1.15 - 0.08, 0, 1).toFixed(3);
    // o rabicho sai da beira mais próxima e aponta para quem fala, sem encostar nele
    const quem = y - H / 2 > c.boca[1] ? c.pes : c.boca, [bx, by] = [quem[0] - x + W / 2, quem[1] - y + H / 2], r = Math.min(20, H / 2), qx = limite(bx, r + 12, W - r - 12), qy = limite(by, r * 0.8, H - r * 0.8), dentro = by > H || by < 0;
    const ex = dentro ? qx : bx < 0 ? 0 : W, ey = dentro ? (by > H ? H : 0) : qy, dx = bx - ex, dy = by - ey, l = Math.hypot(dx, dy) || 1, vai = limite(l - c.raio - 7, 0, 46), ux = dx / l, uy = dy / l;
    const nx = dentro ? 10 : 0, ny = dentro ? 0 : Math.min(10, H / 2 - 8), fx = ex - (dentro ? 0 : Math.sign(ex - W / 2) * 5), fy = ey - (dentro ? Math.sign(ey - H / 2) * 5 : 0);
    const d = `M${(fx - nx).toFixed(0)} ${(fy - ny).toFixed(0)}L${(ex + ux * vai).toFixed(0)} ${(ey + uy * vai).toFixed(0)}L${(fx + nx).toFixed(0)} ${(fy + ny).toFixed(0)}Z`, chave = d + W + H;
    if (chave === desenho) return; desenho = chave;
    const q = `M${r} 0Q${W / 2} -3 ${W - r} 0Q${W} 0 ${W} ${r}Q${W + 1.5} ${H / 2} ${W} ${H - r}Q${W} ${H} ${W - r} ${H}Q${W / 2} ${H + 2} ${r} ${H}Q0 ${H} 0 ${H - r}Q-1.500 ${H / 2} 0 ${r}Q0 0 ${r} 0Z`;
    sombra.setAttribute('d', q); bordaA.setAttribute('d', d); bordaB.setAttribute('d', q); mioloA.setAttribute('d', d); mioloB.setAttribute('d', q);
  }
  function animarFala(dt, cena) {
    if (!atual) {
      if (!proxima || (espera -= dt) > 0) return;
      atual = proxima; proxima = null; escrever(atual); resta = atual.dura; F.k = F.vk = 0; desenho = '';
    }
    const c = cena(); idade += dt;
    if (atual.baixo && !lugar) { lugar = [innerWidth / 2, innerHeight * 0.73]; [F.x, F.y] = lugar; F.vx = F.vy = 0; fala.style.visibility = 'visible'; } // lugar fixo, abaixo do pescador
    if (!lugar) { lugar = procurar(c); [F.x, F.y] = lugar; F.vx = F.vy = 0; rever = 0.3; fala.style.visibility = 'visible'; }
    else if (!atual.baixo && (rever -= dt) < 0) { rever = 0.3; if (custo(lugar[0], lugar[1], c) > 150) lugar = procurar(c); }
    mola(F, 'x', lugar[0], 7, 1, dt); mola(F, 'y', lugar[1], 7, 1, dt);
    const sai = (resta -= dt) < 0;
    if (calmo.matches) F.k = sai ? 0 : 1; else mola(F, 'k', sai ? 0 : 1, sai ? 10 : 6.5, 1, dt);
    if (sai && F.k < 0.06) { atual = null; fala.style.visibility = 'hidden'; return; }
    desenhar(c);
  }
  corpo.onclick = () => { resta = Math.min(resta, 0); };

  // ---------- bilhete ----------
  const bilhete = document.createElement('button'); bilhete.id = 'bilhete'; bilhete.innerHTML = '<svg class="linhada" aria-hidden="true"></svg><div><svg class="folhaB" aria-hidden="true"></svg><i></i><p><b></b><span></span><em></em></p><svg class="anzolB" viewBox="-12 -24 24 32" aria-hidden="true"><ellipse cy="1" rx="4.500" ry="3" fill="#5b3820"/><g fill="none" stroke-linecap="round"><path d="M0 -12V1M4 -16a4 4 0 1 1-8 0a4 4 0 1 1 8 0" stroke="#33302e" stroke-width="5.400"/><path d="M0 -12V1M4 -16a4 4 0 1 1-8 0a4 4 0 1 1 8 0" stroke="#c4ccd0" stroke-width="2.600"/></g></svg></div>';
  document.body.append(bilhete);
  const papel = bilhete.querySelector('div'), linhada = bilhete.querySelector('.linhada'), fila = [];
  linhada.innerHTML = '<path fill="none" stroke="#fff" stroke-width="1.800"/><g><path d="M0 -17V16" stroke="#4a2812" stroke-width="4" stroke-linecap="round"/><circle r="11.500" fill="#fff8ea" stroke="#4a2812" stroke-width="2.600"/><path d="M-11.500 0A11.500 11.500 0 0 1 11.500 0Z" fill="#e2432b" stroke="#4a2812" stroke-width="2.600" stroke-linejoin="round"/><path d="M-6 -4.500Q-4 -8 0 -8" stroke="#ff9c86" stroke-width="2.400" fill="none" stroke-linecap="round"/></g>';
  const riscoB = linhada.querySelector('path'), boiaB = linhada.querySelector('g');
  const B = { y: 0, vy: 0, a: 0, va: 0, f: 0, vf: 0 }; let lido = null, tempoB = 0, larg = 0, altB = 0, cx = 0, pouso = 0, dedo = null, saindoB = false, pagou = false;

  function folha(w, h) { // papel rasgado à mão, com duas dobras e a ponta virada
    let s = 31; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5) * 3, p = [], lado = (a, b, c, d, n) => { for (let i = 0; i < n; i++) p.push(`${(a + (c - a) * i / n + r()).toFixed(1)} ${(b + (d - b) * i / n + r()).toFixed(1)}`); };
    lado(2, 3, w - 3, 1, 9); lado(w - 2, 3, w - 1, h - 3, 4); lado(w - 3, h - 2, 3, h - 1, 13); lado(1, h - 3, 2, 4, 4);
    const d = `M${p.join('L')}Z`, a = w * 0.33, b = w * 0.69;
    return `<path d="${d}" transform="translate(2 6)" fill="#1d2a20" opacity=".32"/><path d="${d}" fill="#f0d9a8" stroke="#8d6233" stroke-width="2.200" stroke-linejoin="round"/><path d="M${a} 2L${a - 3} ${h - 2}L${b + 3} ${h - 2}L${b} 2Z" fill="#fff3cf" opacity=".42"/><path d="M${a} 2L${a - 3} ${h - 2}M${b} 2L${b + 3} ${h - 2}" stroke="#c9a566" stroke-width="1.500" opacity=".6"/><path d="M${w - 21} ${h - 2}L${w - 2} ${h - 19}L${w - 18} ${h - 16}Z" fill="#d3b173" stroke="#8d6233" stroke-width="1.500" stroke-linejoin="round"/>`;
  }
  function descer() {
    lido = fila.shift(); saindoB = pagou = false; dedo = null; const q = papel.querySelector('p').children;
    papel.querySelector('i').innerHTML = icone(lido.ic || 'certo', 38); q[0].textContent = lido.titulo; q[1].textContent = lido.texto || ''; q[1].hidden = !lido.texto;
    q[2].hidden = !lido.moedas && !lido.diario; q[2].innerHTML = lido.moedas ? `${icone('moeda', 24)}+${lido.moedas}` : 'Prêmio no Diário';
    bilhete.style.visibility = 'visible'; larg = papel.offsetWidth; altB = papel.offsetHeight; Object.assign(papel.querySelector('.folhaB').style, { width: `${larg}px`, height: `${altB}px` }); papel.querySelector('.folhaB').innerHTML = folha(larg, altB);
    cx = Math.max(Math.min(innerWidth - 12 - larg / 2, 104 + (innerWidth - 116) / 2), 104 + larg / 2); pouso = topo() + 90; tempoB = 0;
    Object.assign(B, calmo.matches ? { y: pouso, vy: 0, a: 0, va: 0, f: 0, vf: 0 } : { y: -altB, vy: 0, a: 0.075, va: 0, f: -0.12, vf: 0 });
  }
  function pagar() { // as moedas saem do papel e vão para o contador
    pagou = true; const fim = moedas(); if (!fim || calmo.matches) return;
    for (let i = 0; i < 5; i++) {
      const e = document.createElement('i'); e.className = 'voa'; e.innerHTML = icone('moeda', 24); document.body.append(e); const x = cx + (i - 2) * 20, y = B.y + altB * 0.7;
      e.animate([{ transform: `translate(${cx - 12}px,${y - 12}px) scale(.4)`, opacity: 0 }, { transform: `translate(${x - 12}px,${y + 16}px)`, opacity: 1, offset: 0.4, easing: 'ease-in' }, { transform: `translate(${fim[0] - 12}px,${fim[1] - 12}px) scale(.9)`, opacity: 1 }], { duration: 950, delay: i * 95, fill: 'both', easing: 'ease-out' }).onfinish = () => { e.remove(); if (!i) som(); };
    }
  }
  function animarBilhete(dt, pode) {
    if (!lido) { if (!fila.length || !pode) return; descer(); }
    if (!pode && !dedo) saindoB = true; // a briga começou: sai da frente
    tempoB += dt; if (tempoB > (lido.dura || 4.6) && !dedo) saindoB = true; if (lido.moedas && !pagou && tempoB > 1.3) pagar();
    if (dedo) { B.a += (limite(dedo.x / (pouso + 60), -0.4, 0.4) - B.a) * (1 - Math.exp(-dt * 18)); B.y += (pouso + (dedo.y > 0 ? dedo.y * 0.3 : dedo.y) - B.y) * (1 - Math.exp(-dt * 18)); B.va = B.vy = 0; }
    else if (calmo.matches) { if (saindoB) B.y = -999; }
    else { if (saindoB) { B.vy -= 900 * dt; B.y += B.vy * dt; } else mola(B, 'y', pouso, 4.4, 0.88, dt); mola(B, 'a', 0, 4.8, 0.13, dt); }
    mola(B, 'f', -B.a * 1.05, 8, 0.2, dt);
    if (B.y < -altB - 40 && saindoB) { lido = null; bilhete.style.visibility = 'hidden'; return; }
    const px = cx + Math.sin(B.a) * (B.y + 60), k = (B.y - 32) / (B.y + 14 || 1), bx = cx + (px - cx) * k, by = B.y - 46;
    papel.style.transform = `translate(${(px - larg / 2).toFixed(1)}px,${(B.y - 9).toFixed(1)}px) rotate(${B.f.toFixed(4)}rad)`;
    riscoB.setAttribute('d', `M${cx} -14L${bx.toFixed(1)} ${(by - 13).toFixed(1)}M${bx.toFixed(1)} ${(by + 14).toFixed(1)}L${px.toFixed(1)} ${(B.y - 19).toFixed(1)}`); boiaB.setAttribute('transform', `translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${(-B.a * 57.3).toFixed(1)})`);
  }
  papel.onpointerdown = (e) => { if (saindoB || !lido) return; papel.setPointerCapture(e.pointerId); dedo = { x: 0, y: 0, x0: e.clientX, y0: e.clientY }; };
  papel.onpointermove = (e) => { if (dedo) { dedo.x = e.clientX - dedo.x0; dedo.y = e.clientY - dedo.y0; } };
  papel.onpointerup = papel.onpointercancel = (e) => {
    if (!dedo) return; const d = dedo; dedo = null; tempoB = Math.max(tempoB, 2.4);
    if (d.y < -30) saindoB = true; else if (Math.hypot(d.x, d.y) < 8 && e.type === 'pointerup') { saindoB = true; if (lido.diario) abrirDiario(); }
  };

  return {
    /** Dica da pescaria. dura: segundos à vista; nunca menos que o tempo de ler. */
    dizer({ txt = '', titulo = '', ic = '', dura = 3.2, ja = false, baixo = false }) {
      const r = { txt, titulo, ic, baixo, dura: Math.max(dura, 1.7 + (txt.length + titulo.length) * 0.05) };
      if (atual && atual.txt === txt && atual.titulo === titulo) { resta = r.dura; proxima = null; return; }
      proxima = r; espera = ja ? 0 : 0.35; if (atual) resta = Math.min(resta, 0);
    },
    calar() { proxima = null; if (atual) resta = Math.min(resta, 0); },
    bilhete(r) { fila.push(r); },
    /** Área que o bilhete ocupa, para a fala desviar dela. */
    ocupa: () => (lido ? [cx - larg / 2 - 8, 0, cx + larg / 2 + 8, pouso + altB + 8] : null),
    ativo: () => !!(atual || proxima || lido || fila.length),
    /** pode: há sossego para um bilhete (fora da briga e sem janela aberta). */
    animar(dt, cena, pode) { animarBilhete(dt, pode); animarFala(dt, cena); },
  };
}
