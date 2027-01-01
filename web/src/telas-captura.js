import { PEIXES, RARIDADE, COR_RARIDADE } from './peixes.js';
import { PORTE, MEDALHA, PREMIO_MAESTRIA } from './regras.js';
import { foto, salvar } from './sistema.js';
import { MOLDURAS } from './molduras.js';
import { placa } from './icones.js';

/** Depois da captura: o peixe continua na cena, em 3D, e a ficha sobe por baixo. */
export function telaDaCaptura(kit, telas) {
  const { $, el, html, kg, icone, acoes, estado, som, vibrar, mostrar, falar } = kit, caixa = $('#premio');
  let guardando = 0;
  function guardar() { caixa.classList.add('saindo'); guardando = setTimeout(() => { caixa.hidden = true; caixa.classList.remove('saindo'); }, 320); }
  /** Foto da captura: três molduras lado a lado, sobre a cena. Abre na última usada; cada outra só é feita quando ele chega nela:
   *  as três de uma vez estouravam a memória do iPhone e o jogo recarregava (31/12, Amazônia). */
  function abrirFoto() {
    const f = $('#foto'), inicio = Math.max(0, MOLDURAS.findIndex(([id]) => id === estado.molduraFoto)), imgs = []; let vale = true, qual = inicio, esperaFoto = 0;
    f.replaceChildren(html('div', 'trilhoFotos', MOLDURAS.map(([, nome]) => `<div class="umaFoto" role="img" aria-label="Foto com a moldura ${nome}"></div>`).join('')), html('div', 'boinhas', MOLDURAS.map(() => '<i></i>').join('')), html('div', 'botoes', ''));
    const trilho = f.querySelector('.trilhoFotos'), fotos = [...trilho.children], pontos = [...f.querySelector('.boinhas').children];
    const por = (i) => { if (!vale || imgs[i]) return; imgs[i] = acoes.fotografar(MOLDURAS[i][0]); const im = new Image(); im.alt = ''; im.src = imgs[i]; fotos[i].append(im); };
    const vai = (i, suave = true) => trilho.scrollTo({ left: fotos[i].offsetLeft - (trilho.clientWidth - fotos[i].offsetWidth) / 2, behavior: suave ? 'smooth' : 'instant' });
    const marca = () => { const m = trilho.scrollLeft + trilho.clientWidth / 2, i = fotos.reduce((a, o, k) => (Math.abs(o.offsetLeft + o.offsetWidth / 2 - m) < Math.abs(fotos[a].offsetLeft + fotos[a].offsetWidth / 2 - m) ? k : a), 0); if (i !== qual) { vibrar('leve'); clearTimeout(esperaFoto); esperaFoto = setTimeout(() => por(i), 220); } qual = i; pontos.forEach((p, k) => p.classList.toggle('vez', k === i)); };
    const fechar = () => { vale = false; acoes.soltarFoto(); if (estado.molduraFoto !== MOLDURAS[qual][0]) { estado.molduraFoto = MOLDURAS[qual][0]; salvar(estado); } f.classList.add('saindo'); setTimeout(() => { f.hidden = true; f.classList.remove('saindo'); f.replaceChildren(); }, 240); };
    const usar = (como, b) => { por(qual); foto(imgs[qual], como); if (como === 'salvar' && window.webkit) { const t = b.querySelector('b'); t.textContent = 'Pronto!'; setTimeout(() => { t.textContent = 'Salvar'; }, 1600); } };
    for (const [ic, nome, tam, fn] of [['fechar', 'Fechar', 60, fechar], ['guardar', 'Salvar', 82, (b) => usar('salvar', b)], ['enviar', 'Enviar', 60, (b) => usar('compartilhar', b)]]) { const b = html('button', '', `${placa(ic, tam)}<b>${nome}</b>`); b.onclick = () => { som.toque(); fn(b); }; f.querySelector('.botoes').append(b); }
    por(inicio); som.foto(); f.hidden = false; vai(inicio, false); marca(); trilho.onscroll = marca; fotos.forEach((o, i) => { o.onclick = () => vai(i); });
  }
  return {
    captura(r) {
      mostrar(null, true); falar('');
      const p = r.peixe, selos = [];
      if (r.dourado) selos.push(['ouro', 'Dourado!']);
      if (r.novo) selos.push(['novo', 'Novo!']); else if (r.recorde) selos.push(['recorde', 'Recorde!']); else if (r.lugar && r.lugar <= 3) selos.push(['colocado', `Torneio: ${['ouro', 'prata', 'bronze'][r.lugar - 1]}`]);
      if (r.porte === 2) selos.push(['trofeu', 'Troféu']);
      const c = html('div', `cartaoPeixe${r.dourado ? ' dourado' : ''}`, `<div class="selos">${selos.map(([k, t]) => `<i class="${k}">${t}</i>`).join('')}</div>
        <span class="etiqueta" style="background:${COR_RARIDADE[p.raridade]}">${RARIDADE[p.raridade]}</span><h2>${p.nome}</h2>
        <div class="medidas"><div><b>${kg(r.peso)}</b><span>peso</span></div><div><b>${r.cm} cm</b><span>tamanho</span></div><div><b>${PORTE[r.porte]}</b><span>porte</span></div></div>
        <div class="ganhos"><div>${icone('moeda', 26)}+${r.moedas}</div><div>${icone('estrela', 24)}+${r.xp} XP</div></div><div class="marcos"></div>`);
      const marcos = c.querySelector('.marcos'), marco = (ic, t, forte) => marcos.append(html('p', forte ? 'forte' : '', `${icone(ic, 18)}<span>${t}</span>`));
      if (r.novaRegiao) marco('mapa', `Nova região: ${r.novaRegiao.nome}`, true);
      if (r.pedido) marco('loja', `No samburá para a encomenda: ${r.pedido}`, true);
      if (r.novoAqui) marco('estrela', `Novo no álbum: ${r.novoAqui}`);
      if (r.subiu) { const novos = PEIXES.filter((q) => q.nivel === r.subiu && !r.novaRegiao).map((q) => q.nome); marco('estrela', `Nível ${r.subiu}!${novos.length > 3 ? ` ${novos.length} peixes novos para pescar` : novos.length ? ` Novos peixes: ${novos.join(', ')}` : ''}`, true); }
      if (r.regiaoCompleta) marco('trofeu', `${r.regiaoCompleta.nome} completa! +${r.regiaoCompleta.premio} moedas`, true);
      if (r.maestria) marco('medalha', `Maestria ${MEDALHA[r.maestria - 1].toLowerCase()} em ${p.nome}! +${PREMIO_MAESTRIA[r.maestria - 1].moedas} moedas`, true);
      for (const m of r.missoes) marco(m.titulo === 'Conquista' ? 'medalha' : 'certo', m.texto);
      if (r.doDia) marco('peixe', 'Peixe do dia: moedas em dobro');
      if (r.doEvento) marco('estrela', `${r.doEvento}: bônus do evento`);
      if (r.isca) marco('iscas', 'Isca preferida: bônus');
      if (estado.licao === 1) marco('certo', 'Tutorial: falta um passo, aprender a andar', true);
      const botoes = el('div', 'botoes'), f = html('button', 'camera', icone('foto', 28)); f.setAttribute('aria-label', 'Tirar foto'); f.onclick = () => { vibrar('leve'); abrirFoto(); };
      const b = el('button', 'principal', estado.licao === 1 ? 'Continuar tutorial' : 'Continuar'); b.onclick = () => { som.toque(); guardar(); acoes.continuar(); };
      // um toque apressado não pula a comemoração
      b.style.pointerEvents = 'none'; setTimeout(() => { b.style.pointerEvents = ''; }, 600);
      botoes.append(f, b); c.append(botoes);
      if (r.novaRegiao) { const ir = el('button', 'secundario', `Viajar para ${r.novaRegiao.nome}`); ir.onclick = () => { som.toque(); guardar(); acoes.continuar(); acoes.viajar(r.novaRegiao.id); }; c.append(ir); }
      const n = estado.dicas.girar || 0; if (n < 2) estado.dicas.girar = n + 1;
      caixa.replaceChildren(...(n < 2 ? [html('p', 'gire', '<i></i>Arraste para girar')] : []), c); caixa.className = ''; clearTimeout(guardando); caixa.hidden = false;
      // esmaece o fim da lista enquanto houver aviso escondido
      const resto = () => marcos.classList.toggle('mais', marcos.scrollHeight - marcos.scrollTop - marcos.clientHeight > 4); marcos.onscroll = resto; resto();
    },
  };
}
