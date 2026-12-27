// Classificação do torneio da semana (jogadores reais). Contrato: seção 13 de docs/NUVEM.md.
// Sem conta ou sem internet, a aba Semana continua mostrando só as marcas de peso.
import { PREMIO_TORNEIO, MOLDURAS } from './regras.js';
import { PEIXES } from './peixes.js';

export function telasDoTorneio(kit, telas) {
  const { el, html, kg, icone, moedaTxt, acoes, abrir, comVolta, perguntar, som } = kit, N = () => acoes.nuvem;
  const tem = () => !!N()?.disponivel() && !!N().torneio && !telas.semConta();
  const premio = (lugar) => PREMIO_TORNEIO[Math.min(lugar, 4) - 1];
  const nomeDoPeixe = (id) => PEIXES.find((p) => p.id === id)?.nome || 'Peixe';

  function linha(p, eu) {
    const m = MOLDURAS.find((q) => q.id === p.moldura) || MOLDURAS[0], l = el(eu || !p.id ? 'div' : 'button', `posto${eu ? ' eu' : ''}${p.lugar <= 3 ? ` t${p.lugar}` : ''}`);
    l.style.setProperty('--m1', m.cor[0]); l.style.setProperty('--m2', m.cor[1]);
    const n = el('b', null, eu ? 'Você' : p.nome), sub = el('span', null, `${nomeDoPeixe(p.peixe)} · ${kg(p.kg)}`), meio = el('div'); meio.append(n, sub);
    l.append(el('i', null, `${p.lugar}º`), meio, html('small', '', moedaTxt(premio(p.lugar))));
    return l;
  }
  /** Primeiros colocados e, se estiver fora deles, a sua linha. */
  function tabela(r, quantos, tocar) {
    const t = el('div', 'postos'), lista = r.primeiros.slice(0, quantos);
    for (const p of lista) { const l = linha(p, p.eu); if (tocar && !p.eu) l.onclick = () => { som.toque(); tocar(p); }; else if (!p.eu) l.disabled = true; t.append(l); }
    if (r.eu && !lista.some((p) => p.eu)) t.append(linha(r.eu, true));
    if (!t.children.length) t.append(el('p', 'detalhe centro', 'Ninguém pontuou ainda nesta semana.'));
    return t;
  }

  /** Bloco da aba Semana: troca as marcas pela classificação quando o servidor responde. */
  function resumo(regiao, marcas, nota) {
    const caixa = el('div');
    if (!tem()) { caixa.append(marcas, nota); if (telas.semConta()) { const b = el('button', 'secundario', 'Entrar para competir'); b.onclick = () => { som.toque(); telas.convidarConta(); }; caixa.append(b); } return caixa; }
    caixa.append(el('p', 'detalhe centro', 'Carregando a classificação...'));
    N().torneio.classificacao(regiao).then((r) => {
      if (!caixa.isConnected) return;
      if (!r.ok) return caixa.replaceChildren(marcas, el('p', 'detalhe centro', r.erro === 'semInternet' ? 'Sem internet: a classificação aparece quando a conexão voltar.' : 'Classificação indisponível no momento.'), nota);
      const b = el('button', 'secundario', 'Ver classificação'); b.onclick = () => { som.toque(); classificacao(regiao, r); };
      caixa.replaceChildren(tabela(r, 3), el('p', 'detalhe centro', r.eu ? 'O prêmio é pela colocação e chega em Presentes ao fim da semana.' : 'Pesque nesta região para entrar na classificação.'), ...(r.primeiros.length ? [b] : []));
    });
    return caixa;
  }

  function classificacao(regiao, r) {
    const volta = () => comVolta(() => telas.diario('semana'));
    const de = r.participantes === 1 ? '1 participante' : `${r.participantes} participantes`;
    abrir('Classificação', volta(), el('p', 'detalhe centro', `${de}${r.antigo ? ' · última atualização disponível' : ''}. Toque em um nome para denunciar ou bloquear.`), tabela(r, 20, (p) => opcoes(regiao, p)));
  }
  function opcoes(regiao, p) {
    const A = N().amigos;
    const feito = (fn, ok) => async () => {
      const r = await fn(); if (!r?.ok) return void perguntar('Não foi possível concluir', [], 'Verifique a conexão e tente novamente.');
      const novo = await N().torneio.classificacao(regiao); if (novo.ok) classificacao(regiao, novo); kit.dizer(ok);
    };
    perguntar(p.nome, [
      ['Denunciar nome', () => perguntar(`Denunciar ${p.nome}`, [['nome', 'Nome ofensivo'], ['passar', 'Finge ser outra pessoa'], ['outro', 'Outro motivo']].map(([id, t]) => [t, feito(() => A.denunciar(p.id, id), 'Denúncia enviada.'), false, 'secundario']), 'A denúncia é analisada por nós.'), false, 'secundario'],
      ['Bloquear', () => perguntar(`Bloquear ${p.nome}?`, [['Bloquear', feito(() => A.bloquear(p.id), 'Jogador bloqueado.'), false, 'principal vermelho']], 'Vocês deixam de aparecer um para o outro.'), false, 'secundario'],
    ]);
  }
  return { resumoDoTorneio: resumo };
}
