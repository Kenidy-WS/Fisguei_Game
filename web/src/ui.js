import { CATEGORIAS } from './roupas.js';
import { soProntas } from './varas3d.js';
import { ISCA } from './desenhos.js';
import { PEIXES, REGIOES, doMapa, pegouEm } from './peixes.js';
import { VARAS, ISCAS, xpNecessario, MODELOS, modeloDe, iscaDe, estoque } from './regras.js';
import { TECNICAS } from './isca.js';
import { telasDoAlbum } from './telas-album.js';
import { telasDaLoja } from './telas-loja.js';
import { telasDoDiario } from './telas-diario.js';
import { telaDaCaptura } from './telas-captura.js';
import { telasDaConta } from './telas-conta.js';
import { telasDeAvisos } from './telas-avisos.js';
import { telasDosAmigos } from './telas-amigos.js';
import { telasDoCorreio } from './telas-correio.js';
import { telasDoTorneio } from './telas-torneio.js';
import { som, vibrar, copiar } from './sistema.js';
import { anotar, texto as textoRegistro } from './registro.js';
import { icone, placa, tampo } from './icones.js';
import { CLIMA } from './regras.js';
import { criarRecados } from './recados.js';
import { TIPOS, perguntar, marcar, abrirAjustesDoIphone } from './avisos.js';
import lago from './img/lago.jpg';
import jauru from './img/jauru.jpg';
import pantanal from './img/pantanal.jpg';
import amazonia from './img/amazonia.jpg';
import litoral from './img/litoral.jpg';

export const VERSAO = '0.30.0';
const NADO = { lago: 'blackbass', jauru: 'piraputanga', pantanal: 'dourado', amazonia: 'tucunare', litoral: 'robalo' };
const FOTO = { lago, jauru, pantanal, amazonia, litoral };
const $ = (s) => document.querySelector(s);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
/** Elemento com marcação fixa do próprio jogo (ícones e textos internos). */
const html = (tag, cls, marcacao) => { const e = el(tag, cls); e.innerHTML = marcacao; return e; };
const kg = (v) => (v < 1 ? `${Math.round(v * 1000)} g` : `${v.toFixed(1).replace('.', ',')} kg`);
const moedaTxt = (n) => `${icone('moeda', 18)}<span>${n}</span>`;

