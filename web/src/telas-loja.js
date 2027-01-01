import { TECNICAS } from './isca.js';
import { VARAS, ISCAS, TRALHA, GRAUS, EQUIPAMENTO, MODELOS } from './regras.js';
import { CATEGORIAS, ROUPA_PADRAO, chaveItem, com, COR_CHAPEU, semAcessorio, usando, temItem } from './roupas.js';
import { ISCA } from './desenhos.js';
import { sorte, hoje } from './relogio.js';
import { noCesto, VAGAS_CESTO, GRANDE_BRINDE } from './encomendas.js';

const COR = ['pele', 'corCabelo', 'corChapeu', 'boia'];
const FALAS = ['Bom dia de pesca! Do que você precisa?', 'A isca certa faz toda a diferença.', 'Linha boa segura peixe grande.', 'Para dourado e tucunaré, leve uma artificial.', 'Dizem que há peixe grande na água funda.', 'Leve umas iscas extras, sempre ajuda.', 'Com chuva, os bagres aparecem mais.'];
const REGIONAL = { lago: ['massa', 8, 50], jauru: ['fruta', 7, 65], pantanal: ['popper', 1, 225], amazonia: ['fruta', 9, 75], litoral: ['stick', 1, 450] };

export function telasDaLoja(kit, telas) {
  const { el, html, icone, placa, moedaTxt, estado, acoes, abrir, abas, comVolta, topo, fechar, som, vibrar, folha, janela, figura, perguntar } = kit;
  const pagar = (n) => { estado.moedas -= n; som.moeda(); vibrar('leve'); };
  function cartao({ desenho, titulo, texto, extra = '', rotulo, ativo, usando, fn, selo }) {
    const c = el('div', 'oferta' + (usando ? ' sel' : '')), v = el('div', 'vitrine'); typeof desenho === 'string' ? (v.innerHTML = desenho) : v.append(desenho);
    if (selo) v.append(el('em', 'seloOferta', selo)); c.append(v, el('b', null, titulo), html('span', '', texto)); if (extra) c.insertAdjacentHTML('beforeend', extra);
    const b = html('button', 'menor', rotulo); b.disabled = !ativo; b.onclick = () => { som.toque(); fn(); }; c.append(b); return c;
  }
  const CATS = { varas: 'Varas', tralha: 'Equipamentos', iscas: 'Iscas', roupas: 'Vestuário' };
  let noBalcao = false;
  const saldo = () => html('p', 'saldo pilula', moedaTxt(estado.moedas));
  const titulo = (t, x = '') => html('div', 'tit', `${t}<small>${x}</small>`);
  /** Aviso de que a lista continua: some quando ele rola ou quando tudo cabe. */
  function aviseMais() {
    folha.querySelector('.maisItens')?.remove();
    requestAnimationFrame(() => {
      const c = folha.querySelector('.corpo'); if (!c || c.querySelector('.comprar') || c.scrollHeight - c.clientHeight < 40) return;
      const m = el('span', 'maisItens', 'Mais itens abaixo ▾'); folha.append(m);
      c.addEventListener('scroll', () => m.classList.toggle('some', c.scrollTop > 12), { passive: true });
    });
  }
  function folhaDe(nome, partes, { firme = true, loja_ = true } = {}) {
    abrir(nome, ...partes); folha.classList.toggle('lojinha', loja_); folha.classList.toggle('armario', !loja_); folha.classList.toggle('firme', firme); aviseMais();
  }
  /** balcao: chegou andando até o armazém. Lá tem fala, oferta do dia e o produto da região. */
  function loja(qual = '', balcao = noBalcao && !janela.hidden) {
    noBalcao = balcao;
    if (qual === 'roupas') return provador('loja', 'traje');
    if (qual) return folhaDe(CATS[qual], [comVolta(() => loja()), saldo(), ...{ tralha, varas, iscas }[qual]()]);
    const duas = el('div', 'duas');
    const capaDe = { varas: () => figura(() => acoes.fotoVara(estado.vara, estado.roupa.vara)), tralha: () => html('div', 'placas', placa('cadeira', 64, 3) + placa('linha', 64, 1)), iscas: () => html('div', 'placas', placa('iscas', 82, 1)), roupas: () => figura(() => acoes.retratoDele(estado.roupa), 'pessoa') };
    const sub = { varas: `${VARAS.length} modelos`, tralha: `cadeirinha e ${TRALHA.length} melhorias`, iscas: `${Object.values(ISCAS).filter((i) => i.preco).length - 1 + Object.keys(MODELOS).length} tipos`, roupas: 'roupas e acessórios' };
    for (const [id, nome] of Object.entries(CATS)) {
      const b = el('button', 'ladr'), v = el('div', 'capaCat'); v.append(capaDe[id]()); b.append(v, el('b', null, nome), el('span', null, sub[id]));
      b.onclick = () => { som.toque(); loja(id); }; duas.append(b);
    }
    const partes = [saldo(), ...(balcao ? doBalcao() : []), duas];
    if (!balcao) { const b = html('button', 'armazem', `${icone('loja', 30)}<div><b>Armazém: oferta e encomendas</b><span>${acoes.encomendas().cesto.length ? 'Há peixe no samburá para vender.' : 'Desconto do dia e pedidos de peixe.'}</span></div><i class="seta"></i>`); b.onclick = () => { som.toque(); fechar(); acoes.irAoArmazem(); }; partes.push(b); }
    folhaDe('Loja', partes, { firme: false });
  }
  function doBalcao() {
    const s = (q) => sorte(`${q} ${hoje()}`), fala = html('div', 'fala', `<p>${FALAS[Math.floor(s('fala') * FALAS.length)]}</p>`), linha = el('div', 'ofertas');
    const itens = CATEGORIAS.flatMap(([cat, , l]) => l.filter((i) => i[2] > 0 && i[3] <= estado.nivel && !temItem(estado, cat, i[0])).map((i) => [cat, i]));
    if (itens.length && estado.ofertaDia !== hoje()) {
      const [cat, i] = itens[Math.floor(s('oferta') * itens.length)], preco = Math.round(i[2] * 0.6);
      linha.append(cartao({ desenho: cat === 'vara' ? figura(() => acoes.fotoVara(estado.vara, i[0])) : COR.includes(cat) ? `<i class="bolaCor" style="background:${i[0]}"></i>` : figura(() => acoes.retratoDele(com(estado.roupa, cat, i[0]), !['chapeu', 'cabelo'].includes(cat)), 'pessoa'), selo: 'Só hoje, -40%', titulo: i[1], texto: `${CATEGORIAS.find((c) => c[0] === cat)[1]}. De <s>${i[2]}</s> por ${preco}.`, rotulo: moedaTxt(preco), ativo: estado.moedas >= preco,
        fn: () => { pagar(preco); estado.ofertaDia = hoje(); estado.guardaRoupa.push(chaveItem(cat, i[0])); vestir(com(estado.roupa, cat, i[0])); topo(); loja('', true); } }));
    }
    const [id, qtd, preco] = REGIONAL[estado.regiao], art = MODELOS[id], I = art || ISCAS[id];
    linha.append(cartao({ desenho: ISCA[id], selo: 'Da região', titulo: `${I.nome} (${qtd})`, texto: `Isca mais usada nesta região. Você tem ${estado.iscas[id]}.`, rotulo: !art || estado.nivel >= art.nivel ? moedaTxt(preco) : `Nível ${art.nivel}`, ativo: estado.moedas >= preco && (!art || estado.nivel >= art.nivel), fn: () => { pagar(preco); estado.iscas[id] += qtd; estado.isca = art ? 'artificial' : id; if (art) estado.modelo = id; acoes.mudou(); topo(); loja('', true); } }));
    return [fala, ...doEncomendas(), linha];
  }
  /** Encomendas: o que o armazém quer comprar, o que já está no samburá e a venda. */
  function doEncomendas() {
    const E = acoes.encomendas(), topoSecao = html('div', 'encTopo', `<h3>Encomendas</h3><span>Samburá: ${E.cesto.length} de ${VAGAS_CESTO}</span>`), l = el('div', 'encomendas');
    const ficha = (o, grande) => {
      const itens = o.itens.map((i, k) => (i.entregue ? 'entregue' : noCesto(E, o, k) ? 'noCesto' : '')), tem = itens.filter(Boolean).length;
      const c = html('div', `encomenda${grande ? ' daSemana' : ''}${o.paga ? ' paga' : ''}`, `<div class="meio">${grande ? '<em>Da semana, até domingo</em>' : ''}<b>${o.texto}</b><span>${moedaTxt(o.premio)}${grande ? ` + ${GRANDE_BRINDE.qtd} iscas especiais` : ''}</span><div class="peixinhos">${itens.map((q) => `<i class="${q}">${icone('peixe', 18)}</i>`).join('')}</div></div>`);
      const b = html('button', 'menor', o.paga ? 'Vendida' : o.aceita ? 'Desistir' : 'Aceitar'); b.disabled = o.paga;
      if (o.aceita && !o.paga) b.classList.add('discreto');
      b.onclick = () => {
        som.toque();
        if (!o.aceita) { acoes.aceitar(o.id); return loja('', true); }
        if (!tem) { acoes.desistir(o.id); return loja('', true); }
        perguntar('Desistir desta encomenda?', [['Desistir e esvaziar o pedido', () => { acoes.desistir(o.id); loja('', true); }]]);
      };
      c.append(b); return c;
    };
    l.append(...E.lista.map((o) => ficha(o)), ...(E.grande ? [ficha(E.grande, true)] : []));
    const partes = [topoSecao, l];
    if (E.cesto.length) {
      const v = el('button', 'principal vender', `Vender ${E.cesto.length === 1 ? '1 peixe' : `${E.cesto.length} peixes`} do samburá`);
      v.onclick = () => { const r = acoes.entregar(); som.moeda(); vibrar('forte'); topo(); acoes.mudou(); loja('', true); vendeu(r); };
      partes.splice(1, 0, v);
    } else partes.push(el('p', 'detalhe centro', 'Aceite um pedido e pesque: o peixe vai para o samburá. Depois volte aqui para vender.'));
    return partes;
  }
  /** O que o armazém respondeu à venda. */
  function vendeu(r) {
    const texto = r.prontas.length ? `Encomenda ${r.prontas.length > 1 ? 'entregue' : 'completa'}: +${r.moedas} moedas${r.grande ? ` e ${GRANDE_BRINDE.qtd} iscas especiais` : ''}` : 'Peixe guardado. Falta completar o pedido para receber.';
    const a = html('div', 'vendaFeita', `${icone(r.prontas.length ? 'moeda' : 'certo', 26)}<span>${texto}</span>`); document.body.append(a); setTimeout(() => a.remove(), 3200);
  }
  function tralha() {
    const l = el('div', 'tralhas');
    for (const t of TRALHA) {
      const g = estado.tralha[t.id] || 0, cheio = g >= 5, preco = GRAUS.preco[g + 1], niv = GRAUS.nivel[g + 1], pode = !cheio && estado.nivel >= niv;
      const c = html('div', 'peca', `<div class="selo">${icone(t.icone, 34)}</div><div class="meio"><b>${t.nomes[g]}</b><span>${t.faz}: <u>${g ? `${t.sinal}${g * t.por}%` : 'básico'}</u></span><div class="degraus">${[1, 2, 3, 4, 5].map((q) => `<i class="${q <= g ? 'on' : ''}"></i>`).join('')}</div>${cheio ? '' : `<small>${pode ? 'Próxima' : `No nível ${niv}`}: ${t.nomes[g + 1]}, ${t.sinal}${(g + 1) * t.por}%</small>`}</div>`);
      const b = html('button', 'menor', cheio ? 'No máximo' : moedaTxt(preco)); b.disabled = cheio || !pode || estado.moedas < preco;
      b.onclick = () => { som.toque(); perguntar(`Melhorar para ${t.nomes[g + 1]}?`, [[`Comprar por ${preco} moedas`, () => { const m = acoes.diario.medalhasAntes(); pagar(preco); estado.tralha[t.id] = g + 1; vibrar('forte'); acoes.mudou(); acoes.conferirMedalhas(m); topo(); loja('tralha'); }]]); };
      c.append(b); l.append(c);
    }
    const q = el('div', 'tralhas');
    for (const e of EQUIPAMENTO.filter((x) => x.id !== 'polarizado')) {
      const tem = e.id in estado.equip, niv = estado.nivel >= e.nivel, c = html('div', 'peca', `<div class="selo">${icone(e.icone, 30)}</div><div class="meio"><b>${e.nome}</b><span>${e.texto}</span></div>`), b = html('button', 'menor', tem ? 'É seu' : niv ? moedaTxt(e.preco) : `Nível ${e.nivel}`);
      b.disabled = tem || !niv || estado.moedas < e.preco;
      b.onclick = () => { pagar(e.preco); vibrar('forte'); ligar(e.id, true); topo(); loja('tralha'); }; c.append(b); q.append(c);
    }
    return [titulo('Para usar'), q, titulo('Melhorias', `${TRALHA.length} peças`), l, el('p', 'detalhe centro', 'Cada melhoria aumenta um atributo. Regiões mais avançadas exigem equipamento melhor.')];
  }
  function fileira({ desenho, titulo, texto, extra = '', rotulo, ativo, usando, fn }) {
    const c = el('div', 'peca fileira' + (usando ? ' sel' : '')), v = el('div', 'amostra'), m = html('div', 'meio', `<b>${titulo}</b><span>${texto}</span>${extra}`); typeof desenho === 'string' ? (v.innerHTML = desenho) : v.append(desenho);
    const b = html('button', 'menor', rotulo); b.disabled = !ativo; b.onclick = () => { som.toque(); fn(); }; c.append(v, m, b); return c;
  }
  let abaVaras = 'modelos';
  const ABAS_VARAS = [['modelos', 'Modelos'], ['vara', 'Pinturas'], ['boia', 'Boias']];
  const abasDeVaras = () => abas(ABAS_VARAS, abaVaras, (q) => { abaVaras = q; if (q === 'modelos') loja('varas'); else provador('loja', q); });
  function varas() {
    abaVaras = 'modelos';
    return [abasDeVaras(), ...VARAS.map((v, i) => [v, i]).sort((a, b) => a[0].preco - b[0].preco).map(([v, i]) => {
      const tem = estado.varas.includes(i), niv = estado.nivel >= v.nivel;
      return fileira({ desenho: figura(() => acoes.fotoVara(i, v.colecao ? 'original' : estado.roupa.vara)), titulo: v.nome, texto: v.texto,
        extra: `<div class="barras">${['Força', 'Rapidez', 'Reflexo'].map((n, k) => `<div>${n}<p>${[1, 2, 3, 4, 5].map((q) => `<i class="${q <= v.barras[k] ? 'on' : ''}"></i>`).join('')}</p></div>`).join('')}</div>`,
        rotulo: tem ? 'É sua' : niv ? moedaTxt(v.preco) : `Nível ${v.nivel}`, ativo: !tem && niv && estado.moedas >= v.preco,
        fn: () => { pagar(v.preco); estado.varas.push(i); estado.vara = i; acoes.mudou(); topo(); loja('varas'); } });
    })];
  }
  function iscas() {
    const l = Object.entries(ISCAS).filter(([id, i]) => i.preco && id !== 'artificial').map(([id, i]) => { const niv = estado.nivel >= i.nivel; return fileira({ desenho: ISCA[id], titulo: i.nome, texto: `${i.texto}<br><u>Você tem ${estado.iscas[id]}</u>, ${i.pacote > 1 ? `pacote com ${i.pacote}` : 'vendida por unidade'}`, rotulo: niv ? moedaTxt(i.preco) : `Nível ${i.nivel}`, ativo: niv && estado.moedas >= i.preco, fn: () => { pagar(i.preco); estado.iscas[id] += i.pacote; estado.isca = id; acoes.mudou(); topo(); loja('iscas'); } }); });
    const artificiais = Object.entries(MODELOS).map(([id, m]) => { const niv = estado.nivel >= m.nivel; return fileira({ desenho: ISCA[id], titulo: m.nome, texto: `Artificial. ${TECNICAS[m.tecnica].texto}<br><u>Você tem ${estado.iscas[id] || 0}</u>, vendida por unidade`, rotulo: niv ? moedaTxt(m.preco) : `Nível ${m.nivel}`, ativo: niv && estado.moedas >= m.preco, fn: () => { pagar(m.preco); estado.iscas[id] = (estado.iscas[id] || 0) + 1; estado.modelo = id; estado.isca = 'artificial'; acoes.mudou(); topo(); loja('iscas'); } }); });
    return [...l, ...artificiais, el('p', 'detalhe centro', 'As artificiais não gastam: só se perdem se a linha arrebentar.'), el('p', 'detalhe centro', 'A isca preferida de cada peixe aparece na ficha dele, no álbum.')];
  }
  function ligar(id, v) { estado.equip[id] = v; if (id === 'cadeira' && v) acoes.abrirCadeira(); if (id === 'polarizado') estado.roupa = v ? com(estado.roupa, 'acessorio', id) : semAcessorio(estado.roupa, id); acoes.mudou(); }
  /** Veste e mantém o equipamento de acordo com o que se vê: pôr outros óculos guarda o polarizado. */
  function vestir(r) { estado.roupa = r; if ('polarizado' in estado.equip) estado.equip.polarizado = !!r.polarizado; acoes.mudou(); }

  // ---------- vestiário: a Loja vende, Meus itens usa o que já é seu. Mesma ordem e mesmos nomes nas duas ----------
  const nomeDe = (cat) => CATEGORIAS.find((c) => c[0] === cat)[1], todosDe = (cat) => CATEGORIAS.find((c) => c[0] === cat)[2];
  const POLARIZADO = EQUIPAMENTO.find((e) => e.id === 'polarizado');
  /** O óculos polarizado é equipamento no progresso, mas na tela é um acessório como os outros. */
  function itensDe(cat, loja_) {
    const todos = todosDe(cat), l = loja_ ? todos.filter((i) => i[2] > 0) : todos.filter((i) => temItem(estado, cat, i[0]));
    // uma cor igual à original do chapéu seria a mesma bolinha duas vezes
    if (cat === 'corChapeu') return l.filter((i) => i[0] !== COR_CHAPEU[estado.roupa.chapeu]);
    if (cat === 'acessorio' && (loja_ || 'polarizado' in estado.equip)) l.push(['polarizado', POLARIZADO.nome, loja_ ? POLARIZADO.preco : 0, loja_ ? POLARIZADO.nivel : 1]);
    return l;
  }
  const meuItem = (cat, v) => (v === 'polarizado' ? 'polarizado' in estado.equip : temItem(estado, cat, v));
  const foto = (cat, v, base) => (cat === 'vara' ? acoes.fotoVara(estado.vara, v) : acoes.retratoDele(com(base, cat, v), ['chapeu', 'cabelo', 'corpo', 'barba'].includes(cat) ? false : v === 'mochila' || v === 'remo' ? 'costas' : !['oculos', 'polarizado', 'nenhum'].includes(v)));
  /** Peças (com foto) ou cores (bolinhas). "toque" recebe o item escolhido. */
  function opcoes(cat, loja_, escolhido, toque) {
    const cores = COR.includes(cat), acess = cat === 'acessorio', usa = (v) => usando(estado.roupa, cat, v) || (cat === 'corChapeu' && v === 'propria' && estado.roupa.corChapeu === COR_CHAPEU[estado.roupa.chapeu]), sozinho = acess ? com(estado.roupa, cat, 'nenhum') : estado.roupa;
    const grade = el('div', cores ? 'paleta' : 'roupas');
    for (const i of itensDe(cat, loja_)) {
      const [v, nome, preco, nivel] = i, meu = meuItem(cat, v), marcado = loja_ ? escolhido?.[1][0] === v && escolhido[0] === cat : usa(v);
      const b = el('button', (cores ? 'cor' : 'roupa') + (marcado ? ' sel' : '') + (loja_ && meu ? ' meu' : ''));
      if (cores) { b.style.background = v === 'propria' ? COR_CHAPEU[estado.roupa.chapeu] || '#cbb992' : v; b.setAttribute('aria-label', nome); if (loja_ && !meu) b.classList.add('aVenda'); }
      else {
        b.append(figura(() => foto(cat, v, sozinho)), el('b', null, nome));
        if (loja_) b.append(html('span', '', meu ? 'É seu' : nivel > estado.nivel ? `Nível ${nivel}` : moedaTxt(preco))); else if (usa(v)) b.append(el('span', null, 'Em uso'));
      }
      b.onclick = () => { som.toque(); toque(i); }; grade.append(b);
    }
    return grade;
  }
  /** Meus itens: tocar veste. Acessório tocado de novo sai. */
  function usar(cat, v) { vestir(cat === 'acessorio' && v !== 'nenhum' && usando(estado.roupa, cat, v) ? semAcessorio(estado.roupa, v) : com(estado.roupa, cat, v)); if (v === 'polarizado') { estado.equip.polarizado = !!estado.roupa.polarizado; acoes.mudou(); } }
  /** O botão que aparece quando ele escolhe algo na loja. */
  function comprar(cat, i, volta) {
    const [v, nome, preco, nivel] = i, dono = meuItem(cat, v), falta = preco - estado.moedas;
    const b = el('button', 'principal comprar', dono ? `Vestir ${nome}` : nivel > estado.nivel ? `Disponível no nível ${nivel}` : falta > 0 ? `Faltam ${falta} moedas` : `Comprar por ${preco} moedas`);
    b.disabled = !dono && (nivel > estado.nivel || falta > 0);
    b.onclick = () => {
      if (!dono) { pagar(preco); vibrar('forte'); if (v === 'polarizado') ligar(v, true); else estado.guardaRoupa.push(chaveItem(cat, v)); } else som.toque();
      vestir(com(estado.roupa, cat, v)); topo(); volta(dono ? null : [cat, i]);
    };
    return b;
  }
  const SUB = [['traje', 'Roupas'], ['chapeu', 'Chapéus'], ['barba', 'Barba'], ['acessorio', 'Acessórios']];
  const subs = () => SUB.filter(([c]) => c !== 'barba' || estado.roupa.corpo !== 'ela'); // a pescadora não usa barba
  let naLoja = 'traje', noArmario = 'traje';
  /** Meia tela, com o boneco em cima para experimentar. */
  function provador(modo, cat, escolhido = null) {
    if (cat === 'barba' && estado.roupa.corpo === 'ela') cat = 'traje';
    const loja_ = modo === 'loja', naVara = cat === 'vara' || cat === 'boia', partes = [];
    janela.classList.remove('palco'); janela.classList.add('baixa'); acoes.provador(true, naVara && cat === 'vara', cat); folha.dataset.prova = '1';
    const volta = (e) => provador(modo, cat, e), toque = (i) => { if (!loja_) { usar(i.cat || cat, i[0]); return volta(null); } volta([cat, i]); };
    if (loja_) {
      if (naVara) { abaVaras = cat; partes.push(comVolta(() => loja()), saldo(), abasDeVaras()); } else { naLoja = cat; partes.push(comVolta(() => loja()), saldo(), abas(subs(), cat, (q) => provador(modo, q))); }
    } else if (cat === 'pessoa') partes.push(abasDeItens('pessoa'));
    else { noArmario = cat; partes.push(abasDeItens('vest'), abas(subs(), cat, (q) => provador(modo, q))); }
    acoes.vestir(loja_ && escolhido ? com(estado.roupa, escolhido[0], escolhido[1][0]) : estado.roupa);
    if (cat === 'pessoa') {
      const jeito = el('div', 'abas'); for (const [v, nome] of todosDe('corpo')) { const b = el('button', usando(estado.roupa, 'corpo', v) ? 'sel' : '', nome); b.onclick = () => { som.toque(); usar('corpo', v); volta(null); }; jeito.append(b); }
      partes.push(titulo('Personagem'), jeito);
      for (const c of ['pele', 'corCabelo', 'cabelo']) partes.push(titulo(nomeDe(c)), opcoes(c, false, null, (i) => { usar(c, i[0]); volta(null); }));
    } else {
      if (cat === 'chapeu') {
        const cores = itensDe('corChapeu', loja_);
        if (cores.length > (loja_ ? 0 : 1) && COR_CHAPEU[estado.roupa.chapeu]) partes.push(titulo('Cor do chapéu'), opcoes('corChapeu', loja_, escolhido, (i) => { if (loja_) return volta(['corChapeu', i]); usar('corChapeu', i[0]); volta(null); }));
      }
      const n = itensDe(cat, loja_).length;
      partes.push(titulo(cat === 'vara' ? 'Pinturas' : cat === 'boia' ? 'Boias' : SUB.find((q) => q[0] === cat)[1], cat === 'acessorio' && !loja_ ? 'toque para pôr ou tirar' : `${n} ${n === 1 ? 'item' : 'itens'}`), opcoes(cat, loja_, escolhido, toque));
      if (escolhido) {
        const [c, i] = escolhido;
        if (i[0] === 'polarizado') partes.push(el('p', 'detalhe centro', POLARIZADO.texto));
        partes.push(comprar(c, i, volta));
      } else if (!loja_ && itensDe(cat, false).length < todosDe(cat).length) { const b = el('button', 'secundario', 'Ver mais na loja'); b.onclick = () => { som.toque(); provador('loja', cat); }; partes.push(b); }
    }
    folhaDe(loja_ ? CATS[naVara ? 'varas' : 'roupas'] : 'Meus itens', partes, { firme: false, loja_ });
  }

  // ---------- Meus itens ----------
  const ITENS = [['equip', 'Equipam.', 'cadeira'], ['varas', 'Vara', 'vara'], ['vest', 'Vestuário', 'camisa'], ['pessoa', 'Pessoa', 'amigos']];
  let abaItens = 'equip';
  function abasDeItens(atual) {
    abaItens = atual;
    const a = abas(ITENS, atual, (q) => armario(q)); a.classList.add('comIcone'); [...a.children].forEach((b, n) => { b.innerHTML = `${icone(ITENS[n][2], 28)}${ITENS[n][1]}`; });
    return a;
  }
  function seuEquipamento() {
    const partes = [titulo('Levar na pescaria')], cartela = el('div', 'cartela');
    for (const e of EQUIPAMENTO.filter((x) => x.id !== 'polarizado')) {
      const tem = e.id in estado.equip, usa = !!estado.equip[e.id], texto = !tem ? 'Você ainda não tem. Está à venda na loja.' : !usa ? 'Fica em casa.' : e.id === 'cadeira' && !acoes.cadeiraAberta() ? 'Recolhida: abre onde você lançar.' : 'Vai com você. +10% de XP.';
      const l = html('div', 'item_', `<div class="selo">${icone(e.icone, 30)}</div><div class="meio"><b>${e.nome}</b><span>${texto}</span></div>`);
      const b = tem ? el('button', 'chave' + (usa ? ' ligada' : '')) : html('button', 'menor', 'Ver');
      if (tem) { b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', usa); b.setAttribute('aria-label', e.nome); }
      b.onclick = () => { som.toque(); if (!tem) return loja('tralha'); ligar(e.id, !usa); armario('equip'); }; l.append(b); cartela.append(l);
    }
    const m = el('div', 'cartela');
    for (const t of TRALHA) { const g = estado.tralha[t.id] || 0; m.append(html('div', 'item_', `<div class="selo">${icone(t.icone, 30)}</div><div class="meio"><b>${t.nomes[g]}</b><span>${t.faz}: ${g ? `${t.sinal}${g * t.por}%` : 'básico'}</span></div><span class="grau">Grau ${g} de 5</span>`)); }
    const b = el('button', 'secundario', 'Melhorar na loja'); b.onclick = () => { som.toque(); loja('tralha'); };
    partes.push(cartela, titulo('Melhorias', `${TRALHA.length} peças`), m, b); return partes;
  }
  const linhaDe = (desenho, titulo_, texto, usa, rotulo, fn) => fileira({ desenho, titulo: titulo_, texto, usando: usa, rotulo, ativo: true, fn });
  function suasVaras() {
    const l = VARAS.map((v, i) => [v, i]).filter(([, i]) => estado.varas.includes(i)).map(([v, i]) => { const q = linhaDe(figura(() => acoes.fotoVara(i, estado.roupa.vara)), v.nome, v.texto, estado.vara === i, estado.vara === i ? 'Em uso' : 'Usar', () => { estado.vara = i; acoes.mudou(); armario('varas'); }); q.querySelector('button').disabled = estado.vara === i; return q; });
    const escolher = (c) => opcoes(c, false, null, (i) => { usar(c, i[0]); armario('varas'); });
    return [titulo('Sua vara', `${l.length} de ${VARAS.length}`), ...l, titulo('Pintura da vara'), escolher('vara'), titulo('Boia'), escolher('boia')];
  }
  /** aba: equip, varas, vest ou pessoa. "corpo" é o nome antigo de pessoa. */
  function armario(aba_ = abaItens) {
    const q = aba_ === 'corpo' ? 'pessoa' : aba_;
    if (q === 'vest') return provador('armario', noArmario);
    if (q === 'pessoa') return provador('armario', 'pessoa');
    if (janela.classList.contains('baixa')) { janela.classList.remove('baixa'); acoes.provador(false); }
    folhaDe('Meus itens', [abasDeItens(q), ...(q === 'varas' ? suasVaras() : seuEquipamento())], { loja_: false });
  }
  /** As fotos do vestiário (loja e Meus itens), para desenhar antes de abrir. */
  const fotosDaLoja = () => subs().flatMap(([cat]) => [...new Set([...itensDe(cat, true), ...itensDe(cat, false)])].map((i) => () => foto(cat, i[0], cat === 'acessorio' ? com(estado.roupa, cat, 'nenhum') : estado.roupa)));
  return { loja, armario, fotosDaLoja, ROUPA_PADRAO };
}
