import { PEIXES, REGIOES } from './peixes.js';
import { ISCAS, xpNecessario } from './regras.js';
import { telasDoAlbum } from './telas-album.js';
import { telasDaLoja } from './telas-loja.js';
import { telasDoDiario } from './telas-diario.js';
import { telaDaCaptura } from './telas-captura.js';
import { telasDaConta } from './telas-conta.js';
import { som, vibrar, copiar } from './sistema.js';
import { anotar, texto as textoRegistro } from './registro.js';
import { icone, placa, tampo } from './icones.js';
import { CLIMA } from './regras.js';
import { TIPOS, perguntar, marcar, abrirAjustesDoIphone } from './avisos.js';
import lago from './img/lago.jpg';
import jauru from './img/jauru.jpg';
import pantanal from './img/pantanal.jpg';
import amazonia from './img/amazonia.jpg';
import litoral from './img/litoral.jpg';

export const VERSAO = '0.18.0';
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
    const cl = acoes.clima(); $('#tempo').innerHTML = cl === 'limpo' ? '' : icone(cl, 26); $('#tempo').hidden = cl === 'limpo';
    const q = acoes.diario.pendentes(); $('[data-menu=missoes]').classList.toggle('alerta', q.hoje + q.conquistas + q.evento > 0);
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

  function livre(msg, tempo) {
    topo(); mostrar('#menu'); isca();
    falar(msg || '', false, msg ? tempo || true : false);
  }

  // ----- iscas: um botão; tocar abre as três -----
  function fecharIscas() { $('#iscas').classList.add('fora'); }
  function isca() {
    const qtd = (id) => (id === 'minhoca' ? '' : `<em>${estado.iscas[id]}</em>`);
    $('#iscas').replaceChildren(...Object.entries(ISCAS).map(([id, i], n) => {
      const o = html('button', estado.isca === id ? 'sel' : '', `${placa(id, 52, n)}${qtd(id)}<span>${i.nome.replace('Isca ', '').replace(/^./, (q) => q.toUpperCase())}</span>${estado.isca === id ? '<i>em uso</i>' : ''}`);
      o.onclick = () => {
        som.toque();
        if (estado.iscas[id] === 0) return telas.loja('iscas');
        estado.isca = id; acoes.mudou(); livre(i.texto);
      };
      return o;
    }));
  }

  // ----- janelas -----
  let vendo = false, entrando = false;
  /** Janela com o palco 3D em cima e a folha embaixo. "armar" põe os peixes no palco. */
  function palco(armar, titulo, ...corpo) { entrando = true; vendo = true; armar(); janela.classList.add('palco'); abrir(titulo, ...corpo); entrando = false; }
  function abrir(titulo, ...corpo) {
    clearTimeout(fechando); janela.classList.remove('saindo');
    fecharIscas(); ver('#menu', false); ver('#topo', false); ver('#luta', false); acao(''); $('#alerta').hidden = true; falar('');
    folha.className = titulo === 'Regiões' ? 'mapa' : ['Diário', 'Loja', 'Álbum'].includes(titulo) ? 'firme' : ''; folha.classList.remove('ficha3d');
    if (janela.classList.contains('baixa') && titulo !== 'Visual') { janela.classList.remove('baixa'); acoes.provador(false); }
    if (vendo && !entrando) { vendo = false; janela.classList.remove('palco'); acoes.fecharVitrine(); }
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
    if (vendo) { vendo = false; acoes.fecharVitrine(); setTimeout(() => janela.classList.remove('palco'), 220); }
    janela.classList.add('saindo');
    fechando = setTimeout(() => { janela.hidden = true; janela.classList.remove('saindo'); }, 220);
    acoes.retomar();
  }
  janela.addEventListener('click', (e) => { if (e.target === janela && !janela.classList.contains('baixa') && !janela.classList.contains('palco')) fechar(); });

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

  /** O mapa de onde ele está: tocar num ponto leva até lá. */
  function abrirMapa() {
    const r = REGIOES.find((q) => q.id === estado.regiao), cx = el('div', 'mapaDaqui'), v = el('div', 'visorMapa'), bt = html('div', 'botoesMapa', `<button aria-label="Aproximar">+</button><button aria-label="Afastar">−</button><button aria-label="Onde estou">${icone('lupa', 19)}</button>`); cx.append(v, bt);
    const cl = CLIMA[acoes.clima()], tempo = html('p', 'previsao', `${icone(cl.icone, 24)}<b>${cl.nome}</b><span>${cl.texto}</span>`);
    const legenda = html('div', 'legenda', '<span><i class="eu"></i>Você</span><span><i class="arm"></i>Armazém</span><span><i class="car"></i>Cardume</span>');
    const b = html('button', 'principal', 'Viajar para outra região'); b.onclick = () => { som.toque(); abrirRegioes(); };
    abrir(r.nome, tempo, cx, legenda, el('p', 'detalhe centro', 'Arraste para ver o resto e use dois dedos para aproximar. Toque num ponto para ir até lá.'), b);
    const m = acoes.mapinha(v, { escala: 7, zoom: true, toque: (x, z) => { som.toque(); vibrar('leve'); fechar(); acoes.irNoMapa(x, z); } }); m.seguir();
    [() => m.zoom(1.4), () => m.zoom(1 / 1.4), () => m.centrar()].forEach((fn, i) => { bt.children[i].onclick = () => { som.toque(); fn(); }; });
  }
  function abrirRegioes() {
    const rio = html('div', 'trilha', REGIOES.map((r) => {
      const lista = PEIXES.filter((p) => p.regiao === r.id), n = lista.filter((p) => estado.album[p.id]).length;
      const aberta = estado.nivel >= r.nivel, aqui = estado.regiao === r.id;
      return `<button data-r="${r.id}" class="lugar${aqui ? ' aqui' : ''}${aberta ? '' : ' fechado'}"><i style="background-image:url(${FOTO[r.id]})"></i>${aqui ? '<em>Você está aqui</em>' : ''}${aberta ? '' : placa('cadeado', 52)}<span class="nome"><b>${r.nome}</b><span>${aberta ? `${n} de ${lista.length} peixes` : `Abre no nível ${r.nivel}`}</span></span></button>`;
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
  const DICAS = ['Água escura é funda: ali mora peixe grande.', 'Cada peixe tem hora certa para morder. Veja na ficha dele.', 'Onde a água borbulha tem cardume.', 'Peixe cansado vem mais fácil. Deixe ele correr.', 'Quem tem pressa come lambari.', 'Óculos polarizado corta o reflexo e mostra o que nada por baixo.', 'Em dia de festa o rio inteiro se enfeita. Fique de olho no calendário.', 'Sombra grande, peixe grande. Lance perto, não em cima.', 'Linha frouxa solta o anzol.', 'Solte a linha quando o botão ficar vermelho.', 'Toques na isca chamam o peixe.', 'A água distante também vale: o pescador anda até lá.'];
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
    abrir('Ajustes', ...telas.atalhoConta(),
      grupo('Pescaria',
        chave('folha', 'Pesca assistida', 'assistida'), el('p', 'linha nota', 'Linha mais forte e mais tempo para reagir. Nenhum peixe fica de fora.'),
        escolha('Luz do dia', [['auto', 'Do relógio'], ['dia', 'Dia'], ['noite', 'Noite']], estado.luz || 'auto', (id) => { estado.luz = id; acoes.mudou(); abrirAjustes(); }), chave('mapa', 'Mapinha no canto', 'minimapa')),
      grupo('Som e vibração', chave('som', 'Sons', 'som'), volume('Efeitos', 'volEfeitos'), volume('Natureza e música', 'volAmbiente'), chave('vibrar', 'Vibração', 'vibracao')),
      grupo('Avisos no celular', porta('sino', 'Notificações', estado.avisos.ligado ? `${TIPOS.filter(([id]) => estado.avisos[id]).length} de ${TIPOS.length} ligadas` : 'Desligadas', abrirAvisos)),
      grupo('Mais',
        porta('ajuda', 'Como jogar', 'Lançar, fisgar, brigar e explorar', () => abrirGuia()),
        porta('missoes', 'Relatório de problemas', 'Copie e envie quando algo der errado', abrirRegistro),
        porta('lixo', 'Começar do zero', 'Apaga álbum, moedas e nível', confirmarZero, true)),
      el('p', 'detalhe centro', `Fisguei ${VERSAO}`));
  }
  const voltarAjustes = () => { const b = html('button', 'menor', `${icone('voltar', 16)}Ajustes`); b.style.margin = '14px auto 0'; b.onclick = () => { som.toque(); abrirAjustes(); }; return b; };
  // ----- avisos no celular: poucos, escolhidos um a um -----
  async function ligarAvisos(v) {
    if (v) { const r = await perguntar(true); if (r === 'nao') { estado.avisos.ligado = false; acoes.mudou(); return abrirAvisos(true); } }
    estado.avisos.ligado = v; acoes.mudou(); marcar(estado); abrirAvisos();
  }
  function abrirAvisos(recusado = false) {
    const liga = (titulo, texto, valor, fn, apagada) => { const l = html('div', 'linha' + (apagada ? ' apagada' : ''), `<b>${titulo}${texto ? `<small>${texto}</small>` : ''}</b>`), b = el('button', 'chave' + (valor ? ' ligada' : '')); b.setAttribute('role', 'switch'); b.setAttribute('aria-label', titulo); b.setAttribute('aria-checked', !!valor); b.disabled = !!apagada; b.onclick = () => { som.toque(); fn(!valor); }; l.append(b); return l; };
    const A = estado.avisos, partes = [grupo('Geral', liga('Receber avisos', '', A.ligado, ligarAvisos)), grupo('Quais', ...TIPOS.map(([id, nome, texto]) => liga(nome, texto, A[id], (v) => { A[id] = v; acoes.mudou(); marcar(estado); abrirAvisos(); }, !A.ligado))), el('p', 'detalhe centro', 'No máximo um por dia, só entre 9h e 20h. Se você já jogou no dia, nenhum.')];
    if (recusado) { const b = html('button', 'principal', 'Abrir os Ajustes do iPhone'); b.onclick = () => { som.toque(); abrirAjustesDoIphone(); }; partes.unshift(el('p', 'detalhe centro', 'As notificações do Fisguei estão bloqueadas no iPhone. Libere por lá e volte aqui.'), b); }
    abrir('Notificações', ...partes, voltarAjustes());
    if (A.ligado && !recusado) perguntar(false).then((r) => { if (r === 'nao' && folha.querySelector('h2')?.textContent === 'Notificações') abrirAvisos(true); });
  }
  /** Convite único, depois do primeiro brinde ou no segundo dia. Só quem aceita vê a pergunta do iPhone. */
  function convite() {
    if (estado.avisos.convidado) return; estado.avisos.convidado = true; acoes.mudou();
    const c = el('div', 'centro convite'), sim = el('button', 'principal', 'Pode me chamar'), nao = el('button', 'secundario', 'Agora não');
    sim.onclick = async () => { som.toque(); const r = await perguntar(true); estado.avisos.ligado = r !== 'nao'; acoes.mudou(); marcar(estado); fechar(); }; nao.onclick = () => { som.toque(); fechar(); };
    c.append(html('div', 'selo', icone('sino', 40)), el('h2', null, 'Quer que o rio te chame?'), el('p', null, 'Um lembrete do brinde, a hora de um peixe que falta no álbum, o começo de uma festa. No máximo um por dia, e você escolhe quais nos Ajustes.'), sim, nao);
    abrir('Avisos', c);
  }
  function confirmarZero() {
    const b = el('button', 'principal', 'Apagar tudo'), n = el('button', 'secundario', 'Manter meu progresso');
    b.onclick = () => { som.toque(); acoes.zerar(); }; n.onclick = () => { som.toque(); abrirAjustes(); };
    const c = el('div', 'centro'); c.append(el('h2', null, 'Apagar todo o progresso?'), el('p', null, `Você perderá o nível ${estado.nivel}, ${Object.keys(estado.album).length} espécies do álbum e ${estado.moedas} moedas. ${acoes.nuvem?.disponivel() ? 'Vale para todos os seus aparelhos. ' : ''}Esta ação não pode ser desfeita.`), b, n);
    abrir('Começar do zero', c);
  }
  const GUIA = {
    lancar: ['Lançar', [['anzol', 'Toque na água', 'A linha cai ali. Água escura é funda: peixe maior e mais arisco.'], ['peixe', 'Mire nas sombras', 'As sombras na água são peixes de verdade. Lance perto e a mordida é certa; em cima, ele se assusta. Sombra grande, peixe grande.'], ['anzol', 'Lançamento perfeito', 'Toque na água, arraste até o ponto e solte quando os círculos se encontrarem: peixe raro aparece mais. Para desistir, solte no chão.'], ['peixe', 'Cardume', 'Onde a água borbulha há mais peixe raro, e ele morde mais rápido.']]],
    fisgar: ['Fisgar', [['peixe', 'Espere o !', 'Beliscada é só aviso. Quando a boia sumir, aperte FISGAR antes do anel acabar.'], ['boia', 'Dar toque', 'Mexe a isca e pode convencer um peixe indeciso.'], ['iscas', 'Isca certa', 'Cada peixe tem uma isca preferida, que aparece na ficha dele no álbum.'], ['iscas', 'Nem sempre vem peixe', 'Longe das sombras, a isca pode voltar vazia, ou trazer um achado. O arremesso seguinte sempre rende.'], ['ajuda', 'Horários', 'Cada peixe morde mais em certas horas do relógio. A ficha do álbum mostra quando.']]],
    brigar: ['Brigar', [['molinete', 'Segure para puxar', 'Quando o botão ficar vermelho, solte. O anel mostra a linha esticando.'], ['peixe', 'Não deixe a linha frouxa', 'Se você deixar de puxar, o anzol escorrega e ele escapa.'], ['raio', 'Raso perdoa, fundo não', 'No raso a linha escorrega duas vezes antes de arrebentar. No fundo arrebenta logo, mas paga 25% a mais.'], ['raio', 'Canse o peixe', 'Arraste o dedo no botão para o lado contrário ao que ele corre.'], ['peixe', 'Cada peixe, um truque', 'Saltou: solte. Cabeçadas: segure firme. Travou no fundo: dê toques. Correu para a galhada: arraste para o outro lado. Acertar cansa o peixe.'], ['trofeu', 'Lendários', 'Brigam em três etapas e mudam de jeito a cada uma.'], ['folha', 'Pesca assistida', 'Nos Ajustes: linha mais forte e mais tempo para reagir.']]],
    explorar: ['Explorar', [['mapa', 'Andar', 'Toque no chão e o pescador vai até lá. Tocar numa água distante faz ele ir até a margem e lançar.'], ['mapa', 'Olhar em volta', 'Arraste a partir do chão, ou com dois dedos, para ver o mapa. Afaste ou junte os dedos para aproximar.'], ['mapa', 'Mapinha', 'Arraste para espiar em volta. Toque para abrir o mapa inteiro e ir a qualquer lugar.'], ['loja', 'Armazém', 'Toque na casa e ele vai até lá. No balcão há oferta do dia que o botão Loja não mostra.'], ['chuva', 'Tempo', 'Na chuva eles mordem mais rápido e saem os de couro. Na neblina, peixe grande perde o medo.'], ['estrela', 'Festas', 'Natal, Carnaval, Páscoa, São João e outras chegam sozinhas pela data do aparelho, com enfeite no mapa e um chapéu que só sai nelas.']]],
  };
  function abrirGuia(qual = 'lancar') {
    abrir('Como jogar', abas(Object.entries(GUIA).map(([id, g]) => [id, g[0]]), qual, abrirGuia), ...GUIA[qual][1].map(([ic, titulo, texto]) => item({ icone: ic, titulo, texto })), voltarAjustes());
  }

  function abrirRegistro() {
    const tudo = `Fisguei ${VERSAO} | ${navigator.userAgent}\ntela ${innerWidth}x${innerHeight} @${devicePixelRatio}\nprogresso ${JSON.stringify({ ...estado, album: Object.keys(estado.album).length })}\n\n${textoRegistro()}`;
    const b = el('button', 'principal', 'Copiar relatório');
    b.onclick = () => { copiar(tudo); som.toque(); b.textContent = 'Copiado! Agora cole na conversa'; };
    abrir('Relatório', b, el('pre', 'registro', tudo), voltarAjustes());
  }

  const kit = { $, el, html, kg, icone, placa, moedaTxt, estado, acoes, abrir, palco, fechar, abas, item, topo, som, vibrar, folha, janela, mostrar, falar, ver, livre, FOTO, grupo, porta, voltarAjustes, comecar: () => comecar(),
    /** Desenha a foto quando houver folga, uma por quadro: abrir a tela não espera por elas. */
    figura(fn, cls = '') { const i = el('img', cls); i.alt = ''; fila.push([i, fn]); if (fila.length === 1) requestAnimationFrame(revelar); return i; } };
  const fila = []; function revelar() { const t0 = performance.now(); while (fila.length && performance.now() - t0 < 7) { const [i, fn] = fila.shift(); try { i.src = fn(); } catch (e) { anotar('foto falhou:', String(e)); } } if (fila.length) requestAnimationFrame(revelar); }
  const telas = {}; Object.assign(telas, telasDoAlbum(kit, telas), telasDaLoja(kit, telas), telasDoDiario(kit, telas), telaDaCaptura(kit, telas), telasDaConta(kit, telas)); telas.regioes = abrirRegioes; telas.convite = convite;

  // ----- menu fixo -----
  const MENU = [['missoes', 'Diário', () => telas.diario(), 'missoes', 50], ['camisa', 'Visual', () => telas.visual(), 'visual', 50], ['loja', 'Loja', () => telas.loja(), 'loja', 50], ['album', 'Álbum', () => telas.album(), 'album', 62], ['mapa', 'Mapa', abrirRegioes, 'mapa', 62]];
  $('#menu').prepend(...MENU.map(([ic, nome, fn, id, tam], n) => {
    const b = html('button', null, `${placa(ic, tam, n)}<span>${nome}</span>`); b.dataset.menu = id;
    b.onclick = () => { som.toque(); fn(); };
    return b;
  }));
  const btIsca = html('button', null, `${placa('iscas', 62, 1)}<span>Iscas</span>`); btIsca.dataset.menu = 'isca';
  btIsca.onclick = () => { som.toque(); $('#iscas').classList.toggle('fora'); };
  $('#menu').append(btIsca);
  $('#btAchar').innerHTML = placa('lupa', 46, 1); $('#btAchar').onclick = () => { som.toque(); acoes.acharPescador(); };
  $('#btRecolhe').onclick = () => { som.toque(); acoes.desistir(); };
  $('#nivelAnel').onclick = () => { som.toque(); telas.perfil(); };
  let canto = null; const montarCanto = () => acoes.mapinha($('#cantinho'), { escala: 3.1, volta: 1.6, toque: () => { som.toque(); abrirMapa(); } });
  $('#btRegiao').onclick = () => { som.toque(); abrirMapa(); };
  $('#btAjustes').innerHTML = placa('ajustes', 40, 2);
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
    const c = $('#capa'), novo = !estado.total && estado.nivel === 1, jogar = html('button', 'jogar', `<b>${novo ? 'Começar' : 'Pescar'}</b>`), partes = []; jogar.onclick = comecar;
    if (novo) partes.push(el('p', null, 'Um rio, uma vara de bambu e 60 peixes para encontrar.'));
    else {
      const r = REGIOES.find((x) => x.id === estado.regiao), ev = acoes.evento(), T = estado.torneio, q = acoes.diario.pendentes(), card = el('div', 'cartaoCapa'), quem = el('div', 'quem');
      quem.append(telas.quadroDele(), html('div', '', `<b></b><span>${r.nome}</span><div class="trilho"><i style="width:${(100 * estado.xp) / xpNecessario(estado.nivel)}%"></i></div>`)); quem.querySelector('b').textContent = estado.nome || telas.titulo(); const s_ = telas.selo(); if (s_) quem.lastElementChild.append(s_);
      const nova = (ic, t) => `<div>${icone(ic, 22)}<b>${t}</b></div>`;
      card.append(quem, html('div', 'novas', nova('album', `${Object.keys(estado.album).length} de ${PEIXES.length} peixes`) + (acoes.diario.temBrinde() ? nova('carimbo', 'Brinde esperando') : q.hoje + q.conquistas ? nova('moeda', `${q.hoje + q.conquistas} ${q.hoje + q.conquistas === 1 ? 'prêmio' : 'prêmios'} a receber`) : nova('trofeu', T.lugar ? `${T.lugar}º no torneio` : 'Torneio aberto')) + nova('estrela', ev.nome)));
      partes.push(card);
    }
    if (!telas.entrada()) c.replaceChildren(...partes, jogar);
    const s = html('button', 'somCapa' + (estado.som ? '' : ' mudo'), icone('som', 22)); s.setAttribute('aria-label', 'Som'); s.onclick = () => { estado.som = !estado.som; acoes.mudou(); s.classList.toggle('mudo', !estado.som); som.toque(); };
    $('#abertura').append(s, el('span', 'versao', VERSAO));
  }
  queueMicrotask(capa);
  function comecar() {
    const a = $('#abertura');
    if (a.classList.contains('saindo')) return;
    a.classList.add('saindo'); document.body.classList.remove('abrindo');
    setTimeout(() => { a.hidden = true; }, 620);
    acoes.comecar(); acoes.mudou(); som.toque(); vibrar('leve'); livre();
  }
  document.body.classList.add('abrindo');
  let lutaAntes = '', cantoVisivel = false; const recados = [];
  function proximaFaixa() {
    const f = $('#faixa'), p = recados[0]; if (!p) return;
    f.innerHTML = `${icone(p.titulo === 'Conquista' ? 'medalha' : 'certo', 26)}<div><b>${p.titulo}</b><span>${p.texto}</span></div>`; f.classList.remove('fora'); som.moeda(); topo();
    setTimeout(() => { f.classList.add('fora'); setTimeout(() => { recados.shift(); proximaFaixa(); }, 380); }, 2600);
  }
  const anel = (k, cor) => { const p = $('#prazo').style; p.strokeDashoffset = 289 * (1 - k); p.stroke = cor; };

  return {
    livre,
    fecharIscas,
    /** O pescador saiu da tela: mostra o atalho para voltar a ele. */
    longeDele(v) { $('#btAchar').classList.toggle('fora', !v); },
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
    briga(etapas = 0) { mostrar('#luta'); falar(''); $('#etapas').innerHTML = '<i></i>'.repeat(etapas); $('#etapas').hidden = !etapas; botao.classList.remove('segurando', 'solte', 'correndo', 'puxe', 'toques', 'firme', 'praEsquerda', 'praDireita'); lutaAntes = ''; },
    /** Um só medidor: o anel do botão é a linha esticando. O número é a distância do peixe. */
    /** Lendário: acende a etapa e conta o que ele fez. */
    etapa(n, texto) { [...$('#etapas').children].forEach((q, i) => { q.className = i < n ? 'foi' : i === n ? 'agora' : ''; }); falar(texto, false, 2.6); },
    luta(t, metros, como, toques) {
      if (toques && como === lutaAntes) $('#dica').textContent = `Travou! Toques: ${toques[0]} de ${toques[1]}`;
      anel(Math.min(1, t), t > 0.78 ? '#e5402d' : t > 0.5 ? '#f2a52e' : '#6cc04a');
      const m = `${metros} m`;
      if ($('#metros').textContent !== m) $('#metros').textContent = m;
      if (como === lutaAntes) return;
      lutaAntes = como;
      const solte = como === 'puxando' || como === 'esticada' || como === 'pulou', vira = como === 'esquerda' || como === 'direita', toca = como === 'travou';
      $('#dica').textContent = { calma: 'Segure para puxar', aviso: 'Ele vai puxar...', puxando: 'Solte!', correndo: 'Deixe ele correr...', esticada: 'Linha no limite, solte!', cansado: 'Ele cansou, puxe!', soltando: 'Linha frouxa, puxe!', tomou: 'Ele tomou linha!',
        vaiSaltar: 'Vai saltar...', vaiSacudir: 'Vai sacudir a cabeça...', vaiDescer: 'Está descendo...', vaiEnroscar: 'Correu para a galhada...',
        pulou: 'Saltou! Solte!', noAr: 'Isso, deixe ele no ar', firme: 'Cabeçadas! Segure firme', travou: 'Travou! Dê toques', esquerda: 'Arraste para a esquerda', direita: 'Arraste para a direita',
        boa: 'Boa! Ele cansou um pouco', errou_salta: 'A linha sofreu no salto', errou_cabeceia: 'O anzol afrouxou', errou_trava: 'Ele descansou no fundo', errou_enrosca: 'Raspou na galhada!' }[como];
      $('#luta').classList.toggle('perigo', solte || como === 'soltando' || vira || toca || como === 'firme');
      botao.classList.toggle('toques', toca); botao.classList.toggle('firme', como === 'firme'); botao.classList.toggle('praEsquerda', como === 'esquerda'); botao.classList.toggle('praDireita', como === 'direita');
      botao.classList.toggle('puxe', como === 'soltando');
      botao.classList.toggle('solte', solte);
      botao.classList.toggle('correndo', como === 'correndo' || como === 'noAr');
      botao.querySelector('b').textContent = solte ? 'Solte' : como === 'soltando' ? 'Puxe!' : como === 'correndo' || como === 'noAr' ? 'Espere' : toca ? 'Toques!' : vira ? 'Arraste' : como === 'firme' ? 'Firme!' : 'Segure';
    },
    convite, contaMudou: telas.contaMudou,
    /** Primeiros quadros desenhados: a tela de carregar dá lugar à capa. */
    pronto() { $('#abertura').classList.remove('carregando'); },
    /** A água sobe e cobre a tela, o barco leva até a região enquanto ela é montada, e a água segue subindo. */
    viagem(id, trocar) {
      const v = $('#viagem'), r = REGIOES.find((x) => x.id === id), lista = PEIXES.filter((p) => p.regiao === id), n = lista.filter((p) => estado.album[p.id]).length;
      if (!v.hidden) return;
      const dica = DICAS[Math.floor(Math.random() * DICAS.length)];
      v.querySelector('.cartao').innerHTML = `<div class="postal"><img src="${FOTO[id]}" alt=""></div><h2>${r.nome}</h2><p>${n} de ${lista.length} peixes no álbum</p><div class="rota"><i></i>${BARCO}</div><small>${dica}</small>`;
      v.querySelector('.mar').innerHTML = `<div class="nada"><b><img src="nado-${NADO[id]}.webp" alt=""></b></div><i class="bolha"></i><i class="bolha"></i><i class="bolha"></i>`;
      v.className = ''; v.hidden = false; som.agua();
      const inicio = performance.now();
      setTimeout(() => { // já coberta: monta a região sem ninguém ver a tela parar
        janela.hidden = true; janela.classList.remove('saindo'); trocar();
        setTimeout(() => { v.classList.add('saindo'); som.arremesso(); setTimeout(() => { v.hidden = true; }, 720); }, Math.max(500, 2300 - (performance.now() - inicio)));
      }, 760);
    },
    captura: telas.captura, brindes: telas.brindes, loja: (balcao) => telas.loja('tralha', balcao),
    /** Recados curtos no alto: missão cumprida, conquista. Um de cada vez. */
    faixa(lista) { for (const p of lista) recados.push(p); if (recados.length === lista.length) proximaFaixa(); },
    /** Mapinha redondo no canto: aparece com a linha fora da água e segue a cada quadro. */
    cantinho(v) { const c = $('#cantinho'), sim = v && estado.minimapa && janela.hidden; cantoVisivel = sim; if (c.classList.contains('fora') === sim) c.classList.toggle('fora', !sim); },
    mapear(dt) { if (cantoVisivel) (canto ||= montarCanto()).seguir(dt); },
  };
}
