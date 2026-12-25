import { PEIXES, REGIOES, RARIDADE, COR_RARIDADE, naHora, textoHora } from './peixes.js';
import { iscaDe, ISCAS, PORTE, porteDe, xpNecessario, MOLDURAS } from './regras.js';
import { totalMedalhas } from './progresso.js';
import { ISCA } from './desenhos.js';
import { ACHADOS } from './achados.js';
import { LENDAS } from './lendas.js';
import { horaCerta } from './relogio.js';
import { centimetros, tamanhoNaCena } from './peixe3d.js';

const LUTA = { calmo: 'Calma', arisco: 'Arisca: puxões curtos', pesado: 'Pesada: puxões longos', saltador: 'Salta fora da água' };
const onde = (p) => (p.zona === 'fundo' ? 'Água funda' : p.zona === 'raso' ? 'Água rasa' : 'Qualquer água');
const TITULOS = [[1, 'Aprendiz'], [3, 'Pescador de beira'], [6, 'Pescador'], [10, 'Pescador experiente'], [15, 'Mestre do anzol'], [22, 'Lenda do rio']];
const VAGAS = [0, 0, 0, 0, 200, 350, 600, 1000, 1600]; // preço da 4ª à 8ª vaga do viveiro
const dataCurta = (d) => (d ? d.split('-').reverse().slice(0, 2).join('/') : '');

