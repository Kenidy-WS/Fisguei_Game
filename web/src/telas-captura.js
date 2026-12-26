import { PEIXES, RARIDADE, COR_RARIDADE } from './peixes.js';
import { PORTE, MEDALHA, PREMIO_MAESTRIA } from './regras.js';
import { foto } from './sistema.js';

/** Depois da captura: o peixe continua na cena, em 3D, e a ficha sobe por baixo. */
export function telaDaCaptura(kit, telas) {
  const { $, el, html, kg, icone, acoes, estado, som, vibrar, mostrar, falar } = kit, caixa = $('#premio');
  let guardando = 0;
  function guardar() { caixa.classList.add('saindo'); guardando = setTimeout(() => { caixa.hidden = true; caixa.classList.remove('saindo'); }, 320); }
  function abrirFoto() {
    const img = acoes.fotografar(), f = $('#foto'); som.foto();
    f.innerHTML = `<img src="${img}" alt="Foto da captura"><div class="botoes"></div>`; f.hidden = false;
    const botoes = f.querySelector('.botoes');
    for (const [ic, nome, fn] of [['guardar', 'Salvar', () => foto(img, 'salvar')], ['enviar', 'Compartilhar', () => foto(img, 'compartilhar')], ['fechar', 'Fechar', () => { f.hidden = true; f.innerHTML = ''; }]]) {
      const b = html('button', ic === 'fechar' ? 'neutro' : '', `${icone(ic, 22)}<b>${nome}</b>`); b.onclick = () => { som.toque(); fn(); if (ic === 'guardar' && window.webkit) { b.querySelector('b').textContent = 'Pronto!'; } }; botoes.append(b);
    }
  }
  return {
    captura(r) {
      mostrar(null, true); falar('');
      const p = r.peixe, selos = [];
      if (r.dourado) selos.push(['ouro', 'Dourado!']);
      if (r.novo) selos.push(['novo', 'Novo!']); else if (r.recorde) selos.push(['recorde', 'Recorde!']); else if (r.lugar && r.lugar <= 3) selos.push(['posto', `${r.lugar}º maior`]);
      if (r.porte === 2) selos.push(['trofeu', 'Troféu']);
      const c = html('div', `cartaoPeixe${r.dourado ? ' dourado' : ''}`, `<div class="selos">${selos.map(([k, t]) => `<i class="${k}">${t}</i>`).join('')}</div>
        <span class="etiqueta" style="background:${COR_RARIDADE[p.raridade]}">${RARIDADE[p.raridade]}</span><h2>${p.nome}</h2>
        <div class="medidas"><div><b>${kg(r.peso)}</b><span>peso</span></div><div><b>${r.cm} cm</b><span>tamanho</span></div><div><b>${PORTE[r.porte]}</b><span>porte</span></div></div>
        <div class="ganhos"><div>${icone('moeda', 26)}+${r.moedas}</div><div>${icone('estrela', 24)}+${r.xp} XP</div></div><div class="marcos"></div>`);
      const marcos = c.querySelector('.marcos'), marco = (ic, t, forte) => marcos.append(html('p', forte ? 'forte' : '', `${icone(ic, 18)}<span>${t}</span>`));
      if (r.novaRegiao) marco('mapa', `Nova região: ${r.novaRegiao.nome}`, true);
      if (r.subiu) { const novos = PEIXES.filter((q) => q.nivel === r.subiu && !r.novaRegiao).map((q) => q.nome); marco('estrela', `Nível ${r.subiu}!${novos.length ? ` Novos peixes: ${novos.join(', ')}` : ''}`, true); }
      if (r.regiaoCompleta) marco('trofeu', `${r.regiaoCompleta.nome} completa! +${r.regiaoCompleta.premio} moedas`, true);
      if (r.maestria) marco('medalha', `Maestria ${MEDALHA[r.maestria - 1].toLowerCase()} em ${p.nome}! +${PREMIO_MAESTRIA[r.maestria - 1].moedas} moedas`, true);
      for (const m of r.missoes) marco(m.titulo === 'Conquista' ? 'medalha' : 'certo', m.texto);
      if (r.doDia) marco('peixe', 'Peixe do dia: moedas em dobro');
      if (r.doEvento) marco('estrela', `${r.doEvento}: bônus do evento`);
      if (r.isca) marco('iscas', 'Isca preferida: bônus');
      const botoes = el('div', 'botoes'), f = html('button', 'camera', icone('foto', 28)); f.setAttribute('aria-label', 'Tirar foto'); f.onclick = () => { vibrar('leve'); abrirFoto(); };
      const b = el('button', 'principal', 'Continuar'); b.onclick = () => { som.toque(); guardar(); acoes.continuar(); };
      // um toque apressado não pula a comemoração
      b.style.pointerEvents = 'none'; setTimeout(() => { b.style.pointerEvents = ''; }, 600);
      botoes.append(f, b); c.append(botoes);
      if (r.novaRegiao) { const ir = el('button', 'secundario', `Viajar para ${r.novaRegiao.nome}`); ir.onclick = () => { som.toque(); guardar(); acoes.continuar(); acoes.viajar(r.novaRegiao.id); }; c.append(ir); }
      const n = estado.dicas.girar || 0; if (n < 2) estado.dicas.girar = n + 1;
      caixa.replaceChildren(...(n < 2 ? [html('p', 'gire', '<i></i>Arraste para girar')] : []), c); caixa.className = ''; clearTimeout(guardando); caixa.hidden = false;
    },
  };
}
