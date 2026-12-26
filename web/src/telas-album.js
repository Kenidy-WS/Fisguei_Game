import { jeitoDe } from './briga.js';
import { TECNICAS, tecnicaDe } from './isca.js';
import { PEIXES, REGIOES, RARIDADE, COR_RARIDADE, naHora, textoHora } from './peixes.js';
import { iscaDe, ISCAS, PORTE, porteDe, xpNecessario, MOLDURAS, temMoldura, maestriaDe, maestrias, METAS_MAESTRIA, TITULOS_MAESTRIA, MEDALHA } from './regras.js';
import { totalMedalhas } from './progresso.js';
import { ISCA } from './desenhos.js';
import { ACHADOS } from './achados.js';
import { LENDAS } from './lendas.js';
import { horaCerta } from './relogio.js';
import { centimetros, tamanhoNaCena } from './peixe3d.js';

const onde = (p) => (p.zona === 'fundo' ? 'Água funda' : p.zona === 'raso' ? 'Água rasa' : 'Qualquer água');
const TITULOS = [[1, 'Aprendiz'], [3, 'Pescador iniciante'], [6, 'Pescador'], [10, 'Pescador experiente'], [15, 'Mestre pescador'], [22, 'Lenda do rio']];
const VAGAS = [0, 0, 0, 0, 200, 350, 600, 1000, 1600]; // preço da 4ª à 8ª vaga do viveiro
const dataCurta = (d) => (d ? d.split('-').reverse().slice(0, 2).join('/') : '');

