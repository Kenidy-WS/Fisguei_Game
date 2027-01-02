// Correio (presentes à espera e notícias do jogo) e "Falta neste mapa".
import './correio.css';
import { emPalavras } from './nuvem-presentes.js';
import { peixeDoDia, eventoDeHoje, iscaDe, ISCAS } from './regras.js';
import { REGIOES, textoHora, naHora, doMapa, pegouEm } from './peixes.js';
import { horaCerta } from './relogio.js';
import { salvar } from './sistema.js';

/** A mais nova primeiro. Só o que o jogador percebe. */
export const NOVIDADES = [
  ['0.30.2', [
    'Mapas abrem um pouco mais rápido e usam menos memória do aparelho. A aparência continua a mesma.',
  ]],
  ['0.30.1', [
    'Telas com peixes, varas e roupas abrem mais rápido: as imagens ficam guardadas no aparelho. Na primeira vez depois da atualização elas ainda são preparadas.',
  ]],
  // o terceiro item mostra os peixes novos do mapa atual (em sombra até serem pegos)
  ['0.30.0', [
    '30 peixes novos, 6 em cada mapa. Eles mordem só nos pontos de pesca.',
    'Pontos de pesca: plantas, galhadas, poços, pedras e mangue brilham na água. Toque no mapa do canto para ver onde ficam.',
    'O cardume agora aparece na água e muda de lugar.',
    'Encomendas: aceite um pedido no balcão do armazém ou no Diário. Os peixes pedidos vão para o samburá no píer. Venda no balcão.',
    'Entregue a encomenda da semana e ganhe a moldura Armazém.',
    'O álbum de cada mapa marca os peixes pescados nele.',
    'Píer, ponte e luminárias com mais detalhes.',
    'Troca de mapa mais rápida.',
    'A linha recolhe só até a ponta da vara.',
  ], 'pontos'],
  ['0.29.4', ['Correio: presentes e notícias num só lugar.', 'Toque em "peixes", no alto, para ver o que falta no mapa.', 'Na cadeirinha, a mochila fica pendurada no encosto.']],
  ['0.29.3', ['Escolha entre Pescador e Pescadora no começo.', 'Peixes do viveiro sem piscar.', 'Tela da captura mais organizada.', 'Seu ID aparece no perfil.']],
  ['0.29.2', ['A isca contorna o barranco ao ser recolhida.', 'Tocar fora de uma janela não faz o pescador andar.']],
];
const numero = (v) => v.split('.').reduce((n, p) => n * 1000 + Number(p), 0);
const nova = (v, lida) => (lida ? numero(v) > numero(lida) : v === NOVIDADES[0][0]);
const ZONA = { raso: 'Raso', fundo: 'Fundo' };

