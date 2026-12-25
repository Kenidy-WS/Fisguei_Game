// Telas da conta. Só aparecem com a nuvem configurada (nuvem-config.js) e dentro do app.
export function telasDaConta(kit, telas) {
  const { el, html, icone, estado, acoes, abrir, fechar, som, grupo, porta, abrirAjustes, voltarAjustes, folha, janela } = kit, nuvem = acoes.nuvem;
  const aberta = (t) => !janela.hidden && folha.querySelector('h2')?.textContent === t;
  const quando = (t) => { const m = Math.round((Date.now() - t) / 6e4); return !t ? '' : m < 1 ? 'agora há pouco' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : `em ${new Date(t).toLocaleDateString('pt-BR')}`; };
  const estadoAgora = () => ({
    fora: ['Só neste iPhone', 'Entre para guardar uma cópia na nuvem.'],
    expirou: ['Entre de novo', 'Sua entrada venceu. O progresso continua salvo neste iPhone.'],
    conferindo: ['Conferindo...', 'Vendo o que está guardado na nuvem.'],
    salvo: ['Salvo na nuvem', `Última cópia ${quando(nuvem.ultimo())}.`],
    esperando: ['Progresso mais novo na nuvem', 'Entra assim que a linha estiver fora da água.'],
    escolher: ['Falta você escolher', 'Há dois progressos diferentes. Decida qual fica.'],
    semInternet: ['Sem internet', 'Está salvo neste iPhone e sobe sozinho quando a conexão voltar.'],
    erro: ['Nuvem fora do ar', 'Está salvo neste iPhone. Tentaremos de novo sozinhos.'],
  })[nuvem.situacao()];
  let recado = '', entrando = false;

  /** Botão no padrão da Apple: preto, com o símbolo da fonte do próprio iPhone. */
  function botaoApple(depois) {
    const b = html('button', 'btApple', '<i>\uF8FF</i><span>Continuar com a Apple</span>');
    b.onclick = async () => {
      if (entrando) return; entrando = true; som.toque(); b.disabled = true;
      const r = await nuvem.entrar(); entrando = false; b.disabled = false;
      recado = r === 'cancelou' ? '' : r; depois(r);
    };
    return b;
  }
  function conta() {
    const partes = [], [titulo, texto] = estadoAgora();
    if (!nuvem.conectado()) {
      const c = el('div', 'centro convite');
      c.append(html('div', 'selo', icone('guardar', 38)), el('h2', null, nuvem.situacao() === 'expirou' ? titulo : 'Guarde seu álbum'), el('p', null, nuvem.situacao() === 'expirou' ? texto : 'Entre com a Apple e seu progresso fica salvo na nuvem. Trocou de iPhone ou apagou o jogo? É só entrar de novo.'));
      if (recado) c.append(el('p', 'erroConta', recado));
      c.append(botaoApple((r) => { if (!r) nuvem.conferir(); if (aberta('Conta')) conta(); }), el('p', 'detalhe', 'Opcional. Guardamos só o progresso do jogo e o e-mail que a Apple informar, que você pode ocultar.'));
      partes.push(c);
    } else {
      const s = html('div', 'linha', `${icone(nuvem.situacao() === 'salvo' ? 'certo' : 'guardar', 24)}<b>${titulo}<small>${texto}</small></b>`);
      const b = el('button', 'principal', nuvem.situacao() === 'escolher' ? 'Escolher agora' : 'Salvar agora'); b.style.marginTop = '12px'; b.disabled = nuvem.situacao() === 'conferindo';
      b.onclick = async () => { som.toque(); b.disabled = true; await nuvem.agora(); if (aberta('Conta')) conta(); };
      partes.push(grupo('Sua cópia', s), b, el('p', 'detalhe centro', 'O jogo salva sozinho enquanto você pesca.'),
        grupo('Conta', porta('voltar', 'Sair', 'O progresso continua neste iPhone', async () => { await nuvem.sair(); conta(); }), porta('lixo', 'Apagar conta', 'Remove a conta e a cópia da nuvem', apagar, true)));
    }
    recado = ''; abrir('Conta', ...partes, voltarAjustes());
  }
  function apagar(falhou) {
    const b = el('button', 'principal', 'Apagar conta'), n = el('button', 'secundario', 'Manter minha conta'), c = el('div', 'centro');
    b.onclick = async () => { som.toque(); b.disabled = n.disabled = true; b.textContent = 'Apagando...'; (await nuvem.apagar()) ? apagada() : apagar(true); };
    n.onclick = () => { som.toque(); conta(); };
    c.append(el('h2', null, 'Apagar a conta?'), el('p', null, 'A conta e tudo o que está na nuvem serão apagados de vez. O progresso deste iPhone continua com você.'));
    if (falhou === true) c.append(el('p', 'erroConta', 'Não foi possível apagar agora. Confira a internet e tente de novo.'));
    c.append(b, n); abrir('Apagar conta', c);
  }
  function apagada() {
    const b = el('button', 'principal', 'Entendi'), c = el('div', 'centro'); b.onclick = () => { som.toque(); abrirAjustes(); };
    c.append(el('h2', null, 'Conta apagada'), el('p', null, 'Seu progresso segue neste iPhone. Para tirar o Fisguei da sua lista da Apple: Ajustes do iPhone, seu nome, Iniciar sessão com a Apple.'), b);
    abrir('Apagar conta', c);
  }
  /** Dois progressos que andaram separados: quem decide é o jogador. Devolve 'aqui', 'nuvem' ou null se fechou. */
  function escolherProgresso({ aqui, nuvem: la }) {
    return new Promise((pronto) => {
      let feito = false; const fim = (v) => { if (feito) return; feito = true; clearInterval(olho); if (v) fechar(); pronto(v); };
      const cartao = (id, nome, quandoTxt, d) => { const b = html('button', 'ladoNuvem', `<small>${nome}</small><b>Nível ${d.nivel}</b><span>${d.especies} ${d.especies === 1 ? 'espécie' : 'espécies'}</span><span>${d.moedas} moedas</span><i>${quandoTxt}</i><u>Ficar com este</u>`); b.onclick = () => { som.toque(); fim(id); }; return b; };
      const lados = el('div', 'ladosNuvem');
      lados.append(cartao('aqui', 'Neste iPhone', 'Jogado aqui', aqui), la ? cartao('nuvem', 'Na nuvem', `Salvo ${quando(la.quando)}`, la) : cartao('nuvem', 'Conta nova', 'Começar do zero', { nivel: 1, especies: 0, moedas: 0 }));
      abrir('Qual progresso fica?', el('p', 'detalhe centro', la ? 'Você jogou em dois lugares. Escolha com qual continuar.' : 'Este iPhone guarda o progresso de outra conta. Quer levar para esta ou começar do zero?'), lados, el('p', 'detalhe centro', 'Se fechar sem escolher, nada muda e perguntamos depois.'));
      const olho = setInterval(() => { if (!aberta('Qual progresso fica?') || janela.classList.contains('saindo')) fim(null); }, 300);
    });
  }
  /** Convite único, depois de dez peixes. */
  function conviteNuvem() { estado.conviteNuvem = true; acoes.mudou(); conta(); }
  /** Na abertura, para quem trocou de iPhone. */
  function jaTenhoConta() {
    if (!nuvem.disponivel() || nuvem.conectado()) return [];
    const c = el('div', 'jaTenho'), abre = el('button', null, 'Já tenho conta'), p = el('p'); p.hidden = true;
    abre.onclick = () => { som.toque(); c.replaceChildren(p, botaoApple(async (r) => {
      p.hidden = false; p.textContent = r === 'cancelou' ? '' : r || 'Buscando seu progresso...'; if (r) return;
      await nuvem.conferir(); p.textContent = nuvem.situacao() === 'salvo' ? 'Conta conectada. É só começar.' : 'Não deu para buscar agora. Tentaremos de novo sozinhos.'; c.querySelector('.btApple')?.remove();
    })); };
    c.append(abre); return [c];
  }
  return {
    conta, escolherProgresso, conviteNuvem, jaTenhoConta, naConta: () => aberta('Conta'),
    contaMudou() { if (aberta('Conta') && !entrando) conta(); if (nuvem.conectado() && document.querySelector('.jaTenho > button:not(.btApple)')) document.querySelector('.jaTenho').remove(); },
    atalhoConta: () => (nuvem.disponivel() ? [grupo('Conta', porta('guardar', nuvem.conectado() ? 'Conta e nuvem' : 'Salvar na nuvem', estadoAgora()[0], conta))] : []),
  };
}
