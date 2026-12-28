// Nome único (troca paga), atualização obrigatória, aviso de manutenção e textos legais. Contrato: seção 14 de docs/NUVEM.md.
import { nomeVetado } from './palavrao.js';
// Os textos legais têm um lugar só, a pasta site/: entram no jogo na hora de compilar e abrem sem internet.
import TERMOS from '../../site/termos.html';
import PRIVACIDADE from '../../site/privacidade.html';
import { nativo } from './sistema.js';
import { VERSAO } from './ui.js';

const ERRO = {
  emUso: 'Este nome já está em uso. Escolha outro.', vetado: 'Escolha outro nome.', invalido: 'Escolha outro nome.',
  semInternet: 'É preciso internet para mudar o nome.', recusou: 'Não foi possível mudar o nome. Tente novamente.',
};

export function telasDeAvisos(kit, telas) {
  const { el, html, icone, estado, acoes, abrir, fechar, comVolta, perguntar, som, janela } = kit, nuvem = acoes.nuvem;
  const comConta = () => !!nuvem?.disponivel() && !!nuvem.nome && !nuvem.precisaEntrar();
  const avisar = (texto) => perguntar('Nome não alterado', [], texto);

  /** Grava o nome. Sem conta, só no aparelho; com conta, quem decide é o servidor. Devolve o texto do erro ou ''. */
  async function gravar(n) {
    if (!n) return 'Digite um nome ou apelido.';
    if (nomeVetado(n)) return ERRO.vetado;
    if (!comConta()) { estado.nome = n; acoes.mudou(); return ''; }
    const r = await nuvem.nome.definir(n).catch(() => ({ erro: 'recusou' }));
    if (r.ok) return '';
    if (r.erro === 'semConta') { estado.nome = n; acoes.mudou(); return ''; }
    return r.erro === 'moedas' ? `Faltam moedas: a troca custa ${r.custo || 3000}.` : ERRO[r.erro] || ERRO.recusou;
  }

  /** Perfil: confirma o custo antes de trocar um nome já registrado. "depois" redesenha a tela. */
  async function mudarNome(texto, depois) {
    const n = texto.trim(), aplicar = async () => { const erro = await gravar(n); depois(); if (erro) avisar(erro); };
    if (!n || n === estado.nome || nomeVetado(n) || !comConta()) return n === estado.nome ? undefined : aplicar();
    if (!nuvem.nome.situacao().chegou && !(await nuvem.nome.buscar())) { depois(); return void avisar(ERRO.semInternet); }
    const s = nuvem.nome.situacao();
    if (!s.nome || s.nome === n || s.escolher) return aplicar();
    depois(); // o campo volta ao nome atual até a confirmação
    if (estado.moedas < s.custo) return void avisar(`Faltam moedas: a troca custa ${s.custo}, e você tem ${estado.moedas}.`);
    perguntar(`Mudar o nome para ${n}?`, [[`Trocar por ${s.custo} moedas`, aplicar]], 'O primeiro nome é grátis. Cada troca depois dele é paga.');
  }

  /** O nome do aparelho já era de outra pessoa (ou não é permitido): escolher outro, sem custo. */
  function escolherNome() {
    const motivo = nuvem.nome.situacao().escolher, i = el('input', 'campo'), e = el('p', 'erroConta'), b = el('button', 'principal', 'Salvar nome'), f = el('form', 'centro');
    for (const [k, v] of Object.entries({ maxlength: 16, placeholder: 'Novo nome', 'aria-label': 'Novo nome', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false' })) i.setAttribute(k, v);
    e.hidden = true; i.oninput = () => { e.hidden = true; };
    f.onsubmit = async (ev) => {
      ev.preventDefault(); if (b.disabled) return; som.toque(); i.blur(); b.disabled = true;
      const erro = await gravar(i.value.trim()); b.disabled = false;
      if (erro) { e.textContent = erro; e.hidden = false; } else { fechar(); kit.dizer?.('Nome salvo.'); }
    };
    f.append(el('p', null, motivo === 'emUso' ? 'Outro jogador já usa este nome. Escolha outro para aparecer no torneio e para os amigos. Não há custo.' : 'Este nome não é permitido. Escolha outro. Não há custo.'), i, e, b);
    abrir('Escolha outro nome', f);
  }

  // ----- textos legais -----
  function documento(qual, volta) {
    const doc = new DOMParser().parseFromString(qual === 'termos' ? TERMOS : PRIVACIDADE, 'text/html'), c = el('div', 'documento');
    const main = doc.querySelector('main'), titulo = main.querySelector('h1'); titulo.remove();
    for (const a of main.querySelectorAll('a')) a.replaceWith(a.textContent); // nada sai do jogo por um toque no texto
    c.append(...main.childNodes);
    const contato = doc.querySelector('footer'); if (contato) c.append(el('p', 'detalhe', contato.textContent.trim()));
    abrir(titulo.textContent, comVolta(volta), c);
  }

  // ----- atualização obrigatória e manutenção -----
  const bloqueio = html('div', '', `<div>${icone('loja', 40)}<h2>Atualize o jogo</h2><p>Há uma versão nova do Fisguei. Atualize para continuar jogando.</p><button class="principal">Atualizar</button><small>Seu progresso continua salvo.</small></div>`);
  bloqueio.id = 'bloqueio'; bloqueio.hidden = true;
  bloqueio.querySelector('button').onclick = () => { som.toque(); nativo()?.postMessage({ tipo: 'atualizar' }); };
  const faixa = el('div'); faixa.id = 'manutencao'; faixa.hidden = true; faixa.setAttribute('role', 'status');
  document.body.append(faixa, bloqueio);
  let pediuNome = false;
  function conferir() {
    if (!nuvem?.disponivel() || !nuvem.aviso) return;
    const calmo = acoes.ocioso(); // no meio de um lance ou de uma briga, nada aparece por cima
    if (calmo && bloqueio.hidden && nuvem.aviso.precisaAtualizar(VERSAO)) bloqueio.hidden = false;
    else if (!nuvem.aviso.precisaAtualizar(VERSAO)) bloqueio.hidden = true;
    const min = nuvem.aviso.manutencao(), texto = min === null ? '' : min > 0 ? `Manutenção em ${min} ${min === 1 ? 'minuto' : 'minutos'}` : 'Servidor em manutenção. Seu progresso será enviado depois.';
    faixa.hidden = !texto || !calmo; if (faixa.textContent !== texto) faixa.textContent = texto;
    // uma vez por abertura, com o jogo parado e sem janela
    if (!pediuNome && calmo && janela.hidden && comConta() && nuvem.nome.situacao().escolher && acoes.parado()) { pediuNome = true; escolherNome(); }
  }
  setInterval(conferir, 2000);

  return { gravarNome: gravar, mudarNome, documento, conferirAvisos: conferir };
}