export function telasDoAlbum(kit, telas) {
  const { el, html, kg, icone, moedaTxt, estado, acoes, abrir, palco, abas, topo, som, vibrar, folha, figura } = kit;
  const peixe = (p, opc = {}) => figura(() => acoes.fotoPeixe(p, opc));
  const PARTES = [['especies', 'Espécies'], ['recordes', 'Maiores'], ['viveiro', 'Viveiro']];
  const trocar = (q) => ({ especies: album, recordes, viveiro })[q]();

  /** Ficha: o peixe em 3D no palco; arrastar gira. */
  function ficha(p, volta) {
    const reg = estado.album[p.id], h = horaCerta(), c = el('div', 'fichaPeixe');
    const cab = html('div', 'nomePeixe', `<span class="etiqueta" style="background:${COR_RARIDADE[p.raridade]}">${RARIDADE[p.raridade]}</span><h2>${reg ? p.nome : '???'}</h2><p>${reg ? p.dica : 'Pesque para descobrir a história deste peixe.'}</p>`);
    const isca = iscaDe(p), dados = [
      ['Onde', `${REGIOES.find((r) => r.id === p.regiao).nome}, ${onde(p).toLowerCase()}`], ['Isca preferida', `<em class="iscaDele">${ISCA[isca]}</em>${ISCAS[isca].nome}`],
      ['Melhor horário', `${textoHora(p)}${naHora(p, h) ? ' (agora!)' : ''}`], ...(p.arte.bigode ? [['Tempo', 'Sai mais na chuva']] : []), ['Briga', LUTA[p.estilo]],
      ['Peso', `${kg(p.min)} a ${kg(p.max)}`], ['Aparece', p.nivel > estado.nivel ? `A partir do nível ${p.nivel}` : p.raridade === 4 ? 'Raríssimo, só na água funda' : 'Já pode aparecer'],
    ];
    c.append(cab, html('div', 'dados', dados.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')));
    if (reg) {
      const top = reg.top?.length ? reg.top : [{ kg: reg.recorde }];
      c.append(el('h3', null, `Seus maiores, de ${reg.qtd} ${reg.qtd === 1 ? 'pescado' : 'pescados'}`), html('div', 'dados podio', top.map((q, i) => `<div><span><i class="l${i + 1}">${i + 1}</i>${dataCurta(q.dia)}${q.dourado ? ' · dourado' : ''}</span><b>${kg(q.kg)} · ${q.cm || centimetros(p, q.kg)} cm<small class="p${porteDe(p, q.kg)}">${PORTE[porteDe(p, q.kg)]}</small></b></div>`).join('')));
      if (LENDAS[p.id]) c.append(el('h3', null, 'O que se conta'), html('div', 'lenda', LENDAS[p.id].map((l) => `<p>${l}</p>`).join('')));
    } else if (LENDAS[p.id]) c.append(el('h3', null, 'O que se conta'), html('div', 'lenda', `<p>${LENDAS[p.id][0]}</p><p class="resto">O resto da história é de quem o pescar.</p>`));
    const b = html('button', 'menor', `${icone('voltar', 16)}Voltar`); b.style.margin = '16px auto 0'; b.onclick = () => { som.toque(); (volta || (() => album(p.regiao)))(); }; c.append(b);
    if (reg) palco(() => acoes.vitrine(p, reg.dourado), 'Ficha do peixe', c); else { cab.prepend(html('div', 'sombraPeixe', '')); cab.firstChild.append(peixe(p, { silhueta: true })); abrir('Ainda não pescado', c); }
  }
  let regiaoAlbum = null;
  function album(regiao = estado.regiao) {
    regiaoAlbum = regiao;
    const lista = PEIXES.filter((x) => x.regiao === regiao), tenho = lista.filter((p) => estado.album[p.id]).length, total = Object.keys(estado.album).length, h = horaCerta();
    const regioes = html('div', 'regioes', REGIOES.map((r) => {
      const n = PEIXES.filter((p) => p.regiao === r.id && estado.album[p.id]).length;
      return `<button data-r="${r.id}" class="${r.id === regiao ? 'sel' : ''}"><b>${r.nome.replace(' da Fazenda', '').replace('Rio ', '')}</b><span>${estado.nivel < r.nivel ? `nível ${r.nivel}` : `${n}/12`}</span></button>`;
    }).join(''));
    regioes.querySelectorAll('button').forEach((b) => { b.onclick = () => { som.toque(); album(b.dataset.r); }; });
    const partes = [abas(PARTES, 'especies', trocar), regioes, html('div', 'resumo', `<span>${tenho} de ${lista.length} nesta região</span><span>${total} de ${PEIXES.length} no total</span><div class="trilho"><i style="width:${(100 * tenho) / lista.length}%"></i></div>`)];
    for (const [nivel, titulo] of [[1, 'Comuns'], [2, 'Incomuns'], [3, 'Raros'], [4, 'Lendário']]) {
      const grupo = lista.filter((p) => p.raridade === nivel); if (!grupo.length) continue;
      const t = el('h3', null, titulo); t.style.color = COR_RARIDADE[nivel]; const grade = el('div', 'grade');
      for (const p of grupo) {
        const reg = estado.album[p.id], c = el('button', 'carta' + (reg ? '' : ' falta') + (reg?.dourado ? ' ouro' : '')); c.style.setProperty('--raro', COR_RARIDADE[p.raridade]);
        c.append(peixe(p, { silhueta: !reg, dourado: reg?.dourado }), el('b', null, reg ? p.nome : '???'), el('small', null, reg ? kg(reg.recorde) : p.nivel > estado.nivel ? `Nível ${p.nivel}` : onde(p)));
        if (p.nivel <= estado.nivel && naHora(p, h)) c.append(el('em', 'hora', 'agora'));
        if (reg?.trofeu) c.append(html('i', 'temTrofeu', icone('trofeu', 17)));
        c.onclick = () => { som.toque(); ficha(p); }; grade.append(c);
      }
      partes.push(t, grade);
    }
    abrir('Álbum', ...partes);
  }
  function recordes() {
    const todos = Object.entries(estado.album).flatMap(([id, r]) => { const p = PEIXES.find((q) => q.id === id); return p ? (r.top || [{ kg: r.recorde }]).map((q) => ({ p, ...q })) : []; }).sort((a, b) => b.kg - a.kg).slice(0, 20);
    const l = el('div', 'ranking');
    todos.forEach((q, i) => { const b = el('button', `lugar${i + 1}`); b.append(html('i', '', String(i + 1)), peixe(q.p, { dourado: !!q.dourado }), html('div', '', `<b>${q.p.nome}</b><span>${REGIOES.find((r) => r.id === q.p.regiao).nome}${q.dia ? ` · ${dataCurta(q.dia)}` : ''}</span>`), html('strong', '', `${kg(q.kg)}<small>${q.cm || centimetros(q.p, q.kg)} cm</small>`)); b.onclick = () => { som.toque(); ficha(q.p, recordes); }; l.append(b); });
    abrir('Álbum', abas(PARTES, 'recordes', trocar), el('p', 'detalhe centro', todos.length ? 'Os 20 maiores que você já tirou da água.' : 'Nenhum peixe ainda. O primeiro entra aqui.'), l);
  }
  /** Aquário com os peixes escolhidos. A cada dia os visitantes deixam moedas. */
  function viveiro() {
    const v = estado.viveiro, ps = v.peixes.map((id) => PEIXES.find((p) => p.id === id)), rende = acoes.diario.visitas(), pronto = rende > 0 && v.dia !== kit.acoes.hoje();
    const vagas = el('div', 'vagas');
    for (let i = 0; i < Math.min(8, v.vagas + 1); i++) {
      const p = ps[i], aberta = i < v.vagas, b = el('button', p ? 'cheia' : aberta ? '' : 'fechada');
      if (p) { b.append(peixe(p, { dourado: estado.album[p.id]?.dourado }), el('b', null, p.nome)); b.onclick = () => { som.toque(); v.peixes.splice(i, 1); acoes.mudou(); viveiro(); }; }
      else if (aberta) { b.innerHTML = '<i>+</i><b>Escolher</b>'; b.onclick = () => { som.toque(); escolher(); }; }
      else { b.innerHTML = `<i>+</i><b>${moedaTxt(VAGAS[i + 1])}</b>`; b.disabled = estado.moedas < VAGAS[i + 1]; b.onclick = () => { estado.moedas -= VAGAS[i + 1]; v.vagas++; acoes.mudou(); som.moeda(); topo(); viveiro(); }; }
      vagas.append(b);
    }
    const b = html('button', 'principal', pronto ? `Receber ${rende} moedas dos visitantes` : rende ? 'Visitantes de hoje já pagaram' : 'Escolha peixes para o viveiro'); b.disabled = !pronto; b.onclick = () => { acoes.diario.receber.viveiro(); som.moeda(); vibrar('leve'); topo(); viveiro(); };
    palco(() => acoes.viveiro(ps.map((p) => ({ p, dourado: estado.album[p.id]?.dourado, tam: 0.33 * tamanhoNaCena(estado.album[p.id]?.recorde || 1) }))), 'Álbum', abas(PARTES, 'viveiro', trocar), b, el('p', 'detalhe centro', `Quanto mais raro o peixe, mais visitante. Rende ${rende} moedas por dia. Toque num peixe para devolvê-lo ao rio.`), vagas);
  }
  function escolher() {
    const g = el('div', 'grade'), ps = PEIXES.filter((p) => estado.album[p.id] && !estado.viveiro.peixes.includes(p.id)).sort((a, b) => b.raridade - a.raridade);
    for (const p of ps) { const c = el('button', 'carta'); c.style.setProperty('--raro', COR_RARIDADE[p.raridade]); c.append(peixe(p, { dourado: estado.album[p.id].dourado }), el('b', null, p.nome), el('small', null, `${p.raridade * 2} por dia`)); c.onclick = () => { som.toque(); estado.viveiro.peixes.push(p.id); acoes.mudou(); viveiro(); }; g.append(c); }
    abrir('Escolher peixe', ps.length ? g : el('p', 'detalhe centro', 'Pesque mais espécies para pôr no viveiro.'));
  }
  // arrastar para o lado troca de região
  let lado0 = null;
  folha.addEventListener('touchstart', (e) => { lado0 = folha.querySelector('.regioes') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  folha.addEventListener('touchend', (e) => {
    if (!lado0 || !folha.querySelector('.regioes')) return;
    const dx = e.changedTouches[0].clientX - lado0[0], dy = e.changedTouches[0].clientY - lado0[1];
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    const prox = REGIOES[REGIOES.findIndex((r) => r.id === regiaoAlbum) + (dx < 0 ? 1 : -1)]; if (prox) { som.toque(); album(prox.id); }
  });

  // ---------- perfil ----------
  const quadroDele = (moldura = estado.moldura) => { const m = MOLDURAS.find((q) => q.id === moldura) || MOLDURAS[0], d = el('div', 'retrato'); d.style.setProperty('--m1', m.cor[0]); d.style.setProperty('--m2', m.cor[1]); d.append(figura(() => acoes.retratoDele()), el('i', null, estado.nivel)); return d; };
  function perfil(trocando = false) {
    const c = estado.conta, pegos = Object.entries(estado.album).map(([id, r]) => ({ p: PEIXES.find((q) => q.id === id), ...r })).filter((r) => r.p);
    const maior = (campo) => pegos.reduce((a, b) => (!a || b[campo] > a[campo] ? b : a), null), total = pegos.reduce((n, r) => n + r.qtd, 0), falta = xpNecessario(estado.nivel), med = totalMedalhas(estado);
    const alto = el('div', 'ficha'), meio = html('div', 'meio', `<input maxlength="16" placeholder="Seu nome" aria-label="Seu nome" autocomplete="off" autocorrect="off" spellcheck="false"><b>${TITULOS.filter(([n]) => estado.nivel >= n).at(-1)[1]}</b><div class="trilho"><i style="width:${(100 * estado.xp) / falta}%"></i></div><span>${estado.xp} de ${falta} XP</span>`);
    const r_ = el('button', 'semfundo'); r_.append(quadroDele(), el('small', null, 'Moldura')); r_.onclick = () => { som.toque(); perfil(!trocando); }; alto.append(r_, meio);
    const nome = meio.querySelector('input'); nome.value = estado.nome || ''; nome.onchange = () => { estado.nome = nome.value.trim(); acoes.mudou(); }; nome.onkeydown = (e) => { if (e.key === 'Enter') nome.blur(); };
    const partes = [alto];
    if (trocando) { const g = el('div', 'molduras'); for (const m of MOLDURAS) { const b = el('button', estado.moldura === m.id ? 'sel' : ''); b.append(quadroDele(m.id), el('b', null, m.nome), el('span', null, med >= m.pede ? '' : `${m.pede} medalhas`)); b.disabled = med < m.pede; b.onclick = () => { som.toque(); estado.moldura = m.id; acoes.mudou(); perfil(true); }; g.append(b); } partes.push(g); }
    const num = (v, x) => `<div><b>${v}</b><span>${x}</span></div>`, tem = ACHADOS.filter((a) => estado.achados[a.id]).length;
    partes.push(html('div', 'numeros quatro', num(total, 'peixes') + num(pegos.length, 'espécies') + num(pegos.filter((r) => r.dourado).length, 'dourados') + num(med, 'medalhas')));
    const quadro = (titulo, r, texto) => { const q = el('button', 'destaque'), d = el('div'); d.append(el('span', null, titulo), el('b', null, r ? r.p.nome : 'Ainda nenhum')); if (r) { q.append(peixe(r.p, { dourado: r.dourado })); d.append(el('small', null, texto(r))); q.onclick = () => { som.toque(); ficha(r.p, () => perfil()); }; } q.append(d); return q; };
    const par = el('div', 'destaques'); par.append(quadro('Maior peixe', maior('recorde'), (r) => kg(r.recorde)), quadro('Mais pescado', maior('qtd'), (r) => `${r.qtd} ${r.qtd === 1 ? 'vez' : 'vezes'}`));
    const lista = el('div', 'cartela'); for (const [ic, t, s, fn] of [['camisas', 'Aparência', 'Pessoa, roupa e tralha', () => telas.visual('corpo')], ['medalha', 'Conquistas', `${med} medalhas`, () => telas.diario('conquistas')], ['viveiro', 'Viveiro', `${estado.viveiro.peixes.length} de ${estado.viveiro.vagas} vagas ocupadas`, viveiro], ['caixa', 'Achados na água', `${tem} de ${ACHADOS.length}`, achados], ['missoes', 'Números da pescaria', 'Lançamentos, fugas, caminhadas', numeros]]) { const b = html('button', 'linha', `${icone(ic, 22)}<b>${t}</b><span>${s}</span><i class="seta"></i>`); b.onclick = () => { som.toque(); fn(); }; lista.append(b); }
    abrir('Perfil', ...partes, par, lista);
  }
  const voltarPerfil = () => { const b = html('button', 'menor', `${icone('voltar', 16)}Perfil`); b.style.margin = '16px auto 0'; b.onclick = () => { som.toque(); perfil(); }; return b; };
  function numeros() {
    const c = estado.conta, l = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`;
    abrir('Números', html('div', 'dados', l('Lançamentos', c.lances) + l('Lançamentos perfeitos', c.perfeitos) + l('Peixes que escaparam', c.fugiram) + l('Maior sequência sem perder', c.melhorSerie || 0) + l('Peixes da água funda', c.fundo || 0) + l('Distância percorrida', c.metros >= 1000 ? `${(c.metros / 1000).toFixed(1).replace('.', ',')} km` : `${Math.floor(c.metros || 0)} m`) + l('Dias de pescaria', c.dias)), voltarPerfil());
  }
  function achados() {
    const g = el('div', 'achados'); for (const a of ACHADOS) { const n = estado.achados[a.id], d = el('div', n ? '' : 'falta'); d.append(n ? figura(() => acoes.fotoAchado(a.id)) : el('i', null, '?'), el('b', null, n ? a.nome : '???'), el('span', null, n ? `${n}x` : '')); g.append(d); }
    abrir('Achados', el('p', 'detalhe centro', 'O que veio no anzol no lugar do peixe. Cada um deixa o rio mais limpo.'), g, voltarPerfil());
  }
  return { album, ficha, recordes, viveiro, perfil, quadroDele, titulo: () => TITULOS.filter(([n]) => estado.nivel >= n).at(-1)[1] };
}
