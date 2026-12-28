// Conta de mentira, só para testar as telas no navegador. Não entra no jogo.
// Antes de abrir a página: window.fisgueiContaTeste = contaFalsa({ ...opções }). Segue o contrato da seção 4 de docs/NUVEM.md.
window.contaFalsa = (op = {}) => (estado, mudou) => {
  const q = window.__conta = { net: true, dentro: !!op.dentro, antiga: !!op.antiga, situacao: 'salvo', capturas: 0, formas: { apple: !!op.dentro, google: false, email: false }, chamadas: [], ...op };
  const espera = (v, ms = op.ms ?? 30) => { return new Promise((ok) => setTimeout(() => ok(v), ms)); };
  const anota = (n, ...a) => q.chamadas.push([n, ...a]);
  const entrar = (f) => { q.dentro = true; q.formas[f] = true; if (q.antiga) { estado.nome = 'Kenidy'; estado.nivel = 9; } mudou(); return { ok: true, nova: !q.antiga }; };
  const rede = () => (q.net ? null : { erro: 'semInternet' });
  return {
    disponivel: () => true, precisaEntrar: () => !q.dentro, formasDisponiveis: () => q.pode || ['apple', 'google', 'email'],
    situacao: () => (q.net ? q.situacao : 'semInternet'), pendentes: () => ({ capturas: q.capturas, algo: q.capturas > 0 }), ultimo: () => Date.now(), formas: () => ({ ...q.formas }),
    async entrar(f) { anota('entrar', f); await espera(); return q.proximo ? { erro: q.proximo } : rede() || entrar(f); },
    async pedirCodigo(e) { anota('pedirCodigo', e); await espera(); return rede() || { ok: true }; },
    async confirmarCodigo(e, c) { anota('confirmarCodigo', e, c); await espera(); return rede() || (c === '000000' ? { erro: 'codigo' } : entrar('email')); },
    async ligarEmail(e) { anota('ligarEmail', e); await espera(); return rede() || { ok: true }; }, async confirmarEmail(e, c) { anota('confirmarEmail', e, c); await espera(); return rede() || (c === '000000' ? { erro: 'codigo' } : (q.formas.email = true, mudou(), { ok: true })); },
    presentes: { lista: () => q.presentes || [], buscar: async () => true, async receber(id) { await espera(); const p = (q.presentes || []).find((x) => x.id === id); q.presentes = q.presentes.filter((x) => x !== p); return rede() || { ok: true, presente: p }; }, async resgatar(c) { anota('resgatar', c); await espera(); return rede() || (q.codigo?.[c.toUpperCase()] ? { ok: true, presente: q.codigo[c.toUpperCase()] } : { erro: 'codigo' }); } },
    // q.amigos = { codigo, amigos, pedidos, enviados }, q.perfis = { id: perfil }. Segue a seção 10 de docs/NUVEM.md.
    amigos: { existe: () => !!q.amigos, lista: () => q.amigos, async buscar() { await espera(); return q.net; },
      async pedir(c) { anota('pedir', c); await espera(); if (!q.net) return rede(); const p = q.gente?.[c.replace(/[^a-z0-9]/gi, '').toUpperCase()]; if (!p) return { erro: 'codigo' }; q.amigos.enviados.push(p); mudou(); return { ok: true }; },
      async responder(id, sim) { await espera(); const p = q.amigos.pedidos.find((x) => x.id === id); q.amigos.pedidos = q.amigos.pedidos.filter((x) => x !== p); if (sim) q.amigos.amigos.push(p); mudou(); return rede() || { ok: true }; },
      async remover(id) { anota('remover', id); await espera(); for (const k of ['amigos', 'enviados']) q.amigos[k] = q.amigos[k].filter((x) => x.id !== id); mudou(); return rede() || { ok: true }; }, async bloquear(id) { const p = ['amigos', 'pedidos', 'enviados'].flatMap((k) => q.amigos[k]).find((x) => x.id === id); if (p) (q.amigos.bloqueados ||= []).unshift({ id, nome: p.nome }); q.amigos.pedidos = q.amigos.pedidos.filter((x) => x.id !== id); return this.remover(id); },
      presenca: async () => {}, async mostrarOnline(v) { anota('mostrarOnline', v); await espera(); if (!q.net) return rede(); q.amigos.mostrar_online = !!v; mudou(); return { ok: true }; },
      async desbloquear(id) { anota('desbloquear', id); await espera(); if (!q.net) return rede(); q.amigos.bloqueados = (q.amigos.bloqueados || []).filter((x) => x.id !== id); mudou(); return { ok: true }; }, async denunciar(id, m) { anota('denunciar', id, m); await espera(); return rede() || { ok: true }; },
      async ver(id) { await espera(); return rede() || (q.perfis?.[id] ? { ok: true, perfil: q.perfis[id] } : { erro: 'recusou' }); } },
    // q.torneio = { lago: { participantes, primeiros: [{ lugar, id, nome, nivel, moldura, peixe, kg, eu }], eu } }. Segue a seção 13 de docs/NUVEM.md.
    torneio: { enviar: async () => false, async classificacao(r = 'lago') { anota('classificacao', r); await espera(); return rede() || { ok: true, regiao: r, semana: 0, termina_em: Date.now() + 2 * 864e5, participantes: 0, primeiros: [], eu: null, ...q.torneio?.[r] }; } },
    // q.nome = { nome, escolher, custo }, q.emUso = ['ana'], q.versaoMinima = '9.0.0', q.manutencao = 15. Seguem a seção 14 de docs/NUVEM.md.
    nome: { situacao: () => ({ nome: null, escolher: null, custo: 3000, chegou: true, ...q.nome }), async buscar() { await espera(); return q.net; },
      async definir(t) { anota('definirNome', t); await espera(); if (!q.dentro) return { erro: 'semConta' }; if (!q.net) return rede(); const nome = t.trim(), atual = q.nome?.nome, custo = atual && atual !== nome ? 3000 : 0;
        if (!nome) return { erro: 'invalido' }; if (q.emUso?.includes(nome.toLowerCase())) return { erro: 'emUso' }; if (estado.moedas < custo) return { erro: 'moedas', custo }; estado.moedas -= custo; estado.nome = nome; q.nome = { ...q.nome, nome, escolher: null }; mudou(); return { ok: true, nome, cobrado: custo }; } },
    aviso: { consultar: async () => q.net, precisaAtualizar: () => q.net && !!q.versaoMinima, manutencao: () => q.manutencao ?? null },
    async ligar(f) { await espera(); return rede() || (q.formas[f] = true, { ok: true }); }, async desligar(f) { await espera(); return rede() || (q.formas[f] = false, { ok: true }); },
    async agora() {}, async sair() { anota('sair'); await espera(); q.saiu = true; }, async confirmarDono() { anota('dono'); return q.dono !== false; }, async pedirExclusao() { anota('pedirExclusao'); await espera(); return rede() || (q.relay ? { forma: 'apple' } : { forma: 'email', email: 'teste@exemplo.com' }); },
    async excluir(p) { anota('excluir', p?.codigo || 'apple'); await espera(); if (rede()) return rede(); if (p?.codigo === '000000') return { erro: 'codigo' }; await this.apagar(); return { ok: true }; },
    async apagar() { anota('apagar'); await espera(); return q.net ? (q.apagou = true) : false; },
  };
};
