import { VARAS, ISCAS, TRALHA, GRAUS, EQUIPAMENTO } from './regras.js';
import { CATEGORIAS, ROUPA_PADRAO, chaveItem, com, COR_CHAPEU, semAcessorio, usando, temItem } from './roupas.js';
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
  const ABAS = [['varas', 'Varas'], ['tralha', 'Equipamento'], ['iscas', 'Iscas'], ['roupas', 'Roupas']];
  let noBalcao = false, aba = 'varas';
  /** balcao: chegou andando até o armazém. Lá tem fala, oferta do dia e o produto da região. */
  function loja(qual = aba, balcao = noBalcao && !janela.hidden) {
    aba = qual; noBalcao = balcao; if (aba === 'roupas') return provador('loja');
    const cab = el('div', 'balcao'); cab.append(abas(ABAS, aba, (q) => loja(q)), html('p', 'saldo', moedaTxt(estado.moedas)));
    const partes = [cab];
    if (balcao) partes.push(...doBalcao());
    partes.push(...{ tralha, varas, iscas }[aba]());
    if (!balcao) partes.push(html('p', 'recadoLoja', `${icone('loja', 22)}<span>Visite o armazém no mapa: oferta do dia e isca da região com desconto.</span>`));
    abrir('Loja', ...partes); folha.classList.add('lojinha');
  }
  function doBalcao() {
    const s = (q) => sorte(`${q} ${hoje()}`), fala = html('div', 'fala', `<p>${FALAS[Math.floor(s('fala') * FALAS.length)]}</p>`), linha = el('div', 'ofertas');
    const itens = CATEGORIAS.flatMap(([cat, , l]) => l.filter((i) => i[2] > 0 && i[3] <= estado.nivel + 1 && !temItem(estado, cat, i[0])).map((i) => [cat, i]));
    if (itens.length && estado.ofertaDia !== hoje()) {
      const [cat, i] = itens[Math.floor(s('oferta') * itens.length)], preco = Math.round(i[2] * 0.6);
      linha.append(cartao({ desenho: cat === 'vara' ? figura(() => acoes.fotoVara(estado.vara, i[0])) : COR.includes(cat) ? `<i class="bolaCor" style="background:${i[0]}"></i>` : figura(() => acoes.retratoDele(com(estado.roupa, cat, i[0]), !['chapeu', 'cabelo'].includes(cat)), 'pessoa'), selo: 'Só hoje, -40%', titulo: i[1], texto: `${CATEGORIAS.find((c) => c[0] === cat)[1]}. De <s>${i[2]}</s> por ${preco}.`, rotulo: moedaTxt(preco), ativo: estado.moedas >= preco,
        fn: () => { pagar(preco); estado.ofertaDia = hoje(); estado.guardaRoupa.push(chaveItem(cat, i[0])); vestir(com(estado.roupa, cat, i[0])); topo(); loja(aba, true); } }));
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
      const tem = e.id in estado.equip, niv = estado.nivel >= e.nivel, c = html('div', 'peca', `<div class="selo">${icone(e.icone, 30)}</div><div class="meio"><b>${e.nome}</b><span>${e.texto}</span></div>`), b = html('button', 'menor', tem ? 'É seu' : niv ? moedaTxt(e.preco) : `Nível ${e.nivel}`);
      b.disabled = tem || !niv || estado.moedas < e.preco;
      b.onclick = () => { pagar(e.preco); vibrar('forte'); ligar(e.id, true); topo(); loja('tralha'); }; c.append(b); q.append(c);
    }
    return [q, el('h3', null, 'Melhorias'), l, el('p', 'detalhe centro', 'Cada melhoria aumenta um atributo. Regiões mais avançadas exigem equipamento melhor.')];
  }
  function fileira({ desenho, titulo, texto, extra = '', rotulo, ativo, usando, fn }) {
    const c = el('div', 'peca fileira' + (usando ? ' sel' : '')), v = el('div', 'amostra'), m = html('div', 'meio', `<b>${titulo}</b><span>${texto}</span>${extra}`); typeof desenho === 'string' ? (v.innerHTML = desenho) : v.append(desenho);
    const b = html('button', 'menor', rotulo); b.disabled = !ativo; b.onclick = () => { som.toque(); fn(); }; c.append(v, m, b); return c;
  }
  function varas() {
    return VARAS.map((v, i) => [v, i]).sort((a, b) => a[0].preco - b[0].preco).map(([v, i]) => {
      const tem = estado.varas.includes(i), niv = estado.nivel >= v.nivel;
      return fileira({ desenho: figura(() => acoes.fotoVara(i, v.colecao ? 'original' : estado.roupa.vara)), titulo: v.nome, texto: v.texto,
        extra: `<div class="barras">${['Força', 'Rapidez', 'Reflexo'].map((n, k) => `<div>${n}<p>${[1, 2, 3, 4, 5].map((q) => `<i class="${q <= v.barras[k] ? 'on' : ''}"></i>`).join('')}</p></div>`).join('')}</div>`,
        rotulo: tem ? 'É sua' : niv ? moedaTxt(v.preco) : `Nível ${v.nivel}`, ativo: !tem && niv && estado.moedas >= v.preco,
        fn: () => { pagar(v.preco); estado.varas.push(i); estado.vara = i; acoes.mudou(); topo(); loja('varas'); } });
    });
  }
  function iscas() {
    const l = Object.entries(ISCAS).filter(([, i]) => i.preco).map(([id, i]) => { const niv = estado.nivel >= i.nivel; return fileira({ desenho: ISCA[id], titulo: i.nome, texto: `${i.texto}<br><u>Você tem ${estado.iscas[id]}</u>, ${i.pacote > 1 ? `pacote com ${i.pacote}` : 'vendida por unidade'}`, rotulo: niv ? moedaTxt(i.preco) : `Nível ${i.nivel}`, ativo: niv && estado.moedas >= i.preco, fn: () => { pagar(i.preco); estado.iscas[id] += i.pacote; estado.isca = id; acoes.mudou(); topo(); loja('iscas'); } }); });
    return [...l, el('p', 'detalhe centro', 'A isca preferida de cada peixe aparece na ficha dele, no álbum.')];
  }
  function ligar(id, v) { estado.equip[id] = v; if (id === 'cadeira' && v) acoes.abrirCadeira(); if (id === 'polarizado') estado.roupa = v ? com(estado.roupa, 'acessorio', id) : semAcessorio(estado.roupa, id); acoes.mudou(); }
  /** Veste e mantém o equipamento de acordo com o que se vê: pôr outros óculos guarda o polarizado. */
  function vestir(r) { estado.roupa = r; if ('polarizado' in estado.equip) estado.equip.polarizado = !!r.polarizado; acoes.mudou(); }

  // ---------- provador: a Loja vende, o Armário veste o que já é seu. As duas mostram o próprio boneco ----------
  const GRUPOS = [['Roupa', 'Roupa'], ['Pessoa', 'Aparência'], ['Pesca', 'Pesca']], NA_LOJA = ['traje', 'chapeu', 'corChapeu', 'acessorio', 'vara', 'boia'], dela = (g) => CATEGORIAS.filter((c) => c[3] === g);
  let naLoja = 'traje', noArmario = 'traje';
  function provador(modo, cat = modo === 'loja' ? naLoja : noArmario, escolhido = null) {
    const loja_ = modo === 'loja'; if (loja_) naLoja = cat; else noArmario = cat;
    janela.classList.remove('palco'); janela.classList.add('baixa'); acoes.provador(true, ['vara', 'modelo'].includes(cat));
    const partes = [], grupo = cat === 'modelo' || cat === 'equip' ? 'Pesca' : CATEGORIAS.find((c) => c[0] === cat)[3];
    if (loja_) { const cab = el('div', 'balcao'); cab.append(abas(ABAS, 'roupas', (q) => { janela.classList.remove('baixa'); acoes.provador(false); loja(q); }), html('p', 'saldo', moedaTxt(estado.moedas))); partes.push(cab); }
    else { const g = abas(GRUPOS, grupo, (q) => provador(modo, q === 'Pesca' ? 'modelo' : dela(q)[0][0])); g.classList.add('grupos'); partes.push(g); }
    const nomes = loja_ ? NA_LOJA.map((id) => [id, id === 'vara' ? 'Pinturas' : id === 'boia' ? 'Boias' : CATEGORIAS.find((c) => c[0] === id)[1]]) : [...(grupo === 'Pesca' ? [['modelo', 'Vara']] : []), ...dela(grupo).map(([id, nome]) => [id, id === 'vara' ? 'Pintura' : nome]), ...(grupo === 'Pesca' ? [['equip', 'Equipamento']] : [])];
    const tira = abas(nomes, cat, (id) => provador(modo, id)); tira.classList.add('rolar'); partes.push(tira);
    if (cat === 'modelo') partes.push(...suasVaras()); else if (cat === 'equip') partes.push(...seuEquipamento());
    else {
      const todos = CATEGORIAS.find((c) => c[0] === cat)[2], meu = (i) => temItem(estado, cat, i[0]), itens = loja_ ? todos.filter((i) => i[2] > 0) : todos.filter(meu), acess = cat === 'acessorio', usa = (v) => usando(estado.roupa, cat, v);
      if (acess && !loja_ && 'polarizado' in estado.equip) itens.push(['polarizado', 'Óculos polarizado', 0, 1]);
      const atual = loja_ ? escolhido : null, sozinho = acess ? com(estado.roupa, cat, 'nenhum') : estado.roupa, grade = el('div', 'roupas' + (COR.includes(cat) ? ' cores' : '')); acoes.vestir(atual ? com(estado.roupa, cat, atual) : estado.roupa);
      for (const i of itens) {
        const [v, nome, preco, nivel] = i, b = el('button', 'roupa' + ((loja_ ? atual === v : usa(v)) ? ' sel' : '') + (loja_ && meu(i) ? ' meu' : ''));
        if (COR.includes(cat)) b.append(html('i', '', '')), (b.firstChild.style.background = v === 'propria' ? COR_CHAPEU[estado.roupa.chapeu] || '#cbb992' : v); else b.append(figura(() => (cat === 'vara' ? acoes.fotoVara(estado.vara, v) : acoes.retratoDele(com(sozinho, cat, v), ['chapeu', 'cabelo', 'corpo'].includes(cat) ? false : v === 'mochila' || v === 'remo' ? 'costas' : !['bigode', 'barba', 'oculos', 'polarizado', 'nenhum'].includes(v)))));
        b.append(el('b', null, nome)); if (loja_) b.append(html('span', '', meu(i) ? 'É seu' : nivel > estado.nivel ? `Nível ${nivel}` : moedaTxt(preco))); else if (usa(v)) b.append(el('span', null, 'Em uso'));
        b.onclick = () => { som.toque(); if (!loja_) vestir(acess && v !== 'nenhum' && usa(v) ? semAcessorio(estado.roupa, v) : com(estado.roupa, cat, v)); provador(modo, cat, loja_ ? v : null); };
        grade.append(b);
      }
      if (cat === 'corChapeu' && !COR_CHAPEU[estado.roupa.chapeu]) partes.push(el('p', 'detalhe centro', 'O chapéu em uso tem cor fixa. A cor aparece no boné e nos outros chapéus lisos.'));
      if (acess && !loja_) partes.push(el('p', 'detalhe centro', 'Combine: um para o rosto, um para os olhos, um no pescoço e um nas costas. Toque de novo para tirar.'));
      partes.push(grade); const it = loja_ && atual && todos.find((i) => i[0] === atual);
      if (it) {
        const dono = meu(it), falta = it[2] - estado.moedas, b = html('button', 'principal comprar', dono ? 'Vestir' : it[3] > estado.nivel ? `Disponível no nível ${it[3]}` : falta > 0 ? `Faltam ${falta} moedas` : `Comprar por ${it[2]} moedas`);
        b.disabled = !dono && (it[3] > estado.nivel || falta > 0);
        b.onclick = () => { if (!dono) { pagar(it[2]); estado.guardaRoupa.push(chaveItem(cat, atual)); vibrar('forte'); } else som.toque(); vestir(com(estado.roupa, cat, atual)); topo(); provador(modo, cat, dono ? null : atual); };
        partes.push(b);
      } else if (!loja_ && NA_LOJA.includes(cat) && itens.length < todos.length) { const b = el('button', 'secundario', 'Ver mais na loja'); b.onclick = () => { som.toque(); provador('loja', cat); }; partes.push(b); }
    }
    if (loja_) aba = 'roupas';
    abrir(loja_ ? 'Loja' : 'Armário', ...partes); folha.classList.toggle('lojinha', loja_); folha.classList.toggle('armario', !loja_);
    const s = tira.querySelector('.sel'); if (s) tira.scrollTo({ left: tira.scrollLeft + s.getBoundingClientRect().left - tira.getBoundingClientRect().left - (tira.clientWidth - s.offsetWidth) / 2, behavior: 'smooth' }); // só a tira anda, nunca a janela
  }
  const linhaDe = (desenho, titulo, texto, usa, rotulo, fn) => fileira({ desenho, titulo, texto, usando: usa, rotulo, ativo: true, fn });
  function suasVaras() {
    return VARAS.map((v, i) => [v, i]).filter(([, i]) => estado.varas.includes(i)).map(([v, i]) => { const l = linhaDe(figura(() => acoes.fotoVara(i, estado.roupa.vara)), v.nome, v.texto, estado.vara === i, estado.vara === i ? 'Em uso' : 'Usar', () => { estado.vara = i; acoes.mudou(); provador('armario', 'modelo'); }); l.querySelector('button').disabled = estado.vara === i; return l; });
  }
  function seuEquipamento() {
    const l = EQUIPAMENTO.filter((e) => e.id in estado.equip).map((e) => { const usa = !!estado.equip[e.id]; const fechada = e.id === 'cadeira' && usa && !acoes.cadeiraAberta(); return linhaDe(`<span class="desenhoEquip">${icone(e.icone, 40)}</span>`, e.nome, fechada ? `${e.texto}<br><u>Recolhida: abre onde você lançar.</u>` : e.texto, usa, usa ? 'Guardar' : 'Usar', () => { ligar(e.id, !usa); provador('armario', 'equip'); }); });
    return l.length ? l : [el('p', 'detalhe centro', 'Você ainda não tem equipamento. Veja na loja: óculos polarizado e cadeirinha.')];
  }
  const armario = (cat) => provador('armario', cat);
  return { loja, armario, ROUPA_PADRAO };
}
