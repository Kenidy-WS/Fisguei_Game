import { PEIXES, REGIOES, RARIDADE, COR_RARIDADE, desenharPeixe, naHora, textoHora } from './peixes.js';
import { VARAS, ISCAS, MODOS, xpNecessario, peixeDoDia } from './regras.js';
import { som, vibrar, copiar } from './sistema.js';
import { anotar, texto as textoRegistro } from './registro.js';
import { icone, placa } from './icones.js';
import { VARA, ISCA, ACESSORIO, chapeu } from './desenhos.js';
import { CATEGORIAS, chaveItem } from './roupas.js';
import lago from './img/lago.jpg';
import jauru from './img/jauru.jpg';
import pantanal from './img/pantanal.jpg';
import amazonia from './img/amazonia.jpg';
import litoral from './img/litoral.jpg';

export const VERSAO = '0.9.3';
const FOTO = { lago, jauru, pantanal, amazonia, litoral };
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
    $('#xpAnel').style.strokeDashoffset = 106.8 * (1 - estado.xp / xpNecessario(estado.nivel));
    contar(estado.moedas);
    const r = REGIOES.find((x) => x.id === estado.regiao);
    const lista = PEIXES.filter((p) => p.regiao === r.id);
    $('#btRegiao').innerHTML = `<b>${r.nome}</b><span>${lista.filter((p) => estado.album[p.id]).length} de ${lista.length} peixes</span>`;
    const prontas = estado.missoes?.lista.some((m) => m.feito >= m.total && !m.pago);
    $('[data-menu=missoes]').classList.toggle('alerta', !!prontas);
  }
  /** Um só botão, no mesmo lugar, para esperar, fisgar e recolher. */
  const botao = $('#btAcao'), ROTULO = { esperar: ['anzol', 'Dar toque'], fisgar: ['raio', 'FISGAR!'], recolher: ['molinete', 'Segure'] };
  let modoBotao = '';
  function acao(m) {
    ver('#acao', m);
    if (m === modoBotao) return;
    modoBotao = m;
    if (!m) return; // some com calma, sem trocar o desenho
    $('#btRecolhe').hidden = m !== 'esperar';
    botao.className = m;
    botao.querySelector('span').innerHTML = `${icone(ROTULO[m][0], 30)}<b>${ROTULO[m][1]}</b>`;
  }
  /** Entra e sai com transição. */
  const ver = (id, sim) => $(id).classList.toggle('fora', !sim);
  const mostrar = (id, semTopo) => {
    $('#alerta').hidden = true;
    acao(id === '#luta' ? 'recolher' : '');
    fecharIscas();
    for (const n of ['#menu', '#luta']) ver(n, n === id);
    ver('#topo', id === '#menu'); // ajustes e perfil só com a linha fora da água
  };
  const falar = (txt, forte, some) => {
    clearTimeout(sumir);
    aviso.classList.toggle('fora', !txt);
    if (!txt) return;
    aviso.textContent = txt; aviso.classList.toggle('forte', !!forte);
    if (some) sumir = setTimeout(() => aviso.classList.add('fora'), 3200);
  };

  let guardando = 0;
  function guardarPremio() {
    premio.classList.add('saindo');
    guardando = setTimeout(() => { premio.hidden = true; premio.classList.remove('saindo'); }, 350);
  }

  function livre(msg) {
    topo(); mostrar('#menu'); isca();
    falar(msg || (estado.total ? '' : 'Toque na água para lançar'), false, !!msg);
  }

  // ----- iscas: um botão; tocar abre as três -----
  function fecharIscas() { $('#iscas').classList.add('fora'); }
  function isca() {
    const qtd = (id) => (id === 'minhoca' ? '' : `<em>${estado.iscas[id]}</em>`);
    $('#iscas').replaceChildren(...Object.entries(ISCAS).map(([id, i], n) => {
      const o = html('button', estado.isca === id ? 'sel' : '', `${placa(id, 58, n)}${qtd(id)}<span>${i.nome}</span>${estado.isca === id ? '<i>em uso</i>' : ''}`);
      o.onclick = () => {
        som.toque();
        if (estado.iscas[id] === 0) return abrirLoja('iscas');
        estado.isca = id; acoes.mudou(); livre(i.texto);
      };
      return o;
    }));
  }

  // ----- janelas -----
  function abrir(titulo, ...corpo) {
    clearTimeout(fechando); janela.classList.remove('saindo');
    fecharIscas(); ver('#menu', false); ver('#topo', false); ver('#luta', false); acao(''); $('#alerta').hidden = true; falar('');
    folha.className = titulo === 'Mapa' ? 'mapa' : '';
    if (janela.classList.contains('baixa') && titulo !== 'Visual') { janela.classList.remove('baixa'); acoes.provador(false); }
    const cab = el('header'); const x = html('button', 'fechar', icone('fechar', 20));
    x.setAttribute('aria-label', 'Fechar');
    x.onclick = () => { som.toque(); fechar(); };
    cab.append(el('h2', null, titulo), x);
    cab.prepend(el('i', 'puxador'));
    const area = el('div', 'corpo'); area.append(...corpo);
    const antes = folha.querySelector('.corpo'), manter = !janela.hidden && folha.querySelector('h2')?.textContent === titulo ? antes?.scrollTop : 0;
    folha.replaceChildren(cab, area); janela.hidden = false; area.scrollTop = manter || 0;
  }
  function fechar() {
    if (janela.classList.contains('baixa')) { acoes.provador(false); setTimeout(() => janela.classList.remove('baixa'), 220); }
    janela.classList.add('saindo');
    fechando = setTimeout(() => { janela.hidden = true; janela.classList.remove('saindo'); }, 220);
    acoes.retomar();
  }
  janela.addEventListener('click', (e) => { if (e.target === janela && !janela.classList.contains('baixa')) fechar(); });

  function item({ desenho, icone: ic, titulo, texto, rotulo, ativo, fn, barra }) {
    const l = el('div', 'item'), t = el('div', 'meio');
    if (desenho) l.append(html('div', 'selo desenho', desenho));
    else if (ic) l.append(html('div', 'selo', icone(ic, 28)));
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
    const rio = html('div', 'trilha', REGIOES.map((r) => {
      const lista = PEIXES.filter((p) => p.regiao === r.id), n = lista.filter((p) => estado.album[p.id]).length;
      const aberta = estado.nivel >= r.nivel, aqui = estado.regiao === r.id;
      return `<button data-r="${r.id}" class="lugar${aqui ? ' aqui' : ''}${aberta ? '' : ' fechado'}"><i style="background-image:url(${FOTO[r.id]})"></i>${aqui ? '<em>Você está aqui</em>' : ''}${aberta ? '' : placa('cadeado', 52)}<b>${r.nome}</b><span>${aberta ? `${n} de ${lista.length} peixes` : `Abre no nível ${r.nivel}`}</span></button>`;
    }).join(''));
    rio.querySelectorAll('button').forEach((b) => {
      const r = REGIOES.find((q) => q.id === b.dataset.r);
      b.onclick = () => {
        som.toque();
        if (estado.nivel < r.nivel) { b.classList.remove('treme'); void b.offsetWidth; b.classList.add('treme'); return; }
        if (estado.regiao === r.id) return fechar();
        janela.hidden = true; acoes.viajar(r.id);
      };
    });
    abrir('Mapa', rio);
  }
  const LUTA = { calmo: 'Calma', arisco: 'Arisca: puxões curtos', pesado: 'Pesada: puxões longos', saltador: 'Salta fora da água' };
  function ficha(p) {
    const reg = estado.album[p.id];
    const c = el('div', 'centro');
    const selo = el('span', 'etiqueta', RARIDADE[p.raridade]); selo.style.background = COR_RARIDADE[p.raridade];
    const voltar = html('button', 'menor', `${icone('voltar', 16)}Voltar ao álbum`); voltar.style.margin = '14px auto 0';
    voltar.onclick = () => { som.toque(); abrirAlbum(p.regiao); };
    const dados = [
      ['Onde', `${REGIOES.find((r) => r.id === p.regiao).nome}, ${onde(p).toLowerCase()}`],
      ['Melhor horário', `${textoHora(p)}${naHora(p, new Date().getHours()) ? ' (agora!)' : ''}`],
      ['Briga', LUTA[p.estilo]],
      ['Aparece', p.nivel > estado.nivel ? `A partir do nível ${p.nivel}` : p.raridade === 4 ? 'Só no modo Desafio' : 'Já pode aparecer'],
      ['Seu recorde', reg ? `${kg(reg.recorde)} (pescado ${reg.qtd}x)` : 'Ainda não pescado'],
    ];
    const tabela = html('div', 'dados', dados.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join(''));
    c.append(selo, figura(p, 640, { silhueta: !reg, dourado: reg?.dourado }), el('h2', null, reg ? p.nome : '???'),
      el('p', null, reg ? p.dica : 'Pesque para descobrir a história deste peixe.'), tabela, voltar);
    abrir(reg ? 'Ficha do peixe' : 'Ainda não pescado', c);
  }
  let regiaoAlbum = null;
  function abrirAlbum(regiao = estado.regiao) {
    regiaoAlbum = regiao;
    const lista = PEIXES.filter((x) => x.regiao === regiao), tenho = lista.filter((p) => estado.album[p.id]).length;
    const total = Object.keys(estado.album).length;
    const regioes = html('div', 'regioes', REGIOES.map((r) => {
      const n = PEIXES.filter((p) => p.regiao === r.id && estado.album[p.id]).length;
      return `<button data-r="${r.id}" class="${r.id === regiao ? 'sel' : ''}"><b>${r.nome.replace(' da Fazenda', '').replace('Rio ', '')}</b><span>${estado.nivel < r.nivel ? `nível ${r.nivel}` : `${n}/12`}</span></button>`;
    }).join(''));
    regioes.querySelectorAll('button').forEach((b) => { b.onclick = () => { som.toque(); abrirAlbum(b.dataset.r); }; });
    const resumo = html('div', 'resumo', `<span>${tenho} de ${lista.length} nesta região</span><span>${total} de ${PEIXES.length} no total</span><div class="trilho"><i style="width:${(100 * tenho) / lista.length}%"></i></div>`);
    const partes = [regioes, resumo];
    for (const [nivel, titulo] of [[1, 'Comuns'], [2, 'Incomuns'], [3, 'Raros'], [4, 'Lendários']]) {
      const grupo = lista.filter((p) => p.raridade === nivel);
      if (!grupo.length) continue;
      const h = el('h3', null, titulo); h.style.color = COR_RARIDADE[nivel];
      const grade = el('div', 'grade');
      for (const p of grupo) {
        const reg = estado.album[p.id];
        const c = el('button', 'carta' + (reg ? '' : ' falta') + (reg?.dourado ? ' ouro' : ''));
        c.style.setProperty('--raro', COR_RARIDADE[p.raridade]);
        c.append(figura(p, 240, { silhueta: !reg, dourado: reg?.dourado }), el('b', null, reg ? p.nome : '???'),
          el('small', null, reg ? kg(reg.recorde) : p.nivel > estado.nivel ? `Nível ${p.nivel}` : onde(p)));
        if (p.nivel <= estado.nivel && naHora(p, new Date().getHours())) c.append(el('em', 'hora', 'agora'));
        c.onclick = () => { som.toque(); ficha(p); };
        grade.append(c);
      }
      partes.push(h, grade);
    }
    abrir('Álbum', ...partes);
  }
  // arrastar para o lado troca de região
  let lado0 = null;
  folha.addEventListener('touchstart', (e) => { lado0 = folha.querySelector('.regioes') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  folha.addEventListener('touchend', (e) => {
    if (!lado0 || !folha.querySelector('.regioes')) return;
    const dx = e.changedTouches[0].clientX - lado0[0], dy = e.changedTouches[0].clientY - lado0[1];
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    const prox = REGIOES[REGIOES.findIndex((r) => r.id === regiaoAlbum) + (dx < 0 ? 1 : -1)];
    if (prox) { som.toque(); abrirAlbum(prox.id); }
  });
  /** Vitrine: desenho grande, nome e preço. */
  function oferta({ desenho, titulo, texto, extra = '', rotulo, ativo, usando, fn }) {
    const c = html('div', 'oferta' + (usando ? ' sel' : ''), `<div class="vitrine">${desenho}</div><b>${titulo}</b><span>${texto}</span>${extra}`);
    const b = html('button', 'menor', rotulo);
    b.disabled = !ativo; b.onclick = () => { som.toque(); fn(); };
    c.append(b); return c;
  }
  function abrirLoja(aba = 'varas') {
    const cab = el('div', 'balcao');
    cab.append(abas([['varas', 'Varas'], ['iscas', 'Iscas']], aba, abrirLoja), html('p', 'saldo', moedaTxt(estado.moedas)));
    const grade = el('div', 'ofertas');
    if (aba === 'varas') VARAS.map((v, i) => [v, i]).sort((a, b) => a[0].preco - b[0].preco).forEach(([v, i]) => {
      const tem = estado.varas.includes(i), usando = estado.vara === i;
      grade.append(oferta({
        desenho: VARA[i], titulo: v.nome, texto: v.texto, usando,
        extra: `<div class="barras">${['Força', 'Rapidez', 'Reflexo'].map((n, k) => `<div>${n}<p>${[1, 2, 3, 4, 5].map((q) => `<i class="${q <= v.barras[k] ? 'on' : ''}"></i>`).join('')}</p></div>`).join('')}</div>`,
        rotulo: usando ? 'Em uso' : tem ? 'Usar' : moedaTxt(v.preco), ativo: !usando && (tem || estado.moedas >= v.preco),
        fn: () => {
          if (!tem) { estado.moedas -= v.preco; estado.varas.push(i); som.pegou(); }
          estado.vara = i; acoes.mudou(); abrirLoja('varas'); topo();
        },
      }));
    });
    else for (const id of ['massa', 'especial']) {
      const i = ISCAS[id];
      grade.append(oferta({
        desenho: ISCA[id], titulo: `${i.nome} (${i.pacote})`, texto: `${i.texto} Você tem ${estado.iscas[id]}.`,
        rotulo: moedaTxt(i.preco), ativo: estado.moedas >= i.preco,
        fn: () => { estado.moedas -= i.preco; estado.iscas[id] += i.pacote; estado.isca = id; acoes.mudou(); som.pegou(); abrirLoja('iscas'); topo(); },
      }));
    }
    abrir('Loja', cab, grade);
  }
  const TITULOS = [[1, 'Aprendiz'], [3, 'Pescador de beira'], [6, 'Pescador'], [10, 'Pescador experiente'], [15, 'Mestre do anzol'], [22, 'Lenda do rio']];
  function abrirPerfil() {
    const c = estado.conta, pegos = Object.entries(estado.album).map(([id, r]) => ({ p: PEIXES.find((q) => q.id === id), ...r })).filter((r) => r.p);
    const maior = (campo) => pegos.reduce((a, b) => (!a || b[campo] > a[campo] ? b : a), null);
    const total = pegos.reduce((n, r) => n + r.qtd, 0), falta = xpNecessario(estado.nivel);
    const topo_ = html('div', 'ficha', `<div class="medalha">${estado.nivel}</div><div class="meio"><input maxlength="16" placeholder="Seu nome" aria-label="Seu nome" autocomplete="off" autocorrect="off" spellcheck="false"><b>${TITULOS.filter(([n]) => estado.nivel >= n).at(-1)[1]}</b><div class="trilho"><i style="width:${(100 * estado.xp) / falta}%"></i></div><span>${estado.xp} de ${falta} XP para o nível ${estado.nivel + 1}</span></div>`);
    const nome = topo_.querySelector('input'); nome.value = estado.nome || '';
    nome.onchange = () => { estado.nome = nome.value.trim(); acoes.mudou(); };
    nome.onkeydown = (e) => { if (e.key === 'Enter') nome.blur(); };
    const quadro = (titulo, r, texto) => {
      const q = el('button', 'destaque'); q.append(el('span', null, titulo));
      if (!r) q.append(el('b', null, 'Ainda nenhum'));
      else { q.append(figura(r.p, 300, { dourado: r.dourado }), el('b', null, r.p.nome), el('small', null, texto(r))); q.onclick = () => { som.toque(); ficha(r.p); }; }
      return q;
    };
    const par = el('div', 'destaques');
    par.append(quadro('Mais pescado', maior('qtd'), (r) => `${r.qtd} ${r.qtd === 1 ? 'vez' : 'vezes'}`), quadro('Maior peixe', maior('recorde'), (r) => kg(r.recorde)));
    const num = (v, t) => `<div><b>${v}</b><span>${t}</span></div>`;
    const numeros = html('div', 'numeros', num(total, 'peixes pegos') + num(`${pegos.length}/${PEIXES.length}`, 'espécies') + num(pegos.filter((r) => r.dourado).length, 'dourados')
      + num(c.lances, 'lançamentos') + num(c.perfeitos, 'perfeitos') + num(c.fugiram, 'fugiram') + num(c.dias, c.dias === 1 ? 'dia de pesca' : 'dias de pesca') + num(c.moedas, 'moedas ganhas') + num(pegos.filter((r) => r.p.raridade >= 3).length, 'raros'));
    const regioes = html('div', 'item volume', `<div class="meio">${REGIOES.map((r) => {
      const l = PEIXES.filter((p) => p.regiao === r.id), n = l.filter((p) => estado.album[p.id]).length;
      return `<p class="linhaRegiao"><b>${r.nome}</b><span>${estado.nivel < r.nivel ? `abre no nível ${r.nivel}` : `${n} de ${l.length}`}</span></p><div class="trilho"><i style="width:${(100 * n) / l.length}%"></i></div>`;
    }).join('')}</div>`);
    abrir('Perfil', topo_, par, numeros, el('h3', null, 'Por região'), regioes);
  }
  function abrirMissoes() {
    const dia = peixeDoDia(estado.nivel, estado.regiao);
    const agora = PEIXES.filter((p) => p.regiao === estado.regiao && p.nivel <= estado.nivel && p.raridade < 4 && naHora(p, new Date().getHours())).slice(0, 3);
    const destaque = item({
      icone: 'peixe', titulo: `Peixe do dia: ${dia.nome}`, texto: `Vale o dobro de moedas.${agora.length ? ` Mordendo agora: ${agora.map((p) => p.nome).join(', ')}.` : ''}`,
      rotulo: 'Ver', ativo: true, fn: () => ficha(dia),
    });
    destaque.querySelector('.selo').replaceChildren(figura(dia, 110, { silhueta: !estado.album[dia.id] }));
    abrir('Missões de hoje', destaque, ...estado.missoes.lista.map((m) => item({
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
    const volume = (titulo, campo) => {
      const l = html('label', 'item volume', `<div class="meio"><b>${titulo}</b><input type="range" min="0" max="100" value="${Math.round(estado[campo] * 100)}"></div>`);
      const r = l.querySelector('input');
      r.oninput = () => { estado[campo] = r.value / 100; acoes.mudou(); };
      r.onchange = () => (campo === 'volEfeitos' ? som.agua() : som.beliscou());
      return l;
    };
    const teste = html('div', 'item volume', '<div class="meio"><b>Tipo de vibração</b><div class="abas"></div><span>Toque nos três e deixe no que você sentir melhor.</span></div>');
    for (const n of [1, 2, 3]) {
      const b = html('button', (estado.tipoVibracao || 1) === n ? 'sel' : '', `Tipo ${n}`);
      b.onclick = () => { estado.tipoVibracao = n; estado.vibracao = true; acoes.mudou(); anotar('testou vibração tipo', n); vibrar('fisgada'); abrirAjustes(); };
      teste.querySelector('.abas').append(b);
    }
    const cenario = html('div', 'item volume', '<div class="meio"><b>Cenário</b><div class="abas"></div></div>');
    for (const [id, nome] of [['auto', 'Automático'], ['dia', 'Sempre dia'], ['noite', 'Sempre noite']]) {
      const b = el('button', estado.luz === id ? 'sel' : '', nome);
      b.onclick = () => { estado.luz = id; acoes.mudou(); som.toque(); abrirAjustes(); };
      cenario.querySelector('.abas').append(b);
    }
    const modo = html('div', 'item volume', `<div class="meio"><b>Modo de pesca</b><div class="abas"></div><span>${MODOS[estado.modo].texto}</span></div>`);
    for (const [id, m] of Object.entries(MODOS)) {
      const b = html('button', estado.modo === id ? 'sel' : '', `${icone(m.icone, 16)}${m.nome}`);
      b.onclick = () => { estado.modo = id; acoes.mudou(); som.toque(); abrirAjustes(); };
      modo.querySelector('.abas').append(b);
    }
    abrir('Ajustes', modo, cenario, chave('som', 'Sons', 'som'), volume('Volume dos efeitos', 'volEfeitos'), volume('Volume do ambiente e música', 'volAmbiente'), chave('vibrar', 'Vibração', 'vibracao'), teste,
      el('h3', null, 'Como jogar'),
      item({ icone: 'anzol', titulo: '1. Lance', texto: 'Toque na água e a linha cai ali. Água escura tem peixe maior.' }),
      item({ icone: 'peixe', titulo: '2. Fisgue', texto: 'Beliscada é só aviso. Quando aparecer o ! e a boia sumir, aperte FISGAR antes do anel acabar.' }),
      item({ icone: 'molinete', titulo: '3. Recolha', texto: 'Segure o molinete para puxar. Quando o botão ficar vermelho, solte. O anel em volta mostra a linha esticando.' }),
      item({ icone: 'folha', titulo: MODOS.tranquilo.nome, texto: MODOS.tranquilo.texto }),
      item({ icone: 'raio', titulo: MODOS.desafio.nome, texto: MODOS.desafio.texto }),
      item({ icone: 'ajuda', titulo: 'Horários', texto: 'Cada peixe morde mais em certas horas do seu relógio. A ficha mostra quando.' }),
      item({ icone: 'anzol', titulo: 'Lançamento perfeito', texto: 'Mantenha o dedo na água e solte quando os círculos se encontrarem: peixe raro aparece mais. Dá para arrastar e ajustar o ponto.' }),
      item({ icone: 'peixe', titulo: 'Chamar o peixe', texto: 'Na espera, toque em Dar toque para mexer a isca, quantas vezes quiser. Tocar em outro ponto da água lança de novo ali.' }),
      item({ icone: 'raio', titulo: 'Cansar o peixe', texto: 'Na briga, arraste o dedo no botão para o lado contrário ao que o peixe corre. Ele cansa mais rápido.' }),
      item({ icone: 'mapa', titulo: 'Explorar', texto: 'Arraste para passear, use dois dedos para aproximar e toque no pescador.' }),
      el('h3', null, 'Progresso'),
      item({
        icone: 'lixo', titulo: confirmar ? 'Apagar mesmo?' : 'Começar do zero', texto: confirmar ? 'Não há como desfazer.' : 'Apaga álbum, moedas e nível.',
        rotulo: confirmar ? 'Apagar' : 'Apagar…', ativo: true,
        fn: () => (confirmar ? (janela.hidden = true, acoes.zerar()) : abrirAjustes(true)),
      }),
      el('h3', null, 'Ajuda'),
      item({ icone: 'ajuda', titulo: 'Registro do jogo', texto: 'Para enviar quando algo der errado.', rotulo: 'Abrir', ativo: true, fn: abrirRegistro }),
      el('p', 'detalhe centro', `Fisguei ${VERSAO}`));
  }

  function abrirVisual(cat = 'chapeu', escolhido = null) {
    janela.classList.add('baixa'); acoes.provador(true);
    const [, , itens] = CATEGORIAS.find((c) => c[0] === cat);
    const tem = (v, preco) => !preco || estado.guardaRoupa.includes(chaveItem(cat, v));
    const atual = escolhido ?? estado.roupa[cat];
    acoes.vestir({ ...estado.roupa, [cat]: atual });
    const cor = itens[0][0].startsWith('#');
    const grade = el('div', 'roupas');
    for (const [v, nome, preco] of itens) {
      const b = html('button', 'roupa' + (atual === v ? ' sel' : ''), (cor ? `<i style="background:${v}"></i>` : cat === 'chapeu' ? chapeu(v, estado.roupa.corChapeu) : ACESSORIO[v] || '') + `<b>${nome}</b><span>${estado.roupa[cat] === v ? 'Em uso' : tem(v, preco) ? 'Seu' : moedaTxt(preco)}</span>`);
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

  function abrirRegistro() {
    const tudo = `Fisguei ${VERSAO} | ${navigator.userAgent}\ntela ${innerWidth}x${innerHeight} @${devicePixelRatio}\nprogresso ${JSON.stringify({ ...estado, album: Object.keys(estado.album).length })}\n\n${textoRegistro()}`;
    const b = el('button', 'principal', 'Copiar registro');
    b.onclick = () => { copiar(tudo); som.toque(); b.textContent = 'Copiado! Agora cole na conversa'; };
    abrir('Registro', b, el('pre', 'registro', tudo));
  }

  // ----- menu fixo -----
  const MENU = [['missoes', 'Missões', abrirMissoes, 'missoes', 58], ['camisa', 'Visual', () => abrirVisual(), 'visual', 58], ['loja', 'Loja', () => abrirLoja(), 'loja', 58], ['album', 'Álbum', () => abrirAlbum(), 'album', 74], ['mapa', 'Mapa', abrirMapa, 'mapa', 74]];
  $('#menu').prepend(...MENU.map(([ic, nome, fn, id, tam], n) => {
    const b = html('button', null, `${placa(ic, tam, n)}<span>${nome}</span>`); b.dataset.menu = id;
    b.onclick = () => { som.toque(); fn(); };
    return b;
  }));
  const btIsca = html('button', null, `${placa('iscas', 74, 1)}<span>Iscas</span>`); btIsca.dataset.menu = 'isca';
  btIsca.onclick = () => { som.toque(); $('#iscas').classList.toggle('fora'); };
  $('#menu').append(btIsca);
  $('#btRecolhe').onclick = () => { som.toque(); acoes.desistir(); };
  $('#nivelAnel').onclick = () => { som.toque(); abrirPerfil(); };
  $('#btRegiao').onclick = () => { som.toque(); abrirMapa(); };
  $('#btAjustes').innerHTML = placa('ajustes', 44, 2);
  $('#btAjustes').onclick = () => { som.toque(); abrirAjustes(); };
  let x0 = 0;
  const segurar = (v) => { botao.classList.toggle('segurando', v); acoes.segurar(v); if (!v) acoes.inclinar(0); };
  botao.addEventListener('pointerdown', (e) => {
    e.preventDefault(); x0 = e.clientX;
    try { botao.setPointerCapture(e.pointerId); } catch {}
    if (modoBotao === 'esperar') acoes.toquinho();
    else if (modoBotao === 'fisgar') { acoes.fisgar(); if (modoBotao === 'recolher') segurar(true); }
    else if (modoBotao === 'recolher') segurar(true);
  });
  botao.addEventListener('pointermove', (e) => {
    if (modoBotao !== 'recolher') return;
    const dx = e.clientX - x0; acoes.inclinar(Math.abs(dx) > 28 ? Math.sign(dx) : 0);
  });
  for (const ev of ['pointerup', 'pointercancel']) botao.addEventListener(ev, () => segurar(false));

  // arrastar para baixo fecha o cartão, como no iPhone
  let puxa = null;
  folha.addEventListener('touchstart', (e) => {
    const corpo = folha.querySelector('.corpo');
    puxa = corpo && corpo.contains(e.target) && corpo.scrollTop > 0 ? null : { y: e.touches[0].clientY, x: e.touches[0].clientX, t: performance.now(), d: 0, travado: null };
  }, { passive: true });
  folha.addEventListener('touchmove', (e) => {
    if (!puxa) return;
    const dy = e.touches[0].clientY - puxa.y, dx = e.touches[0].clientX - puxa.x;
    if (puxa.travado === null && Math.hypot(dx, dy) > 8) puxa.travado = dy > Math.abs(dx);
    if (!puxa.travado) return;
    e.preventDefault(); puxa.d = Math.max(0, dy);
    folha.style.transition = 'none'; folha.style.transform = `translateY(${puxa.d}px)`;
  }, { passive: false });
  const soltarCartao = () => {
    if (!puxa?.travado) { puxa = null; return; }
    const rapido = puxa.d / (performance.now() - puxa.t) > 0.6;
    folha.style.transition = 'transform .2s ease-out';
    if (puxa.d > 110 || (rapido && puxa.d > 40)) {
      folha.style.transform = 'translateY(100%)';
      setTimeout(() => { fechar(); setTimeout(() => { folha.style.transform = folha.style.transition = ''; }, 240); }, 150);
    } else folha.style.transform = '';
    puxa = null;
  };
  folha.addEventListener('touchend', soltarCartao);
  folha.addEventListener('touchcancel', soltarCartao);

  $('#escolha').replaceChildren(...Object.entries(MODOS).map(([id, m]) => {
    const b = html('button', 'modo' + (estado.modo === id ? ' ultimo' : ''), `${placa(m.icone, 64, 1)}<b>${m.nome}</b><span>${m.texto}</span>`);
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
  let lutaAntes = '';
  const anel = (k, cor) => { const p = $('#prazo').style; p.strokeDashoffset = 289 * (1 - k); p.stroke = cor; };

  return {
    livre,
    fecharIscas,
    aberta: () => !janela.hidden && !janela.classList.contains('saindo'),
    /** Os botões na tela combinam com a fase do jogo? */
    confere(fase) {
      if (!janela.hidden || document.body.classList.contains('abrindo')) return true;
      const menu = !$('#menu').classList.contains('fora');
      const quer = { livre: '', arremesso: '', espera: 'esperar', fisgada: 'fisgar', briga: 'recolher' }[fase];
      if (quer === undefined) return true;
      return modoBotao === quer && menu === (fase === 'livre') && $('#luta').classList.contains('fora') === (fase !== 'briga') && !(quer && $('#acao').classList.contains('fora'));
    },
    /** Só a água e o alvo na tela. */
    mirando() { mostrar(null); falar(''); },
    pescando(msg, semTopo) { mostrar(null, semTopo); falar(msg); },
    fisgada() { acao('fisgar'); falar('FISGOU!', true); $('#alerta').hidden = false; },
    esperando() { acao('esperar'); this.dica('espera', 'Espere o sinal de !', 3); },
    dizer(txt) { falar(txt, false, true); },
    /** Dica de aprendizado: depois de algumas vezes, some. */
    dica(chave, txt, vezes) {
      const n = estado.dicas[chave] || 0;
      if (n >= vezes) return;
      estado.dicas[chave] = n + 1; falar(txt, false, true);
    },
    /** Posição do sinal sobre a boia e tempo que resta para fisgar (1 a 0). */
    sinal(x, y, resta) {
      $('#alerta').style.transform = `translate(${x}px, ${y}px)`;
      anel(resta, '#f2b441');
    },
    briga() { mostrar('#luta'); falar(''); botao.classList.remove('segurando', 'solte', 'correndo'); lutaAntes = ''; },
    /** Um só medidor: o anel do botão é a linha esticando. O número é a distância do peixe. */
    luta(t, metros, como) {
      anel(Math.min(1, t), t > 0.78 ? '#e5402d' : t > 0.5 ? '#f2a52e' : '#6cc04a');
      const m = `${metros} m`;
      if ($('#metros').textContent !== m) $('#metros').textContent = m;
      if (como === lutaAntes) return;
      lutaAntes = como;
      const solte = como === 'puxando' || como === 'esticada';
      $('#dica').textContent = { calma: 'Segure para puxar', aviso: 'Ele vai puxar...', puxando: 'Solte!', correndo: 'Deixe ele correr...', esticada: 'Linha no limite, solte!', cansado: 'Ele cansou, puxe!', tomou: 'Ele tomou linha!' }[como];
      $('#luta').classList.toggle('perigo', solte);
      botao.classList.toggle('solte', solte);
      botao.classList.toggle('correndo', como === 'correndo');
      botao.querySelector('b').textContent = solte ? 'Solte' : como === 'correndo' ? 'Espere' : 'Segure';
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
      mostrar(null, true); falar('');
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
      b.onclick = () => { som.toque(); guardarPremio(); acoes.continuar(); };
      // um toque apressado não pula a comemoração
      b.style.pointerEvents = 'none'; setTimeout(() => { b.style.pointerEvents = ''; }, 700);
      premio.append(b);
      if (r.novaRegiao) {
        const ir = el('button', 'secundario', `Viajar para ${r.novaRegiao.nome}`);
        ir.onclick = () => { som.toque(); guardarPremio(); acoes.continuar(); acoes.viajar(r.novaRegiao.id); };
        premio.append(ir);
      }
      clearTimeout(guardando); premio.hidden = false;
    },
  };
}
