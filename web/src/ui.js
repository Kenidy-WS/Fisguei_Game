import { PEIXES, REGIOES, RARIDADE, COR_RARIDADE, desenharPeixe, naHora, textoHora } from './peixes.js';
import { VARAS, ISCAS, xpNecessario, peixeDoDia } from './regras.js';
import { som, vibrar, copiar } from './sistema.js';
import { anotar, texto as textoRegistro } from './registro.js';
import { icone, placa, tampo } from './icones.js';
import { ISCA, ACESSORIO, chapeu } from './desenhos.js';
import { ACHADOS } from './achados.js';
import { CATEGORIAS, chaveItem } from './roupas.js';
import lago from './img/lago.jpg';
import jauru from './img/jauru.jpg';
import pantanal from './img/pantanal.jpg';
import amazonia from './img/amazonia.jpg';
import litoral from './img/litoral.jpg';

export const VERSAO = '0.12.0';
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
  const botao = $('#btAcao'), ROTULO = { esperar: ['boia', 'Dar toque'], fisgar: ['fisgar', 'FISGAR!'], recolher: ['molinete', 'Segure'] };
  botao.insertAdjacentHTML('afterbegin', tampo());
  let modoBotao = '';
  function acao(m) {
    ver('#acao', m);
    if (m === modoBotao) return;
    modoBotao = m;
    if (!m) return; // some com calma, sem trocar o desenho
    $('#btRecolhe').hidden = m !== 'esperar';
    botao.className = m;
    botao.querySelector('span').innerHTML = `${icone(ROTULO[m][0], m === 'fisgar' ? 44 : 38)}<b>${ROTULO[m][1]}</b>`;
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
    aviso.textContent = txt; aviso.classList.toggle('forte', !!forte); aviso.classList.remove('trofeu');
    if (some) sumir = setTimeout(() => aviso.classList.add('fora'), some === true ? 3200 : some * 1000);
  };

  let guardando = 0;
  function guardarPremio() {
    premio.classList.add('saindo');
    guardando = setTimeout(() => { premio.hidden = true; premio.classList.remove('saindo'); }, 350);
  }

  function livre(msg, tempo) {
    topo(); mostrar('#menu'); isca();
    falar(msg || '', false, msg ? tempo || true : false);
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
        acoes.viajar(r.id);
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
      ['Aparece', p.nivel > estado.nivel ? `A partir do nível ${p.nivel}` : p.raridade === 4 ? 'Raríssimo, só na água funda' : 'Já pode aparecer'],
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
        desenho: `<img src="${acoes.fotoVara(i, estado.roupa.vara)}" alt="">`, titulo: v.nome, texto: v.texto, usando,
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
  const BARCO = '<svg class="barco" viewBox="0 0 60 40" width="60" height="40"><path d="M22 22V5" stroke="#5b3820" stroke-width="3" stroke-linecap="round"/><path d="M24 5l17 13H24z" fill="#fdf6e6"/><path d="M20 8L9 18h11z" fill="#f2b441"/><path d="M3 22h54l-8 12q-1 2-4 2H14q-3 0-4-2z" fill="#e0592c"/><path d="M3 22h54l-2.500 4H5.500z" fill="#fdf6e6"/></svg>';
  const DICAS = ['Água escura é funda: ali mora peixe grande.', 'Cada peixe tem hora certa para morder. Veja na ficha dele.', 'Onde a água borbulha tem cardume.', 'Peixe cansado vem mais fácil. Deixe ele correr.', 'Sombra grande, peixe grande. Lance perto, não em cima.', 'Linha frouxa solta o anzol.', 'Solte a linha quando o botão ficar vermelho.', 'Toques na isca chamam o peixe.', 'A água distante também vale: o pescador anda até lá.'];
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
    const tem = ACHADOS.filter((a) => estado.achados[a.id]).length;
    const achados = html('div', 'achados', ACHADOS.map((a) => { const n = estado.achados[a.id]; return `<div class="${n ? '' : 'falta'}">${n ? `<img src="${acoes.fotoAchado(a.id)}" alt="">` : '<i>?</i>'}<b>${n ? a.nome : '???'}</b><span>${n ? `${n}x` : ''}</span></div>`; }).join(''));
    abrir('Perfil', topo_, par, numeros, el('h3', null, `Achados na água: ${tem} de ${ACHADOS.length}`), achados, el('h3', null, 'Por região'), regioes);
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
  // ----- ajustes: um cartão por assunto; o que é só leitura fica em outra página -----
  const grupo = (titulo, ...linhas) => { const g = el('section', 'grupo'); g.append(el('h3', null, titulo)); const c = el('div', 'cartela'); c.append(...linhas); g.append(c); return g; };
  function escolha(titulo, opcoes, atual, fn, texto) {
    const l = html('div', 'linha alta', `<b>${titulo}</b>`);
    l.append(abas(opcoes, atual, fn)); if (texto) l.append(el('span', null, texto));
    return l;
  }
  function chave(ic, titulo, campo) {
    const l = html('div', 'linha', `${icone(ic, 24)}<b>${titulo}</b>`), b = el('button', 'chave' + (estado[campo] ? ' ligada' : ''));
    b.setAttribute('aria-label', titulo); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', !!estado[campo]);
    b.onclick = () => { estado[campo] = !estado[campo]; acoes.mudou(); som.toque(); vibrar('fisgada'); abrirAjustes(); };
    l.append(b); return l;
  }
  function volume(titulo, campo) {
    const l = html('label', 'linha' + (estado.som ? '' : ' apagada'), `<span>${titulo}</span><input type="range" min="0" max="100" value="${Math.round(estado[campo] * 100)}">`), r = l.querySelector('input');
    r.disabled = !estado.som;
    r.oninput = () => { estado[campo] = r.value / 100; acoes.mudou(); };
    r.onchange = () => (campo === 'volEfeitos' ? som.agua() : som.beliscou());
    return l;
  }
  function porta(ic, titulo, texto, fn, perigo) {
    const b = html('button', 'linha' + (perigo ? ' perigo' : ''), `${icone(ic, 24)}<b>${titulo}<small>${texto}</small></b><i class="seta"></i>`);
    b.onclick = () => { som.toque(); fn(); }; return b;
  }
  function abrirAjustes() {
    abrir('Ajustes',
      grupo('Pescaria',
        chave('folha', 'Pesca assistida', 'assistida'), el('p', 'linha nota', 'Linha mais forte e mais tempo para reagir. Os peixes são os mesmos.'),
        escolha('Luz do dia', [['auto', 'Do relógio'], ['dia', 'Dia'], ['noite', 'Noite']], estado.luz || 'auto', (id) => { estado.luz = id; acoes.mudou(); abrirAjustes(); })),
      grupo('Som e vibração', chave('som', 'Sons', 'som'), volume('Efeitos', 'volEfeitos'), volume('Natureza e música', 'volAmbiente'), chave('vibrar', 'Vibração', 'vibracao')),
      grupo('Mais',
        porta('ajuda', 'Como jogar', 'Lançar, fisgar, brigar e explorar', () => abrirGuia()),
        porta('missoes', 'Registro do jogo', 'Para enviar quando algo der errado', abrirRegistro),
        porta('lixo', 'Começar do zero', 'Apaga álbum, moedas e nível', confirmarZero, true)),
      el('p', 'detalhe centro', `Fisguei ${VERSAO}`));
  }
  const voltarAjustes = () => { const b = html('button', 'menor', `${icone('voltar', 16)}Ajustes`); b.style.margin = '14px auto 0'; b.onclick = () => { som.toque(); abrirAjustes(); }; return b; };
  function confirmarZero() {
    const b = el('button', 'principal', 'Apagar tudo'), n = el('button', 'secundario', 'Manter meu progresso');
    b.onclick = () => { som.toque(); acoes.zerar(); }; n.onclick = () => { som.toque(); abrirAjustes(); };
    const c = el('div', 'centro'); c.append(el('h2', null, 'Apagar mesmo?'), el('p', null, `Você perde o nível ${estado.nivel}, ${Object.keys(estado.album).length} espécies do álbum e ${estado.moedas} moedas. Não há como desfazer.`), b, n);
    abrir('Começar do zero', c);
  }
  const GUIA = {
    lancar: ['Lançar', [['anzol', 'Toque na água', 'A linha cai ali. Água escura é funda: peixe maior e mais arisco.'], ['peixe', 'Mire nas sombras', 'Perto de uma sombra sempre há mordida. Quanto maior a sombra, maior o peixe. Em cima dela, ele se assusta.'], ['anzol', 'Lançamento perfeito', 'Segure o dedo na água e solte quando os círculos se encontrarem: peixe raro aparece mais.'], ['peixe', 'Cardume', 'Onde a água borbulha há mais peixe raro, e ele morde mais rápido.']]],
    fisgar: ['Fisgar', [['peixe', 'Espere o !', 'Beliscada é só aviso. Quando a boia sumir, aperte FISGAR antes do anel acabar.'], ['boia', 'Dar toque', 'Mexe a isca e pode convencer um peixe indeciso.'], ['iscas', 'Nem sempre vem peixe', 'Longe das sombras, a isca pode voltar vazia, ou trazer um achado. O arremesso seguinte sempre rende.'], ['ajuda', 'Horários', 'Cada peixe morde mais em certas horas do relógio. A ficha do álbum mostra quando.']]],
    brigar: ['Brigar', [['molinete', 'Segure para puxar', 'Quando o botão ficar vermelho, solte. O anel mostra a linha esticando.'], ['peixe', 'Não deixe a linha frouxa', 'Se você parar de puxar, o anzol solta e ele escapa.'], ['raio', 'Raso perdoa, fundo não', 'No raso a linha escorrega duas vezes antes de arrebentar. No fundo arrebenta logo, mas paga 25% a mais.'], ['raio', 'Canse o peixe', 'Arraste o dedo no botão para o lado contrário ao que ele corre.'], ['folha', 'Pesca assistida', 'Nos Ajustes: linha mais forte e mais tempo para reagir.']]],
    explorar: ['Explorar', [['mapa', 'Andar', 'Toque no chão e o pescador vai até lá. Tocar numa água distante faz ele ir até a margem e lançar.'], ['mapa', 'Olhar em volta', 'Arraste para ver o mapa e use dois dedos para aproximar.']]],
  };
  function abrirGuia(qual = 'lancar') {
    abrir('Como jogar', abas(Object.entries(GUIA).map(([id, g]) => [id, g[0]]), qual, abrirGuia), ...GUIA[qual][1].map(([ic, titulo, texto]) => item({ icone: ic, titulo, texto })), voltarAjustes());
  }

  function abrirVisual(cat = 'chapeu', escolhido = null) {
    janela.classList.add('baixa'); acoes.provador(true, cat === 'vara');
    const [, , itens] = CATEGORIAS.find((c) => c[0] === cat);
    const tem = (v, preco) => !preco || estado.guardaRoupa.includes(chaveItem(cat, v));
    const atual = escolhido ?? estado.roupa[cat];
    acoes.vestir({ ...estado.roupa, [cat]: atual });
    const cor = itens[0][0].startsWith('#');
    const grade = el('div', 'roupas');
    for (const [v, nome, preco] of itens) {
      const b = html('button', 'roupa' + (atual === v ? ' sel' : ''), (cat === 'vara' ? `<img src="${acoes.fotoVara(estado.vara, v)}" alt="">` : cor ? `<i style="background:${v}"></i>` : cat === 'chapeu' ? chapeu(v, estado.roupa.corChapeu) : ACESSORIO[v] || '') + `<b>${nome}</b><span>${estado.roupa[cat] === v ? 'Em uso' : tem(v, preco) ? 'Seu' : moedaTxt(preco)}</span>`);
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
    abrir('Registro', b, el('pre', 'registro', tudo), voltarAjustes());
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

  // ----- capa -----
  function capa() {
    const c = $('#capa'), novo = !estado.total && estado.nivel === 1, r = REGIOES.find((x) => x.id === estado.regiao);
    const jogar = html('button', 'jogar', `<b>${novo ? 'Começar a pescar' : 'Pescar'}</b>`), partes = [jogar];
    jogar.onclick = comecar;
    if (!novo) partes.unshift(html('div', 'situacao', `<span>Nível <b>${estado.nivel}</b></span><span>${r.nome}</span><span>${Object.keys(estado.album).length} de ${PEIXES.length} peixes</span>`));
    c.replaceChildren(...partes);
  }
  capa();
  function comecar() {
    const a = $('#abertura');
    if (a.classList.contains('saindo')) return;
    a.classList.add('saindo'); document.body.classList.remove('abrindo');
    setTimeout(() => { a.hidden = true; }, 620);
    acoes.comecar(); acoes.mudou(); som.toque(); vibrar('leve'); livre();
  }
  document.body.classList.add('abrindo');
  let lutaAntes = '';
  const anel = (k, cor) => { const p = $('#prazo').style; p.strokeDashoffset = 289 * (1 - k); p.stroke = cor; };

  return {
    livre,
    fecharIscas,
    aberta: () => !$('#viagem').hidden && !$('#viagem').classList.contains('saindo') || !janela.hidden && !janela.classList.contains('saindo'),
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
    /** Nome e peso do peixe, com destaque, enquanto ele é mostrado. */
    trofeu(nome, peso) { mostrar(null, true); falar(nome); aviso.classList.add('trofeu'); aviso.append(el('small', null, peso)); },
    /** Fala do tutorial: fica até o próximo passo. */
    ensinar(txt) { falar(txt); },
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
    briga() { mostrar('#luta'); falar(''); botao.classList.remove('segurando', 'solte', 'correndo', 'puxe'); lutaAntes = ''; },
    /** Um só medidor: o anel do botão é a linha esticando. O número é a distância do peixe. */
    luta(t, metros, como) {
      anel(Math.min(1, t), t > 0.78 ? '#e5402d' : t > 0.5 ? '#f2a52e' : '#6cc04a');
      const m = `${metros} m`;
      if ($('#metros').textContent !== m) $('#metros').textContent = m;
      if (como === lutaAntes) return;
      lutaAntes = como;
      const solte = como === 'puxando' || como === 'esticada';
      $('#dica').textContent = { calma: 'Segure para puxar', aviso: 'Ele vai puxar...', puxando: 'Solte!', correndo: 'Deixe ele correr...', esticada: 'Linha no limite, solte!', cansado: 'Ele cansou, puxe!', soltando: 'Linha frouxa, puxe!', tomou: 'Ele tomou linha!' }[como];
      $('#luta').classList.toggle('perigo', solte || como === 'soltando');
      botao.classList.toggle('puxe', como === 'soltando');
      botao.classList.toggle('solte', solte);
      botao.classList.toggle('correndo', como === 'correndo');
      botao.querySelector('b').textContent = solte ? 'Solte' : como === 'soltando' ? 'Puxe!' : como === 'correndo' ? 'Espere' : 'Segure';
    },
    /** Primeiros quadros desenhados: a tela de carregar dá lugar à capa. */
    pronto() { $('#abertura').classList.remove('carregando'); },
    /** A água sobe e cobre a tela, o barco leva até a região enquanto ela é montada, e a água segue subindo. */
    viagem(id, trocar) {
      const v = $('#viagem'), r = REGIOES.find((x) => x.id === id), lista = PEIXES.filter((p) => p.regiao === id), n = lista.filter((p) => estado.album[p.id]).length;
      if (!v.hidden) return;
      const dica = DICAS[Math.floor(Math.random() * DICAS.length)];
      v.querySelector('.cartao').innerHTML = `<div class="postal"><img src="${FOTO[id]}" alt=""></div><h2>${r.nome}</h2><p>${n} de ${lista.length} peixes no álbum</p><div class="rota"><i></i>${BARCO}</div><small>${dica}</small>`;
      v.className = ''; v.hidden = false; som.agua();
      const inicio = performance.now();
      setTimeout(() => { // já coberta: monta a região sem ninguém ver a tela parar
        janela.hidden = true; janela.classList.remove('saindo'); trocar();
        setTimeout(() => { v.classList.add('saindo'); som.arremesso(); setTimeout(() => { v.hidden = true; }, 720); }, Math.max(500, 2300 - (performance.now() - inicio)));
      }, 760);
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
