// Amigos: lista, código, pedidos e o álbum de cada um. Quem fala com o servidor é nuvem.amigos (nuvem-amigos.js).
import { PEIXES, REGIOES, COR_RARIDADE } from './peixes.js';
import { MOLDURAS, maestriaDe } from './regras.js';
import { copiar } from './sistema.js';

const ERRO = { codigo: 'Código não encontrado. Confira e tente novamente.', voce: 'Este é o seu próprio código.', ja: 'Vocês já são amigos ou há um pedido em aberto.', cheio: 'Limite de amigos atingido.', espera: 'Muitas tentativas. Aguarde uma hora e tente novamente.', semInternet: 'Conecte-se à internet para continuar.', recusou: 'Não foi possível concluir. Tente novamente em alguns instantes.' };
const comTraco = (c) => c.replace(/^(.{4})(.+)$/, '$1-$2');
const erroDe = (e) => ERRO[e] || ERRO.recusou;

export function telasDosAmigos(kit, telas) {
  const { $, el, html, kg, icone, estado, acoes, abrir, comVolta, som, vibrar, folha, janela, grupo, figura } = kit, A = () => acoes.nuvem?.amigos;
  const tem = () => !!acoes.nuvem?.disponivel() && !!A()?.existe(), titulo = () => (janela.hidden ? '' : folha.querySelector('h2')?.textContent);
  function retrato(p) { const m = MOLDURAS.find((q) => q.id === p.moldura) || MOLDURAS[0], d = el('div', 'retrato'); d.style.setProperty('--m1', m.cor[0]); d.style.setProperty('--m2', m.cor[1]); d.append(figura(() => acoes.retratoDele(p.roupa)), el('i', null, p.nivel)); return d; }
  const recado = (t) => { const r = el('p', 'erroConta', t); r.setAttribute('role', 'alert'); return r; };
  function linha(p, sub, ...botoes) { const l = el(botoes.length ? 'div' : 'button', 'amigo'), m = el('div', 'meio'); m.append(el('b', null, p.nome), el('span', null, sub)); l.append(retrato(p), m, ...botoes); return l; }
  const especies = (n) => `${n} ${n === 1 ? 'espécie' : 'espécies'}`;

  function amigos(aviso = '') {
    const { codigo, amigos: l, pedidos, enviados } = A().lista(), partes = []; if (aviso) partes.push(recado(aviso));
    const meu = html('div', 'meuCodigo', `<span>Seu código</span><b></b>`), c = el('button', 'menor', 'Copiar'); meu.querySelector('b').textContent = comTraco(codigo) || '----'; c.disabled = !codigo; c.onclick = () => { som.toque(); copiar(codigo); c.textContent = 'Copiado'; }; meu.append(c); partes.push(meu);
    const f = el('form', 'resgate'), i = el('input', 'campo'), e = el('p', 'erroConta'), b = el('button', 'principal', 'Enviar pedido'); f.noValidate = true; e.hidden = true; e.setAttribute('role', 'alert');
    for (const [k, v] of Object.entries({ 'aria-label': 'Código do amigo', placeholder: 'Código do amigo', autocapitalize: 'characters', autocorrect: 'off', autocomplete: 'off', spellcheck: 'false', maxlength: 14, enterkeyhint: 'send' })) i.setAttribute(k, v);
    i.oninput = () => { e.hidden = true; };
    f.onsubmit = async (ev) => {
      ev.preventDefault(); if (b.disabled) return; som.toque(); if (i.value.replace(/[^a-z0-9]/gi, '').length < 8) { e.textContent = 'Digite o código completo.'; e.hidden = false; return; }
      b.disabled = true; b.textContent = 'Enviando...'; i.blur(); const r = await A().pedir(i.value); if (titulo() !== 'Amigos') return;
      if (r.ok) { vibrar('leve'); return amigos(); } b.disabled = false; b.textContent = 'Enviar pedido'; e.textContent = erroDe(r.erro); e.hidden = false;
    };
    f.append(i, e, b);
    const bot = (cls, t, nome, fn) => { const q = el('button', cls, t); q.setAttribute('aria-label', `${t}: ${nome}`); q.onclick = async () => { som.toque(); q.disabled = true; const r = await fn(); if (titulo() === 'Amigos') amigos(r.ok ? '' : erroDe(r.erro)); }; return q; };
    if (pedidos.length) partes.push(grupo('Pedidos recebidos', ...pedidos.map((p) => linha(p, `Nível ${p.nivel}`, bot('menor', 'Aceitar', p.nome, () => A().responder(p.id, true)), bot('menor neutro', 'Recusar', p.nome, () => A().responder(p.id, false))))));
    if (l.length) partes.push(grupo(`Amigos (${l.length})`, ...[...l].sort((a, b_) => b_.especies - a.especies).map((p) => { const q = linha(p, `${p.titulo || `Nível ${p.nivel}`} · ${especies(p.especies)}`); q.append(html('i', 'seta', '')); q.onclick = () => { som.toque(); abrirPerfil(p); }; return q; })));
    else if (!pedidos.length) partes.push(el('p', 'detalhe centro', 'Envie seu código a um amigo, ou digite o dele, para verem o álbum um do outro.'));
    if (enviados.length) partes.push(grupo('Pedidos enviados', ...enviados.map((p) => linha(p, 'Aguardando resposta', bot('menor neutro', 'Cancelar', p.nome, () => A().remover(p.id))))));
    partes.push(f); abrir('Amigos', comVolta(() => telas.perfil()), ...partes);
  }
  function abrirAmigos() { amigos(); const antes = JSON.stringify(A().lista()); A().buscar(true).then((ok) => { if (titulo() !== 'Amigos') return; if (!ok) return amigos(ERRO.semInternet); if (JSON.stringify(A().lista()) !== antes && !folha.querySelector('.resgate .campo')?.value) amigos(); }); }

  async function abrirPerfil(p) {
    abrir(p.nome, comVolta(() => amigos()), el('p', 'detalhe centro', 'Abrindo o álbum...')); const r = await A().ver(p.id); if (titulo() !== p.nome) return;
    if (!r.ok) return amigos(erroDe(r.erro)); ficha(r.perfil, r.antigo);
  }
  function ficha(p, antigo, regiao = 'lago') {
    const alto = el('div', 'ficha'), meio = el('div', 'meio'), num = (v, x) => `<div><b>${v}</b><span>${x}</span></div>`, dele = Object.keys(p.album), ambos = dele.filter((id) => estado.album[id]).length;
    meio.append(el('b', 'nomeAmigo', p.nome), el('span', null, `Nível ${p.nivel}${p.titulo ? ` · ${p.titulo}` : ''}`)); alto.append(retrato(p), meio);
    const partes = [alto]; if (antigo) partes.push(recado('Sem internet: este é o último álbum visto.'));
    partes.push(html('div', 'numeros quatro', num(p.total, 'peixes') + num(p.especies, 'espécies') + num(ambos, 'em comum') + num(dele.length - ambos, 'só do amigo')));
    const maior = dele.map((id) => ({ p: PEIXES.find((q) => q.id === id), ...p.album[id] })).sort((a, b) => b.recorde - a.recorde)[0], meu = Object.entries(estado.album).sort((a, b) => b[1].recorde - a[1].recorde)[0];
    if (maior) { const par = el('div', 'destaques'), q = (t, x, ouro, peso) => { const d = el('div', 'destaque'), m = el('div'); m.append(el('span', null, t), el('b', null, x.nome), el('small', null, kg(peso))); d.append(figura(() => acoes.fotoPeixe(x, { dourado: ouro })), m); return d; }; par.append(q('Maior do amigo', maior.p, maior.dourado, maior.recorde)); const m = meu && PEIXES.find((x) => x.id === meu[0]); if (m) par.append(q('O seu maior', m, meu[1].dourado, meu[1].recorde)); partes.push(par); }
    const regioes = el('div', 'regioes'); for (const r of REGIOES) { const l = PEIXES.filter((q) => q.regiao === r.id), b = el('button', r.id === regiao ? 'sel' : ''); b.append(el('b', null, r.nome.replace(' da Fazenda', '').replace('Rio ', '')), el('span', null, `${l.filter((q) => p.album[q.id]).length}/${l.length}`)); b.onclick = () => { som.toque(); const y = folha.querySelector('.regioes').getBoundingClientRect().top; ficha(p, antigo, r.id); const n = folha.querySelector('.regioes'); if (n) n.closest('#folha,.corpo,*')?.scrollBy?.(0, n.getBoundingClientRect().top - y); }; regioes.append(b); }
    const g = el('div', 'grade doAmigo'); for (const q of PEIXES.filter((x) => x.regiao === regiao)) { const r = p.album[q.id], eu = estado.album[q.id], c = el('div', `carta${r ? '' : ' falta'}${r?.dourado ? ' ouro' : ''}`), mg = maestriaDe(q, r); c.style.setProperty('--raro', COR_RARIDADE[q.raridade]);
      c.append(figura(() => acoes.fotoPeixe(q, { silhueta: !r, dourado: r?.dourado })), el('b', null, r || eu ? q.nome : '???'), el('small', null, r ? kg(r.recorde) : eu ? 'Só você tem' : '')); if (mg) c.append(html('i', `grauDele g${mg}`, icone('medalha', 17))); if (r && !eu) c.append(el('em', 'hora', 'falta a você')); g.append(c); }
    const mais = el('div', 'cartela'); for (const [t, fn] of [['Remover amigo', () => confirmar(p, 'Remover amigo', `${p.nome} deixará de ver o seu álbum, e você o dele.`, 'Remover', () => A().remover(p.id))], ['Bloquear', () => confirmar(p, 'Bloquear', `${p.nome} não poderá mais enviar pedidos a você.`, 'Bloquear', () => A().bloquear(p.id))], ['Denunciar', () => denunciar(p)]]) { const b = html('button', 'linha', `<b>${t}</b><i class="seta"></i>`); b.onclick = () => { som.toque(); fn(); }; mais.append(b); }
    partes.push(regioes, g, mais); abrir(p.nome, comVolta(() => amigos()), ...partes);
  }
  function confirmar(p, t, texto, rotulo, fn) {
    const c = el('div', 'centro'), sim = el('button', 'principal', rotulo), nao = el('button', 'secundario', 'Cancelar'); sim.onclick = async () => { som.toque(); sim.disabled = true; const r = await fn(); if (titulo() === t) amigos(r.ok ? '' : erroDe(r.erro)); }; nao.onclick = () => { som.toque(); abrirPerfil(p); };
    c.append(el('p', null, texto), sim, nao); abrir(t, comVolta(() => abrirPerfil(p)), c);
  }
  function denunciar(p) { const l = el('div', 'cartela'); for (const [id, t] of [['nome', 'Nome ofensivo'], ['passar', 'Finge ser outra pessoa'], ['outro', 'Outro motivo']]) { const b = html('button', 'linha', `<b>${t}</b><i class="seta"></i>`); b.onclick = async () => { som.toque(); b.disabled = true; const r = await A().denunciar(p.id, id); if (titulo() === 'Denunciar') amigos(r.ok ? 'Denúncia enviada. Obrigado por avisar.' : erroDe(r.erro)); }; l.append(b); } abrir('Denunciar', comVolta(() => abrirPerfil(p)), el('p', 'detalhe centro', `O que há de errado com ${p.nome}? A denúncia é analisada por nós, e a pessoa não é avisada.`), l); }

  /** Marca de pedidos à espera, no nível (que abre o perfil). */
  function pintarAmigos() { const a = $('#menu [data-menu=amigos]'); if (!a) return; a.hidden = !tem(); const n = tem() ? A().lista().pedidos.length : 0; let m = a.querySelector('em'); if (!n) return m?.remove(); if (!m) a.append(m = el('em')); m.textContent = n; }
  return {
    pintarAmigos, abrirAmigos,
    /** O código, para mostrar embaixo do nome no Perfil. Um toque copia. Nada enquanto o servidor não o entregar. */
    codigoNoPerfil() {
      const c = tem() && A().lista().codigo; if (!c) return []; const b = el('button', 'codigoPerfil'), t = el('b', null, comTraco(c)), s = el('span', null, 'Copiar'); b.append(t, s); b.setAttribute('aria-label', 'Copiar seu código de amigo');
      b.onclick = () => { som.toque(); copiar(c); s.textContent = 'Copiado'; }; return [b];
    },
    /** Linha para o Perfil. Vazio enquanto o servidor não tiver a função. */
    atalhoAmigos() { if (!tem()) return []; const { amigos: l, pedidos } = A().lista(), b = html('button', 'linha', `${icone('album', 22)}<b>Amigos</b><span>${pedidos.length ? `${pedidos.length} ${pedidos.length === 1 ? 'pedido novo' : 'pedidos novos'}` : l.length ? `${l.length} no total` : 'Adicione por código'}</span><i class="seta"></i>`); b.onclick = () => { som.toque(); abrirAmigos(); }; return [b]; },
  };
}