export function criarUI(estado, acoes) {
  const janela = $('#janela'), folha = $('#folha'), aviso = $('#aviso');
  let moedasVistas = null, fechando = 0;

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
    const lista = doMapa(r.id);
    $('#btRegiao').innerHTML = `<b>${r.nome}</b><span>${lista.filter((p) => pegouEm(estado.album, p, r.id)).length} de ${lista.length} peixes</span>`;
    const cl = acoes.clima(); $('#tempo').innerHTML = cl === 'limpo' ? '' : icone(cl, 26); $('#tempo').hidden = cl === 'limpo';
    marcarDiario();
  }
  function marcarDiario() { const q = acoes.diario.pendentes(), v = estado.viveiro; $('[data-menu=viveiro]').classList.toggle('alerta', v.dia !== acoes.hoje() && acoes.diario.visitas() > 0); telas.pintarAmigos(); telas.pintarCorreio(); $('[data-menu=missoes]').classList.toggle('alerta', q.hoje + q.semana + q.conquistas + q.evento + telas.presentesEsperando() > 0); }
  /** Um só botão, no mesmo lugar, para esperar, fisgar e recolher. */
  const botao = $('#btAcao'), ROTULO = { esperar: ['molinete', 'Mexer'], fisgar: ['fisgar', 'Fisgue!'], recolher: ['molinete', 'Segure'], artificial: ['molinete', 'Recolher'] };
  botao.insertAdjacentHTML('afterbegin', tampo());
  let modoBotao = '', artificial = false, desenhoAgora = '';
  /** Dentro do botão, só o desenho; a palavra fica embaixo, fora do círculo. */
  function rotular(ic, palavra) {
    if (ic !== desenhoAgora) { desenhoAgora = ic; botao.querySelector('span').innerHTML = icone(ic, 58); }
    if ($('#palavra').textContent !== palavra) $('#palavra').textContent = palavra;
  }
  function acao(m) {
    ver('#acao', m);
    if (m === modoBotao) return;
    modoBotao = m;
    if (!m) return; // some com calma, sem trocar o desenho
    botao.className = m; $('#fio').classList.toggle('fora', m !== 'recolher'); $('#metros').hidden = m !== 'recolher';
    rotular(...ROTULO[m === 'esperar' && artificial ? 'artificial' : m]);
  }
  /** Entra e sai com transição. */
  let cadeiraFora = false, noMenu = false;
  const ver = (id, sim) => $(id).classList.toggle('fora', !sim);
  const mostrar = (id, semTopo) => {
    $('#alerta').hidden = true;
    acao(id === '#luta' ? 'recolher' : '');
    fecharIscas();
    for (const n of ['#menu', '#luta']) ver(n, n === id);
    noMenu = id === '#menu'; ver('#btCadeira', noMenu && cadeiraFora);
    ver('#topo', id === '#menu'); // ajustes e perfil só com a linha fora da água
  };
  const recados = criarRecados({ topo: () => $('#topo').offsetTop - 6, som: () => som.moeda(), abrirDiario: () => { if (!$('#menu').classList.contains('fora') && janela.hidden) { som.toque(); telas.diario(); } }, moedas: () => { const c = $('#pMoedas .ic'); if (!c || $('#topo').classList.contains('fora')) return null; const r = c.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; } });
  /** Texto grande e sem moldura: "Mordeu!", nome do peixe e tutorial. */
  const falar = (txt, forte) => {
    recados.calar(); aviso.classList.toggle('fora', !txt); if (!txt) return;
    aviso.textContent = txt; aviso.classList.toggle('forte', !!forte); aviso.classList.remove('trofeu');
  };
  /** Dica na fala do pescador. r: { txt, titulo, ic, dura, ja }. */
  const dizer = (r) => { aviso.classList.add('fora'); recados.dizer(r); };
  const JEITO_CURTO = { toques: 'toques', pausado: 'puxa e para', continuo: 'contínua' };
  const IC_DICA = { toque: 'dedo', segure: 'molinete', mira: 'arrasta', andar: 'dedo', ouro: 'molinete', corrida: 'molinete', belisca: 'boia', guardou: 'cadeira', pressa: 'relogio', cedo_: 'relogio', curto: 'vara', zona: 'linha', artificial: 'artificial', art_stick: 'artificial', art_popper: 'artificial', art_sapo: 'artificial', capricho: 'estrela', c_chuva: 'chuva', c_neblina: 'neblina', v_roubo: 'iscas' };

  function livre() {
    topo(); mostrar('#menu'); isca(); falar('');
  }

  // ----- iscas: um botão; tocar abre as três -----
  /** Devolve true se a barra estava aberta. */
  function fecharIscas() { const b = $('#iscas'), aberta = !b.classList.contains('fora'); b.classList.add('fora'); return aberta; }
  function isca() {
    const qtd = (id) => (id === 'minhoca' ? '' : `<em>${estoque(estado, id)}</em>`);
    const nenhuma = (id) => (id === 'artificial' ? !Object.keys(MODELOS).some((m) => estado.iscas[m] > 0) : id !== 'minhoca' && !estoque(estado, id));
    $('#iscas').replaceChildren(...Object.entries(ISCAS).map(([id, i], n) => {
      const art = id === 'artificial', nome = art ? `${MODELOS[estado.modelo]?.nome || 'Popper'} ▾` : i.nome.replace('Isca ', '').replace(/^./, (q) => q.toUpperCase());
      const o = html('button', estado.isca === id ? 'sel' : '', `<b class="medalha">${ISCA[art ? estado.modelo || 'popper' : id]}</b>${qtd(id)}<span>${nome}</span>${estado.isca === id ? '<i>em uso</i>' : ''}`);
      o.onclick = () => {
        som.toque();
        if (nenhuma(id)) return telas.loja('iscas');
        if (art) return modelos();
        estado.isca = id; acoes.mudou(); const n = estado.dicas[`i_${id}`] || 0; estado.dicas[`i_${id}`] = Math.min(1, n + 1); livre(n ? '' : i.texto);
      };
      return o;
    }));
  }
  /** Os três tipos de artificial, num balão acima do botão (opção A, 28/12). Tocar de novo fecha. */
  function modelos() {
    const aberto = $('#modelos'); if (aberto) return aberto.remove();
    const b = el('div'); b.id = 'modelos';
    b.append(...Object.entries(MODELOS).map(([id, m]) => {
      const tem = estado.iscas[id] || 0, o = html('button', `${estado.modelo === id ? 'sel' : ''}${tem ? '' : ' falta'}`, `<em class="bola">${ISCA[id]}</em><span>${m.nome}</span><small>${tem ? `${JEITO_CURTO[m.tecnica]} · ${tem}` : 'Na loja'}</small>`);
      o.onclick = () => { som.toque(); if (!tem) return telas.loja('iscas'); estado.modelo = id; estado.isca = 'artificial'; acoes.mudou(); isca(); };
      return o;
    }));
    const mais = html('button', 'mais', 'Ver detalhes'); mais.onclick = () => { som.toque(); detalhesDasIscas(); };
    b.append(mais); $('#iscas').append(b);
  }
  /** Os cartões (a opção B, dentro do balão): o que cada tipo faz e quem ele pega neste mapa. */
  function detalhesDasIscas() {
    const daqui = doMapa(estado.regiao).filter((p) => iscaDe(p) === 'artificial');
    abrir('Isca artificial', ...Object.entries(MODELOS).map(([id, m]) => {
      const tem = estado.iscas[id] || 0, dele = daqui.filter((p) => modeloDe(p) === id), novos = dele.filter((p) => !estado.album[p.id]).length,
        quem = [...dele.filter((p) => estado.album[p.id]).map((p) => p.nome), ...(novos ? [`${novos} por descobrir`] : [])].join(', ');
      const o = html('button', `modelo${estado.modelo === id ? ' sel' : ''}`, `${ISCA[id]}<span><b>${m.nome}</b>${TECNICAS[m.tecnica].texto}<small>${quem ? `Neste mapa: ${quem}` : 'Nenhum peixe deste mapa prefere esta'}</small><small>${tem ? `Você tem ${tem}` : 'Comprar na loja'}</small></span>${estado.modelo === id && tem ? '<i>em uso</i>' : ''}`);
      o.onclick = () => { som.toque(); if (!tem) return telas.loja('iscas'); estado.modelo = id; estado.isca = 'artificial'; acoes.mudou(); fechar(); };
      return o;
    }), el('p', 'detalhe centro', 'Cada uma é comprada separada, na loja. Só se perde se a linha arrebentar.'));
  }

  // ----- janelas -----
  let vendo = false, entrando = false, rumo = 0, voltaPara = null, animaAte = 0;
  /** Enquanto a janela desliza, o 3D e as miniaturas esperam: o aparelho fica só com o movimento. */
  const animando = () => performance.now() < animaAte;
  /** A próxima janela é um passo adiante: ganha a seta de voltar, que leva a "fn". Use junto com abrir(). */
  const comVolta = (fn) => { voltaPara = fn; return ''; };
  /** Janela com o palco 3D em cima e a folha embaixo. "armar" põe os peixes no palco. */
  function palco(armar, titulo, ...corpo) { entrando = true; vendo = true; armar(); janela.classList.add('palco'); abrir(titulo, ...corpo); entrando = false; }
  let tituloAberto = '';
  function abrir(titulo, ...corpo) {
    tituloAberto = titulo; presa = false;
    clearTimeout(fechando); janela.classList.remove('saindo');
    fecharIscas(); ver('#menu', false); ver('#topo', false); ver('#luta', false); noMenu = false; ver('#btCadeira', false); acao(''); $('#alerta').hidden = true; falar('');
    folha.className = titulo === 'Regiões' ? 'mapa' : ['Diário', 'Álbum'].includes(titulo) ? 'firme' : ''; folha.classList.remove('ficha3d');
    if (janela.classList.contains('baixa') && !folha.dataset.prova) { janela.classList.remove('baixa'); acoes.provador(false); }
    delete folha.dataset.prova; folha.querySelector('.maisItens')?.remove(); folha.parentElement.querySelector('.acoesSobre')?.remove();
    if (vendo && !entrando) { vendo = false; janela.classList.remove('palco'); acoes.fecharVitrine(); }
    const volta = voltaPara; voltaPara = null; const eraTitulo = !janela.hidden && folha.querySelector('h2')?.textContent;
    const cab = el('header'); const x = html('button', 'fechar', icone('fechar', 20));
    x.setAttribute('aria-label', 'Fechar');
    x.onclick = () => { som.toque(); fechar(); };
    cab.append(el('h2', null, titulo), x);
    cab.prepend(el('i', 'puxador'));
    if (volta) { const b = html('button', 'volta', icone('voltar', 22)); b.setAttribute('aria-label', 'Voltar'); b.onclick = () => { som.toque(); rumo = -1; volta(); }; cab.prepend(b); }
    const area = el('div', 'corpo'); area.append(...corpo);
    const antes = folha.querySelector('.corpo'), manter = !janela.hidden && folha.querySelector('h2')?.textContent === titulo && !rumo ? antes?.scrollTop : 0, tiraX = folha.querySelector('.abas.rolar')?.scrollLeft || 0;
    // de uma janela para outra o conteúdo desliza: para a frente vem da direita, para trás vem da esquerda
    if (eraTitulo && eraTitulo !== titulo) { area.classList.add(rumo < 0 ? 'vemEsq' : rumo > 0 || volta ? 'vemDir' : 'vemCima'); cab.querySelector('h2').classList.add('surge'); }
    else if (eraTitulo && rumo) for (const c of area.children) if (!c.matches('.abas,.balcao,.saldo')) c.classList.add('surge'); // trocar de aba: nada desliza, só o conteúdo aparece
    rumo = 0; if (!vendo && (!eraTitulo || eraTitulo !== titulo)) animaAte = performance.now() + (eraTitulo ? 260 : 360);
    folha.replaceChildren(cab, area);
    if (janela.hidden) { janela.classList.add('preparando'); requestAnimationFrame(() => requestAnimationFrame(() => { animaAte = Math.max(animaAte, vendo ? 0 : performance.now() + 360); janela.classList.remove('preparando'); })); }
    // quanto tempo entre o toque e a tela na frente dele: vai para o registro quando passa do aceitável
    if (janela.hidden) { const t = tocouEm; requestAnimationFrame(() => requestAnimationFrame(() => { const ms = Math.round(performance.now() - t); if (ms > 250 && ms < 5000) anotar('abrir', titulo, ms, 'ms'); })); }
    janela.hidden = false; area.scrollTop = manter || 0; const tira = area.querySelector('.abas.rolar'); if (tira) tira.scrollLeft = tiraX;
  }
  let fechouEm = -1e9, presa = false; // presa: janela que só fecha escolhendo
  function fechar() {
    fechouEm = performance.now();
    if (!vendo && !janela.classList.contains('baixa')) animaAte = performance.now() + 280;
    if (janela.classList.contains('baixa')) { acoes.provador(false); setTimeout(() => janela.classList.remove('baixa'), 280); }
    if (vendo) { vendo = false; acoes.fecharVitrine(); setTimeout(() => janela.classList.remove('palco'), 280); }
    janela.classList.add('saindo');
    janela.classList.remove('preparando'); fechando = setTimeout(() => { janela.hidden = true; janela.classList.remove('saindo'); }, 280);
    acoes.retomar();
  }
  // fecha só se o toque começou no fundo: o cartão se move ao digitar e não pode se fechar sozinho
  let noFundo = false; janela.addEventListener('pointerdown', (e) => { noFundo = e.target === janela && !janela.classList.contains('digitando'); });
  janela.addEventListener('click', (e) => { if (noFundo && !presa && e.target === janela && !janela.classList.contains('baixa') && !janela.classList.contains('palco')) fechar(); });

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
  /** Folha pequena de ações por cima da janela. Some ao tocar fora ou quando a tela muda. opcoes: [texto, fn, parado, classe] ou um elemento pronto. */
  function perguntar(titulo, opcoes, texto) {
    const fundo = el('div', 'acoesSobre'), c = el('div'); c.append(el('h3', null, titulo)); if (texto) c.append(el('p', 'detalhe centro', texto));
    for (const o of opcoes) { if (!Array.isArray(o)) { c.append(o); continue; } const [rotulo, fn, parado, cls = 'principal'] = o, b = html('button', cls, rotulo); b.disabled = !!parado; b.onclick = () => { som.toque(); fundo.remove(); fn(); }; c.append(b); }
    const nao = el('button', 'secundario', 'Cancelar'); nao.onclick = () => { som.toque(); fundo.remove(); }; c.append(nao);
    fundo.append(c); fundo.onclick = (e) => { if (e.target === fundo) fundo.remove(); }; folha.parentElement.append(fundo); return fundo;
  }
  function abas(lista, atual, fn, parado) {
    const a = el('div', 'abas');
    for (const [id, nome] of lista) { const b = el('button', id === atual ? 'sel' : '', nome); b.onclick = () => { som.toque(); if (!parado) rumo = Math.sign(lista.findIndex((q) => q[0] === id) - lista.findIndex((q) => q[0] === atual)); fn(id); rumo = 0; }; a.append(b); }
    return a;
  }

  /** O mapa de onde ele está: tocar num ponto leva até lá. */
  function abrirMapa() {
    const r = REGIOES.find((q) => q.id === estado.regiao), cx = el('div', 'mapaDaqui'), v = el('div', 'visorMapa'), bt = html('div', 'botoesMapa', `<button aria-label="Aproximar">+</button><button aria-label="Afastar">−</button><button aria-label="Onde estou">${icone('lupa', 19)}</button>`); cx.append(v, bt);
    const cl = CLIMA[acoes.clima()], tempo = html('p', 'previsao', `${icone(cl.icone, 24)}<b>${cl.nome}</b><span>${cl.texto}</span>`);
    const legenda = html('div', 'legenda', '<span><i class="eu"></i>Você</span><span><i class="arm"></i>Armazém</span><span><i class="car"></i>Cardume</span><span><i class="pon"></i>Ponto de pesca</span>');
    const b = html('button', 'principal', 'Mudar de região'); b.onclick = () => { som.toque(); comVolta(abrirMapa); abrirRegioes(); };
    abrir(r.nome, tempo, cx, legenda, el('p', 'detalhe centro', 'Toque num ponto do mapa para ir até lá.'), b);
    const m = acoes.mapinha(v, { escala: 7, zoom: true, toque: (x, z) => { som.toque(); vibrar('leve'); fechar(); acoes.irNoMapa(x, z); } }); m.seguir();
    [() => m.zoom(1.4), () => m.zoom(1 / 1.4), () => m.centrar()].forEach((fn, i) => { bt.children[i].onclick = () => { som.toque(); fn(); }; });
  }
  function abrirRegioes() {
    const rio = html('div', 'trilha', REGIOES.map((r) => {
      const lista = doMapa(r.id), n = lista.filter((p) => pegouEm(estado.album, p, r.id)).length;
      const aberta = estado.nivel >= r.nivel, aqui = estado.regiao === r.id;
      return `<button data-r="${r.id}" class="lugar${aqui ? ' aqui' : ''}${aberta ? '' : ' fechado'}"><i style="background-image:url(${FOTO[r.id]})"></i>${aqui ? '<em>Você está aqui</em>' : ''}${aberta ? '' : placa('cadeado', 52)}<span class="nome"><b>${r.nome}</b><span>${aberta ? `${n} de ${lista.length} pescados` : `Nível ${r.nivel}`}</span></span></button>`;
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
    abrir('Regiões', rio);
  }
  const BARCO = '<svg class="barco" viewBox="0 0 60 40" width="60" height="40"><path d="M22 22V5" stroke="#5b3820" stroke-width="3" stroke-linecap="round"/><path d="M24 5l17 13H24z" fill="#fdf6e6"/><path d="M20 8L9 18h11z" fill="#f2b441"/><path d="M3 22h54l-8 12q-1 2-4 2H14q-3 0-4-2z" fill="#e0592c"/><path d="M3 22h54l-2.500 4H5.500z" fill="#fdf6e6"/></svg>';
  const DICAS = ['Água escura é mais funda e tem peixes maiores.', 'Cada peixe tem um horário preferido. Veja na ficha dele.', 'Onde a água borbulha há um cardume.', 'Peixe cansado é mais fácil de puxar.', 'O óculos polarizado deixa as sombras mais nítidas.', 'Lance ao lado da sombra, não em cima dela.', 'Botão vermelho: solte para a linha não arrebentar.', 'Na chuva, os peixes mordem mais rápido.', 'A boia tremeu? O peixe está provando a isca. Espere.', 'A artificial não gasta: só se perde se a linha arrebentar.', 'O armazém tem uma oferta nova por dia.'];
  // ----- ajustes: um cartão por assunto; o que é só leitura fica em outra página -----
  const grupo = (titulo, ...linhas) => { const g = el('section', 'grupo'); g.append(el('h3', null, titulo)); const c = el('div', 'cartela'); c.append(...linhas); g.append(c); return g; };
  function escolha(titulo, opcoes, atual, fn, texto) {
    const l = html('div', 'linha alta', `<b>${titulo}</b>`);
    l.append(abas(opcoes, atual, fn, true)); if (texto) l.append(el('span', null, texto));
    return l;
  }
  function chave(ic, titulo, campo, redesenhar, texto) {
    const l = html('div', 'linha', `${icone(ic, 24)}<b>${titulo}${texto ? `<small>${texto}</small>` : ''}</b>`), b = el('button', 'chave' + (estado[campo] ? ' ligada' : ''));
    b.setAttribute('aria-label', titulo); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', !!estado[campo]);
    b.onclick = () => { estado[campo] = !estado[campo]; acoes.mudou(); som.toque(); vibrar('fisgada'); redesenhar(); };
    l.append(b); return l;
  }
  function volume(titulo, campo) {
    const l = html('label', 'linha' + (estado.som ? '' : ' apagada'), `<span>${titulo}</span><input type="range" min="0" max="100" value="${Math.round(estado[campo] * 100)}">`), r = l.querySelector('input');
    r.disabled = !estado.som;
    r.oninput = () => { estado[campo] = r.value / 100; acoes.mudou(); };
    r.onchange = () => (campo === 'volEfeitos' && som.agua());
    return l;
  }
  function porta(ic, titulo, texto, fn, perigo) {
    const b = html('button', 'linha' + (perigo ? ' perigo' : ''), `${icone(ic, 24)}<b>${titulo}${texto ? `<small>${texto}</small>` : ''}</b><i class="seta"></i>`);
    b.onclick = () => { som.toque(); fn(); }; return b;
  }
  // Ajustes: letras e linhas maiores, em cartelas sem subtítulo
  const cartela = (...linhas) => { const c = el('div', 'cartela aj'); c.append(...linhas); return c; };
  const maior = (g) => { g.querySelector('.cartela').classList.add('aj'); return g; };
  function abrirAjustes() {
    const presentes = telas.atalhoPresentes();
    abrir('Ajustes', ...telas.atalhoConta(), 
      cartela(porta('peixe', 'Jogo', 'Modo de pesca, mapa e tema das festas', ajustesJogo),
        porta('som', 'Som e vibração', estado.som ? 'Volumes' : 'Som desligado', ajustesSom),
        porta('sino', 'Notificações', estado.avisos.ligado ? 'Ativadas' : 'Desativadas', abrirAvisos),
        ...presentes),
      cartela(porta('ajuda', 'Como jogar', 'Regras e dicas', () => abrirGuia()),
        porta('missoes', 'Relatar um problema', 'Copia os dados técnicos do jogo', abrirRegistro),
        ...telas.saida()),
      el('p', 'detalhe centro', `Versão ${VERSAO}`));
  }
  function ajustesJogo() {
    abrir('Jogo', comVolta(abrirAjustes), maior(grupo('Pescaria', escolha('Modo de pesca', [['', 'Esportiva'], ['sim', 'Tranquila']], estado.assistida ? 'sim' : '', (id) => { estado.assistida = !!id; acoes.mudou(); ajustesJogo(); }, estado.assistida ? 'O peixe vem quase sempre e a linha não arrebenta. Mesmos peixes e prêmios.' : 'Lugar, isca e hora decidem se o peixe vem. A linha pode arrebentar.'))),
      maior(grupo('Tela', chave('mapa', 'Minimapa', 'minimapa', ajustesJogo, 'Mapa redondo no canto da tela'),
        chave('presente', 'Tema das festas', 'temaFesta', () => { acoes.tema(); ajustesJogo(); }, 'Decora os mapas em datas comemorativas. Os prêmios do evento não mudam.'))));
  }
  function ajustesSom() {
    abrir('Som e vibração', comVolta(abrirAjustes), maior(grupo('Som', chave('som', 'Som', 'som', ajustesSom), volume('Efeitos', 'volEfeitos'), volume('Ambiente', 'volAmbiente'), volume('Música', 'volMusica'))), maior(grupo('Vibração', chave('vibrar', 'Vibração', 'vibracao', ajustesSom, 'Resposta ao fisgar e durante a briga'))),
      // o app não consegue ler se o iPhone deixa vibrar: ensina onde ligar (28/12)
      ...(estado.vibracao ? [html('p', 'detalhe centro', 'Não sentiu vibrar? No iPhone, abra <b>Ajustes &gt; Acessibilidade &gt; Toque</b> e ative <b>Vibração</b>.')] : []));
  }
  // ----- avisos no celular: poucos, escolhidos um a um -----
  async function ligarAvisos(v) {
    if (v) { const r = await perguntar(true); if (r === 'nao') { estado.avisos.ligado = false; acoes.mudou(); return abrirAvisos(true); } }
    estado.avisos.ligado = v; if (v) estado.avisos.convidado = true; acoes.mudou(); marcar(estado); abrirAvisos();
  }
  function abrirAvisos(recusado = false) {
    const liga = (titulo, texto, valor, fn, apagada) => { const l = html('div', 'linha' + (apagada ? ' apagada' : ''), `<b>${titulo}${texto ? `<small>${texto}</small>` : ''}</b>`), b = el('button', 'chave' + (valor ? ' ligada' : '')); b.setAttribute('role', 'switch'); b.setAttribute('aria-label', titulo); b.setAttribute('aria-checked', !!valor); b.disabled = !!apagada; b.onclick = () => { som.toque(); fn(!valor); }; l.append(b); return l; };
    const A = estado.avisos, partes = [comVolta(abrirAjustes), maior(grupo('Geral', liga('Permitir notificações', '', A.ligado, ligarAvisos))), maior(grupo('Receber sobre', ...TIPOS.map(([id, nome, texto]) => liga(nome, texto, A[id], (v) => { A[id] = v; acoes.mudou(); marcar(estado); abrirAvisos(); }, !A.ligado)))), el('p', 'detalhe centro', 'No máximo uma por dia, entre 9h e 20h, e nenhuma nos dias em que você já jogou.')];
    if (recusado) { const b = html('button', 'principal', 'Abrir Ajustes do iPhone'); b.onclick = () => { som.toque(); abrirAjustesDoIphone(); }; partes.splice(1, 0, el('p', 'detalhe centro', 'As notificações do Fisguei estão bloqueadas no iPhone. Ative nos Ajustes do aparelho.'), b); }
    abrir('Notificações', ...partes);
    if (A.ligado && !recusado) perguntar(false).then((r) => { if (r === 'nao' && folha.querySelector('h2')?.textContent === 'Notificações') abrirAvisos(true); });
  }
  /** Convite único, depois do primeiro brinde ou no segundo dia. Só quem aceita vê a pergunta do iPhone. */
  /** Convite para ligar as notificações, uma vez só. Quem já ligou (ou já recusou no iPhone) não vê. */
  async function convite() {
    if (estado.avisos.convidado) return;
    const estava = folha.querySelector('h2')?.textContent, r = await perguntar(false); if (estado.avisos.convidado) return;
    if ((estado.avisos.ligado && r === 'sim') || r === 'nao') { estado.avisos.convidado = true; return acoes.mudou(); }
    if (folha.querySelector('h2')?.textContent !== estava) return; // mudou de tela enquanto perguntava: fica para outra hora
    estado.avisos.convidado = true; acoes.mudou();
    const c = el('div', 'centro convite'), sim = el('button', 'principal', 'Ativar notificações'), nao = el('button', 'secundario', 'Agora não');
    sim.onclick = async () => { som.toque(); const r = await perguntar(true); estado.avisos.ligado = r !== 'nao'; acoes.mudou(); marcar(estado); fechar(); }; nao.onclick = () => { som.toque(); fechar(); };
    c.append(html('div', 'selo', icone('sino', 40)), el('h2', null, 'Ativar notificações?'), el('p', null, 'Avisamos sobre o prêmio diário, o torneio e os eventos. No máximo uma por dia. Você pode mudar isso nos Ajustes.'), sim, nao);
    abrir('Notificações', c);
  }
  const GUIA = {
    lancar: ['Lançar', [['anzol', 'Lançar a linha', 'Toque na água, no ponto onde a isca deve cair.'], ['peixe', 'Sombras', 'As sombras na água são peixes. Lance ao lado delas: em cima, o peixe foge. Sombra maior, peixe maior.'], ['anzol', 'Lançamento perfeito', 'Toque e arraste para mirar. Solte quando os círculos se encontrarem para aumentar a chance de peixes raros.'], ['peixe', 'Cardume', 'Onde a água borbulha, os peixes mordem mais rápido e há mais peixes raros.'], ['ajuda', 'Raso e fundo', 'Água clara é rasa e mais fácil. Água escura é funda: peixes maiores e 25% a mais de moedas.']]],
    fisgar: ['Fisgar', [['peixe', 'Espere o sinal', 'Quando a boia afundar e o ! aparecer, toque em Fisgar antes que o tempo acabe.'], ['boia', 'Mexer a isca', 'Um toque a cada dois segundos chama o peixe. Muitos seguidos assustam.'], ['molinete', 'Recolher a linha', 'Segure o mesmo botão e a linha volta aos poucos. Solte para parar. A isca não se perde.'], ['relogio', 'Beliscou', 'A boia treme quando o peixe prova a isca. Não mexa até ela afundar.'], ['iscas', 'Isca certa', 'Longe das sombras, a isca e o horário decidem se o peixe vem. A preferida de cada um está na ficha, no álbum.'], ['artificial', 'Artificial', 'Vai sem boia, para peixes predadores. Escolha entre Stick (toques curtos), Popper (puxa e para) e Sapinho (recolhida contínua): cada peixe prefere um. Ela só se perde se a linha arrebentar.'], ['ajuda', 'Horário', 'Cada peixe morde mais em certos horários, também indicados na ficha.']]],
    brigar: ['Brigar', [['molinete', 'Encha o anel', 'Segure o botão para puxar. Quando o anel em volta dele se completa, o peixe é seu.'], ['linha', 'Cuide da linha', 'O arco acima do botão mostra a tensão. No amarelo você puxa mais forte. No vermelho, solte, ou a linha arrebenta.'], ['raio', 'Corridas', 'Quando o peixe corre, solte e deixe levar linha. Perto da margem, os maiores dão uma última arrancada.'], ['peixe', 'Não solte por muito tempo', 'Sem puxar, o anzol afrouxa e o peixe escapa.'], ['raio', 'Saltos', 'Quando o peixe saltar, solte o botão até ele cair.'], ['raio', 'Travou no fundo', 'Toque várias vezes no botão para soltar o peixe do fundo.'], ['raio', 'Galhada', 'Segure e arraste o botão para o lado da seta, para a linha não enroscar.'], ['trofeu', 'Lendários', 'São os mais difíceis: a briga tem três etapas.']]],
    explorar: ['Explorar', [['mapa', 'Andar', 'Toque no chão para o pescador ir até lá. Se tocar numa água distante, ele anda até a margem e lança.'], ['mapa', 'Mover a câmera', 'Arraste a partir do chão, ou com dois dedos. Aproxime e afaste com dois dedos.'], ['loja', 'Armazém', 'Visite o armazém no mapa para ver a oferta do dia.'], ['chuva', 'Clima', 'Na chuva os peixes mordem mais rápido. Na neblina aparecem peixes maiores.'], ['estrela', 'Eventos', 'Nas datas festivas o mapa ganha decoração, e há uma peça de roupa exclusiva para conquistar.']]],
  };
  function abrirGuia(qual = 'lancar') {
    abrir('Como jogar', comVolta(abrirAjustes), abas(Object.entries(GUIA).map(([id, g]) => [id, g[0]]), qual, abrirGuia), ...GUIA[qual][1].map(([ic, titulo, texto]) => item({ icone: ic, titulo, texto })));
  }

  function abrirRegistro() {
    const tudo = `Fisguei ${VERSAO} | ${navigator.userAgent}\ntela ${innerWidth}x${innerHeight} @${devicePixelRatio}\nprogresso ${JSON.stringify({ ...estado, album: Object.keys(estado.album).length })}\n\n${textoRegistro()}`;
    const b = el('button', 'principal', 'Copiar dados');
    b.onclick = () => { copiar(tudo); som.toque(); b.textContent = 'Copiado'; };
    abrir('Relatar um problema', comVolta(abrirAjustes), el('p', 'detalhe centro', 'Copie os dados abaixo e envie junto com a descrição do problema.'), b, el('pre', 'registro', tudo));
  }

  const kit = { $, el, html, kg, icone, placa, moedaTxt, estado, acoes, abrir, palco, fechar, abas, perguntar, comVolta, item, topo, som, vibrar, folha, janela, mostrar, falar, ver, livre, FOTO, grupo, porta, abrirAjustes: () => abrirAjustes(), comecar: () => comecar(), dizer: (txt) => dizer({ txt, ic: 'certo', dura: 2.5 }),
    /** Desenha a foto quando houver folga, uma por quadro: abrir a tela não espera por elas. */
    figura(fn, cls = '') {
      const i = el('img', cls); i.alt = ''; const pronta = soProntas(fn);
      if (pronta) { i.decoding = 'sync'; i.src = pronta; } else { fila.push([i, fn]); if (fila.length === 1) requestAnimationFrame(revelar); } return i;
    } };
  const fila = []; function revelar() { if (animando()) return requestAnimationFrame(revelar); const t0 = performance.now(); while (fila.length && performance.now() - t0 < 7) { const [i, fn] = fila.shift(); try { i.decoding = 'sync'; i.src = fn(); } catch (e) { anotar('foto falhou:', String(e)); } } if (fila.length) requestAnimationFrame(revelar); }
  // ----- fotos feitas antes: com o jogo parado, uma de cada vez, para as telas abrirem prontas -----
  let tocouEm = performance.now(), feitas = '', porFazer = [], comecouEm = 0, pesado = false, lentas = 0; // foto adiantada que trava o jogo encerra o adiantamento
  
  addEventListener('pointerdown', () => { tocouEm = performance.now(); }, true); addEventListener('click', () => { tocouEm = performance.now(); }, true);
  setInterval(() => {
    if (pesado || !janela.hidden || document.hidden || performance.now() - tocouEm < 2500 || !acoes.parado()) return;
    comecouEm ||= performance.now(); if (performance.now() - comecouEm < 12000) return; // os primeiros segundos do jogo ficam livres
    const agora = `${estado.regiao}:${estado.vara}:${JSON.stringify(estado.roupa)}:${telas.maiorPeixe()?.p.id}:${estado.viveiro.peixes}`;
    if (agora !== feitas) { feitas = agora; porFazer = telas.fotosDasTelas(); }
    while (porFazer.length) { const fn = porFazer.shift(); if (soProntas(fn)) continue; const t0 = performance.now(); try { fn(); } catch (e) { anotar('foto falhou:', String(e)); } // uma foto lenta não encerra mais o adiantamento: o que sai fica guardado no aparelho
      if (performance.now() - t0 > 250) { tocouEm = performance.now(); if (++lentas >= 8) { pesado = true; anotar('fotos adiantadas: paradas, aparelho lento'); } } break; }
  }, 900);
  const telas = {}; Object.assign(telas, telasDoAlbum(kit, telas), telasDaLoja(kit, telas), telasDoDiario(kit, telas), telaDaCaptura(kit, telas), telasDaConta(kit, telas), telasDosAmigos(kit, telas), telasDoTorneio(kit, telas), telasDeAvisos(kit, telas), telasDoCorreio(kit, telas)); telas.regioes = abrirRegioes;
  telas.fotosDasTelas = () => [...[telas.maiorPeixe()].filter(Boolean).map((m) => () => acoes.fotoPeixe(m.p, { dourado: m.dourado, solto: true })), () => acoes.fotoVara(estado.vara, estado.roupa.vara), () => acoes.retratoDele(estado.roupa),
    ...estado.viveiro.peixes.map((id) => () => acoes.fotoPeixe(PEIXES.find((p) => p.id === id), { dourado: estado.album[id]?.dourado, solto: true })),
    ...PEIXES.filter((p) => p.regiao === estado.regiao || p.tambem?.includes(estado.regiao)).map((p) => () => acoes.fotoPeixe(p, { silhueta: !estado.album[p.id], dourado: estado.album[p.id]?.dourado })),
    ...VARAS.map((v, i) => () => acoes.fotoVara(i, v.colecao ? 'original' : estado.roupa.vara)), ...telas.fotosDaLoja()]; telas.convite = convite;

  // ----- menu fixo -----
  const MENU = [['missoes', 'Diário', () => telas.diario(), 'missoes', 56], ['viveiro', 'Viveiro', () => telas.viveiro(), 'viveiro', 56], ['camisa', 'Itens', () => telas.armario(), 'visual', 56], ['loja', 'Loja', () => telas.loja(), 'loja', 56], ['amigos', 'Amigos', () => telas.abrirAmigos(), 'amigos', 48], ['correio', 'Correio', () => telas.correio(), 'correio', 48], ['album', 'Álbum', () => telas.album(), 'album', 66], ['mapa', 'Mapa', abrirRegioes, 'mapa', 66]];
  $('#menu').prepend(...MENU.map(([ic, nome, fn, id, tam], n) => {
    const b = html('button', null, `${placa(ic, tam, n)}<span>${nome}</span>`); b.dataset.menu = id;
    b.onclick = () => { som.toque(); fn(); };
    return b;
  }));
  const btIsca = html('button', null, `${placa('iscas', 66, 1)}<span>Iscas</span>`); btIsca.dataset.menu = 'isca';
  btIsca.onclick = () => { som.toque(); $('#modelos')?.remove(); $('#iscas').classList.toggle('fora'); };
  $('#menu').append(btIsca);
  $('#btAchar').innerHTML = placa('lupa', 46, 1); $('#btAchar').onclick = () => { som.toque(); acoes.acharPescador(); };
  $('#btSentar').onclick = () => { som.toque(); acoes.sentar(); };
  $('#btEscada').onclick = () => { som.toque(); acoes.escada(); };
  $('#btCadeira').setAttribute('aria-label', 'Guardar a cadeirinha'); $('#btCadeira').innerHTML = placa('cadeira', 46, 3); $('#btCadeira').onclick = () => { som.toque(); acoes.cadeira(); };
  $('#nivelAnel').onclick = () => { som.toque(); telas.perfil(); };
  let canto = null; const montarCanto = () => acoes.mapinha($('#cantinho'), { escala: 3.1, volta: 1.6, toque: () => { som.toque(); abrirMapa(); } });
  $('#btRegiao').onclick = (e) => { som.toque(); if (e.target.tagName === 'SPAN') telas.faltaNoMapa(); else abrirMapa(); };
  $('#btAjustes').innerHTML = placa('ajustes', 40, 2);
  $('#btAjustes').onclick = () => { som.toque(); abrirAjustes(); };
  let x0 = 0;
  const segurar = (v) => { botao.classList.toggle('segurando', v); acoes.segurar(v); if (!v) acoes.inclinar(0); };
  botao.addEventListener('pointerdown', (e) => {
    e.preventDefault(); x0 = e.clientX;
    try { botao.setPointerCapture(e.pointerId); } catch {}
    if (modoBotao === 'esperar') { if (!artificial) acoes.toquinho(); segurar(true); }
    else if (modoBotao === 'fisgar') { acoes.fisgar(); if (modoBotao === 'recolher') segurar(true); }
    else if (modoBotao === 'recolher') segurar(true);
  });
  botao.addEventListener('pointermove', (e) => {
    if (modoBotao !== 'recolher') return;
    const dx = e.clientX - x0; acoes.inclinar(Math.abs(dx) > 28 ? Math.sign(dx) : 0);
  });
  for (const ev of ['pointerup', 'pointercancel']) botao.addEventListener(ev, () => segurar(false));

  // digitando, o cartão vai para o alto: o teclado cobriria o campo
  let digitou = 0;
  const campoDeTexto = (t) => t.tagName === 'INPUT' && !['range', 'checkbox', 'radio'].includes(t.type);
  folha.addEventListener('focusin', (e) => {
    if (!campoDeTexto(e.target)) return; clearTimeout(digitou); janela.classList.add('digitando');
    const corpo = folha.querySelector('.corpo'); if (corpo) setTimeout(() => { corpo.scrollTop += e.target.getBoundingClientRect().top - corpo.getBoundingClientRect().top - 70; }, 60);
  });
  // espera o toque no botão terminar antes de o cartão descer
  folha.addEventListener('focusout', () => { clearTimeout(digitou); digitou = setTimeout(() => janela.classList.remove('digitando'), 250); });

  // arrastar para baixo fecha o cartão, como no iPhone
  let puxa = null;
  folha.addEventListener('touchstart', (e) => {
    if (presa) { puxa = null; return; }
    if (e.target.closest('input')) { puxa = null; return; } // arrastar o cursor no campo não puxa o cartão
    const corpo = folha.querySelector('.corpo');
    // para o lado volta (onde há a seta), menos em cima do que já rola ou se arrasta na horizontal
    puxa = { y: e.touches[0].clientY, x: e.touches[0].clientX, t: performance.now(), d: 0, travado: null, desce: !(corpo && corpo.contains(e.target) && corpo.scrollTop > 0),
      corpo, volta: e.target.closest('.abas.rolar, .visorMapa') ? null : folha.querySelector('header .volta') };
  }, { passive: true });
  folha.addEventListener('touchmove', (e) => {
    if (!puxa) return;
    const dy = e.touches[0].clientY - puxa.y, dx = e.touches[0].clientX - puxa.x;
    if (puxa.travado === null && Math.hypot(dx, dy) > 8) puxa.travado = puxa.desce && dy > Math.abs(dx) ? 'baixo' : puxa.volta && dx > Math.abs(dy) * 1.4 ? 'lado' : false;
    if (!puxa.travado) return;
    const lado = puxa.travado === 'lado', alvo = lado ? puxa.corpo : folha;
    e.preventDefault(); puxa.d = Math.max(0, lado ? dx : dy);
    alvo.style.transition = 'none'; alvo.style.transform = lado ? `translateX(${puxa.d}px)` : `translateY(${puxa.d}px)`;
  }, { passive: false });
  const soltarCartao = () => {
    if (!puxa?.travado) { puxa = null; return; }
    const rapido = puxa.d / (performance.now() - puxa.t) > 0.6;
    if (puxa.travado === 'lado') {
      const { d, corpo, volta } = puxa; puxa = null;
      if ((d > 90 || (rapido && d > 40)) && volta.isConnected) return volta.click();
      corpo.style.transition = 'transform .2s ease-out'; corpo.style.transform = ''; return;
    }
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
    const conta = telas.entrada(); acoes.comPlaca(!conta);
    if (!conta) { // a placa é desenhada na cena; aqui fica só a área do toque
      const b = el('button', 'naPlaca'); b.setAttribute('aria-label', 'Pescar'); b.onclick = comecar;
      b.onpointerdown = () => acoes.apertarPlaca(1); b.onpointerup = b.onpointerleave = b.onpointercancel = () => acoes.apertarPlaca(0); $('#abertura').append(b);
    }
    $('#abertura').append(el('span', 'versao', VERSAO));
  }
  queueMicrotask(capa);
  function comecar() {
    const a = $('#abertura');
    if (a.classList.contains('saindo')) return;
    a.classList.add('saindo'); document.body.classList.remove('abrindo');
    setTimeout(() => { a.hidden = true; }, 620);
    acoes.comecar(); som.toque(); vibrar('leve'); livre(); // nada pesado aqui: a câmera começa a andar neste quadro
  }
  document.body.classList.add('abrindo');
  function conviteConta() {
    if (!telas.semConta() || estado.conviteConta === acoes.hoje() || !janela.hidden && !janela.classList.contains('saindo')) return;
    estado.conviteConta = acoes.hoje(); acoes.mudou(); telas.convidarConta();
  }
  const LUTA = { calma: ['molinete', 'Segure', ''], boa: ['molinete', 'Segure', ''], errou: ['molinete', 'Segure', ''], tomou: ['molinete', 'Segure', ''], aviso: ['molinete', 'Atenção', 'aviso'], cansado: ['molinete', 'Puxe!', 'cansado'], forte: ['molinete', 'Puxando forte', 'forca'], soltando: ['molinete', 'Puxe!', 'puxe'],
    puxando: ['solta', 'Solte!', 'solte'], esticada: ['solta', 'Solte!', 'solte'], pulou: ['solta', 'Solte!', 'solte'], correndo: ['relogio', 'Espere', 'correndo'], noAr: ['relogio', 'Espere', 'correndo'], travou: ['dedo', 'Toque', 'toques'], esquerda: ['arrasta', 'Arraste', 'praEsquerda'], direita: ['arrasta', 'Arraste', 'praDireita'], pego: ['certo', 'Pegou!', 'pego'] };
  const LANCE = { pulou: 'Saltou!', noAr: 'Saltou!', travou: 'Travou no fundo!', esquerda: 'Rumo à galhada!', direita: 'Rumo à galhada!', boa: 'Muito bem!', errou: 'Ele recuperou o fôlego', tomou: 'A linha escorregou', soltando: 'O anzol está soltando' };
  const dizerLance = (txt, ms = 1300) => { const d = $('#dica'); d.textContent = txt; d.classList.remove('fora'); clearTimeout(lanceSome); lanceSome = setTimeout(() => d.classList.add('fora'), ms); };
  let ultimaDica = -1e9, breveSome = 0, metrosAntes = '', faixaAntes = 'x', lutaAntes = '', lanceSome = 0, cantoVisivel = false;
  const anel = (k, cor) => { const p = $('#prazo').style; p.strokeDashoffset = 289 * (1 - k); p.stroke = cor; };

  return {
    livre,
    fecharIscas,
    acabouDeFechar: () => performance.now() - fechouEm < 600,
    /** O pescador saiu da tela: mostra o atalho para voltar a ele. */
    longeDele(v) { $('#btAchar').classList.toggle('fora', !v); },
    animando,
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
    /** Perdeu o peixe: o motivo e o que fazer. */
    falha(titulo, texto) { dizer({ titulo, txt: texto, ic: 'perdeu', dura: texto ? 5.5 : 2.2 }); },
    /** Na espera: com o peixe provando a isca, o botão manda parar. */
    espera(como) { if (modoBotao !== 'esperar' || artificial) return; const b = como === 'belisca'; if (botao.classList.contains('parado') === b) return; botao.classList.toggle('parado', b); rotular(...(b ? ['relogio', 'Espere'] : ROTULO.esperar)); },
    /** Recolhendo a linha com o botão seguro: metros que faltam, ou null quando soltou. */
    recolhendo(m) { if (modoBotao !== 'esperar') return; const sim = m != null; $('#metros').hidden = !sim; if (sim) { botao.classList.remove('parado'); $('#metros').textContent = `${m.toFixed(1).replace('.', ',')} m`; } rotular('molinete', sim ? 'Recolhendo' : 'Mexer'); },
    pescando(msg, semTopo) { mostrar(null, semTopo); falar(msg); },
    fisgada() { acao('fisgar'); $('#breve').classList.add('fora'); falar('Mordeu!', true); $('#alerta').hidden = false; },
    esperando(comArtificial = false) { artificial = !!comArtificial; acao('esperar'); if (!artificial && estado.licao && !this.dica('toque', 'Dê um toque de vez em quando para chamar o peixe')) this.dica('segure', 'Quer trazer a linha de volta? Segure o botão.'); },
    /** Nome e peso do peixe, com destaque, enquanto ele é mostrado. */
    trofeu(nome, peso) { mostrar(null, true); falar(nome); aviso.classList.add('trofeu'); aviso.append(el('small', null, peso)); },
    /** Fala do tutorial: fica até o próximo passo. */
    ensinar(txt) { falar(txt); },
    objetivo(txt, passo) { const o = $('#objetivo'); if (o.dataset.txt === txt) return; o.dataset.txt = txt; if (txt) { o.firstElementChild.textContent = `Tutorial · passo ${passo} de 2`; o.lastElementChild.textContent = txt; } o.classList.toggle('fora', !txt); },
    dizer(txt, dura) { dizer({ txt, ic: 'dedo', dura }); },
    /** Dica de aprendizado: aparece uma vez só, salvo as poucas em que a repetição ajuda. O contador fica no progresso. */
    dica(chave, txt, vezes = 1, tempo = true) {
      const n = estado.dicas[chave] || 0, agora = performance.now();
      if (n >= vezes || (agora - ultimaDica < 20000 && !/^(belisca|cedo_|v_|guardou)/.test(chave))) return false; // uma por vez, com folga; o que explica um erro na hora passa
      ultimaDica = agora; estado.dicas[chave] = n + 1; dizer({ txt, ic: IC_DICA[chave] || (chave.startsWith('v_') ? 'peixe' : chave.startsWith('zona') ? 'linha' : 'ajuda'), dura: tempo === true ? 3.2 : tempo, ja: chave === 'belisca', baixo: chave === 'guardou' }); return true;
    },
    /** Uma ou duas palavras sobre o que acabou de acontecer. Não é dica: some em um segundo. */
    breve(txt, baixo) { const b = $('#breve'); b.classList.toggle('baixo', !!baixo); b.textContent = txt; b.classList.remove('fora'); clearTimeout(breveSome); breveSome = setTimeout(() => b.classList.add('fora'), 1200); },
    lance: (txt) => dizerLance(txt, 1500),
    /** Depois da primeira pescaria, uma vez: a aparência é livre e pode mudar quando quiser. */
    /** O botão da cadeirinha só existe enquanto ela está aberta no cenário. */
    escada(txt, sentar) { const b = $('#btEscada'), v = noMenu && !!txt; if (txt && b.textContent !== txt) b.textContent = txt; b.classList.toggle('fora', !v); $('#btSentar').classList.toggle('fora', !(v && sentar)); $('#botoesCasa').classList.toggle('dois', !!sentar); },
    cadeira(v) { if (v === cadeiraFora) return; cadeiraFora = v; ver('#btCadeira', noMenu && v); },
    /** Antes do primeiro peixe: quem é o pescador. Só sai daqui escolhendo (toque fora, arrasto e X não fecham). */
    suaCara() {
      if (estado.dicas.suaCara || presa) return;
      const de = (cat) => CATEGORIAS.find((c) => c[0] === cat)[2], escolha = { corpo: '', pele: estado.roupa.pele };
      const vestida = (id) => ({ ...estado.roupa, corpo: id, pele: escolha.pele, cabelo: id === 'ela' ? 'longo' : 'curto' }); // cada um já vem com o seu cabelo
      const c = el('div', 'centro quemE'), dois = el('div', 'doisCorpos'), tons = el('div', 'tons'), ir = el('button', 'principal', 'Começar a pescar'); ir.disabled = true;
      const desenhar = () => {
        dois.replaceChildren(...de('corpo').map(([id, nome]) => {
          const b = el('button', escolha.corpo === id ? 'sel' : ''); b.setAttribute('aria-pressed', escolha.corpo === id);
          b.append(kit.figura(() => acoes.retratoDele(vestida(id), true), 'pessoa'), el('b', null, nome));
          b.onclick = () => { som.toque(); escolha.corpo = id; ir.disabled = false; desenhar(); }; return b;
        }));
        tons.replaceChildren(...de('pele').map(([cor, nome]) => { const b = el('button', escolha.pele === cor ? 'sel' : ''); b.style.background = cor; b.setAttribute('aria-label', `Pele ${nome}`); b.onclick = () => { som.toque(); escolha.pele = cor; desenhar(); }; return b; }));
      };
      ir.onclick = () => { som.toque(); estado.roupa = vestida(escolha.corpo); estado.dicas.suaCara = 1; acoes.vestir(estado.roupa); acoes.mudou(); fechar(); };
      desenhar();
      c.append(el('p', null, 'Escolha quem vai pescar.'), dois, html('h3', 'tit', 'Pele'), tons, ir, el('p', 'detalhe', 'Cabelo, roupas e o resto você muda depois, em Itens.'));
      abrir('Seu pescador', c); presa = true; folha.querySelector('header .fechar').remove(); folha.querySelector('.puxador').remove();
    },
    /** Convite para entrar na conta: no fim do tutorial e na primeira vez de cada dia. */
    conviteConta,
    tutorialFeito() {
      const c = el('div', 'centro convite'), sim = el('button', 'principal', 'Começar a jogar');
      sim.onclick = () => { som.toque(); fechar(); setTimeout(conviteConta, 350); };
      c.append(html('div', 'selo', icone('certo', 40)), el('h2', null, 'Tutorial concluído'), el('p', null, 'Você ganhou 50 moedas. As sombras na água são peixes: lance perto delas.'), sim); abrir('Tutorial', c);
    },
    /** Posição do sinal sobre a boia e tempo que resta para fisgar (1 a 0). */
    sinal(x, y, resta) {
      $('#alerta').style.transform = `translate(${x}px, ${y}px)`;
      anel(resta, '#f2b441');
    },
    briga(etapas = 0) { mostrar('#luta'); falar(''); $('#etapas').innerHTML = '<i></i>'.repeat(etapas); $('#etapas').hidden = !etapas; botao.classList.remove('segurando', 'solte', 'correndo', 'puxe', 'toques', 'pego', 'praEsquerda', 'praDireita', 'aviso'); lutaAntes = ''; clearTimeout(lanceSome); $('#dica').classList.add('fora'); },
    /** Um só medidor: o anel do botão é a linha esticando. O número é a distância do peixe. */
    /** Lendário: acende a etapa e conta o que ele fez. */
    etapa(n, texto) { [...$('#etapas').children].forEach((q, i) => { q.className = i < n ? 'foi' : i === n ? 'agora' : ''; }); dizer({ txt: texto, ic: 'peixe', dura: 2.4, ja: true }); },
    /** t: tensão da linha. p: quanto do peixe já é seu. O anel é só p, e fecha exatamente quando ele é pego. */
    luta(t, p, como, toques, falta = 0) {
      anel(p, como === 'pego' ? '#fff3b0' : '#ffd34d');
      const v = Math.min(1, t); $('#fioVai').style.strokeDashoffset = (100 - v * 100).toFixed(1); $('#ponteiro').style.transform = `rotate(${(v * 150 - 75).toFixed(1)}deg)`;
      const faixa_ = v > 0.78 ? 'limite' : v > 0.5 ? 'meio' : ''; if (faixa_ !== faixaAntes) { faixaAntes = faixa_; $('#fio').setAttribute('class', faixa_); }
      const m = `${falta < 10 ? falta.toFixed(1).replace('.', ',') : Math.round(falta)} m`; if (m !== metrosAntes) $('#metros').textContent = metrosAntes = m;
      if (toques && como === lutaAntes) $('#palavra').textContent = `Toque ${toques[0]}/${toques[1]}`;
      if (como === lutaAntes) return;
      lutaAntes = como;
      const [ic, palavra, classe] = LUTA[como]; rotular(ic, palavra); botao.className = `recolher ${classe}${botao.classList.contains('segurando') ? ' segurando' : ''}`;
      // só acontecimentos viram texto; o que fazer está no botão
      if (LANCE[como]) dizerLance(LANCE[como]);
    },
    /** Primeiras vezes de cada truque: o tempo anda devagar e a tela diz o que fazer. */
    truque(l) { dizer({ txt: { salta: 'O peixe saltou: solte o botão', trava: 'O peixe travou no fundo: dê toques rápidos no botão', enrosca: 'Ele foi para a galhada: segure e arraste o botão para o lado da seta' }[l.tipo], ic: { salta: 'solta', trava: 'dedo', enrosca: 'arrasta' }[l.tipo], dura: 3, ja: true }); },
    /** Andamento de verdade do carregamento, de 0 a 1. */
carga() {}, // a barra do carregamento anda sozinha (visual.css); quem abre a tela é pronto()
    convite, contaMudou() { telas.contaMudou(); telas.pintarAmigos(); telas.pintarCorreio(); telas.conferirAvisos(); marcarDiario(); },
    /** Primeiros quadros desenhados: a tela de carregar dá lugar à capa. */
    pronto() {
      const a = $('#abertura'), arte = a.querySelector('.arte'); if (!a.classList.contains('carregando') || a.dataset.vai) return; a.dataset.vai = 1;
      for (const e of a.querySelectorAll('.corda i, .corda u')) { const x = getComputedStyle(e).transform; e.style.animation = 'none'; e.style.transform = x; e.getBoundingClientRect(); e.style.transition = 'transform .5s cubic-bezier(.3,.1,.3,1)'; e.style.transform = 'none'; } // completa a partir de onde está, sem salto
      setTimeout(() => a.classList.remove('carregando'), 640);
      setTimeout(() => arte?.remove(), 2600);
    },
    lugarDaPlaca([x, y, l, h]) { const s = $('#abertura').style; s.setProperty('--px', `${x * 100}%`); s.setProperty('--py', `${y * 100}%`); s.setProperty('--pl', `${l * 100}%`); s.setProperty('--ph', `${h * 100}%`); },
    /** A água sobe e cobre a tela, o barco leva até a região enquanto ela é montada, e a água segue subindo. */
    viagem(id, trocar) {
      const v = $('#viagem'), r = REGIOES.find((x) => x.id === id), lista = doMapa(id), n = lista.filter((p) => pegouEm(estado.album, p, id)).length;
      if (!v.hidden) return;
      const dica = DICAS[Math.floor(Math.random() * DICAS.length)];
      v.querySelector('.cartao').innerHTML = `<div class="postal"><img src="${FOTO[id]}" alt=""></div><h2>${r.nome}</h2><p>${lista.length} espécies aqui · você já pescou ${n}</p><div class="rota"><i></i>${BARCO}</div><small>${dica}</small>`;
      v.querySelector('.mar').innerHTML = `<div class="nada"><b><img src="nado-${NADO[id]}.webp" alt=""></b></div><i class="bolha"></i><i class="bolha"></i><i class="bolha"></i>`;
      v.className = ''; v.hidden = false; som.agua();
      const inicio = performance.now();
      setTimeout(() => { // já coberta: monta a região sem ninguém ver a tela parar
        janela.hidden = true; janela.classList.remove('saindo'); Promise.resolve(trocar()).then(() => setTimeout(() => { v.classList.add('saindo'); som.arremesso(); setTimeout(() => { v.hidden = true; }, 720); }, Math.max(400, 2300 - (performance.now() - inicio))));
      }, 760);
    },
    captura: telas.captura, brindes: telas.brindes, loja: (balcao) => telas.loja('', balcao),
    /** Novidades no bilhete: missão, conquista, objeto. Um de cada vez. */
    faixa(lista) { for (const p of lista) recados.bilhete({ titulo: p.titulo, texto: p.texto, ic: p.titulo === 'Conquista' ? 'medalha' : 'certo', diario: true }); topo(); },
    bilhete: (r) => recados.bilhete(r),
    /** A cada quadro. cena: função que diz, em pontos da tela, onde estão a boca de quem fala e o que não pode ser coberto. */
    recados(dt, fase, cena) {
      if (!recados.ativo()) return;
      recados.animar(dt, () => {
        const c = cena(), L = innerWidth, A = innerHeight, t = $('#topo').offsetTop - 6, livre_ = fase === 'livre'; c.alto = t + (livre_ ? 58 : 14); c.telas = livre_ ? [[0, 0, 104, t + 214], [L - 68, t + 50, L, t + 126], [L - 80, A - 420, L, A], [0, A - 116, L, A]] : [[0, A - 312, L, A]];
        const b = recados.ocupa(); if (b) c.telas.push(b); return c;
      }, janela.hidden && ['livre', 'arremesso', 'espera'].includes(fase));
    },
    /** Mapinha redondo no canto: aparece com a linha fora da água e segue a cada quadro. */
    cantinho(v) { const c = $('#cantinho'), sim = v && estado.minimapa && janela.hidden; cantoVisivel = sim; if (c.classList.contains('fora') === sim) c.classList.toggle('fora', !sim); },
    /** No carregamento, com a capa na frente: o que só seria montado ao tocar na placa. */
    tela: () => (janela.hidden ? '' : tituloAberto),
    adiantar() { livre(); if (estado.minimapa) (canto ||= montarCanto()).seguir(0); },
    mapear(dt) { if (cantoVisivel) (canto ||= montarCanto()).seguir(dt); },
  };
}
