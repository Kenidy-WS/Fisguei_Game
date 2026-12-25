// Telas de entrada e de conta. Quem fala com o servidor é a nuvem (nuvem.js): aqui só o contrato da seção 4 de docs/NUVEM.md.
// Sem nuvem ligada, nada disto aparece e o jogo abre direto na capa.
const LOGO = {
  apple: `<svg width="20" height="24" viewBox="0 0 384 512" fill="#fff" aria-hidden="true"><path d="M318.700 268.700c-.2-36.700 16.400-64.400 50-84.800-18.800-26.900-47.200-41.700-84.700-44.600-35.500-2.800-74.300 20.700-88.500 20.700-15 0-49.400-19.700-76.400-19.700C63.300 141.200 4 184.800 4 273.500q0 39.300 14.400 81.200c12.800 36.700 59 126.700 107.200 125.200 25.200-.6 43-17.900 75.800-17.900 31.800 0 48.300 17.900 76.400 17.900 48.600-.7 90.400-82.500 102.600-119.300-65.200-30.700-61.700-90-61.700-91.900zm-56.600-164.200c27.300-32.400 24.800-61.900 24-72.500-24.100 1.400-52 16.400-67.900 34.900-17.500 19.800-27.800 44.300-25.600 71.900 26.100 2 49.900-11.400 69.500-34.300z"/></svg>`,
  google: `<svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>`,
  email: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.500 6.500l8.500 7 8.500-7"/></svg>`,
};
/** Boia que balança enquanto a resposta não vem. */
const BOIA = '<svg class="boiaEspera" viewBox="0 0 24 30" width="20" height="25" aria-hidden="true"><path d="M12 1v8" stroke="#f2b441" stroke-width="3" stroke-linecap="round"/><path d="M3 17a9 9 0 0 1 18 0z" fill="#e0412c"/><path d="M3 17a9 9 0 0 0 18 0z" fill="#fdf6e6"/><path d="M3 17a9 9 0 0 1 18 0 9 9 0 0 1-18 0z" fill="none" stroke="#5b3820" stroke-width="1.500"/></svg>';
const FORMA = { apple: ['Apple', 'a Apple'], google: ['Google', 'o Google'], email: ['E-mail', 'e-mail'] };
const traco = (d) => `<svg class="nuvemIc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18a4.500 4.500 0 0 1-.5-9A6 6 0 0 1 18 9.500a4.300 4.300 0 0 1-.5 8.500z"/><path d="${d}"/></svg>`;
const COM = traco('M9.500 13.500l2 2 3.500-4'), SEM = traco('M4 4l16 17');
/** Erros do contrato, em palavras do jogo. */
const ERRO = {
  semInternet: 'Sem internet. Só a primeira entrada precisa dela; depois você pesca em qualquer lugar.',
  recusou: 'Não deu para entrar agora. Tente de novo daqui a pouco.', iphone: 'O iPhone não respondeu. Feche o jogo, abra e tente de novo.',
  email: 'Esse e-mail está incompleto.', codigo: 'Código errado. Use o do e-mail mais recente.', vencido: 'Esse código venceu. Peça outro.', emUso: 'Essa entrada já é de outra conta.', ultima: 'Deixe ao menos uma forma ligada.',
};
const erroDe = (e) => ERRO[e] || ERRO.recusou;

