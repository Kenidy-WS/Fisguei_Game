// Presentes e "Resgatar código". Quem fala com o servidor é nuvem.presentes (nuvem-presentes.js).
import './presentes.css';
import { emPalavras } from './nuvem-presentes.js';

const ERRO = {
  codigo: 'Código não encontrado. Confira e tente novamente.', vencido: 'Este código expirou.', esgotado: 'Este código já atingiu o limite de resgates.', ja: 'Sua conta já resgatou este presente.',
  espera: 'Muitas tentativas. Aguarde uma hora e tente novamente.', versao: 'Presente guardado na sua conta. Atualize o jogo para receber.', semInternet: 'Conecte-se à internet para continuar.', recusou: 'Não foi possível concluir. Tente novamente em alguns instantes.',
};
const LACO = '<svg class="laco" viewBox="0 0 48 48" aria-hidden="true"><path d="M8 22h32v20H8z" fill="#c8472f"/><path d="M5 14h38v9H5z" fill="#e0593c"/><path d="M20 14h8v28h-8z" fill="#f2b441"/><path d="M24 14c-3-10-15-12-14-5 .4 4 7 5 14 5zm0 0c3-10 15-12 14-5-.4 4-7 5-14 5z" fill="none" stroke="#f2b441" stroke-width="3.500" stroke-linejoin="round"/><path d="M5 14h38v9H40v19H8V23H5z" fill="none" stroke="#5b2a18" stroke-width="2" stroke-linejoin="round"/></svg>';

export function telasDePresentes(kit, telas) {
  const { el, html, icone, grupo, acoes, abrir, som, vibrar, topo, folha, janela, comVolta, abrirAjustes } = kit, P = () => acoes.nuvem?.presentes;
  const tem = () => !!acoes.nuvem?.disponivel() && !telas.semConta() && !!P();
  const aberta = () => !janela.hidden && folha.querySelector('h2')?.textContent === 'Presentes';
  const data = (t) => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

  let volta = abrirAjustes; // para onde a seta leva: a tela de onde se veio
  function presentes(recado = '') {
    const lista = P().lista(), partes = [];
    if (recado) { const r = el('p', 'erroConta', recado); r.setAttribute('role', 'alert'); partes.push(r); }
    for (const p of lista) {
      const l = html('div', 'cartaoPresente', LACO), m = el('div', 'meio'), b = el('button', 'menor', 'Receber');
      m.append(el('b', null, p.titulo), el('span', null, p.mensagem || emPalavras(p.premio).join(', '))); if (p.fim) m.append(el('small', null, `Disponível até ${data(p.fim)}`));
      b.setAttribute('aria-label', `Receber ${p.titulo}`); b.onclick = async () => { som.toque(); b.disabled = true; const r = await P().receber(p.id); if (r.ok) return ganhou(r.presente); if (aberta()) presentes(ERRO[r.erro] || ERRO.recusou); };
      l.append(m, b); partes.push(l);
    }
    if (!lista.length) partes.push(html('div', 'semPresente', `${LACO}<p>Nenhum presente no momento.</p>`));
    const f = el('form', 'resgate'), i = el('input', 'campo'), e = el('p', 'erroConta'), b = el('button', 'principal', 'Resgatar'); f.noValidate = true; e.hidden = true; e.setAttribute('role', 'alert');
    for (const [k, v] of Object.entries({ 'aria-label': 'Código do presente', placeholder: 'Digite o código', autocapitalize: 'characters', autocorrect: 'off', autocomplete: 'off', spellcheck: 'false', maxlength: 24, enterkeyhint: 'done' })) i.setAttribute(k, v);
    i.oninput = () => { e.hidden = true; };
    f.onsubmit = async (ev) => {
      ev.preventDefault(); if (b.disabled) return; som.toque(); const c = i.value.replace(/[^a-z0-9]/gi, ''); if (c.length < 4) { e.textContent = 'Digite o código completo.'; e.hidden = false; return; }
      b.disabled = true; b.textContent = 'Conferindo...'; i.blur(); const r = await P().resgatar(c); if (r.ok) return ganhou(r.presente);
      if (!f.isConnected) return; b.disabled = false; b.textContent = 'Resgatar'; e.textContent = ERRO[r.erro] || ERRO.recusou; e.hidden = false;
    };
    f.append(el('h3', null, 'Resgatar código'), i, e, b); partes.push(f);
    abrir('Presentes', comVolta(volta), ...partes);
  }
  function ganhou(p) {
    som.pegou(); vibrar('forte'); topo(); const c = el('div', 'centro ganhouPresente'), l = el('ul'), b = el('button', 'principal', 'Continuar');
    for (const t of emPalavras(p.premio)) l.append(el('li', null, t)); b.onclick = () => { som.toque(); presentes(); };
    c.append(html('div', 'caixaPresente', LACO), el('h2', null, p.titulo), ...(p.mensagem ? [el('p', null, p.mensagem)] : []), l, b); abrir('Presente recebido', c);
  }
  /** Abre a tela já com o que se sabe e atualiza quando o servidor responder. Não troca a tela debaixo de quem está digitando. */
  function abrirPresentes() { presentes(); const antes = String(P().lista().map((p) => p.id)); P().buscar(true).then(() => { if (aberta() && String(P().lista().map((p) => p.id)) !== antes && !folha.querySelector('.resgate .campo')?.value) presentes(); }); }
  return {
    presentes: abrirPresentes,
    /** Linha pronta para os Ajustes, com a marca de quantos esperam. Vazio fora do app ou sem nuvem. */
    atalhoPresentes() {
      if (!tem()) return []; const n = P().lista().length, b = html('button', 'linha portaPresentes', `${icone('presente', 24)}<b>Presentes<small>${n ? `${n} para receber` : 'Resgatar código'}</small></b>${n ? `<em>${n}</em>` : ''}<i class="seta"></i>`);
      b.onclick = () => { som.toque(); volta = abrirAjustes; abrirPresentes(); }; return [b];
    },
    presentesEsperando: () => (tem() ? P().lista().length : 0),
    /** Faixa no alto do Diário, só quando há presente para receber. */
    faixaPresentes(voltar) {
      const l = tem() ? P().lista() : []; if (!l.length) return [];
      const b = html('button', 'faixaBrinde tem', `${icone('presente', 30)}<div><b>${l.length === 1 ? 'Presente para você' : `${l.length} presentes para você`}</b><span></span></div><i class="seta"></i>`); b.querySelector('span').textContent = l.length === 1 ? l[0].titulo : 'Toque para receber';
      b.onclick = () => { som.toque(); volta = voltar; abrirPresentes(); }; return [b];
    },
  };
}
