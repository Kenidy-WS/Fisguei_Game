// Telas de entrada e de conta. Quem fala com o servidor é a nuvem (nuvem.js): aqui só o contrato da seção 4 de docs/NUVEM.md.
// O e-mail serve a três lugares, com o mesmo formulário: entrar, entrar de novo (sessão vencida) e vincular. Ver "caminhos".
// Sem nuvem ligada, nada disto aparece e o jogo abre direto na capa.
import { telasDePresentes } from './telas-presentes.js';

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
  semInternet: 'Sem conexão com a internet. Ela é necessária apenas para entrar na conta.',
  recusou: 'Não foi possível entrar. Tente novamente em alguns instantes.', iphone: 'O iPhone não respondeu. Feche o jogo e tente novamente.',
  email: 'Digite um e-mail válido.', codigo: 'Código incorreto. Use o do e-mail mais recente.', vencido: 'Este código expirou. Solicite outro.', emUso: 'Este acesso já está vinculado a outra conta.', ultima: 'É preciso manter ao menos uma forma de acesso.',
};
ERRO.apagar = 'Não foi possível excluir. Verifique a internet e tente novamente.';
ERRO.outraConta = 'A confirmação foi feita com outra conta. A sua conta não foi excluída.';
const erroDe = (e) => ERRO[e] || ERRO.recusou;