export function telasDaConta(kit, telas) {
  const { $, el, html, icone, estado, acoes, abrir, som, grupo, porta, voltarAjustes, folha, janela } = kit, nuvem = acoes.nuvem;
  const ligada = () => !!nuvem?.disponivel();
  const contaAberta = () => !janela.hidden && folha.querySelector('h2')?.textContent === 'Conta';
  const capa = () => $('#capa'), abertura = () => $('#abertura');
  let ocupado = false, enderecoAtual = '';

  // ----- entrada: a marca, o convite e as formas de entrar -----
  function entrada(recado = '') {
    fecharFolha(); abertura().classList.add('entrando');
    const c = el('div', 'cartaoCapa entrada'); c.append(el('h2', null, 'Entre para pescar'), el('p', null, 'Seu álbum fica guardado, mesmo se trocar de celular.'));
    const r = el('p', 'erroConta', recado); r.setAttribute('role', 'alert'); r.hidden = !recado; c.append(r);
    for (const f of nuvem.formasDisponiveis()) {
      const b = html('button', `forma ${f}`, `${LOGO[f]}<span>Continuar com ${FORMA[f][1]}</span>`);
      b.onclick = () => { if (ocupado) return; som.toque(); if (f === 'email') pedirEmail(); else entrarCom(f, b); }; c.append(b);
    }
    capa().replaceChildren(c);
  }
  async function entrarCom(f, b) {
    ocupado = true; capa().classList.add('esperando'); b.classList.add('vez'); b.innerHTML = `${BOIA}<span role="status">Entrando...</span>`; b.closest('.entrada').querySelector('.erroConta').hidden = true;
    const r = await nuvem.entrar(f).catch(() => ({ erro: 'recusou' })); ocupado = false; capa().classList.remove('esperando');
    if (r.ok) return entrou(r.nova); entrada(r.erro === 'cancelou' ? '' : erroDe(r.erro));
  }
  function entrou(nova) {
    fecharFolha();
    if (nova && !estado.nome) return pedirNome();
    pescar();
  }
  function pescar() { fecharFolha(); capa().replaceChildren(); abertura().classList.remove('entrando'); kit.comecar(); }

  // ----- folhas da entrada: e-mail, código e nome -----
  function fecharFolha() { document.activeElement?.blur?.(); abertura().querySelector('.folhaConta')?.remove(); }
  function folhaConta(titulo, voltar, ...corpo) {
    const nova = !abertura().querySelector('.folhaConta'); if (!nova) abertura().querySelector('.folhaConta').remove();
    const v = el('div', 'folhaConta' + (nova ? '' : ' ja')), cab = el('header'), area = el('form', 'corpo'); area.noValidate = true;
    if (voltar) { const b = html('button', 'volta', icone('voltar', 22)); b.type = 'button'; b.setAttribute('aria-label', 'Voltar'); b.onclick = () => { som.toque(); voltar(); }; cab.append(b); }
    cab.append(el('h2', null, titulo)); area.append(...corpo); v.append(cab, area); abertura().append(v); return area;
  }
  function campo(rotulo, atributos) { const i = el('input', 'campo'); i.setAttribute('aria-label', rotulo); for (const [k, v] of Object.entries(atributos)) i.setAttribute(k, v); return i; }
  /** O navegador rola a tela atrás do campo; aqui a folha já fica acima do teclado, então nada deve rolar. */
  const focar = (i) => i.focus({ preventScroll: true });
  abertura().addEventListener('scroll', () => { abertura().scrollTop = 0; }); addEventListener('scroll', () => { if (!abertura().hidden) scrollTo(0, 0); });
  const aviso = () => { const p = el('p', 'erroConta'); p.setAttribute('role', 'alert'); p.hidden = true; return { p, dizer(t) { p.textContent = t; p.hidden = !t; } }; };

  function pedirEmail() {
    const i = campo('Seu e-mail', { type: 'email', inputmode: 'email', autocomplete: 'email', autocapitalize: 'none', autocorrect: 'off', placeholder: 'voce@exemplo.com', maxlength: 120, enterkeyhint: 'send' }), e = aviso(), b = el('button', 'principal', 'Receber código');
    i.value = enderecoAtual; i.oninput = () => e.dizer('');
    const area = folhaConta('Entrar com e-mail', () => entrada(), i, e.p, b, el('p', 'detalhe centro', 'Você recebe um código de 6 números. Não precisa de senha.'));
    area.onsubmit = async (ev) => {
      ev.preventDefault(); if (b.disabled) return; som.toque(); enderecoAtual = i.value.trim();
      if (!/^\S+@\S+\.\S{2,}$/.test(enderecoAtual)) return e.dizer(ERRO.email);
      b.disabled = true; b.innerHTML = `${BOIA}Enviando...`; const r = await nuvem.pedirCodigo(enderecoAtual).catch(() => ({ erro: 'recusou' })); if (!area.isConnected) return;
      b.disabled = false; b.textContent = 'Receber código';
      if (r.ok) return pedirCodigo(); e.dizer(r.erro === 'espera' ? `Aguarde ${r.segundos || 60} segundos para pedir outro código.` : erroDe(r.erro));
    };
    focar(i);
  }
  function pedirCodigo() {
    const i = campo('Código de 6 números', { inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 6, placeholder: '000000', pattern: '[0-9]*' }), e = aviso(), de = el('p', 'centro', 'Enviado para '), b = el('button', 'secundario', 'Não chegou? Enviar outro');
    const casas = el('div', 'casas'); for (let n = 0; n < 6; n++) casas.append(el('i')); casas.append(i);
    /** As seis casas são só desenho: quem recebe o toque, o teclado e o código do e-mail é o campo por cima. */
    const pintar = () => { [...casas.querySelectorAll('i')].forEach((c, n) => { c.textContent = i.value[n] || ''; c.className = n < i.value.length ? 'cheia' : n === i.value.length ? 'vez' : ''; }); };
    i.classList.add('codigo'); i.removeAttribute('placeholder'); pintar(); de.append(el('b', null, enderecoAtual)); b.type = 'button';
    const area = folhaConta('Digite o código', pedirEmail, de, casas, e.p, b); let conferindo = false, vez = 0;
    const espera = (s) => { const n = ++vez; b.disabled = true; const passo = () => { if (n !== vez || !b.isConnected) return; if (s <= 0) { b.disabled = false; b.textContent = 'Não chegou? Enviar outro'; return; } b.textContent = `Enviar outro em ${s--} s`; setTimeout(passo, 1000); }; passo(); };
    const conferir = async () => {
      if (conferindo || i.value.length < 6) return; conferindo = true; i.readOnly = true; e.dizer(''); area.classList.add('esperando');
      const r = await nuvem.confirmarCodigo(enderecoAtual, i.value).catch(() => ({ erro: 'recusou' })); conferindo = false; if (!area.isConnected) return; i.readOnly = false; area.classList.remove('esperando');
      if (r.ok) return entrou(r.nova); if (r.erro !== 'semInternet') i.value = ''; pintar(); casas.classList.remove('errou'); void casas.offsetWidth; casas.classList.add('errou'); e.dizer(erroDe(r.erro)); focar(i);
    };
    i.oninput = () => { i.value = i.value.replace(/\D/g, '').slice(0, 6); pintar(); casas.classList.remove('errou'); if (i.value) e.dizer(''); conferir(); };
    area.onsubmit = (ev) => { ev.preventDefault(); conferir(); };
    b.onclick = async () => { som.toque(); b.disabled = true; const r = await nuvem.pedirCodigo(enderecoAtual).catch(() => ({ erro: 'recusou' })); if (!b.isConnected) return; i.value = ''; pintar(); if (!r.ok && r.erro !== 'espera') { b.disabled = false; return e.dizer(erroDe(r.erro)); } espera(r.segundos || 60); };
    espera(60); focar(i);
  }
  function pedirNome() {
    const i = campo('Nome ou apelido', { placeholder: 'Nome ou apelido', maxlength: 16, autocomplete: 'nickname', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done' }), e = aviso(), b = el('button', 'principal', 'Pescar'); i.oninput = () => e.dizer('');
    capa().replaceChildren();
    const quem = el('div', 'quemEntra'); quem.append(telas.quadroDele(), i); folhaConta('Seu nome no rio', null, quem, e.p, b, el('p', 'detalhe centro', 'Dá para trocar depois, no perfil.')).onsubmit = (ev) => { ev.preventDefault(); const n = i.value.trim(); if (!n) { som.toque(); return e.dizer('Escreva seu nome ou apelido.'); } estado.nome = n; acoes.mudou(); pescar(); };
    focar(i);
  }

  // ----- selo: o que está salvo e onde -----
  function pintarSelo(s) {
    const q = nuvem.situacao(), bom = q === 'salvo', [ic, t] = bom ? [COM, 'Tudo salvo'] : q === 'conferindo' ? [COM, 'Conferindo...'] : q === 'expirou' ? [SEM, 'Entre de novo'] : [SEM, 'Salvo no celular'];
    s.className = `seloConta${bom || q === 'conferindo' ? '' : ' so'}`; s.innerHTML = `${ic}<span>${t}</span>`;
  }
  function selo() { if (!ligada() || nuvem.precisaEntrar()) return null; const s = el('span'); pintarSelo(s); return s; }

  // ----- Ajustes > Conta -----
  function explicacao() {
    const q = nuvem.situacao(), n = nuvem.pendentes().capturas, falta = n ? `${n} ${n === 1 ? 'captura espera' : 'capturas esperam'}` : 'Sua última parte espera';
    if (q === 'semInternet' || q === 'pendente') return `${falta} a internet. ${n > 1 ? 'Sobem sozinhas' : 'Sobe sozinha'} quando ela voltar.`;
    if (q === 'erro') return 'O servidor não respondeu. Está salvo no celular e tentaremos de novo.';
    if (q === 'expirou') return 'Sua entrada venceu. Você pode continuar pescando; entre de novo para salvar na nuvem.';
    return '';
  }
  function conta(recado = '') {
    const quem = html('div', 'donoConta', `<div><b></b><span>Nível ${estado.nivel}, ${pegos()}</span></div>`); quem.querySelector('b').textContent = estado.nome || 'Pescador'; quem.prepend(telas.quadroDele()); quem.lastElementChild.append(selo() || '');
    const partes = [quem], ex = explicacao(); if (ex) partes.push(html('p', 'recadoConta', `${SEM}<span>${ex}</span>`)); if (recado) partes.push(el('p', 'erroConta', recado));
    const tem = nuvem.formas(), pode = nuvem.formasDisponiveis();
    if (nuvem.situacao() === 'expirou') for (const f of pode.filter((x) => tem[x] && x !== 'email')) { const b = html('button', `forma ${f}`, `${LOGO[f]}<span>Continuar com ${FORMA[f][1]}</span>`); b.onclick = async () => { som.toque(); b.disabled = true; const r = await nuvem.entrar(f).catch(() => ({ erro: 'recusou' })); if (contaAberta()) conta(r.ok || r.erro === 'cancelou' ? '' : erroDe(r.erro)); }; partes.push(b); }
    partes.push(grupo('Formas de entrar', ...pode.map((f) => {
      const l = html('div', 'linha', `<i class="marcaForma ${f}">${LOGO[f]}</i><b>${FORMA[f][0]}</b>`), sim = !!tem[f], b = html('button', 'liga' + (sim ? ' sim' : ''), sim ? `${icone('certo', 14)}Ligada` : 'Ligar');
      b.setAttribute('aria-label', `${FORMA[f][0]}: ${sim ? 'ligada, tocar para desligar' : 'ligar'}`);
      b.onclick = async () => { som.toque(); if (sim && Object.values(tem).filter(Boolean).length < 2) return conta(ERRO.ultima); b.disabled = true; const r = await (sim ? nuvem.desligar(f) : nuvem.ligar(f)).catch(() => ({ erro: 'recusou' })); if (contaAberta()) conta(r.ok || r.erro === 'cancelou' ? '' : r.erro === 'semInternet' ? 'Precisa de internet para mudar isso.' : erroDe(r.erro)); };
      l.append(b); return l;
    })), grupo('Mais', porta('sair', 'Sair da conta', 'Para trocar de jogador', sair), porta('lixo', 'Apagar conta', 'Apaga tudo, para sempre', () => apagar(), true)));
    abrir('Conta', ...partes, voltarAjustes());
  }
  const botao = (cls, t, fn) => { const b = el('button', cls, t); b.onclick = () => { som.toque(); fn(b); }; return b; };
  const pegos = () => { const n = Object.keys(estado.album).length; return `${n} ${n === 1 ? 'peixe' : 'peixes'} no álbum`; };
  const sinal = (ic, cor = '') => html('div', `sinalConta ${cor}`, ic);
  function sair() {
    const p = nuvem.pendentes(), c = el('div', 'centro'), vai = async (b) => { b.disabled = true; b.textContent = 'Saindo...'; await nuvem.sair().catch(() => {}); };
    const n = p.capturas; c.append(sinal(p.algo ? SEM : COM, p.algo ? 'alerta' : ''), el('p', null, p.algo ? `${n ? `${n} ${n === 1 ? 'captura ainda não foi salva' : 'capturas ainda não foram salvas'}` : 'O que você fez por último ainda não foi salvo'}. Se sair agora, você perde essa parte.` : 'Está tudo salvo. Entre de novo quando quiser continuar.'));
    if (p.algo) c.append(botao('principal', 'Ficar na conta', () => conta()), botao('secundario perigo', 'Sair mesmo assim', vai)); else c.append(botao('principal', 'Sair', vai), botao('secundario', 'Voltar', () => conta()));
    abrir('Sair da conta?', c);
  }
  function apagar(recado = '') {
    const c = el('div', 'centro'), l = html('label', 'certeza', '<input type="checkbox"><span>Entendi que não dá para desfazer</span>'), q = l.querySelector('input'), e = el('p', 'erroConta', recado); e.hidden = !recado;
    const b = botao('principal perigoso', 'Apagar minha conta', async (x) => { x.disabled = q.disabled = true; x.textContent = 'Apagando...'; if (!await nuvem.apagar().catch(() => false)) apagar('Não deu para apagar. Confira a internet e tente de novo.'); }); b.disabled = true; q.onchange = () => { b.disabled = !q.checked; };
    c.append(sinal(icone('lixo', 30), 'perigo'), el('p', null, `Você perde para sempre o nível ${estado.nivel}, ${pegos()}, ${estado.moedas} ${estado.moedas === 1 ? 'moeda' : 'moedas'}, varas e roupas.`), l, e, b, botao('secundario', 'Voltar', () => conta())); abrir('Apagar conta', c);
  }

  return {
    /** Mostra a entrada no lugar da capa, se este aparelho ainda não tem conta. */
    entrada: () => { if (!ligada() || !nuvem.precisaEntrar()) return false; entrada(); return true; }, selo,
    atalhoConta: () => (ligada() ? [grupo('Conta', porta('nuvem', 'Sua conta', { salvo: 'Tudo salvo', conferindo: 'Conferindo...', expirou: 'Entre de novo' }[nuvem.situacao()] || 'Salvo no celular', () => conta()))] : []),
    contaMudou() { document.querySelectorAll('.seloConta').forEach(pintarSelo); },
  };
}
