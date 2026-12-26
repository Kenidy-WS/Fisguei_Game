import { VARAS, ISCAS, TRALHA, GRAUS, EQUIPAMENTO } from './regras.js';
import { CATEGORIAS, CONJUNTOS, ROUPA_PADRAO, chaveItem, custoDo, faltaDo } from './roupas.js';
import { ISCA } from './desenhos.js';
import { sorte, hoje } from './relogio.js';

const COR = ['pele', 'corCabelo', 'corChapeu', 'boia'];
const FALAS = ['Bom dia de pesca! Do que você precisa?', 'A isca certa faz toda a diferença.', 'Linha boa segura peixe grande.', 'Para dourado e tucunaré, leve uma artificial.', 'Dizem que há peixe grande na água funda.', 'Leve umas iscas extras, sempre ajuda.', 'Com chuva, os bagres aparecem mais.'];
const REGIONAL = { lago: ['massa', 8, 50], jauru: ['fruta', 7, 65], pantanal: ['artificial', 1, 90], amazonia: ['fruta', 9, 75], litoral: ['artificial', 1, 90] };

export function telasDaLoja(kit, telas) {
  const { el, html, icone, moedaTxt, estado, acoes, abrir, abas, topo, som, vibrar, folha, janela, figura } = kit;
  const pagar = (n) => { estado.moedas -= n; som.moeda(); vibrar('leve'); };
  function cartao({ desenho, titulo, texto, extra = '', rotulo, ativo, usando, fn, selo }) {
    const c = el('div', 'oferta' + (usando ? ' sel' : '')), v = el('div', 'vitrine'); typeof desenho === 'string' ? (v.innerHTML = desenho) : v.append(desenho);
    if (selo) v.append(el('em', 'seloOferta', selo)); c.append(v, el('b', null, titulo), html('span', '', texto)); if (extra) c.insertAdjacentHTML('beforeend', extra);
    const b = html('button', 'menor', rotulo); b.disabled = !ativo; b.onclick = () => { som.toque(); fn(); }; c.append(b); return c;
  }
  const ABAS = [['tralha', 'Equipamento'], ['varas', 'Varas'], ['iscas', 'Iscas'], ['roupas', 'Roupas']];
  let noBalcao = false, aba = 'tralha';
  /** balcao: chegou andando até o armazém. Lá tem fala, oferta do dia e o produto da região. */
  function loja(qual = aba, balcao = noBalcao && !janela.hidden) {
    aba = qual; noBalcao = balcao;
    const cab = el('div', 'balcao'); cab.append(abas(ABAS, aba, (q) => loja(q)), html('p', 'saldo', moedaTxt(estado.moedas)));
    const partes = [cab];
    if (balcao) partes.push(...doBalcao());
    partes.push(...{ tralha, varas, iscas, roupas }[aba]());
    if (!balcao && aba !== 'roupas') partes.push(html('p', 'recadoLoja', `${icone('loja', 22)}<span>Visite o armazém no mapa: oferta do dia e isca da região com desconto.</span>`));
    abrir('Loja', ...partes); folha.classList.add('lojinha');
  }
  function doBalcao() {
    const s = (q) => sorte(`${q} ${hoje()}`), fala = html('div', 'fala', `<p>${FALAS[Math.floor(s('fala') * FALAS.length)]}</p>`), linha = el('div', 'ofertas');
    const itens = CATEGORIAS.flatMap(([cat, , l]) => l.filter((i) => i[2] > 0 && i[3] <= estado.nivel + 1 && !estado.guardaRoupa.includes(chaveItem(cat, i[0]))).map((i) => [cat, i]));
    if (itens.length && estado.ofertaDia !== hoje()) {
      const [cat, i] = itens[Math.floor(s('oferta') * itens.length)], preco = Math.round(i[2] * 0.6);
      linha.append(cartao({ desenho: cat === 'vara' ? figura(() => acoes.fotoVara(estado.vara, i[0])) : COR.includes(cat) ? `<i class="bolaCor" style="background:${i[0]}"></i>` : figura(() => acoes.retratoDele({ ...estado.roupa, [cat]: i[0] }, !['chapeu', 'cabelo'].includes(cat)), 'pessoa'), selo: 'Só hoje, -40%', titulo: i[1], texto: `${CATEGORIAS.find((c) => c[0] === cat)[1]}. De <s>${i[2]}</s> por ${preco}.`, rotulo: moedaTxt(preco), ativo: estado.moedas >= preco,
        fn: () => { pagar(preco); estado.ofertaDia = hoje(); estado.guardaRoupa.push(chaveItem(cat, i[0])); estado.roupa[cat] = i[0]; acoes.mudou(); topo(); loja(aba, true); } }));
    }
    const [id, qtd, preco] = REGIONAL[estado.regiao], I = ISCAS[id];
    linha.append(cartao({ desenho: ISCA[id], selo: 'Da região', titulo: `${I.nome} (${qtd})`, texto: `Isca mais usada nesta região. Você tem ${estado.iscas[id]}.`, rotulo: moedaTxt(preco), ativo: estado.moedas >= preco, fn: () => { pagar(preco); estado.iscas[id] += qtd; estado.isca = id; acoes.mudou(); topo(); loja(aba, true); } }));
    return [fala, linha, el('h3', null, 'Todos os itens')];
  }
  function tralha() {
    const l = el('div', 'tralhas');
    for (const t of TRALHA) {
      const g = estado.tralha[t.id] || 0, cheio = g >= 5, preco = GRAUS.preco[g + 1], niv = GRAUS.nivel[g + 1], pode = !cheio && estado.nivel >= niv;
      const c = html('div', 'peca', `<div class="selo">${icone(t.icone, 34)}</div><div class="meio"><b>${t.nomes[g]}</b><span>${t.faz}: <u>${g ? `${t.sinal}${g * t.por}%` : 'básico'}</u></span><div class="degraus">${[1, 2, 3, 4, 5].map((q) => `<i class="${q <= g ? 'on' : ''}"></i>`).join('')}</div>${cheio ? '' : `<small>${pode ? 'Próxima' : `No nível ${niv}`}: ${t.nomes[g + 1]}, ${t.sinal}${(g + 1) * t.por}%</small>`}</div>`);
      const b = html('button', 'menor', cheio ? 'No máximo' : moedaTxt(preco)); b.disabled = cheio || !pode || estado.moedas < preco;
      b.onclick = () => { const m = acoes.diario.medalhasAntes(); pagar(preco); estado.tralha[t.id] = g + 1; vibrar('forte'); acoes.mudou(); acoes.conferirMedalhas(m); topo(); loja('tralha'); };
      c.append(b); l.append(c);
    }
    const q = el('div', 'tralhas');
    for (const e of EQUIPAMENTO) {
      const tem = e.id in estado.equip, usa = estado.equip[e.id], niv = estado.nivel >= e.nivel, c = html('div', 'peca' + (usa ? ' sel' : ''), `<div class="selo">${icone(e.icone, 30)}</div><div class="meio"><b>${e.nome}</b><span>${e.texto}</span></div>`), b = html('button', 'menor', tem ? (usa ? 'Guardar' : 'Usar') : niv ? moedaTxt(e.preco) : `Nível ${e.nivel}`);
      b.disabled = !tem && (!niv || estado.moedas < e.preco);
      b.onclick = () => { som.toque(); if (!tem) { pagar(e.preco); vibrar('forte'); } estado.equip[e.id] = !usa; if (e.id === 'polarizado') estado.roupa.polarizado = !usa; acoes.mudou(); topo(); loja('tralha'); }; c.append(b); q.append(c);
    }
    return [q, el('h3', null, 'Melhorias'), l, el('p', 'detalhe centro', 'Cada melhoria aumenta um atributo. Regiões mais avançadas exigem equipamento melhor.')];
  }
  function fileira({ desenho, titulo, texto, extra = '', rotulo, ativo, usando, fn }) {
    const c = el('div', 'peca fileira' + (usando ? ' sel' : '')), v = el('div', 'amostra'), m = html('div', 'meio', `<b>${titulo}</b><span>${texto}</span>${extra}`); typeof desenho === 'string' ? (v.innerHTML = desenho) : v.append(desenho);
    const b = html('button', 'menor', rotulo); b.disabled = !ativo; b.onclick = () => { som.toque(); fn(); }; c.append(v, m, b); return c;
  }
  function varas() {
    return VARAS.map((v, i) => [v, i]).sort((a, b) => a[0].preco - b[0].preco).map(([v, i]) => {
      const tem = estado.varas.includes(i), usando = estado.vara === i, niv = estado.nivel >= v.nivel;
      return fileira({ desenho: figura(() => acoes.fotoVara(i, estado.roupa.vara)), titulo: v.nome, texto: v.texto, usando,
        extra: `<div class="barras">${['Força', 'Rapidez', 'Reflexo'].map((n, k) => `<div>${n}<p>${[1, 2, 3, 4, 5].map((q) => `<i class="${q <= v.barras[k] ? 'on' : ''}"></i>`).join('')}</p></div>`).join('')}</div>`,
        rotulo: usando ? 'Em uso' : tem ? 'Usar' : niv ? moedaTxt(v.preco) : `Nível ${v.nivel}`, ativo: !usando && (tem || (niv && estado.moedas >= v.preco)),
        fn: () => { if (!tem) { pagar(v.preco); estado.varas.push(i); } estado.vara = i; acoes.mudou(); topo(); loja('varas'); } });
    });
  }
  function iscas() {
    const l = Object.entries(ISCAS).filter(([, i]) => i.preco).map(([id, i]) => { const niv = estado.nivel >= i.nivel; return fileira({ desenho: ISCA[id], titulo: i.nome, texto: `${i.texto}<br><u>Você tem ${estado.iscas[id]}</u>, ${i.pacote > 1 ? `pacote com ${i.pacote}` : 'vendida por unidade'}`, rotulo: niv ? moedaTxt(i.preco) : `Nível ${i.nivel}`, ativo: niv && estado.moedas >= i.preco, fn: () => { pagar(i.preco); estado.iscas[id] += i.pacote; estado.isca = id; acoes.mudou(); topo(); loja('iscas'); } }); });
    return [...l, el('p', 'detalhe centro', 'A isca preferida de cada peixe aparece na ficha dele, no álbum.')];
  }
  function roupas() {
    const g = el('div', 'conjuntos');
    for (const c of CONJUNTOS) {
      const falta = faltaDo(c, estado.guardaRoupa).length, preco = custoDo(c, estado.guardaRoupa), niv = estado.nivel >= c.nivel, usando = Object.entries(c.pecas).every(([k, v]) => estado.roupa[k] === v), b = el('div', 'conjunto' + (usando ? ' sel' : ''));
      b.append(figura(() => acoes.retratoDele({ ...estado.roupa, ...c.pecas }, true), 'pessoa'), html('div', '', `<b>${c.nome}</b><span>${falta ? `${falta} peças, -25%` : 'Completo'}</span>`));
      const q = html('button', 'menor', usando ? 'Vestido' : !falta ? 'Vestir' : niv ? moedaTxt(preco) : `Nível ${c.nivel}`); q.disabled = usando || (falta && (!niv || estado.moedas < preco));
      q.onclick = () => { som.toque(); if (falta) { pagar(preco); for (const [k, v] of Object.entries(c.pecas)) { const ch = chaveItem(k, v); if (!estado.guardaRoupa.includes(ch)) estado.guardaRoupa.push(ch); } } Object.assign(estado.roupa, c.pecas); acoes.mudou(); topo(); loja('roupas'); };
      b.lastChild.append(q); g.append(b);
    }
    const v = html('button', 'principal', 'Personalizar'); v.onclick = () => { som.toque(); visual('chapeu'); };
    return [el('h3', null, 'Conjuntos'), g, v];
  }

  // ---------- visual: pessoa, roupa e tralha, provando no próprio boneco ----------
  function visual(cat = 'chapeu', escolhido = null) {
    janela.classList.remove('palco'); janela.classList.add('baixa'); acoes.provador(true, cat === 'vara');
    const [, , itens, grupo] = CATEGORIAS.find((c) => c[0] === cat), dono = (v, preco) => !preco || estado.guardaRoupa.includes(chaveItem(cat, v)), atual = escolhido ?? estado.roupa[cat];
    acoes.vestir({ ...estado.roupa, [cat]: atual });
    const cor = COR.includes(cat), grade = el('div', 'roupas' + (cor ? ' cores' : ''));
    for (const [v, nome, preco, nivel, onde] of itens) {
      const meu = dono(v, preco), falta = !meu && preco > 0 && nivel > estado.nivel, b = el('button', 'roupa' + (atual === v ? ' sel' : '') + (meu ? ' meu' : ''));
      if (cor) b.append(html('i', '', '')), (b.firstChild.style.background = v); else b.append(figura(() => (cat === 'vara' ? acoes.fotoVara(estado.vara, v) : acoes.retratoDele({ ...estado.roupa, [cat]: v }, ['chapeu', 'cabelo', 'corpo'].includes(cat) ? false : v === 'mochila' || v === 'remo' ? 'costas' : !['bigode', 'barba', 'oculos', 'nenhum'].includes(v)))));
      b.append(el('b', null, nome), html('span', '', estado.roupa[cat] === v ? 'Em uso' : meu ? 'Seu' : preco < 0 ? onde : falta ? `Nível ${nivel}` : moedaTxt(preco)));
      b.onclick = () => { som.toque(); if (meu) { estado.roupa[cat] = v; acoes.mudou(); visual(cat); } else visual(cat, v); };
      grade.append(b);
    }
    const grupos = abas([['Pessoa', 'Personagem'], ['Roupa', 'Roupa'], ['Tralha', 'Acessórios']], grupo, (g) => visual(CATEGORIAS.find((c) => c[3] === g)[0])), tira = abas(CATEGORIAS.filter((c) => c[3] === grupo).map(([id, nome]) => [id, nome]), cat, (id) => visual(id)); tira.classList.add('rolar'); grupos.classList.add('grupos');
    const partes = [grupos, tira, grade], it = itens.find((i) => i[0] === atual) || itens[0];
    if (!dono(atual, it[2])) {
      const falta = it[2] - estado.moedas, b = html('button', 'principal comprar', it[2] < 0 ? `Prêmio: ${it[4]}` : it[3] > estado.nivel ? `Disponível no nível ${it[3]}` : falta > 0 ? `Faltam ${falta} moedas` : `Comprar ${it[1]} por ${it[2]}`);
      b.disabled = it[2] < 0 || it[3] > estado.nivel || falta > 0;
      b.onclick = () => { pagar(it[2]); estado.guardaRoupa.push(chaveItem(cat, atual)); estado.roupa[cat] = atual; acoes.mudou(); vibrar('forte'); topo(); visual(cat); };
      partes.push(b);
    }
    abrir('Visual', ...partes);
    folha.querySelector('.abas.rolar .sel')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  return { loja, visual, ROUPA_PADRAO };
}
