import { hoje as dataDeHoje } from './relogio.js';
import { naHora, doMapa, pegouEm } from './peixes.js';
import { peixeDoDia, BRINDES, CARIMBO, PREMIO_SEMANAL, CONQUISTAS, PREMIO_MEDALHA, MEDALHA, grauDe, torneio, ENTRADA_TORNEIO, lugarPorPeso, PREMIO_TORNEIO, climaDe, CLIMA, luaCheia } from './regras.js';
import { META_EVENTO, totalMedalhas } from './progresso.js';
import { horaCerta, faltaDaSemana, numeroDoDia } from './relogio.js';

/** Diário: o de hoje, a semana, as conquistas e o evento. */
export function telasDoDiario(kit, telas) {
  const { el, html, kg, icone, moedaTxt, estado, acoes, abrir, abas, topo, som, vibrar, figura, fechar } = kit, D = acoes.diario;
  const ganhou = () => { som.moeda(); vibrar('leve'); topo(); };
  function missao({ ic = 'missoes', titulo, feito, total, premio, pago, fn }) {
    const pronto = feito >= total, l = html('div', `tarefa${pago ? ' paga' : pronto ? ' pronta' : ''}`, `<div class="selo">${icone(pago ? 'certo' : ic, 26)}</div><div class="meio"><b>${titulo}</b><div class="trilho"><i style="width:${Math.min(100, (100 * feito) / total)}%"></i></div><span>${Math.floor(feito)} de ${total}</span></div>`);
    const b = html('button', 'menor', pago ? 'Recebido' : premio); b.disabled = pago || !pronto; b.onclick = () => { fn(); ganhou(); }; l.append(b); return l;
  }
  let aba = 'hoje';
  function diario(qual = aba) {
    aba = qual; const p = D.pendentes(), marca = (n) => (n ? `<i>${n}</i>` : ''), t = abas([['hoje', 'Hoje'], ['semana', 'Semana'], ['conquistas', 'Conquistas'], ['evento', 'Evento']], aba, diario); t.classList.add('comMarca');
    if (p.semana) { const n = document.createElement('i'); n.textContent = String(p.semana); t.children[1].append(n); } // o número entra como texto, sem HTML
    [p.hoje + telas.presentesEsperando(), 0, p.conquistas, p.evento].forEach((n, i) => t.children[i].insertAdjacentHTML('beforeend', marca(n)));
    abrir('Diário', t, ...{ hoje, semana, conquistas, evento }[aba]());
  }
  function hoje() {
    const dia = peixeDoDia(estado.nivel, estado.regiao), h = horaCerta(), agora = doMapa(estado.regiao).filter((p) => !p.ponto && p.nivel <= estado.nivel && p.raridade < 4 && naHora(p, h)).slice(0, 4), partes = telas.faixaPresentes(() => diario('hoje'));
    if (D.diaDoBrinde() !== null) { const b = html('button', 'faixaBrinde' + (D.temBrinde() ? ' tem' : ''), `${icone('carimbo', 30)}<div><b>${D.temBrinde() ? 'Prêmio diário disponível' : 'Prêmio de hoje recebido'}</b><span>Dia ${D.diaDoBrinde() + 1} de 7</span></div><i class="seta"></i>`); b.onclick = () => { som.toque(); brindes(); }; partes.push(b); }
    const c = html('button', 'peixeDia', ''); c.append(figura(() => acoes.fotoPeixe(dia, { silhueta: !estado.album[dia.id] })), html('div', '', `<span>Peixe do dia: moedas em dobro</span><b>${estado.album[dia.id] ? dia.nome : '???'}</b><small>${agora.length ? `No horário: ${[...agora.filter((p) => estado.album[p.id]).map((p) => p.nome), ...(agora.some((p) => !estado.album[p.id]) ? [`${agora.filter((p) => !estado.album[p.id]).length} por descobrir`] : [])].join(', ')}` : 'Nenhum peixe no horário preferido agora'}</small>`)); c.onclick = () => { som.toque(); telas.ficha(dia, () => diario('hoje')); };
    partes.push(c, el('h3', null, 'Missões de hoje'), ...estado.missoes.lista.map((m) => missao({ titulo: m.texto, feito: m.feito, total: m.total, premio: moedaTxt(m.premio), pago: m.pago, fn: () => { D.receber.missao(m); diario(); } })));
    const E = acoes.encomendas(), abertas = [...E.lista, E.grande].filter((o) => o?.aceita && !o.paga).length;
    const enc = html('button', 'armazem', `${icone('loja', 30)}<div><b>Encomendas do armazém</b><span>${E.cesto.length ? `${E.cesto.length} no samburá para vender` : abertas ? `${abertas} em andamento` : 'Pedidos novos no balcão'}</span></div><i class="seta"></i>`);
    enc.onclick = () => { som.toque(); fechar(); acoes.irAoArmazem(); }; partes.push(enc);
    // previsão do tempo da região
    const hoje_ = dataDeHoje(), amanha = new Date(Date.parse(hoje_) + 864e5).toISOString().slice(0, 10); // depois da meia-noite, o tempo é o de amanhã
    const blocos = [0, 1, 2, 3].map((k) => { const q = ((Math.floor(h / 3) + k) * 3) % 24, cl = climaDe(estado.regiao, q, (Math.floor(h / 3) + k) * 3 < 24 ? hoje_ : amanha); return `<div class="${k ? '' : 'agora'}"><span>${k ? `${q}h` : 'Agora'}</span>${icone(cl === 'limpo' ? (q >= 19 || q < 5 ? 'lua' : 'sol') : cl, 30)}<b>${CLIMA[cl].nome}</b></div>`; });
    partes.push(el('h3', null, 'Previsão do tempo'), html('div', 'tempoDia', blocos.join('')), el('p', 'detalhe centro', luaCheia() ? 'Lua cheia: peixes noturnos aparecem mais à noite.' : CLIMA[acoes.clima()].texto));
    return partes;
  }
  function semana() {
    const s = estado.semanal, c = estado.carimbos, T = torneio(estado), eu = estado.torneio, lugar = lugarPorPeso(T, eu.kg), falta = faltaDaSemana(), d0 = numeroDoDia() - (7 - falta);
    const dias = html('div', 'carimbos', ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((l, i) => `<div class="${c.dias.includes(d0 + i) ? 'ok' : ''}${d0 + i === numeroDoDia() ? ' hoje' : ''}"><span>${l}</span><i>${c.dias.includes(d0 + i) ? icone('peixe', 24) : ''}</i></div>`).join(''));
    const tabela = html('div', 'torneio', T.marcas.map((m, i) => `<div class="${lugar === i + 1 ? 'eu ' : ''}t${i + 1}"><i>${i + 1}</i><b>${m.nome}</b><span>${kg(m.kg)} ou mais</span><small>${moedaTxt(PREMIO_TORNEIO[i])}</small></div>`).join(''));
    const disputa = T.liberado ? [html('div', 'faixaTorneio', `${icone('trofeu', 34)}<div><b>Torneio: maior peixe</b><span>${T.regiao.nome} · termina em ${falta === 1 ? 'menos de um dia' : `${falta} dias`}</span></div>`), telas.resumoDoTorneio(T.regiao.id, tabela, el('p', 'detalhe centro', !eu.kg ? `Pesque nesta região para participar. Participar já vale ${PREMIO_TORNEIO[3]} moedas.` : eu.servidor ? `Seu maior peixe: ${kg(eu.kg)}. O prêmio da classificação chega em Presentes.` : `Seu maior peixe: ${kg(eu.kg)}. O prêmio da marca alcançada é pago quando a semana termina.`))] : [html('div', 'faixaTorneio travada', `${icone('cadeado', 34)}<div><b>Torneio: maior peixe</b><span>Libera ao alcançar o ${ENTRADA_TORNEIO.nome}, no nível ${ENTRADA_TORNEIO.nivel}</span></div>`)];
    return [...disputa,
      el('h3', null, 'Missão da semana'), missao({ ic: 'estrela', titulo: s.texto, feito: s.feito, total: s.total, premio: moedaTxt(PREMIO_SEMANAL.moedas), pago: s.pago, fn: () => { D.receber.semanal(); diario(); } }), el('p', 'detalhe centro', `Prêmio extra: ${PREMIO_SEMANAL.qtd} iscas especiais.`),
      el('h3', null, `Presença: pesque em ${CARIMBO.dias} dias da semana`), dias, missao({ ic: 'carimbo', titulo: `${CARIMBO.moedas} moedas e ${CARIMBO.qtd} iscas especiais`, feito: c.dias.length, total: CARIMBO.dias, premio: 'Receber', pago: c.pago, fn: () => { D.receber.carimbo(); diario(); } })];
  }
  function conquistas() {
    const partes = [html('p', 'totalMedalhas', `${icone('medalha', 30)}<b>${totalMedalhas(estado)}</b><span>de ${CONQUISTAS.length * 3} medalhas</span>`)];
    for (const g of [...new Set(CONQUISTAS.map((c) => c.g))]) {
      partes.push(el('h3', null, g));
      for (const c of [...CONQUISTAS.filter((q) => q.g === g)].sort((a, b) => (grauDe(b, estado) > (estado.medalhas[b.id] || 0)) - (grauDe(a, estado) > (estado.medalhas[a.id] || 0)))) {
        const grau = grauDe(c, estado), pego = estado.medalhas[c.id] || 0, receber = grau > pego, alvo = c.metas[Math.min(2, receber ? pego : grau)], n = c.conta(estado);
        const l = html('div', `tarefa conquista${receber ? ' pronta' : ''}`, `<div class="selo g${receber ? pego + 1 : grau}">${icone('medalha', 30)}</div><div class="meio"><b>${c.nome}</b><span>${c.texto}: ${n.toLocaleString('pt-BR')} de ${alvo.toLocaleString('pt-BR')}</span><div class="trilho"><i style="width:${Math.min(100, (100 * n) / alvo)}%"></i></div></div>`);
        const b = html('button', 'menor', grau === 3 && !receber ? 'Completa' : moedaTxt(PREMIO_MEDALHA[Math.min(2, pego)])); b.disabled = !receber; b.setAttribute('aria-label', MEDALHA[Math.min(2, pego)]); b.onclick = () => { D.receber.conquista(c); ganhou(); diario('conquistas'); }; l.append(b); partes.push(l);
      }
    }
    return partes;
  }
  function evento() {
    const ev = acoes.evento(), q = estado.evento, valem = ev.id === 'aguas' ? [] : doMapa(estado.regiao).filter((p) => ev.vale(p, 'massa')), g = el('div', 'grade');
    for (const p of valem) { const reg = pegouEm(estado.album, p, estado.regiao) ? estado.album[p.id] : null, c = el('button', 'carta' + (reg ? '' : ' falta')); c.append(figura(() => acoes.fotoPeixe(p, { silhueta: !reg })), el('b', null, reg ? p.nome : '???')); c.onclick = () => { som.toque(); telas.ficha(p, () => diario('evento')); }; g.append(c); }
    return [html('div', `cartazEvento ${ev.id}`, `<h2>${ev.nome}</h2><p>${ev.texto}</p>`), missao({ ic: 'estrela', titulo: ev.id === 'aguas' ? `Encontre ${META_EVENTO} objetos` : `Pesque ${META_EVENTO} peixes do evento`, feito: Math.min(META_EVENTO, q.feito), total: META_EVENTO, premio: 'Receber', pago: q.pago, fn: () => { D.receber.evento(); acoes.mudou(); diario(); } }),
      el('p', 'detalhe centro', ev.brinde ? `Prêmio: ${ev.brinde[2]}, exclusivo do evento, e 300 moedas. Termina em ${String(ev.ate % 100).padStart(2, '0')}/${String(Math.floor(ev.ate / 100)).padStart(2, '0')}.` : 'Prêmio: 200 moedas e 3 iscas especiais. Um evento novo toda segunda-feira.'), ...(valem.length ? [el('h3', null, 'Peixes do evento nesta região'), g] : [])];
  }
  function brindes() {
    const d = D.diaDoBrinde(), pegos = estado.brinde.pegos, g = el('div', 'brindes');
    BRINDES.forEach((b, i) => g.append(html('div', `${i === 6 ? 'largo ' : ''}${pegos.includes(i) ? 'pego' : i < d ? 'perdido' : i === d ? 'hoje' : ''}${b.raro ? ' raro' : ''}`, `<span>Dia ${i + 1}</span>${icone(b.icone, 40)}<b>${b.texto}</b>${pegos.includes(i) ? `<em>${icone('certo', 34)}</em>` : i < d ? '<small>Perdido</small>' : ''}`)));
    const b = el('button', 'principal', D.temBrinde() ? 'Receber' : 'Volte amanhã'); b.disabled = !D.temBrinde(); b.onclick = () => { D.receber.brinde(); acoes.mudou(); som.pegou(); vibrar('forte'); topo(); brindes(); if (!estado.avisos.convidado) setTimeout(() => telas.convite(), 1500); };
    abrir('Prêmio diário', el('p', 'detalhe centro', 'Um prêmio por dia na primeira semana. Entre todos os dias para não perder nenhum.'), g, b);
  }
  return { diario, brindes };
}
