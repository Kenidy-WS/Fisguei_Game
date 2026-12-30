// Amigos: lista, código, pedidos e o álbum de cada um. Quem fala com o servidor é nuvem.amigos (nuvem-amigos.js).
import { PEIXES, REGIOES, COR_RARIDADE } from './peixes.js';
import { MOLDURAS, maestriaDe } from './regras.js';
import { copiar } from './sistema.js';

const ERRO = { codigo: 'Código não encontrado. Confira e tente novamente.', voce: 'Este é o seu próprio código.', ja: 'Vocês já são amigos ou há um pedido em aberto.', cheio: 'Limite de amigos atingido.', espera: 'Muitas tentativas. Aguarde uma hora e tente novamente.', semInternet: 'Conecte-se à internet para continuar.', recusou: 'Não foi possível concluir. Tente novamente em alguns instantes.' };
const comTraco = (c) => c.replace(/^(.{4})(.+)$/, '$1-$2');
const erroDe = (e) => ERRO[e] || ERRO.recusou;

export function telasDosAmigos(kit, telas) {
  const { $, el, html, kg, icone, estado, acoes, abrir, comVolta, som, vibrar, folha, janela, grupo, figura, abas, perguntar, fechar } = kit, A = () => acoes.nuvem?.amigos;
  const tem = () => !!acoes.nuvem?.disponivel() && !telas.semConta() && !!A()?.existe(), titulo = () => (janela.hidden ? '' : folha.querySelector('h2')?.textContent);
  function retrato(p) { const m = MOLDURAS.find((q) => q.id === p.moldura) || MOLDURAS[0], d = el('div', 'retrato'); d.style.setProperty('--m1', m.cor[0]); d.style.setProperty('--m2', m.cor[1]); d.append(figura(() => acoes.retratoDele(p.roupa)), el('i', null, p.nivel)); return d; }
  const recado = (t) => { const r = el('p', 'erroConta', t); r.setAttribute('role', 'alert'); return r; };
  /** O servidor só informa quem está no jogo depois do pedido da seção 12 de NUVEM.md. Até lá, nada de status. */
  const status = (p) => (typeof p.online === 'boolean' ? el('span', `status${p.online ? ' sim' : ''}`, p.online ? 'Online' : 'Offline') : null);
  function linha(p, sub, botoes = [], tocar) {
    const l = el('div', 'amigo'), r = retrato(p), m = el(tocar ? 'button' : 'div', 'meio'), st = status(p); m.append(el('b', null, p.nome), el('span', null, sub));
    if (st) { m.append(st); r.append(el('b', `bola${p.online ? ' sim' : ''}`)); }
    if (tocar) m.onclick = r.onclick = () => { som.toque(); tocar(); };
    l.append(r, m, ...botoes); return l;
  }
  const especies = (n) => `${n} ${n === 1 ? 'espécie' : 'espécies'}`;
  const cartela = (...filhos) => { const c = el('div', 'cartela'); c.append(...filhos); return c; };
  const titulinho = (t) => el('h3', 'tit', t);
  const pontos = (nome, fn) => { const b = html('button', 'tresPontos', icone('pontos', 24)); b.setAttribute('aria-label', `Opções: ${nome}`); b.onclick = () => { som.toque(); fn(); }; return b; };
  const opcao = (ic, t, sub) => `${icone(ic, 26)}<b>${t}${sub ? `<small>${sub}</small>` : ''}</b><i class="seta"></i>`;

  /** "Mostrar quando estou online": só aparece quando o servidor entregar a preferência. */
  function chaveOnline(redesenhar) {
    const v = tem() ? A().lista().mostrar_online : undefined; if (typeof v !== 'boolean' || !A().mostrarOnline) return null;
    const l = html('div', 'linha', `${icone('amigos', 30)}<b>Mostrar quando estou online<small>${v ? 'Seus amigos veem você no jogo' : 'Os amigos veem você como offline'}</small></b>`), b = el('button', `chave${v ? ' ligada' : ''}`);
    b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', v); b.setAttribute('aria-label', 'Mostrar quando estou online');
    b.onclick = async () => { som.toque(); b.disabled = true; await A().mostrarOnline(!v); redesenhar(); }; l.append(b); const c = cartela(l); c.classList.add('aj'); return c;
  }

  function meuCodigo(codigo) {
    const meu = html('div', 'meuCodigo', `<div><span>Seu código</span><b></b></div>`), c = el('button', 'menor', 'Copiar'); meu.querySelector('b').textContent = comTraco(codigo) || '----'; c.disabled = !codigo; c.onclick = () => { som.toque(); copiar(codigo); c.textContent = 'Copiado'; }; meu.append(c); return meu;
  }

  /** ID do jogador, pequeno no perfil. Tocar copia. É o mesmo código usado para adicionar amigo. */
  function idJogador(codigo) {
    if (!codigo) return null; const b = el('button', 'idJogador', `ID ${comTraco(codigo)}`); b.setAttribute('aria-label', 'Copiar o ID');
    b.onclick = () => { som.toque(); copiar(codigo); b.textContent = 'ID copiado'; setTimeout(() => { b.textContent = `ID ${comTraco(codigo)}`; }, 1400); }; return b;
  }

  let aba = 'lista';
  function amigos(aviso = '', qual = aba) {
    aba = qual; const { codigo, amigos: l, pedidos, enviados, bloqueados = [] } = A().lista(), partes = [];
    const topoAbas = abas([['lista', 'Amigos'], ['pedidos', 'Pedidos'], ['add', 'Adicionar']], aba, (k) => amigos('', k));
    if (pedidos.length) topoAbas.children[1].append(el('em', null, pedidos.length));
    partes.push(topoAbas); if (aviso) partes.push(recado(aviso));
    const acao = (cls, t, nome, fn) => { const q = el('button', cls, t); q.setAttribute('aria-label', `${t}: ${nome}`); q.onclick = async () => { som.toque(); q.disabled = true; const r = await fn(); if (titulo() === 'Amigos') amigos(r.ok ? '' : erroDe(r.erro)); }; return q; };
    if (aba === 'lista') {
      if (l.length) {
        const ordem = [...l].sort((a, b) => !!b.online - !!a.online || b.especies - a.especies);
        partes.push(cartela(...ordem.map((p) => linha(p, `${p.titulo || `Nível ${p.nivel}`} · ${especies(p.especies)}`, [pontos(p.nome, () => menu(p))], () => abrirPerfil(p)))), el('p', 'detalhe centro', 'Toque num amigo para ver o álbum.'));
      } else {
        const v = el('div', 'semAmigos'), b = el('button', 'principal', 'Adicionar amigo'); v.innerHTML = icone('amigos', 84); b.onclick = () => { som.toque(); amigos('', 'add'); };
        v.append(el('b', null, 'Nenhum amigo ainda'), el('p', 'detalhe centro', 'Troquem códigos para ver o álbum um do outro.'), b); partes.push(v);
      }
      const c = chaveOnline(() => titulo() === 'Amigos' && amigos()); if (c) partes.push(c);
    } else if (aba === 'pedidos') {
      partes.push(titulinho('Recebidos'), pedidos.length ? cartela(...pedidos.map((p) => { const q = linha(p, `Nível ${p.nivel} quer ser seu amigo`), d = el('div', 'respostas'); d.append(acao('principal', 'Aceitar', p.nome, () => A().responder(p.id, true)), acao('secundario', 'Recusar', p.nome, () => A().responder(p.id, false))); q.classList.add('pedido'); q.append(d); return q; })) : el('p', 'detalhe centro', 'Nenhum pedido recebido.'));
      if (enviados.length) partes.push(titulinho('Enviados'), cartela(...enviados.map((p) => linha(p, 'Aguardando resposta', [acao('menor neutro', 'Cancelar', p.nome, () => A().remover(p.id))]))));
    } else {
      const meu = meuCodigo(codigo);
      const f = el('form', 'resgate'), i = el('input', 'campo'), e = el('p', 'erroConta'), b = el('button', 'principal', 'Enviar pedido'); f.noValidate = true; e.hidden = true; e.setAttribute('role', 'alert');
      for (const [k, v] of Object.entries({ 'aria-label': 'Código do amigo', placeholder: 'XXXX-XXXX', autocapitalize: 'characters', autocorrect: 'off', autocomplete: 'off', spellcheck: 'false', maxlength: 14, enterkeyhint: 'send' })) i.setAttribute(k, v);
      i.oninput = () => { e.hidden = true; };
      f.onsubmit = async (ev) => {
        ev.preventDefault(); if (b.disabled) return; som.toque(); if (i.value.replace(/[^a-z0-9]/gi, '').length < 8) { e.textContent = 'Digite o código completo.'; e.hidden = false; return; }
        b.disabled = true; b.textContent = 'Enviando...'; i.blur(); const r = await A().pedir(i.value); if (titulo() !== 'Amigos') return;
        if (r.ok) { vibrar('leve'); return amigos('', 'pedidos'); } b.disabled = false; b.textContent = 'Enviar pedido'; e.textContent = erroDe(r.erro); e.hidden = false;
      };
      f.append(i, e, b);
      const bq = html('button', 'linha', opcao('cadeado', 'Jogadores bloqueados', `${bloqueados.length} na lista`)); bq.onclick = () => { som.toque(); abrirBloqueados(); }; const cb = cartela(bq); cb.classList.add('aj');
      partes.push(meu, titulinho('Código do amigo'), f, cb);
    }
    abrir('Amigos', ...partes);
  }
  function abrirAmigos() { if (telas.semConta()) return telas.convidarConta(); amigos('', A().lista().pedidos.length ? 'pedidos' : 'lista'); const antes = JSON.stringify(A().lista()); A().buscar(true).then((ok) => { if (titulo() !== 'Amigos') return; if (!ok) return amigos(ERRO.semInternet); if (JSON.stringify(A().lista()) !== antes && !folha.querySelector('.resgate .campo')?.value) amigos(); }); }

  function abrirBloqueados(aviso = '') {
    const l = A().lista().bloqueados || [], partes = []; if (aviso) partes.push(recado(aviso));
    partes.push(l.length ? cartela(...l.map((p) => {
      const q = html('div', 'amigo', icone('cadeado', 30)), m = el('div', 'meio'), b = el('button', 'menor neutro', 'Desbloquear'); m.append(el('b', null, p.nome), el('span', null, 'Não vê você nem envia pedidos'));
      b.onclick = () => { som.toque(); perguntar(`Desbloquear ${p.nome}?`, [['Desbloquear', async () => { const r = await A().desbloquear(p.id); if (titulo() === 'Bloqueados') abrirBloqueados(r.ok ? '' : erroDe(r.erro)); }]], 'Poderá enviar pedidos novamente. A amizade não volta sozinha.'); };
      q.append(m, b); return q;
    })) : el('p', 'detalhe centro', 'Nenhum jogador bloqueado.'));
    abrir('Bloqueados', comVolta(() => amigos('', 'add')), ...partes);
  }

  /** Três pontos: remover, bloquear e denunciar, cada um com a sua confirmação. */
  function menu(p) {
    const feito = (fn, aviso = '') => async () => { const r = await fn(); if (!janela.hidden) amigos(r.ok ? aviso : erroDe(r.erro), 'lista'); };
    const linhaDe = (ic, t, sub, fn) => { const b = html('button', 'linha', opcao(ic, t, sub)); b.onclick = () => { som.toque(); b.closest('.acoesSobre').remove(); fn(); }; return b; };
    const c = cartela(
      linhaDe('sair', 'Remover amigo', 'Deixam de ver o álbum um do outro', () => perguntar(`Remover ${p.nome}?`, [['Remover', feito(() => A().remover(p.id)), false, 'principal vermelho']], 'Vocês deixam de ver o álbum um do outro.')),
      linhaDe('cadeado', 'Bloquear', 'Não poderá enviar pedidos a você', () => perguntar(`Bloquear ${p.nome}?`, [['Bloquear', feito(() => A().bloquear(p.id)), false, 'principal vermelho']], 'Sai da sua lista e não pode enviar novos pedidos.')),
      linhaDe('ajuda', 'Denunciar', 'A pessoa não é avisada', () => perguntar(`Denunciar ${p.nome}`, [['nome', 'Nome ofensivo'], ['passar', 'Finge ser outra pessoa'], ['outro', 'Outro motivo']].map(([id, t]) => [t, feito(() => A().denunciar(p.id, id), 'Denúncia enviada. Obrigado por avisar.'), false, 'secundario']), 'A denúncia é analisada por nós.')));
    c.classList.add('aj'); perguntar(p.nome, [c]);
  }

  async function abrirPerfil(p) {
    abrir(p.nome, comVolta(() => amigos('', 'lista')), el('p', 'detalhe centro', 'Abrindo o álbum...')); const r = await A().ver(p.id); if (titulo() !== p.nome) return;
    if (!r.ok) return amigos(erroDe(r.erro)); ficha(r.perfil, r.antigo);
  }
  function ficha(p, antigo, regiao = 'lago') {
    const alto = el('div', 'ficha'), meio = el('div', 'meio'), num = (v, x) => `<div><b>${v}</b><span>${x}</span></div>`, dele = Object.keys(p.album), ambos = dele.filter((id) => estado.album[id]).length;
    meio.append(el('b', 'nomeAmigo', p.nome), el('span', null, `Nível ${p.nivel}${p.titulo ? ` · ${p.titulo}` : ''}`)); { const i = idJogador(p.codigo); if (i) meio.append(i); } alto.append(retrato(p), meio);
    { const st = status(A().lista().amigos.find((q) => q.id === p.id) || {}); if (st) meio.append(st); alto.append(pontos(p.nome, () => menu(p))); }
    const partes = [alto]; if (antigo) partes.push(recado('Sem internet: este é o último álbum visto.'));
    partes.push(html('div', 'numeros quatro', num(p.total, 'peixes') + num(p.especies, 'espécies') + num(ambos, 'em comum') + num(dele.length - ambos, 'faltam a você')));
    const maior = dele.map((id) => ({ p: PEIXES.find((q) => q.id === id), ...p.album[id] })).sort((a, b) => b.recorde - a.recorde)[0], meu = Object.entries(estado.album).sort((a, b) => b[1].recorde - a[1].recorde)[0];
    if (maior) { const par = el('div', 'destaques'), q = (t, x, ouro, peso) => { const d = el('div', 'destaque'), m = el('div'); m.append(el('span', null, t), el('b', null, x.nome), el('small', null, kg(peso))); d.append(figura(() => acoes.fotoPeixe(x, { dourado: ouro })), m); return d; }; par.append(q('Maior do amigo', maior.p, maior.dourado, maior.recorde)); const m = meu && PEIXES.find((x) => x.id === meu[0]); if (m) par.append(q('O seu maior', m, meu[1].dourado, meu[1].recorde)); partes.push(par); }
    const regioes = el('div', 'regioes'); for (const r of REGIOES) { const l = PEIXES.filter((q) => q.regiao === r.id), b = el('button', r.id === regiao ? 'sel' : ''); b.append(el('b', null, r.nome.replace(' da Fazenda', '').replace('Rio ', '')), el('span', null, `${l.filter((q) => p.album[q.id]).length}/${l.length}`)); b.onclick = () => { som.toque(); const y = folha.querySelector('.regioes').getBoundingClientRect().top; ficha(p, antigo, r.id); const n = folha.querySelector('.regioes'); if (n) n.closest('#folha,.corpo,*')?.scrollBy?.(0, n.getBoundingClientRect().top - y); }; regioes.append(b); }
    const g = el('div', 'grade doAmigo'); for (const q of PEIXES.filter((x) => x.regiao === regiao)) { const r = p.album[q.id], eu = estado.album[q.id], c = el('div', `carta${r ? '' : ' falta'}${r?.dourado ? ' ouro' : ''}`), mg = maestriaDe(q, r); c.style.setProperty('--raro', COR_RARIDADE[q.raridade]);
      c.append(figura(() => acoes.fotoPeixe(q, { silhueta: !r, dourado: r?.dourado })), el('b', null, r || eu ? q.nome : '???'), el('small', null, r ? kg(r.recorde) : eu ? 'Só você tem' : '')); if (mg) c.append(html('i', `grauDele g${mg}`, icone('medalha', 17))); if (r && !eu) c.append(el('em', 'hora', 'falta a você')); g.append(c); }
    partes.push(regioes, g); abrir(p.nome, comVolta(() => amigos('', 'lista')), ...partes);
  }

  /** Marca de pedidos à espera, no nível (que abre o perfil). */
  function pintarAmigos() { const a = $('#menu [data-menu=amigos]'); if (!a) return; a.hidden = !tem() && !telas.semConta(); const n = tem() ? A().lista().pedidos.length : 0; let m = a.querySelector('em'); if (!n) return m?.remove(); if (!m) a.append(m = el('em')); m.textContent = n; }
  return {
    pintarAmigos, abrirAmigos,
    meuId: () => (tem() ? idJogador(A().lista().codigo) : null),
  };
}