export function telasDoCorreio(kit, telas) {
  const { $, el, html, icone, estado, acoes, abrir, abas, som, vibrar, figura } = kit, P = () => acoes.nuvem?.presentes;
  const tem = () => !!acoes.nuvem?.disponivel() && !telas.semConta() && !!P();
  const esperando = () => (tem() ? P().lista() : []);
  const naoLidas = () => NOVIDADES.filter(([v]) => nova(v, estado.lidas)).length;
  const aberto = () => !$('#janela').hidden && $('#folha h2')?.textContent === 'Correio';
  let aba = 'presentes', lidaAntes = null;

  function pintarCorreio() {
    const b = $('#menu [data-menu=correio]'); if (!b) return;
    const n = esperando().length + naoLidas(); let m = b.querySelector('em');
    if (!n) return m?.remove(); if (!m) b.append(m = el('em')); m.textContent = n;
  }
  const cartao = (ic, titulo, texto, extra) => {
    const l = html(extra ? 'div' : 'button', 'cartaCorreio', `<i class="selo">${icone(ic, 26)}</i>`), m = el('div', 'meio');
    m.append(el('b', null, titulo), el('span', null, texto)); l.append(m); if (extra) l.append(extra); return l;
  };
  const toque = (no, fn) => { no.onclick = () => { som.toque(); fn(); }; return no; };

  function presentes(recado) {
    const lista = esperando(), partes = [];
    if (recado) { const r = el('p', 'recadoCorreio', recado); r.setAttribute('role', 'status'); partes.push(r); }
    const pegar = async (ids, botao) => {
      botao.disabled = true; const ganhos = []; let falhou = false;
      for (const id of ids) { const r = await P().receber(id); if (r.ok) ganhos.push(...emPalavras(r.presente.premio)); else falhou = true; }
      if (ganhos.length) { som.pegou(); vibrar('forte'); }
      pintarCorreio(); if (aberto() && aba === 'presentes') correio('presentes', [ganhos.length ? `Recebido: ${ganhos.join(', ')}.` : '', falhou ? 'Não foi possível receber tudo. Tente novamente.' : ''].join(' ').trim());
    };
    for (const p of lista) {
      const b = toque(el('button', 'menor', 'Receber'), () => pegar([p.id], b)); b.setAttribute('aria-label', `Receber ${p.titulo}`);
      partes.push(cartao('presente', p.titulo, p.mensagem || emPalavras(p.premio).join(', '), b));
    }
    if (lista.length > 1) { const t = toque(el('button', 'principal', 'Receber tudo'), () => pegar(lista.map((p) => p.id), t)); partes.push(t); }
    if (!lista.length) partes.push(html('div', 'vazioCorreio', `${icone('correio', 54)}<p>Nenhum presente no momento.</p>`));
    const ja = Object.values(estado.presentes || {}).slice(-5).reverse();
    if (ja.length) partes.push(el('h3', null, 'Já recebidos'), ...ja.map((premio) => { const l = el('p', 'jaRecebido'); l.innerHTML = icone('certo', 16); l.append(emPalavras(premio).join(', ')); return l; }));
    partes.push(el('p', 'detalhe centro', 'Tem um código? Resgate em Ajustes.'));
    return partes;
  }
  function noticias() {
    const dia = peixeDoDia(estado.nivel, estado.regiao), ev = eventoDeHoje(), partes = [el('h3', null, 'Hoje')];
    const p = toque(html('button', 'cartaCorreio', ''), () => telas.ficha(dia, () => correio('noticias'))), m = el('div', 'meio');
    m.append(el('b', null, estado.album[dia.id] ? dia.nome : '???'), el('span', null, 'Peixe do dia: moedas em dobro')); const selo = el('i', `selo doDia${estado.album[dia.id] ? '' : ' segredo'}`); selo.append(figura(() => acoes.fotoPeixe(dia, { silhueta: !estado.album[dia.id], solto: true }))); p.append(selo, m);
    partes.push(p, toque(cartao('medalha', ev.nome, ev.texto), () => telas.diario('evento')), el('h3', null, 'Novidades do jogo'));
    for (const [v, itens, mostra] of NOVIDADES) {
      const c = el('div', 'novidade'), t = el('b', null, `Versão ${v}`), u = el('ul');
      if (nova(v, lidaAntes)) t.append(el('em', null, 'Nova'));
      for (const i of itens) u.append(el('li', null, i)); c.append(t, u); partes.push(c);
      if (mostra === 'pontos') {
        const r = el('div', 'novidadePeixes');
        for (const q of doMapa(estado.regiao).filter((x) => x.ponto)) { const tem = !!estado.album[q.id], f = el('i', `selo doDia${tem ? '' : ' segredo'}`); f.append(figura(() => acoes.fotoPeixe(q, { silhueta: !tem, solto: true }))); r.append(f); }
        c.append(el('small', null, 'Os novos deste mapa:'), r);
      }
    }
    return partes;
  }
  function correio(qual = aba, recado) {
    aba = qual;
    if (aba === 'noticias' && estado.lidas !== NOVIDADES[0][0]) { lidaAntes = estado.lidas; estado.lidas = NOVIDADES[0][0]; salvar(estado); }
    const t = abas([['presentes', 'Presentes'], ['noticias', 'Notícias']], aba, (q) => correio(q)); t.classList.add('comMarca');
    [esperando().length, naoLidas()].forEach((n, i) => { if (n) t.children[i].insertAdjacentHTML('beforeend', `<i>${Number(n)}</i>`); });
    abrir('Correio', t, ...(aba === 'presentes' ? presentes(recado) : noticias()));
    pintarCorreio();
  }
  function abrirCorreio() {
    lidaAntes = estado.lidas;
    correio(esperando().length || !naoLidas() ? 'presentes' : 'noticias');
    if (!tem()) return; const antes = String(esperando().map((p) => p.id));
    P().buscar(true).then(() => { pintarCorreio(); if (aberto() && String(esperando().map((p) => p.id)) !== antes) correio(); });
  }

  /** Os peixes deste mapa que ainda não estão no álbum: sombra, onde, quando e com que isca. O nome só aparece depois de pescar. */
  function falta() {
    const r = REGIOES.find((q) => q.id === estado.regiao), h = horaCerta(), lista = doMapa(r.id).filter((p) => !pegouEm(estado.album, p, r.id));
    const grade = el('div', 'grade faltaMapa');
    for (const p of lista) {
      const agora = p.nivel <= estado.nivel && naHora(p, h), c = el('div', `carta falta${agora ? ' agora' : ''}`);
      c.append(figura(() => acoes.fotoPeixe(p, { silhueta: true })), el('b', null, estado.album[p.id] ? p.nome : '???'), el('span', null, `${ZONA[p.zona] || 'Raso ou fundo'} · ${textoHora(p)}`), el('span', null, p.nivel > estado.nivel ? `Nível ${p.nivel}` : ISCAS[iscaDe(p)].nome));
      grade.append(c);
    }
    abrir('Falta neste mapa', el('p', 'detalhe centro', lista.length ? `${r.nome}: ${lista.length} para descobrir. Com contorno verde, dá para pegar agora.` : `Você já pegou todos os peixes de ${r.nome}.`), grade);
  }
  return { correio: abrirCorreio, faltaNoMapa: falta, pintarCorreio };
}
