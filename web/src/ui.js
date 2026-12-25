import { PEIXES, REGIOES, RARIDADE, COR_RARIDADE, desenharPeixe } from './peixes.js';
import { VARAS, ISCAS, MODOS, xpNecessario, peixeDoDia } from './regras.js';
import { som, vibrar } from './sistema.js';
import { icone } from './icones.js';
import { CATEGORIAS, chaveItem } from './roupas.js';

export const VERSAO = '0.6.0';
const $ = (s) => document.querySelector(s);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
/** Elemento com marcação fixa do próprio jogo (ícones e textos internos). */
const html = (tag, cls, marcacao) => { const e = el(tag, cls); e.innerHTML = marcacao; return e; };
const figura = (peixe, w, opc) => { const c = el('canvas'); c.width = w; c.height = Math.round(w * 0.56); desenharPeixe(c, peixe, opc); return c; };
const kg = (v) => (v < 1 ? `${Math.round(v * 1000)} g` : `${v.toFixed(1).replace('.', ',')} kg`);
const moedaTxt = (n) => `${icone('moeda', 18)}<span>${n}</span>`;
const onde = (p) => (p.zona === 'fundo' ? 'Água funda' : p.zona === 'raso' ? 'Água rasa' : 'Qualquer água');

export function criarUI(estado, acoes) {
  const janela = $('#janela'), folha = $('#folha'), aviso = $('#aviso'), premio = $('#premio');
  let moedasVistas = null, fechando = 0, sumir = 0;

  function contar(alvo) {
    const caixa = $('#pMoedas');
    if (moedasVistas === null || moedasVistas === alvo) { caixa.innerHTML = moedaTxt(alvo); moedasVistas = alvo; return; }
    const de = moedasVistas, t0 = performance.now(); moedasVistas = alvo;
    caixa.classList.remove('pulsa'); void caixa.offsetWidth; caixa.classList.add('pulsa');
    const passo = (t) => {
      if (moedasVistas !== alvo) return;
      const k = Math.min(1, (t - t0) / 600);
      caixa.innerHTML = moedaTxt(Math.round(de + (alvo - de) * k));
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  function topo() {
    $('#nivel').textContent = estado.nivel;
    $('#xpAnel').style.strokeDashoffset = 119.4 * (1 - estado.xp / xpNecessario(estado.nivel));
    contar(estado.moedas);
    const r = REGIOES.find((x) => x.id === estado.regiao);
    const lista = PEIXES.filter((p) => p.regiao === r.id);
    $('#btRegiao').innerHTML = `<b>${r.nome}</b><span>${lista.filter((p) => estado.album[p.id]).length} de ${lista.length} espécies</span>`;
    const prontas = estado.missoes?.lista.some((m) => m.feito >= m.total && !m.pago);
    $('[data-menu=missoes]').classList.toggle('alerta', !!prontas);
  }
  const mostrar = (id) => {
    $('#pEspera').hidden = true;
    for (const n of ['#pLivre', '#pBriga']) $(n).hidden = n !== id;
    $('#doDia').hidden = id !== '#pLivre';
    $('#topo').hidden = id === '#pBriga';
  };
  const falar = (txt, forte, some) => {
    clearTimeout(sumir);
    aviso.textContent = txt || ''; aviso.hidden = !txt; aviso.classList.toggle('forte', !!forte);
    if (txt && some) sumir = setTimeout(() => { aviso.hidden = true; }, 3200);
  };

  function livre(msg) {
    topo(); mostrar('#pLivre');
    const dia = peixeDoDia(estado.nivel, estado.regiao);
    const txt = html('div', null, '<b></b><span>Peixe do dia · vale o dobro</span>');
    txt.firstChild.textContent = dia.nome;
    $('#doDia').replaceChildren(figura(dia, 150, { silhueta: !estado.album[dia.id] }), txt);
    $('#doDia').onclick = () => { som.toque(); ficha(dia); };

    $('#modos').replaceChildren(...Object.entries(MODOS).map(([id, m]) => {
      const b = html('button', estado.modo === id ? 'sel' : '', `${icone(m.icone, 16)}${m.nome}`);
      b.onclick = () => {
        if (estado.modo === id) return;
        som.toque(); estado.modo = id; acoes.mudou(); livre(m.texto);
      };
      return b;
    }));
    $('#iscas').replaceChildren(...Object.entries(ISCAS).map(([id, i]) => {
      const qtd = id === 'minhoca' ? null : estado.iscas[id];
      const b = html('button', estado.isca === id ? 'sel' : '', icone(id) + (qtd === null ? '' : `<em>${qtd}</em>`));
      b.setAttribute('aria-label', i.nome);
      b.onclick = () => {
        som.toque();
        if (qtd === 0) return abrirLoja();
        estado.isca = id; acoes.mudou(); livre(`${i.nome}: ${i.texto}`);
      };
      return b;
    }));
    falar(msg || (estado.total ? '' : 'Toque na água para lançar'), false, !!msg);
  }

  // ----- janelas -----
  function abrir(titulo, ...corpo) {
    clearTimeout(fechando); janela.classList.remove('saindo');
    if (janela.classList.contains('baixa') && titulo !== 'Visual') { janela.classList.remove('baixa'); acoes.provador(false); }
    const cab = el('header'); const x = html('button', 'fechar', icone('fechar', 18));
    x.setAttribute('aria-label', 'Fechar');
    x.onclick = () => { som.toque(); fechar(); };
    cab.append(el('h2', null, titulo), x);
    const area = el('div', 'corpo'); area.append(...corpo);
    const antes = folha.querySelector('.corpo'), manter = !janela.hidden && folha.querySelector('h2')?.textContent === titulo ? antes?.scrollTop : 0;
    folha.replaceChildren(cab, area); janela.hidden = false; area.scrollTop = manter || 0;
  }
  function fechar() {
    if (janela.classList.contains('baixa')) { acoes.provador(false); setTimeout(() => janela.classList.remove('baixa'), 220); }
    janela.classList.add('saindo');
    fechando = setTimeout(() => { janela.hidden = true; janela.classList.remove('saindo'); }, 220);
    livre();
  }
  janela.addEventListener('click', (e) => { if (e.target === janela && !janela.classList.contains('baixa')) fechar(); });

  function item({ icone: ic, titulo, texto, rotulo, ativo, fn, barra }) {
    const l = el('div', 'item'), t = el('div', 'meio');
    if (ic) l.append(html('div', 'selo', icone(ic)));
    t.append(el('b', null, titulo), el('span', null, texto));
    if (barra != null) t.append(html('div', 'trilho', `<i style="width:${Math.round(barra * 100)}%"></i>`));
    l.append(t);
    if (rotulo != null) {
      const b = html('button', 'menor', rotulo);
      b.disabled = !ativo; b.onclick = () => { som.toque(); fn(); };
      l.append(b);
    }
    return l;
  }
  function abas(lista, atual, fn) {
    const a = el('div', 'abas');
    for (const [id, nome] of lista) { const b = el('button', id === atual ? 'sel' : '', nome); b.onclick = () => { som.toque(); fn(id); }; a.append(b); }
    return a;
  }

  function abrirMapa() {
    abrir('Regiões', ...REGIOES.map((r) => {
      const lista = PEIXES.filter((p) => p.regiao === r.id), n = lista.filter((p) => estado.album[p.id]).length;
      const aberta = estado.nivel >= r.nivel, aqui = estado.regiao === r.id;
      return item({
        icone: aberta ? 'mapa' : 'cadeado', titulo: r.nome,
        texto: aberta ? `${n} de ${lista.length} espécies · completar vale ${r.premio}` : `Abre no nível ${r.nivel}`,
        barra: aberta ? n / lista.length : estado.nivel / r.nivel,
        rotulo: aqui ? 'Aqui' : aberta ? 'Viajar' : `Nível ${r.nivel}`, ativo: aberta && !aqui,
        fn: () => { janela.hidden = true; acoes.viajar(r.id); },
      });
    }));
  }
  function ficha(p) {
    const reg = estado.album[p.id];
    const c = el('div', 'centro');
    const selo = el('span', 'etiqueta', RARIDADE[p.raridade]); selo.style.background = COR_RARIDADE[p.raridade];
    const luta = { calmo: 'Briga calma', arisco: 'Arisco: vários puxões curtos', pesado: 'Pesado: puxões longos', saltador: 'Salta fora da água' }[p.estilo];
    const voltar = html('button', 'menor', `${icone('voltar', 16)}Álbum`); voltar.style.margin = '14px auto 0';
    voltar.onclick = () => { som.toque(); abrirAlbum(p.regiao); };
    c.append(selo, figura(p, 640, { silhueta: !reg, dourado: reg?.dourado }), el('h2', null, reg ? p.nome : '???'),
      el('p', null, reg ? p.dica : 'Pesque para descobrir a história deste peixe.'),
      el('p', 'detalhe', `${onde(p)}${p.noturno ? ' · mais comum à noite' : ''} · ${luta}`),
      el('p', 'detalhe', reg ? `Recorde ${kg(reg.recorde)} · pescado ${reg.qtd}x` : p.nivel > estado.nivel ? `Aparece no nível ${p.nivel}` : 'Já pode aparecer'));
    if (p.raridade === 4) c.append(el('p', 'detalhe', 'Lendário: só no modo Desafio. Leve uma vara forte.'));
    c.append(voltar);
    abrir('Ficha', c);
  }
  function abrirAlbum(regiao = estado.regiao) {
    const grade = el('div', 'grade');
    PEIXES.filter((x) => x.regiao === regiao).forEach((p, i) => {
      const reg = estado.album[p.id];
      const c = el('button', 'carta' + (reg ? '' : ' falta') + (reg?.dourado ? ' ouro' : ''));
      c.style.setProperty('--raro', COR_RARIDADE[p.raridade]);
      c.style.animationDelay = `${i * 25}ms`;
      c.append(figura(p, 300, { silhueta: !reg, dourado: reg?.dourado }), el('b', null, reg ? p.nome : '???'),
        el('small', null, reg ? `${kg(reg.recorde)} · ${reg.qtd}x` : p.nivel > estado.nivel ? `Nível ${p.nivel}` : onde(p)));
      c.onclick = () => { som.toque(); ficha(p); };
      grade.append(c);
    });
    abrir(`Álbum ${Object.keys(estado.album).length}/${PEIXES.length}`,
      abas(REGIOES.map((r) => [r.id, r.nome.replace(' da Fazenda', '')]), regiao, abrirAlbum), grade);
  }
  function abrirLoja() {
    const saldo = html('p', 'saldo', moedaTxt(estado.moedas));
    const linhas = [saldo, el('h3', null, 'Varas')];
    VARAS.map((v, i) => [v, i]).sort((a, b) => a[0].preco - b[0].preco).forEach(([v, i]) => {
      const tem = estado.varas.includes(i), usando = estado.vara === i;
      const linha = item({
        icone: 'anzol', titulo: v.nome, texto: v.texto,
        rotulo: usando ? 'Em uso' : tem ? 'Usar' : moedaTxt(v.preco), ativo: !usando && (tem || estado.moedas >= v.preco),
        fn: () => {
          if (!tem) { estado.moedas -= v.preco; estado.varas.push(i); }
          estado.vara = i; acoes.mudou(); abrirLoja(); topo();
        },
      });
      linha.querySelector('.meio').append(html('div', 'barras', ['Força', 'Velocidade', 'Sensibilidade'].map((n, k) =>
        `<div>${n}<p>${[1, 2, 3, 4, 5].map((q) => `<i class="${q <= v.barras[k] ? 'on' : ''}"></i>`).join('')}</p></div>`).join('')));
      linhas.push(linha);
    });
    linhas.push(el('h3', null, 'Iscas'));
    for (const id of ['massa', 'especial']) {
      const i = ISCAS[id];
      linhas.push(item({
        icone: id, titulo: `${i.nome} (${i.pacote})`, texto: `${i.texto} Você tem ${estado.iscas[id]}.`,
        rotulo: moedaTxt(i.preco), ativo: estado.moedas >= i.preco,
        fn: () => { estado.moedas -= i.preco; estado.iscas[id] += i.pacote; estado.isca = id; acoes.mudou(); abrirLoja(); topo(); },
      }));
    }
    abrir('Loja', ...linhas);
  }
  function abrirMissoes() {
    abrir('Missões de hoje', ...estado.missoes.lista.map((m) => item({
      icone: m.pago ? 'certo' : 'missoes', titulo: m.texto, texto: `${m.feito} de ${m.total} · prêmio ${m.premio}`, barra: m.feito / m.total,
      rotulo: m.pago ? 'Recebido' : 'Receber', ativo: m.feito >= m.total && !m.pago,
      fn: () => { m.pago = true; estado.moedas += m.premio; acoes.mudou(); abrirMissoes(); topo(); som.pegou(); },
    })));
  }
  function abrirAjustes(confirmar = false) {
    const chave = (ic, titulo, campo) => {
      const l = item({ icone: ic, titulo, texto: estado[campo] ? 'Ligado' : 'Desligado' });
      const b = el('button', 'chave' + (estado[campo] ? ' ligada' : ''));
      b.setAttribute('aria-label', titulo);
      b.onclick = () => { estado[campo] = !estado[campo]; acoes.mudou(); som.toque(); vibrar('leve'); abrirAjustes(); };
      l.append(b); return l;
    };
    abrir('Ajustes', chave('som', 'Sons', 'som'), chave('vibrar', 'Vibração', 'vibracao'),
      el('h3', null, 'Como jogar'),
      item({ icone: 'anzol', titulo: '1. Lance', texto: 'Toque na água. Onde a água é escura, o peixe é maior.' }),
      item({ icone: 'peixe', titulo: '2. Fisgue', texto: 'Quando a boia afundar de vez, toque na tela.' }),
      item({ icone: 'molinete', titulo: '3. Recolha', texto: 'Segure o molinete e solte quando o peixe puxar. Sinta a vibração: quanto mais rápida, mais esticada a linha.' }),
      item({ icone: 'folha', titulo: MODOS.tranquilo.nome, texto: MODOS.tranquilo.texto }),
      item({ icone: 'raio', titulo: MODOS.desafio.nome, texto: MODOS.desafio.texto }),
      el('h3', null, 'Progresso'),
      item({
        icone: 'lixo', titulo: confirmar ? 'Apagar mesmo?' : 'Começar do zero', texto: confirmar ? 'Não há como desfazer.' : 'Apaga álbum, moedas e nível.',
        rotulo: confirmar ? 'Apagar' : 'Apagar…', ativo: true,
        fn: () => (confirmar ? (janela.hidden = true, acoes.zerar()) : abrirAjustes(true)),
      }),
      el('p', 'detalhe centro', `Fisguei ${VERSAO}`));
  }

  function abrirVisual(cat = 'chapeu', escolhido = null) {
    janela.classList.add('baixa'); acoes.provador(true); $('#doDia').hidden = true;
    const [, , itens] = CATEGORIAS.find((c) => c[0] === cat);
    const tem = (v, preco) => !preco || estado.guardaRoupa.includes(chaveItem(cat, v));
    const atual = escolhido ?? estado.roupa[cat];
    acoes.vestir({ ...estado.roupa, [cat]: atual });
    const cor = itens[0][0].startsWith('#');
    const grade = el('div', 'roupas');
    for (const [v, nome, preco] of itens) {
      const b = html('button', 'roupa' + (atual === v ? ' sel' : ''), (cor ? `<i style="background:${v}"></i>` : '') + `<b>${nome}</b><span>${estado.roupa[cat] === v ? 'Em uso' : tem(v, preco) ? 'Seu' : moedaTxt(preco)}</span>`);
      b.onclick = () => {
        som.toque();
        if (tem(v, preco)) { estado.roupa[cat] = v; acoes.mudou(); abrirVisual(cat); } else abrirVisual(cat, v);
      };
      grade.append(b);
    }
    const tira = abas(CATEGORIAS.map(([id, nome]) => [id, nome]), cat, (id) => abrirVisual(id));
    tira.classList.add('rolar');
    const partes = [tira, grade];
    const item_ = itens.find((i) => i[0] === atual);
    if (!tem(atual, item_[2])) {
      const b = html('button', 'principal', `Comprar ${item_[1]} · ${item_[2]}`);
      b.disabled = estado.moedas < item_[2];
      if (b.disabled) b.textContent = `Faltam ${item_[2] - estado.moedas} moedas`;
      b.onclick = () => {
        estado.moedas -= item_[2]; estado.guardaRoupa.push(chaveItem(cat, atual)); estado.roupa[cat] = atual;
        acoes.mudou(); som.pegou(); vibrar('forte'); topo(); abrirVisual(cat);
      };
      partes.push(b);
    }
    partes.unshift(el('p', 'detalhe centro', 'Arraste o dedo sobre o pescador para girar'));
    abrir('Visual', ...partes);
    folha.querySelector('.abas .sel').scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  // ----- menu fixo -----
  const MENU = [['album', 'Álbum', () => abrirAlbum()], ['loja', 'Loja', abrirLoja], ['camisa', 'Visual', () => abrirVisual()], ['missoes', 'Missões', abrirMissoes], ['mapa', 'Regiões', abrirMapa]];
  $('#menu').replaceChildren(...MENU.map(([id, nome, fn]) => {
    const b = html('button', null, `${icone(id, 26)}${nome}`); b.dataset.menu = id;
    b.onclick = () => { som.toque(); fn(); };
    return b;
  }));
  $('#pEspera').onclick = () => { som.toque(); acoes.desistir(); };
  $('#btRegiao').onclick = () => { som.toque(); abrirMapa(); };
  $('#btAjustes').innerHTML = icone('ajustes');
  $('#btAjustes').onclick = () => { som.toque(); abrirAjustes(); };
  const jogar = $('#btJogar');
  jogar.addEventListener('pointerdown', (e) => { e.preventDefault(); acoes.mirar(); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) jogar.addEventListener(ev, () => acoes.lancar());
  const rec = $('#btRecolher');
  rec.innerHTML = icone('molinete', 54);
  $('#peixinho').innerHTML = icone('peixe', 18); $('#destino').innerHTML = icone('anzol', 16);
  let x0 = 0;
  const segurar = (v) => { rec.classList.toggle('segurando', v); acoes.segurar(v); if (!v) acoes.inclinar(0); };
  rec.addEventListener('pointerdown', (e) => { e.preventDefault(); x0 = e.clientX; try { rec.setPointerCapture(e.pointerId); } catch {} segurar(true); });
  rec.addEventListener('pointermove', (e) => { const dx = e.clientX - x0; acoes.inclinar(Math.abs(dx) > 28 ? Math.sign(dx) : 0); });
  for (const ev of ['pointerup', 'pointercancel']) rec.addEventListener(ev, () => segurar(false));

  $('#escolha').replaceChildren(...Object.entries(MODOS).map(([id, m]) => {
    const b = html('button', 'modo' + (estado.modo === id ? ' ultimo' : ''), `${icone(m.icone, 30)}<b>${m.nome}</b><span>${m.texto}</span>`);
    b.onclick = () => comecar(id);
    return b;
  }));
  function comecar(modo) {
    estado.modo = modo;
    const a = $('#abertura');
    a.classList.add('saindo'); document.body.classList.remove('abrindo');
    setTimeout(() => { a.hidden = true; }, 420);
    acoes.comecar(); acoes.mudou(); som.toque(); livre();
  }
  document.body.classList.add('abrindo');

  return {
    livre,
    pescando(msg) { mostrar(null); falar(msg); },
    fisgada() { $('#pEspera').hidden = true; falar('FISGOU!', true); },
    esperando() { $('#pEspera').hidden = false; falar('Espere a boia afundar', false, true); },
    briga() { mostrar('#pBriga'); falar(''); rec.classList.remove('segurando'); },
    forca(f) {
      $('#forca').hidden = f === null;
      if (f !== null) $('#forca i').style.width = `${f * 100}%`;
    },
    medidores(t, p, puxando, lado = 0, cansado = false) {
      const bt = $('#tensao'), q = Math.max(0, Math.min(100, p * 100));
      bt.style.width = `${Math.min(100, t * 100)}%`;
      bt.style.background = t > 0.75 ? '#e5533d' : t > 0.5 ? '#f0a82e' : '#57ad63';
      $('#progresso').style.width = `${q}%`; $('#peixinho').style.left = `${q}%`;
      $('#dica').textContent = puxando ? (lado ? `Arraste para a ${lado > 0 ? 'esquerda' : 'direita'}` : 'Ele puxou! Solte') : t > 0.75 ? 'Linha esticada!' : cansado ? 'Ele cansou. Recolha!' : 'Segure para recolher';
      $('#dica').classList.toggle('perigo', puxando || t > 0.75);
    },
    viagem(nome, trocar) {
      const c = $('#cortina');
      c.firstElementChild.textContent = nome; c.classList.remove('saindo'); c.hidden = false;
      setTimeout(() => {
        trocar();
        setTimeout(() => { c.classList.add('saindo'); setTimeout(() => { c.hidden = true; }, 460); }, 350);
      }, 320);
    },
    captura(r) {
      mostrar(null); falar(''); topo();
      const titulo = r.dourado ? 'Exemplar dourado!' : r.novo ? 'Novo no álbum!' : r.recorde ? 'Novo recorde!' : 'Peguei!';
      const selo = el('span', 'etiqueta', RARIDADE[r.peixe.raridade]); selo.style.background = COR_RARIDADE[r.peixe.raridade];
      const cab = el('div'); cab.append(el('p', null, titulo), selo);
      const ganhos = html('div', 'ganhos', `<div>${icone('moeda', 20)}+${r.moedas}</div><div>${icone('estrela', 20)}+${r.xp} XP</div>`);
      premio.className = r.dourado ? 'ouro' : '';
      premio.replaceChildren(el('div', 'raios'), cab, figura(r.peixe, 640, { dourado: r.dourado }), el('h2', null, r.peixe.nome), el('div', 'peso', kg(r.peso)), ganhos);
      const marco = (t) => premio.append(el('div', 'marco', t));
      if (r.doDia) marco('Peixe do dia: moedas em dobro');
      if (r.subiu) {
        const novos = PEIXES.filter((p) => p.nivel === r.subiu && !r.novaRegiao).map((p) => p.nome);
        marco(`Nível ${r.subiu}!${novos.length ? ` Liberado: ${novos.join(', ')}` : ''}`);
      }
      if (r.novaRegiao) marco(`Nova região aberta: ${r.novaRegiao.nome}`);
      for (const m of r.missoes) marco(`Missão cumprida: ${m}`);
      if (r.regiaoCompleta) marco(`${r.regiaoCompleta.nome} completa! +${r.regiaoCompleta.premio} moedas`);
      const b = el('button', 'principal', 'Continuar');
      b.onclick = () => { som.toque(); premio.hidden = true; acoes.continuar(); };
      // um toque apressado não pula a comemoração
      b.style.pointerEvents = 'none'; setTimeout(() => { b.style.pointerEvents = ''; }, 700);
      premio.append(b);
      if (r.novaRegiao) {
        const ir = el('button', 'secundario', `Viajar para ${r.novaRegiao.nome}`);
        ir.onclick = () => { som.toque(); premio.hidden = true; acoes.continuar(); acoes.viajar(r.novaRegiao.id); };
        premio.append(ir);
      }
      premio.hidden = false;
    },
  };
}
