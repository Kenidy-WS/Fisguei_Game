import { jeitoDe } from './briga.js';
import { TECNICAS, tecnicaDe } from './isca.js';
import { PEIXES, REGIOES, RARIDADE, COR_RARIDADE, naHora, textoHora } from './peixes.js';
import { iscaDe, ISCAS, PORTE, porteDe, xpNecessario, MOLDURAS, temMoldura, maestriaDe, maestrias, METAS_MAESTRIA, TITULOS_MAESTRIA, MEDALHA, CONQUISTAS, grauDe } from './regras.js';
import { totalMedalhas } from './progresso.js';
import { ISCA } from './desenhos.js';
import { ACHADOS } from './achados.js';
import { LENDAS } from './lendas.js';
import { horaCerta } from './relogio.js';
import { centimetros, tamanhoNaCena } from './peixe3d.js';

const GRUPO = { 'Coleção': ['#5fae5a', '#2f7a3a'], Habilidade: ['#e8624a', '#a8321f'], 'Exploração': ['#4f9ed8', '#1f5f93'], 'Dedicação': ['#a47ad0', '#5f3c8f'] };
const ICONE_DE = { especies: 'album', regioes: 'mapa', raros: 'estrela', lendas: 'trofeu', dourados: 'estrela', maestria: 'medalha', trofeus: 'trofeu', perfeitos: 'vara', seguidos: 'anzol', fundo: 'linha', maior: 'peixe', isca: 'iscas', torneio: 'trofeu', abertas: 'mapa', passos: 'mapa', achados: 'caixa', chuva: 'chuva', noite: 'lua', total: 'peixe', dias: 'missoes', missoes: 'missoes', nivel: 'vara', tralha: 'molinete' };
const onde = (p) => (p.zona === 'fundo' ? 'Água funda' : p.zona === 'raso' ? 'Água rasa' : 'Qualquer água');
const TITULOS = [[1, 'Aprendiz'], [3, 'Pescador iniciante'], [6, 'Pescador'], [10, 'Pescador experiente'], [15, 'Mestre pescador'], [22, 'Lenda do rio']];
const VAGAS = [0, 0, 0, 0, 200, 350, 600, 1000, 1600]; // preço da 4ª à 8ª vaga do viveiro
const dataCurta = (d) => (d ? d.split('-').reverse().slice(0, 2).join('/') : '');