export function telasDoAlbum(kit, telas) {
  const { el, html, kg, icone, moedaTxt, estado, acoes, abrir, palco, abas, comVolta, topo, som, vibrar, folha, figura } = kit;
  const peixe = (p, opc = {}) => figura(() => acoes.fotoPeixe(p, opc));
  const PARTES = [['especies', 'Espécies'], ['recordes', 'Maiores'], ['viveiro', 'Viveiro']];
  const trocar = (q) => ({ especies: album, recordes, viveiro })[q]();

  /** Ficha: o peixe em 3D no palco; arrastar gira. */
  function ficha(p, volta) {
    const reg = estado.album[p.id], h = horaCerta(), c = el('div', 'fichaPeixe');
    const cab = html('div', 'nomePeixe', `<span class="etiqueta" style="background:${COR_RARIDADE[p.raridade]}">${RARIDADE[p.raridade]}</span><h2>${reg ? p.nome : '???'}</h2><p>${reg ? p.dica : 'Pesque este peixe para liberar a ficha completa.'}</p>`);
    const isca = iscaDe(p), dados = [
      ['Onde', `${REGIOES.filter((r) => r.id === p.regiao || p.tambem?.includes(r.id)).map((r) => r.nome).join(', ')}, ${onde(p).toLowerCase()}`], ['Isca preferida', `<em class="iscaDele">${ISCA[isca]}</em>${ISCAS[isca].nome}`], ...(isca === 'artificial' ? [['Como trabalhar', reg ? TECNICAS[tecnicaDe(p)].nome : 'Pesque para saber']] : []),
      ['Melhor horário', `${textoHora(p)}${naHora(p, h) ? ' (agora)' : ''}`], ...(p.arte.bigode ? [['Clima', 'Mais comum na chuva']] : []), ['Briga', reg ? `${jeitoDe(p).nome}: ${jeitoDe(p).texto.toLowerCase()}` : 'Pesque para saber'],
      ['Peso', `${kg(p.min)} a ${kg(p.max)}`], ['Situação', p.nivel > estado.nivel ? `A partir do nível ${p.nivel}` : p.raridade === 4 ? 'Muito raro, só na água funda' : 'Disponível'],
    ];
    c.append(cab, html('div', 'dados', dados.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')));
    if (reg) {
      const m = maestriaDe(p, reg), metas = METAS_MAESTRIA[p.raridade], alvo = metas[Math.min(2, m)], falta = Math.max(0, alvo - reg.qtd);
      c.append(html('div', 'maestria', `<div class="graus">${[1, 2, 3].map((g) => `<i class="g${g}${m >= g ? ' tem' : ''}">${icone('medalha', 24)}</i>`).join('')}</div><div class="meio"><b>${m ? `Maestria ${MEDALHA[m - 1].toLowerCase()}` : 'Maestria'}</b><span>${m === 3 ? 'Grau máximo alcançado' : `${falta ? `${falta === 1 ? 'Falta' : 'Faltam'} ${falta} para ${MEDALHA[m].toLowerCase()}` : `Para ${MEDALHA[m].toLowerCase()}:`}${m === 2 && !reg.trofeu ? `${falta ? ' e' : ''} um troféu` : ''}`}</span><div class="trilho"><i style="width:${m === 3 ? 100 : Math.min(100, (100 * reg.qtd) / alvo)}%"></i></div></div>`));
      const top = reg.top?.length ? reg.top : [{ kg: reg.recorde }];
      c.append(el('h3', null, `Seus maiores (${reg.qtd} ${reg.qtd === 1 ? 'pescado' : 'pescados'})`), html('div', 'dados podio', top.map((q, i) => `<div><span><i class="l${i + 1}">${i + 1}</i>${dataCurta(q.dia)}${q.dourado ? ' · dourado' : ''}</span><b>${kg(q.kg)} · ${q.cm || centimetros(p, q.kg)} cm<small class="p${porteDe(p, q.kg)}">${PORTE[porteDe(p, q.kg)]}</small></b></div>`).join('')));
      if (LENDAS[p.id]) c.append(el('h3', null, 'A lenda'), html('div', 'lenda', LENDAS[p.id].map((l) => `<p>${l}</p>`).join('')));
    } else if (LENDAS[p.id]) c.append(el('h3', null, 'A lenda'), html('div', 'lenda', `<p>${LENDAS[p.id][0]}</p><p class="resto">Pesque este lendário para ler a história completa.</p>`));
    comVolta(volta || (() => album(p.regiao)));
    if (reg) palco(() => acoes.vitrine(p, reg.dourado), 'Ficha do peixe', c); else { cab.prepend(html('div', 'sombraPeixe', '')); cab.firstChild.append(peixe(p, { silhueta: true })); abrir('Peixe não descoberto', c); }
  }
  let regiaoAlbum = null;
  function album(regiao = estado.regiao) {
    regiaoAlbum = regiao;
    const lista = PEIXES.filter((x) => x.regiao === regiao), tenho = lista.filter((p) => estado.album[p.id]).length, total = Object.keys(estado.album).length, h = horaCerta();
    const regioes = html('div', 'regioes', REGIOES.map((r) => {
      const n = PEIXES.filter((p) => p.regiao === r.id && estado.album[p.id]).length;
      return `<button data-r="${r.id}" class="${r.id === regiao ? 'sel' : ''}"><b>${r.nome.replace(' da Fazenda', '').replace('Rio ', '')}</b><span>${estado.nivel < r.nivel ? `nível ${r.nivel}` : `${n}/${PEIXES.filter((p) => p.regiao === r.id).length}`}</span></button>`;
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
        const mg = maestriaDe(p, reg); if (mg) c.append(html('i', `grauDele g${mg}`, icone('medalha', 17)));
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
    abrir('Álbum', abas(PARTES, 'recordes', trocar), el('p', 'detalhe centro', todos.length ? 'Seus 20 maiores peixes.' : 'Seus maiores peixes aparecerão aqui.'), l);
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
    const b = html('button', 'principal', pronto ? `Receber ${rende} moedas` : rende ? 'Recebido hoje' : 'Escolha peixes para o viveiro'); b.disabled = !pronto; b.onclick = () => { acoes.diario.receber.viveiro(); som.moeda(); vibrar('leve'); topo(); viveiro(); };
    palco(() => acoes.viveiro(ps.map((p) => ({ p, dourado: estado.album[p.id]?.dourado, tam: 0.33 * Math.max(0.85, tamanhoNaCena(p, estado.album[p.id]?.recorde || p.min)) }))), 'Álbum', abas(PARTES, 'viveiro', trocar), b, el('p', 'detalhe centro', `Rende ${rende} moedas por dia. Peixes mais raros rendem mais. Toque num peixe para retirá-lo.`), vagas);
  }
  function escolher() {
    const g = el('div', 'grade'), ps = PEIXES.filter((p) => estado.album[p.id] && !estado.viveiro.peixes.includes(p.id)).sort((a, b) => b.raridade - a.raridade);
    for (const p of ps) { const c = el('button', 'carta'); c.style.setProperty('--raro', COR_RARIDADE[p.raridade]); c.append(peixe(p, { dourado: estado.album[p.id].dourado }), el('b', null, p.nome), el('small', null, `${p.raridade * 2} moedas por dia`)); c.onclick = () => { som.toque(); estado.viveiro.peixes.push(p.id); acoes.mudou(); viveiro(); }; g.append(c); }
    abrir('Escolher peixe', comVolta(viveiro), ps.length ? g : el('p', 'detalhe centro', 'Pesque novas espécies para colocar no viveiro.'));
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
    const alto = el('div', 'ficha'), meio = html('div', 'meio', `<input maxlength="16" placeholder="Seu nome" aria-label="Seu nome" autocomplete="off" autocorrect="off" spellcheck="false"><button class="tituloDele"><b>${titulo()}</b></button><div class="trilho"><i style="width:${(100 * estado.xp) / falta}%"></i></div><span>${estado.xp} de ${falta} XP</span>`);
    const r_ = el('button', 'semfundo'); r_.append(quadroDele(), el('small', null, 'Moldura')); r_.onclick = () => { som.toque(); perfil(!trocando); }; alto.append(r_, meio);
    meio.querySelector('.tituloDele').onclick = () => { som.toque(); titulos(); };
    const nome = meio.querySelector('input'); nome.after(...telas.codigoNoPerfil()); nome.value = estado.nome || ''; nome.onchange = () => { estado.nome = nome.value.trim(); acoes.mudou(); }; nome.onkeydown = (e) => { if (e.key === 'Enter') nome.blur(); };
    const partes = [alto];
    if (trocando) { const g = el('div', 'molduras'); for (const m of MOLDURAS) { const b = el('button', estado.moldura === m.id ? 'sel' : ''); b.append(quadroDele(m.id), el('b', null, m.nome), el('span', null, temMoldura(m, estado, med) ? '' : m.ouros ? `Ouro em ${m.ouros} peixes` : `${m.pede} medalhas`)); b.disabled = !temMoldura(m, estado, med); b.onclick = () => { som.toque(); estado.moldura = m.id; acoes.mudou(); perfil(true); }; g.append(b); } partes.push(g); }
    const num = (v, x) => `<div><b>${v}</b><span>${x}</span></div>`, tem = ACHADOS.filter((a) => estado.achados[a.id]).length;
    partes.push(html('div', 'numeros quatro', num(total, 'peixes') + num(pegos.length, 'espécies') + num(pegos.filter((r) => r.dourado).length, 'dourados') + num(med, 'medalhas')));
    const quadro = (titulo, r, texto) => { const q = el('button', 'destaque'), d = el('div'); d.append(el('span', null, titulo), el('b', null, r ? r.p.nome : 'Ainda nenhum')); if (r) { q.append(peixe(r.p, { dourado: r.dourado })); d.append(el('small', null, texto(r))); q.onclick = () => { som.toque(); ficha(r.p, () => perfil()); }; } q.append(d); return q; };
    const par = el('div', 'destaques'); par.append(quadro('Maior peixe', maior('recorde'), (r) => kg(r.recorde)), quadro('Mais pescado', maior('qtd'), (r) => `${r.qtd} ${r.qtd === 1 ? 'vez' : 'vezes'}`));
    const lista = el('div', 'cartela'); lista.append(...telas.atalhoAmigos()); for (const [ic, t, s, fn] of [['camisas', 'Aparência', 'Personagem, roupas e acessórios', () => telas.armario('corpo')], ['medalha', 'Conquistas', `${med} medalhas`, () => telas.diario('conquistas')], ['viveiro', 'Viveiro', `${estado.viveiro.peixes.length} de ${estado.viveiro.vagas} vagas ocupadas`, viveiro], ['caixa', 'Objetos encontrados', `${tem} de ${ACHADOS.length}`, achados], ['missoes', 'Estatísticas', 'Lançamentos, capturas e distância', numeros]]) { const b = html('button', 'linha', `${icone(ic, 22)}<b>${t}</b><span>${s}</span><i class="seta"></i>`); b.onclick = () => { som.toque(); fn(); }; lista.append(b); }
    abrir('Perfil', ...partes, par, lista);
  }
  const voltarPerfil = () => comVolta(() => perfil());
  function numeros() {
    const c = estado.conta, l = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`;
    abrir('Estatísticas', html('div', 'dados', l('Lançamentos', c.lances) + l('Lançamentos perfeitos', c.perfeitos) + l('Peixes que escaparam', c.fugiram) + l('Maior sequência sem perder', c.melhorSerie || 0) + l('Peixes pescados no fundo', c.fundo || 0) + l('Distância percorrida', c.metros >= 1000 ? `${(c.metros / 1000).toFixed(1).replace('.', ',')} km` : `${Math.floor(c.metros || 0)} m`) + l('Dias jogados', c.dias)), voltarPerfil());
  }
  function achados() {
    const g = el('div', 'achados'); for (const a of ACHADOS) { const n = estado.achados[a.id], d = el('div', n ? '' : 'falta'); d.append(n ? figura(() => acoes.fotoAchado(a.id)) : el('i', null, '?'), el('b', null, n ? a.nome : '???'), el('span', null, n ? `${n}x` : '')); g.append(d); }
    abrir('Objetos encontrados', el('p', 'detalhe centro', 'Itens que vieram no anzol no lugar do peixe.'), g, voltarPerfil());
  }
  /** O título escolhido, se ele ainda vale; senão, o do nível. */
  function titulo() { const t = TITULOS_MAESTRIA.find((q) => q.id === estado.titulo); return t?.tem(estado) ? t.nome : TITULOS.filter(([n]) => estado.nivel >= n).at(-1)[1]; }
  function titulos() {
    const l = el('div', 'cartela'), doNivel = TITULOS.filter(([n]) => estado.nivel >= n).at(-1)[1], valendo = titulo();
    for (const t of [{ id: '', nome: doNivel, pede: 'Do seu nível', tem: () => true }, ...TITULOS_MAESTRIA]) { const tem = t.tem(estado), b = html('button', `linha${valendo === t.nome ? ' sel' : ''}`, `${icone('medalha', 22)}<b>${t.nome}</b><span>${valendo === t.nome ? 'Em uso' : t.pede}</span>`); b.disabled = !tem; b.onclick = () => { som.toque(); estado.titulo = t.id; acoes.mudou(); titulos(); }; l.append(b); }
    const [b, p, o] = maestrias(estado); abrir('Títulos', el('p', 'detalhe centro', `Maestria: ${b} em bronze, ${p} em prata e ${o} em ouro, de ${PEIXES.length} peixes.`), l, voltarPerfil());
  }
  return { album, ficha, recordes, viveiro, perfil, quadroDele, titulo };
}
