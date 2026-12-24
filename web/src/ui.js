import { PEIXES, REGIOES, RARIDADE, COR_RARIDADE, desenharPeixe } from './peixes.js';
import { VARAS, ISCAS, xpNecessario, peixeDoDia } from './regras.js';
import { som } from './sistema.js';

const $ = (s) => document.querySelector(s);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const figura = (peixe, w, opc) => { const c = el('canvas'); c.width = w; c.height = Math.round(w * 0.56); desenharPeixe(c, peixe, opc); return c; };
const kg = (v) => (v < 1 ? `${Math.round(v * 1000)} g` : `${v.toFixed(1).replace('.', ',')} kg`);

export function criarUI(estado, acoes) {
  const painel = $('#painel'), janela = $('#janela'), folha = $('#folha'), aviso = $('#aviso');

  function topo() {
    $('#nivel').textContent = estado.nivel;
    $('#xpTxt').textContent = `${estado.xp} / ${xpNecessario(estado.nivel)}`;
    $('#xpBarra').style.width = `${(100 * estado.xp) / xpNecessario(estado.nivel)}%`;
    $('#moedas').textContent = estado.moedas;
    const prontas = estado.missoes?.lista.some((m) => m.feito >= m.total && !m.pago);
    $('#btMissoes').classList.toggle('alerta', !!prontas);
  }
  const mostrar = (id) => { for (const n of ['#pLivre', '#pBriga']) $(n).hidden = n !== id; painel.hidden = !id; };
  const falar = (txt, forte) => { aviso.textContent = txt || ''; aviso.hidden = !txt; aviso.classList.toggle('forte', !!forte); };

  function livre(msg) {
    topo(); mostrar('#pLivre');
    $('#btAlbum').textContent = `📖 ${Object.keys(estado.album).length}/${PEIXES.length}`;
    $('#btRegiao').textContent = `🗺️ ${REGIOES.find((r) => r.id === estado.regiao).nome}`;
    const dia = peixeDoDia(estado.nivel, estado.regiao);
    $('#doDia').replaceChildren(figura(dia, 150, { silhueta: !estado.album[dia.id] }), el('div', null, ''));
    $('#doDia').lastChild.append(el('b', null, `Peixe do dia: ${dia.nome}`), el('span', null, 'Vale o dobro de moedas'));
    const iscas = $('#iscas');
    iscas.replaceChildren(...Object.entries(ISCAS).map(([id, i]) => {
      const qtd = id === 'minhoca' ? '∞' : estado.iscas[id];
      const b = el('button', 'isca' + (estado.isca === id ? ' sel' : ''), `${i.nome} · ${qtd}`);
      b.onclick = () => {
        som.toque();
        if (id !== 'minhoca' && !estado.iscas[id]) return abrirLoja();
        estado.isca = id; acoes.mudou(); livre();
      };
      return b;
    }));
    falar(msg || (estado.total ? '' : 'Toque na água para arremessar'));
  }

  // ----- janelas -----
  function abrir(titulo, ...corpo) {
    const cab = el('header'); const x = el('button', 'fechar', '✕');
    x.onclick = () => { som.toque(); fechar(); };
    cab.append(el('h2', null, titulo), x);
    folha.replaceChildren(cab, ...corpo); janela.hidden = false; folha.scrollTop = 0;
  }
  function fechar() { janela.hidden = true; livre(); }

  function abrirMapa() {
    abrir('Regiões', ...REGIOES.map((r) => {
      const lista = PEIXES.filter((p) => p.regiao === r.id), n = lista.filter((p) => estado.album[p.id]).length;
      const aberta = estado.nivel >= r.nivel, aqui = estado.regiao === r.id;
      return item(r.nome, aberta ? `${n}/${lista.length} peixes · completar vale ${r.premio} moedas` : `Abre no nível ${r.nivel}`,
        aqui ? 'Aqui' : aberta ? 'Ir' : '🔒', aberta && !aqui, () => { janela.hidden = true; acoes.viajar(r.id); });
    }));
  }
  function ficha(p) {
    const reg = estado.album[p.id];
    const b = el('button', 'menor', 'Voltar'); b.onclick = () => { som.toque(); abrirAlbum(p.regiao); };
    const c = el('div', 'captura');
    const s = el('i', null, RARIDADE[p.raridade]); s.style.background = COR_RARIDADE[p.raridade];
    const luta = { calmo: 'Briga calma', arisco: 'Arisco: vários puxões curtos', pesado: 'Pesado: puxões longos', saltador: 'Salta fora da água' }[p.estilo];
    c.append(s, figura(p, 640, { silhueta: !reg, dourado: reg?.dourado }), el('h2', null, reg ? p.nome : '???'),
      el('p', null, reg ? p.dica : 'Pesque para descobrir a história deste peixe.'),
      el('p', 'detalhe', `${p.zona === 'fundo' ? 'Água funda' : p.zona === 'raso' ? 'Água rasa' : 'Qualquer água'}${p.noturno ? ' · mais comum à noite' : ''} · ${luta}`),
      el('p', 'detalhe', reg ? `Recorde ${kg(reg.recorde)} · pescado ${reg.qtd}x` : p.nivel > estado.nivel ? `Aparece no nível ${p.nivel}` : 'Já pode aparecer'), b);
    abrir('Ficha', c);
  }
  function abrirAlbum(regiao = estado.regiao) {
    const abas = el('div', 'linha abas');
    for (const r of REGIOES) {
      const b = el('button', r.id === regiao ? 'sel' : '', r.nome.replace(' da Fazenda', ''));
      b.onclick = () => { som.toque(); abrirAlbum(r.id); };
      abas.append(b);
    }
    const grade = el('div', 'grade');
    for (const p of PEIXES.filter((x) => x.regiao === regiao)) {
      const reg = estado.album[p.id];
      const c = el('button', 'carta' + (reg ? '' : ' falta') + (reg?.dourado ? ' ouro' : ''));
      c.append(figura(p, 300, { silhueta: !reg, dourado: reg?.dourado }),
        el('b', null, reg ? p.nome : '???'),
        el('small', null, reg ? `Recorde ${kg(reg.recorde)} · ${reg.qtd}x` : p.nivel > estado.nivel ? `🔒 nível ${p.nivel}` : p.zona === 'fundo' ? 'Água funda' : p.zona === 'raso' ? 'Água rasa' : 'Qualquer água'));
      const r = el('i', null, RARIDADE[p.raridade]); r.style.color = COR_RARIDADE[p.raridade]; c.append(r);
      c.onclick = () => { som.toque(); ficha(p); };
      grade.append(c);
    }
    abrir(`Álbum ${Object.keys(estado.album).length}/${PEIXES.length}`, abas, grade);
  }
  function item(titulo, texto, rotulo, ativo, fn) {
    const l = el('div', 'item'), t = el('div'), b = el('button', 'menor', rotulo);
    t.append(el('b', null, titulo), el('span', null, texto));
    b.disabled = !ativo; b.onclick = () => { som.toque(); fn(); };
    l.append(t, b); return l;
  }
  function abrirLoja() {
    const linhas = [el('p', 'saldo', `Você tem ${estado.moedas} moedas`), el('h3', null, 'Varas')];
    VARAS.forEach((v, i) => {
      const tem = estado.varas.includes(i), usando = estado.vara === i;
      linhas.push(item(v.nome, v.texto, usando ? 'Em uso' : tem ? 'Usar' : `${v.preco} 🪙`, !usando && (tem || estado.moedas >= v.preco), () => {
        if (!tem) { estado.moedas -= v.preco; estado.varas.push(i); }
        estado.vara = i; acoes.mudou(); abrirLoja(); topo();
      }));
    });
    linhas.push(el('h3', null, 'Iscas'));
    for (const id of ['massa', 'especial']) {
      const i = ISCAS[id];
      linhas.push(item(`${i.nome} (${i.pacote})`, `${i.texto} Você tem ${estado.iscas[id]}.`, `${i.preco} 🪙`, estado.moedas >= i.preco, () => {
        estado.moedas -= i.preco; estado.iscas[id] += i.pacote; estado.isca = id; acoes.mudou(); abrirLoja(); topo();
      }));
    }
    abrir('Loja', ...linhas);
  }
  function abrirMissoes() {
    abrir('Missões de hoje', ...estado.missoes.lista.map((m) => item(m.texto, `${m.feito}/${m.total} · prêmio ${m.premio} moedas`,
      m.pago ? 'Recebido' : 'Receber', m.feito >= m.total && !m.pago, () => {
        m.pago = true; estado.moedas += m.premio; acoes.mudou(); abrirMissoes(); topo(); som.pegou();
      })));
  }

  $('#btRegiao').onclick = () => { som.toque(); abrirMapa(); };
  $('#btAlbum').onclick = () => { som.toque(); abrirAlbum(); };
  $('#btLoja').onclick = () => { som.toque(); abrirLoja(); };
  $('#btMissoes').onclick = () => { som.toque(); abrirMissoes(); };
  const btSom = $('#btSom');
  const pintarSom = () => { btSom.textContent = estado.som ? '🔊' : '🔇'; };
  btSom.onclick = () => { estado.som = !estado.som; acoes.mudou(); pintarSom(); };
  pintarSom();
  $('#btJogar').onclick = () => acoes.jogar();
  const rec = $('#btRecolher');
  rec.addEventListener('pointerdown', (e) => { e.preventDefault(); acoes.segurar(true); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) rec.addEventListener(ev, () => acoes.segurar(false));

  return {
    livre,
    pescando(msg) { mostrar(null); falar(msg); },
    fisgada() { falar('FISGOU! Toque agora!', true); },
    briga() { mostrar('#pBriga'); falar(''); },
    medidores(t, p, puxando) {
      const bt = $('#tensao');
      bt.style.width = `${Math.min(100, t * 100)}%`;
      bt.style.background = t > 0.75 ? '#e5533d' : t > 0.5 ? '#f0a82e' : '#5fae52';
      $('#progresso').style.width = `${Math.max(0, Math.min(100, p * 100))}%`;
      $('#dica').textContent = puxando ? 'Ele puxou! Solte um pouco' : t > 0.75 ? 'Linha esticada!' : 'Segure para recolher';
      $('#dica').classList.toggle('perigo', puxando || t > 0.75);
    },
    captura(r) {
      mostrar(null); falar(''); topo();
      const c = el('div', 'captura' + (r.dourado ? ' ouro' : ''));
      const selo = r.dourado ? '✨ DOURADO ✨' : r.novo ? 'Novo no álbum!' : r.recorde ? 'Novo recorde!' : RARIDADE[r.peixe.raridade];
      const s = el('i', null, selo); s.style.background = r.dourado ? '#d99a0b' : COR_RARIDADE[r.peixe.raridade];
      c.append(s, figura(r.peixe, 640, { dourado: r.dourado }), el('h2', null, r.peixe.nome), el('p', 'peso', kg(r.peso)),
        el('p', null, `+${r.moedas} moedas${r.doDia ? ' (peixe do dia)' : ''} · +${r.xp} XP`));
      if (r.subiu) {
        const novos = PEIXES.filter((p) => p.nivel === r.subiu && !r.novaRegiao).map((p) => p.nome);
        c.append(el('p', 'subiu', `Nível ${r.subiu}!${novos.length ? ` Liberado: ${novos.join(', ')}` : ''}`));
      }
      if (r.novaRegiao) c.append(el('p', 'subiu', `Nova região aberta: ${r.novaRegiao.nome}`));
      if (r.regiaoCompleta) c.append(el('p', 'subiu', `${r.regiaoCompleta.nome} completa! +${r.regiaoCompleta.premio} moedas`));
      const b = el('button', 'grande', 'Continuar');
      b.onclick = () => { som.toque(); janela.hidden = true; acoes.continuar(); };
      c.append(b);
      folha.replaceChildren(c); janela.hidden = false;
    },
  };
}