export function telasDoAlbum(kit, telas) {
  const { el, html, kg, icone, moedaTxt, estado, acoes, abrir, palco, abas, comVolta, topo, som, vibrar, folha, figura } = kit;
  const peixe = (p, opc = {}) => figura(() => acoes.fotoPeixe(p, opc));
  const PARTES = [['especies', 'Espécies'], ['recordes', 'Maiores']];
  const trocar = (q) => ({ especies: album, recordes })[q]();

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
  const moedasDe = (p) => p.raridade * 2 + (estado.album[p.id]?.dourado ? 2 : 0);
  function viveiro() {
    const v = estado.viveiro, ps = v.peixes.map((id) => PEIXES.find((p) => p.id === id)), rende = acoes.diario.visitas(), recebido = v.dia === kit.acoes.hoje();
    const agua = el('div', 'aquario');
    agua.innerHTML = [8, 40, 74].map((x, i) => `<i class="raio" style="left:${x}%;animation-delay:-${i * 2}s"></i>`).join('') + [[2, 110, '#2f7d52'], [11, 70, '#4f9a55'], [88, 118, '#2f7d52']].map(([x, h, c], i) => `<svg class="alga" style="left:${x}%;animation-delay:-${i}s" width="38" height="${h}" viewBox="0 0 50 100" preserveAspectRatio="none"><path d="M25 100C5 75 40 60 20 40S30 10 26 0C42 15 26 30 36 45S18 78 32 100z" fill="${c}"/></svg>`).join('');
    ps.forEach((p, k) => {
      const n = el('div', 'nada'), t = Math.min(1.35, Math.max(0.75, tamanhoNaCena(p, estado.album[p.id]?.recorde || p.min))); n.style.cssText = `top:${8 + ((k * 37) % 68)}%;width:${Math.round(78 * t)}px;animation-duration:${17 + k * 3}s;animation-delay:-${k * 5}s`;
      n.append(peixe(p, { dourado: estado.album[p.id]?.dourado, solto: true })); agua.append(n);
    });
    const renda = html('div', 'renda', `<div><span>Rendimento de hoje</span><b>${moedaTxt(rende)}</b></div>`), r = el('button', 'receber', recebido && rende ? 'Recebido hoje' : rende ? 'Receber' : 'Sem peixes');
    r.disabled = recebido || !rende; r.onclick = () => { acoes.diario.receber.viveiro(); som.moeda(); vibrar('leve'); topo(); viveiro(); }; renda.append(r);
    const vagas = el('div', 'vagasViveiro');
    for (let i = 0; i < 8; i++) {
      const p = ps[i], aberta = i < v.vagas, b = el('button', 'vaga' + (p ? '' : aberta ? ' livre' : ' trancada'));
      if (p) { b.append(peixe(p, { dourado: estado.album[p.id]?.dourado, solto: true }), el('b', null, p.nome), html('span', null, `${moedaTxt(moedasDe(p))} /dia`)); b.onclick = () => { som.toque(); menuDaVaga(i, p); }; }
      else if (aberta) { b.innerHTML = '<i>+</i><span>Colocar</span>'; b.onclick = () => { som.toque(); escolher(i); }; }
      else {
        const vez = i === v.vagas; b.innerHTML = `${icone('cadeado', 26)}${vez ? `<span>${moedaTxt(VAGAS[i + 1])}</span>` : ''}`; b.disabled = !vez; b.setAttribute('aria-label', 'Vaga fechada');
        b.onclick = () => { som.toque(); perguntar('Abrir mais uma vaga?', [[`Abrir por ${moedaTxt(VAGAS[i + 1])}`, () => { estado.moedas -= VAGAS[i + 1]; v.vagas++; acoes.mudou(); som.moeda(); topo(); viveiro(); }, estado.moedas < VAGAS[i + 1]]]); };
      }
      vagas.append(b);
    }
    abrir('Viveiro', agua, renda, html('h3', 'tit', `Seus peixes<small>${ps.length} de ${v.vagas} vagas</small>`), vagas);
  }
  /** Folha pequena de ações por cima da janela. Some ao tocar fora ou quando a tela muda. */
  function perguntar(titulo, opcoes) {
    const fundo = el('div', 'acoesSobre'), c = el('div'); c.append(el('h3', null, titulo));
    for (const [texto, fn, parado] of opcoes) { const b = html('button', 'principal', texto); b.disabled = !!parado; b.onclick = () => { som.toque(); fundo.remove(); fn(); }; c.append(b); }
    const nao = el('button', 'secundario', 'Cancelar'); nao.onclick = () => { som.toque(); fundo.remove(); }; c.append(nao);
    fundo.append(c); fundo.onclick = (e) => { if (e.target === fundo) fundo.remove(); }; folha.parentElement.append(fundo);
  }
  const menuDaVaga = (i, p) => perguntar(p.nome, [['Trocar de peixe', () => escolher(i)], ['Retirar do viveiro', () => { estado.viveiro.peixes.splice(i, 1); acoes.mudou(); viveiro(); }]]);
  function escolher(i) {
    const g = el('div', 'grade'), ps = PEIXES.filter((p) => estado.album[p.id] && !estado.viveiro.peixes.includes(p.id)).sort((a, b) => b.raridade - a.raridade);
    for (const p of ps) { const c = el('button', 'carta'); c.style.setProperty('--raro', COR_RARIDADE[p.raridade]); c.append(peixe(p, { dourado: estado.album[p.id].dourado }), el('b', null, p.nome), el('small', null, `${moedasDe(p)} moedas por dia`)); c.onclick = () => { som.toque(); const l = estado.viveiro.peixes; if (i < l.length) l[i] = p.id; else l.push(p.id); acoes.mudou(); viveiro(); }; g.append(c); }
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
  /** Medalha pequena: aro na cor do grau (bronze, prata, ouro), miolo na cor do grupo. */
  function selo(c, grau, tam = 46) {
    const aro = [['#ddd0b4', '#b3a283'], ['#e3a368', '#9a5a28'], ['#eef3f5', '#8b9ca6'], ['#ffd95c', '#b4780f']][grau], [miolo, fita] = GRUPO[c.g];
    const d = html('span', 'selo3', `<svg viewBox="0 0 60 71" width="${tam}" height="${tam * 1.18}"><path d="M14 38l-7 30 12-6 8 9 5-30zM46 38l7 30-12-6-8 9-5-30z" fill="${grau ? fita : '#bfae8c'}"/><circle cx="30" cy="29" r="27" fill="${aro[1]}"/><circle cx="30" cy="29" r="23" fill="${aro[0]}"/><circle cx="30" cy="29" r="18" fill="${grau ? miolo : '#cdbd9a'}"/><path d="M17 24a15 15 0 0 1 18-10" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".65"/></svg><i style="top:${tam * 0.27}px;--furo:${grau ? miolo : '#cdbd9a'}">${icone(ICONE_DE[c.id] || 'medalha', Math.round(tam * 0.42))}</i>`);
    d.style.width = `${tam}px`; return d;
  }
  function perfil() {
    const c = estado.conta, pegos = Object.entries(estado.album).map(([id, r]) => ({ p: PEIXES.find((q) => q.id === id), ...r })).filter((r) => r.p);
    const maior = pegos.reduce((a, b) => (!a || b.recorde > a.recorde ? b : a), null), total = pegos.reduce((n, r) => n + r.qtd, 0), falta = xpNecessario(estado.nivel), med = totalMedalhas(estado);
    const alto = el('div', 'quemSou'), meio = html('div', 'meio', `<label><input maxlength="16" placeholder="Seu nome" aria-label="Seu nome" autocomplete="off" autocorrect="off" spellcheck="false">${icone('lapis', 18)}</label><button class="tituloDele">${titulo()}</button><div class="trilho"><i style="width:${(100 * estado.xp) / falta}%"></i></div><span>${estado.xp} de ${falta} XP</span>`);
    const r_ = el('button', 'semfundo'); r_.setAttribute('aria-label', 'Mudar a moldura'); r_.append(quadroDele()); r_.onclick = () => { som.toque(); molduras(); }; alto.append(r_, meio);
    meio.querySelector('.tituloDele').onclick = () => { som.toque(); titulos(); };
    const nome = meio.querySelector('input'); nome.value = estado.nome || ''; nome.onchange = () => { estado.nome = nome.value.trim(); acoes.mudou(); }; nome.onkeydown = (e) => { if (e.key === 'Enter') nome.blur(); };
    const partes = [alto];
    const trofeu = el('button', 'maiorPeixe');
    if (maior) { trofeu.append(peixe(maior.p, { dourado: maior.dourado, solto: true }), html('div', '', `<small>Seu maior peixe</small><b>${maior.p.nome}</b><small>${REGIOES.find((q) => q.id === maior.p.regiao).nome}</small>`), html('strong', '', kg(maior.recorde))); trofeu.onclick = () => { som.toque(); ficha(maior.p, () => perfil()); }; }
    else trofeu.append(html('div', '', '<small>Seu maior peixe</small><b>Ainda nenhum</b><small>Lance a linha para começar.</small>'));
    partes.push(trofeu);
    // conquistas: as cinco de grau mais alto e a que está mais perto de sair
    const graus = CONQUISTAS.map((q) => ({ q, g: grauDe(q, estado) })), cinco = [...graus].sort((a, b) => b.g - a.g).slice(0, 5);
    const perto = graus.filter((x) => x.g < 3).map((x) => ({ ...x, f: Math.min(1, x.q.conta(estado) / x.q.metas[x.g]) })).sort((a, b) => b.f - a.f)[0];
    const vit = html('button', 'vitrineMed', `<div class="tit">Suas conquistas<small>${med} de ${CONQUISTAS.length * 3} ›</small></div><div class="cincoMed"></div>`);
    for (const { q, g } of cinco) { const d = el('div'); d.append(selo(q, g), el('span', null, q.nome)); vit.querySelector('.cincoMed').append(d); }
    if (perto) { const d = html('div', 'prox', `<div><span>Próxima: <b>${perto.q.nome}</b>, ${perto.q.conta(estado)} de ${perto.q.metas[perto.g]}</span><div class="trilho"><i style="width:${perto.f * 100}%"></i></div></div>`); d.prepend(selo(perto.q, 0, 30)); vit.append(d); }
    vit.onclick = () => { som.toque(); telas.diario('conquistas'); }; partes.push(vit);
    const num = (v, x) => `<div><b>${v}</b><span>${x}</span></div>`;
    partes.push(html('div', 'numerosPerfil', num(total, total === 1 ? 'peixe' : 'peixes') + num(pegos.length, pegos.length === 1 ? 'espécie' : 'espécies') + num(pegos.filter((r) => r.dourado).length, 'dourados') + num(c.dias || 0, 'dias de pesca')));
    const regioes = el('div', 'regioesPerfil'), CORES = { lago: '#3395a8', jauru: '#73905a', pantanal: '#5a8f66', amazonia: '#8a6a3a', litoral: '#2f7fc0' };
    for (const q of REGIOES) { const l = PEIXES.filter((p) => p.regiao === q.id), n = l.filter((p) => estado.album[p.id]).length, b = html('button', '', `${q.nome.replace(' da Fazenda', '').replace('Rio ', '')}<b>${n}/${l.length}</b><div class="trilho"><i style="width:${(100 * n) / l.length}%;background:${CORES[q.id]}"></i></div>`); b.onclick = () => { som.toque(); album(q.id); }; regioes.append(b); }
    partes.push(regioes);
    const tem = ACHADOS.filter((a) => estado.achados[a.id]).length, dois = el('div', 'atalhos');
    for (const [ic, t, x, fn] of [['caixa', 'Objetos', `${tem} de ${ACHADOS.length}`, achados], ['missoes', 'Estatísticas', `${c.lances || 0} lances`, numeros]]) { const b = html('button', '', `${icone(ic, 30)}<div><b>${t}</b><span>${x}</span></div>`); b.onclick = () => { som.toque(); fn(); }; dois.append(b); }
    partes.push(dois);
    abrir('Perfil', ...partes);
  }
  function molduras() {
    const med = totalMedalhas(estado), g = el('div', 'molduras');
    for (const m of MOLDURAS) { const b = el('button', estado.moldura === m.id ? 'sel' : ''); b.append(quadroDele(m.id), el('b', null, m.nome), el('span', null, temMoldura(m, estado, med) ? '' : m.ouros ? `Ouro em ${m.ouros} peixes` : `${m.pede} medalhas`)); b.disabled = !temMoldura(m, estado, med); b.onclick = () => { som.toque(); estado.moldura = m.id; acoes.mudou(); molduras(); }; g.append(b); }
    abrir('Moldura', g, voltarPerfil());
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