export function telasDaConta(kit, telas) {
  const { $, el, html, icone, estado, acoes, abrir, fechar, som, grupo, porta, comVolta, abrirAjustes, folha, janela } = kit, nuvem = acoes.nuvem;
  const ligada = () => !!nuvem?.disponivel();
  const contaAberta = () => !janela.hidden && folha.querySelector('h2')?.textContent === 'Conta';
  const capa = () => $('#capa'), abertura = () => $('#abertura');
  let ocupado = false, enderecoAtual = '';

  // ----- entrada: a marca, o convite e as formas de entrar -----
  function entrada(recado = '') {
    fecharFolha(); abertura().classList.add('entrando');
    const c = el('div', 'cartaoCapa entrada'); c.append(el('h2', null, 'Entrar'), el('p', null, 'Acesse a sua conta para continuar de onde parou.'));
    const r = el('p', 'erroConta', recado); r.setAttribute('role', 'alert'); r.hidden = !recado; c.append(r);
    for (const f of nuvem.formasDisponiveis()) {
      const b = html('button', `forma ${f}`, `${LOGO[f]}<span>Continuar com ${FORMA[f][1]}</span>`);
      b.onclick = () => { if (ocupado) return; som.toque(); if (f === 'email') pedirEmail(); else entrarCom(f, b); }; c.append(b);
    }
    c.append(botao('secundario', 'Voltar', () => { if (!ocupado) pedirNome(); }));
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
  let atras = false;
  function folhaConta(titulo, voltar, ...corpo) {
    const nova = !abertura().querySelector('.folhaConta'); if (!nova) abertura().querySelector('.folhaConta').remove();
    const v = el('div', 'folhaConta' + (nova ? '' : atras ? ' ja atras' : ' ja')), cab = el('header'), area = el('form', 'corpo'); area.noValidate = true;
    if (voltar) { const b = html('button', 'volta', icone('voltar', 22)); b.type = 'button'; b.setAttribute('aria-label', 'Voltar'); b.onclick = () => { som.toque(); atras = true; voltar(); atras = false; }; cab.append(b); }
    cab.append(el('h2', null, titulo)); area.append(...corpo); v.append(cab, area); abertura().append(v); return area;
  }
  function campo(rotulo, atributos) { const i = el('input', 'campo'); i.setAttribute('aria-label', rotulo); for (const [k, v] of Object.entries(atributos)) i.setAttribute(k, v); return i; }
  /** O navegador rola a tela atrás do campo; aqui a folha já fica acima do teclado, então nada deve rolar. */
  const focar = (i) => i.focus({ preventScroll: true });
  abertura().addEventListener('scroll', () => { abertura().scrollTop = abertura().scrollLeft = 0; }); addEventListener('scroll', () => { if (!abertura().hidden) scrollTo(0, 0); });
  const aviso = () => { const p = el('p', 'erroConta'); p.setAttribute('role', 'alert'); p.hidden = true; return { p, dizer(t) { p.textContent = t; p.hidden = !t; } }; };

  /** Onde o formulário aparece, quem manda e confere o código, e para onde vai depois. */
  const janelaConta = (titulo, voltar, ...corpo) => { const area = el('form', 'formularioConta'); area.noValidate = true; area.append(...corpo); abrir(titulo, comVolta(voltar), area); return area; };
  const caminhos = {
    entrar: { titulo: 'Entrar com e-mail', folha: folhaConta, mandar: (e) => nuvem.pedirCodigo(e), conferir: (e, c) => nuvem.confirmarCodigo(e, c), sair: () => entrada(), pronto: (r) => entrou(r.nova) },
    jogo: { titulo: 'Entrar com e-mail', folha: janelaConta, mandar: (e) => nuvem.pedirCodigo(e), conferir: (e, c) => nuvem.confirmarCodigo(e, c), sair: () => convidar(), pronto: () => conectou() },
    voltar: { titulo: 'Entrar com e-mail', folha: janelaConta, mandar: (e) => nuvem.pedirCodigo(e), conferir: (e, c) => nuvem.confirmarCodigo(e, c), sair: () => conta(), pronto: () => conta() },
    excluir: { titulo: 'Confirmar exclusão', folha: janelaConta, mandar: (e) => nuvem.pedirExclusao().then((r) => (r.forma ? { ok: true } : r)), conferir: (email, codigo) => nuvem.excluir({ email, codigo }), sair: () => privacidade(), atras: () => excluir(), nota: 'Ao digitar o código, a conta é excluída definitivamente.', pronto: () => {} },
    vincular: { titulo: 'Vincular e-mail', folha: janelaConta, mandar: (e) => nuvem.ligarEmail(e), conferir: (e, c) => nuvem.confirmarEmail(e, c), sair: () => conta(), pronto: () => conta() },
  };
  function pedirEmail(por = caminhos.entrar) {
    const i = campo('Seu e-mail', { type: 'email', inputmode: 'email', autocomplete: 'email', autocapitalize: 'none', autocorrect: 'off', placeholder: 'voce@exemplo.com', maxlength: 120, enterkeyhint: 'send' }), e = aviso(), b = el('button', 'principal', 'Receber código');
    i.value = enderecoAtual; i.oninput = () => e.dizer('');
    const area = por.folha(por.titulo, por.sair, el('label', null, 'Seu e-mail'), i, e.p, b, el('p', 'detalhe centro', 'Você receberá um código de 6 dígitos para confirmar o acesso.'));
    area.onsubmit = async (ev) => {
      ev.preventDefault(); if (b.disabled) return; som.toque(); enderecoAtual = i.value.trim();
      if (!/^\S+@\S+\.\S{2,}$/.test(enderecoAtual)) return e.dizer(ERRO.email);
      b.disabled = true; b.innerHTML = `${BOIA}Enviando...`; const r = await por.mandar(enderecoAtual).catch(() => ({ erro: 'recusou' })); if (!area.isConnected) return;
      b.disabled = false; b.textContent = 'Receber código';
      if (r.ok) return pedirCodigo(por); e.dizer(r.erro === 'espera' ? `Aguarde ${r.segundos || 60} segundos para pedir outro código.` : erroDe(r.erro));
    };
    focar(i);
  }
  function pedirCodigo(por) {
    const i = campo('Código de 6 números', { inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 6, placeholder: '000000', pattern: '[0-9]*' }), e = aviso(), de = el('p', 'centro', 'Digite o código enviado para '), b = el('button', 'secundario', 'Reenviar código');
    const casas = el('div', 'casas'); for (let n = 0; n < 6; n++) casas.append(el('i')); casas.append(i);
    /** As seis casas são só desenho: quem recebe o toque, o teclado e o código do e-mail é o campo por cima. */
    const pintar = () => { [...casas.querySelectorAll('i')].forEach((c, n) => { c.textContent = i.value[n] || ''; c.className = n < i.value.length ? 'cheia' : n === i.value.length ? 'vez' : ''; }); };
    i.classList.add('codigo'); i.removeAttribute('placeholder'); pintar(); de.append(el('b', null, enderecoAtual)); b.type = 'button';
    const area = por.folha('Confirme o código', por.atras || (() => pedirEmail(por)), de, casas, e.p, el('p', 'detalhe centro', 'Não recebeu? Confira a caixa de spam.'), b, ...(por.nota ? [el('p', 'detalhe centro', por.nota)] : [])); let conferindo = false, vez = 0;
    const espera = (s) => { const n = ++vez; b.disabled = true; const passo = () => { if (n !== vez || !b.isConnected) return; if (s <= 0) { b.disabled = false; b.textContent = 'Reenviar código'; return; } b.textContent = `Reenviar código em ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; s--; setTimeout(passo, 1000); }; passo(); };
    const conferir = async () => {
      if (conferindo || i.value.length < 6) return; conferindo = true; i.readOnly = true; e.dizer(''); area.classList.add('esperando');
      const r = await por.conferir(enderecoAtual, i.value).catch(() => ({ erro: 'recusou' })); conferindo = false; if (!area.isConnected) return; i.readOnly = false; area.classList.remove('esperando');
      if (r.ok) return por.pronto(r); if (r.erro !== 'semInternet') i.value = ''; pintar(); casas.classList.remove('errou'); void casas.offsetWidth; casas.classList.add('errou'); e.dizer(r.erro === 'espera' ? 'Muitas tentativas. Aguarde um minuto e tente novamente.' : erroDe(r.erro)); focar(i);
    };
    i.oninput = () => { i.value = i.value.replace(/\D/g, '').slice(0, 6); pintar(); casas.classList.remove('errou'); if (i.value) e.dizer(''); conferir(); };
    area.onsubmit = (ev) => { ev.preventDefault(); conferir(); };
    b.onclick = async () => { som.toque(); b.disabled = true; const r = await por.mandar(enderecoAtual).catch(() => ({ erro: 'recusou' })); if (!b.isConnected) return; i.value = ''; pintar(); if (!r.ok && r.erro !== 'espera') { b.disabled = false; return e.dizer(erroDe(r.erro)); } espera(r.segundos || 60); };
    espera(60); focar(i);
  }
  function pedirNome() {
    const i = campo('Nome ou apelido', { placeholder: 'Nome ou apelido', maxlength: 16, autocomplete: 'nickname', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done' }), e = aviso(), b = el('button', 'principal', 'Começar'); i.oninput = () => e.dizer('');
    capa().replaceChildren();
    const quem = el('div', 'quemEntra'); quem.append(telas.quadroDele(), i); folhaConta('Como quer ser chamado?', null, quem, e.p, b, el('p', 'detalhe centro', 'Você pode mudar isso depois, no perfil.')).onsubmit = async (ev) => {
      ev.preventDefault(); if (b.disabled) return; const n = i.value.trim(); b.disabled = true; i.blur();
      const erro = await telas.gravarNome(n); b.disabled = false;
      // com conta e sem internet, o jogo não trava na entrada: o nome é registrado quando a conexão voltar
      if (erro && !erro.startsWith('É preciso internet')) { som.toque(); return e.dizer(erro); }
      if (erro) { estado.nome = n; acoes.mudou(); } pescar();
    };
    if (!nuvem.precisaEntrar()) return focar(i);
    // quem já joga em outro aparelho entra direto; o teclado só abre quando tocar no campo
    const ja = botao('secundario', 'Já tenho uma conta', () => entrada()); ja.type = 'button'; abertura().querySelector('.folhaConta .corpo').append(ja);
  }

  // ----- convite para entrar: a conta é opcional, e o jogo segue sem ela -----
  function convidar(recado = '', titulo = 'Salve seu progresso') {
    const c = el('div', 'centro convite entrada'), depois = botao('secundario', 'Agora não', () => fechar());
    c.append(sinal(COM), el('p', null, 'Com uma conta, o progresso fica salvo e você pode jogar com amigos. O que você já fez continua valendo.'));
    if (recado) c.append(el('p', 'erroConta', recado));
    for (const f of nuvem.formasDisponiveis()) {
      const b = html('button', `forma ${f}`, `${LOGO[f]}<span>Continuar com ${FORMA[f][1]}</span>`);
      b.onclick = async () => {
        if (ocupado) return; som.toque(); if (f === 'email') return pedirEmail(caminhos.jogo);
        ocupado = true; b.innerHTML = `${BOIA}Entrando...`; const r = await nuvem.entrar(f).catch(() => ({ erro: 'recusou' })); ocupado = false;
        if (r.ok) return conectou(); if (b.isConnected) convidar(r.erro === 'cancelou' ? '' : erroDe(r.erro), titulo);
      };
      c.append(b);
    }
    const docs = el('p', 'detalhe centro'), link = (t_, p) => { const a = el('button', 'textual', t_); a.onclick = () => { som.toque(); telas.documento(p, () => convidar(recado, titulo)); }; return a; };
    docs.append(link('Privacidade', 'privacidade'), ' · ', link('Termos de uso', 'termos'));
    c.append(depois, docs); abrir(titulo, c);
  }
  function conectou() { fechar(); estado.conviteConta = ''; acoes.mudou(); kit.dizer?.('Conta conectada.'); }

  // ----- selo: o que está salvo e onde -----
  function pintarSelo(s) {
    const q = nuvem.situacao(), bom = q === 'salvo', [ic, t] = bom ? [COM, 'Salvo'] : q === 'conferindo' ? [COM, 'Sincronizando'] : q === 'expirou' ? [SEM, 'Entre novamente'] : [SEM, 'Salvo no aparelho'];
    s.className = `seloConta${bom || q === 'conferindo' ? '' : ' so'}`; s.innerHTML = `${ic}<span>${t}</span>`;
  }
  function selo() { if (!ligada() || nuvem.precisaEntrar()) return null; const s = el('span'); pintarSelo(s); return s; }

  // ----- Ajustes > Conta -----
  function explicacao() {
    const q = nuvem.situacao(), n = nuvem.pendentes().capturas;
    if (q === 'semInternet' || q === 'pendente') return `${n ? `${n} ${n === 1 ? 'captura será enviada' : 'capturas serão enviadas'}` : 'Seu progresso será enviado'} quando houver internet.`;
    if (q === 'erro') return 'Servidor indisponível no momento. Seu progresso está salvo no aparelho e será enviado depois.';
    if (q === 'expirou') return 'Sua sessão expirou. Entre novamente para voltar a salvar na nuvem.';
    return '';
  }
  function conta(recado = '') {
    const quem = html('div', 'donoConta', `<div><b></b><span>Nível ${estado.nivel}, ${pegos()}</span></div>`); quem.querySelector('b').textContent = estado.nome || 'Pescador'; quem.prepend(telas.quadroDele()); quem.lastElementChild.append(selo() || '');
    const partes = [quem], ex = explicacao(); if (ex) partes.push(html('p', 'recadoConta', `${SEM}<span>${ex}</span>`)); if (recado) partes.push(el('p', 'erroConta', recado));
    const tem = nuvem.formas(), pode = nuvem.formasDisponiveis();
    if (nuvem.situacao() === 'expirou') for (const f of pode.filter((x) => tem[x])) { const b = html('button', `forma ${f}`, `${LOGO[f]}<span>Continuar com ${FORMA[f][1]}</span>`); b.onclick = async () => { som.toque(); if (f === 'email') return pedirEmail(caminhos.voltar); b.disabled = true; const r = await nuvem.entrar(f).catch(() => ({ erro: 'recusou' })); if (contaAberta()) conta(r.ok || r.erro === 'cancelou' ? '' : erroDe(r.erro)); }; partes.push(b); }
    const so = Object.values(tem).filter((v) => v === true).length < 2; // 'junto': o e-mail que já veio com a Apple ou o Google entra aqui, e não há o que desvincular
    partes.push(grupo('Acesso vinculado', ...pode.map((f) => {
      const l = html('div', 'linha', `<i class="marcaForma ${f}">${LOGO[f]}</i><b>${FORMA[f][0]}</b>`), sim = !!tem[f];
      if (sim && (so || tem[f] === 'junto')) { l.append(html('span', 'vinculado', `${icone('certo', 14)}Conectado`)); return l; }
      const b = el('button', 'liga' + (sim ? ' sim' : ''), sim ? 'Desvincular' : 'Vincular'); b.setAttribute('aria-label', `${sim ? 'Desvincular' : 'Vincular'} ${FORMA[f][0]}`);
      b.onclick = async () => { som.toque(); if (f === 'email' && !sim) return pedirEmail(caminhos.vincular); b.disabled = true; const r = await (sim ? nuvem.desligar(f) : nuvem.ligar(f)).catch(() => ({ erro: 'recusou' })); if (contaAberta()) conta(r.ok || r.erro === 'cancelou' ? '' : r.erro === 'semInternet' ? 'Conecte-se à internet para alterar o acesso.' : r.erro === 'recusou' ? 'Não foi possível concluir. Tente novamente.' : erroDe(r.erro)); };
      l.append(b); return l;
    })));
    const privado = el('div', 'cartela'); privado.append(porta('sair', 'Sair ou trocar de conta', '', () => sair(() => conta())), porta('cadeado', 'Privacidade e dados', '', () => privacidade()));
    abrir('Conta', comVolta(abrirAjustes), ...partes, privado);
  }
  const botao = (cls, t, fn) => { const b = el('button', cls, t); b.onclick = () => { som.toque(); fn(b); }; return b; };
  const pegos = () => { const n = Object.keys(estado.album).length; return `${n} ${n === 1 ? 'peixe' : 'peixes'} no álbum`; };
  const sinal = (ic, cor = '') => html('div', `sinalConta ${cor}`, ic);
  function sair(volta) {
    const p = nuvem.pendentes(), n = p.capturas, c = el('div', 'centro'), vai = async (b) => { b.disabled = true; b.innerHTML = `${BOIA}Saindo...`; await nuvem.sair().catch(() => {}); };
    c.append(sinal(p.algo ? SEM : COM, p.algo ? 'alerta' : ''), el('p', null, p.algo ? `${n ? `${n} ${n === 1 ? 'captura ainda não foi enviada' : 'capturas ainda não foram enviadas'}` : 'Parte do seu progresso ainda não foi enviada'} e será perdida se você sair agora.` : 'Seu progresso está salvo. Entre novamente quando quiser continuar, ou use outra conta.'));
    if (p.algo) c.append(botao('principal', 'Continuar conectado', () => volta()), botao('secundario perigo', 'Sair mesmo assim', vai)); else c.append(botao('principal', 'Sair', vai), botao('secundario', 'Cancelar', () => volta()));
    abrir('Sair da conta', comVolta(volta), c);
  }
  // ----- Conta > Privacidade e dados -----
  function privacidade() {
    const docs = el('div', 'cartela');
    docs.append(porta('ajuda', 'Política de privacidade', '', () => telas.documento('privacidade', () => privacidade())), porta('missoes', 'Termos de uso', '', () => telas.documento('termos', () => privacidade())));
    abrir('Privacidade e dados', comVolta(() => conta()), docs, botao('secundario perigo', 'Excluir conta', () => excluir()));
  }
  /** Fica no fim de Privacidade e dados (a Apple exige no app). Pede a palavra, a confirmação do dono do iPhone e um código no e-mail da conta, contra toque sem querer ou celular emprestado. */
  function excluir(recado = '') {
    const aberta = () => !janela.hidden && folha.querySelector('h2')?.textContent === 'Excluir conta';
    const c = el('div', 'centro'), i = campo('Digite EXCLUIR para confirmar', { placeholder: 'Digite EXCLUIR', autocapitalize: 'characters', autocorrect: 'off', autocomplete: 'off', spellcheck: 'false', maxlength: 7 });
    const b = botao('principal perigoso', 'Excluir conta', async () => {
      b.disabled = true; i.blur();
      if (!(await nuvem.confirmarDono())) return aberta() && excluir('A identidade não foi confirmada. A conta não foi excluída.');
      b.textContent = 'Aguarde...';
      let r = await nuvem.pedirExclusao().catch(() => ({ erro: 'recusou' })); if (!aberta()) return;
      if (r.forma === 'email') { enderecoAtual = r.email; return pedirCodigo(caminhos.excluir); }
      if (r.forma === 'apple') r = await nuvem.excluir().catch(() => ({ erro: 'recusou' }));
      if (!r.ok && aberta()) excluir(r.erro === 'espera' ? `Aguarde ${r.segundos || 60} segundos e tente novamente.` : r.erro === 'cancelou' ? 'A conta não foi excluída.' : erroDe(r.erro));
    });
    b.disabled = true; i.oninput = () => { b.disabled = i.value.trim().toUpperCase() !== 'EXCLUIR'; };
    c.append(sinal(traco('M12 7v6m0 3.500v.01'), 'perigo'), el('p', null, 'A conta, o progresso, os itens e os amigos serão apagados. Não é possível desfazer.'));
    if (recado) c.append(el('p', 'erroConta', recado));
    c.append(i, b, botao('secundario', 'Cancelar', () => privacidade()));
    abrir('Excluir conta', comVolta(() => privacidade()), c);
  }

  /** No alto dos Ajustes: quem está jogando e se está salvo. Toque abre a conta. */
  function cartaoConta() {
    if (nuvem.precisaEntrar()) {
      const b = html('button', 'donoConta', `<div><b>Entrar na conta</b><span>Salvar o progresso e jogar com amigos</span></div><i class="seta"></i>`); b.prepend(telas.quadroDele());
      b.onclick = () => { som.toque(); convidar(); }; return b;
    }
    const b = html('button', 'donoConta', `<div><b></b><span>Nível ${estado.nivel}</span></div><i class="seta"></i>`); b.querySelector('b').textContent = estado.nome || 'Pescador'; b.prepend(telas.quadroDele()); b.children[1].append(selo() || '');
    b.onclick = () => { som.toque(); conta(); }; return b;
  }

  return {
    /** Quem é novo escolhe o nome no lugar da capa (ou entra numa conta que já tem). */
    entrada: () => { if (!ligada() || estado.nome || estado.licao) return false; abertura().classList.add('entrando'); pedirNome(); return true; }, selo,
    semConta: () => ligada() && nuvem.precisaEntrar(), convidarConta: () => convidar(),
    atalhoConta: () => (ligada() ? [cartaoConta()] : []),
    saida: () => [],
    contaMudou() {
      document.querySelectorAll('.seloConta').forEach(pintarSelo);
      // o servidor ligou ou desligou uma forma de entrar com esta tela aberta
      const q = capa().querySelector('.entrada'); if (q && !ocupado && !abertura().querySelector('.folhaConta') && [...q.querySelectorAll('.forma')].map((b) => b.classList[1]).join() !== nuvem.formasDisponiveis().join()) entrada();
    },
    ...telasDePresentes(kit, telas),
  };
}
