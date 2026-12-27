# Conta, login, servidor e jogo sem internet

Documento de trabalho do **Chat Nuvem** e ponto de encontro dos três chats. Atualizado em 26/12/2026, 20:45, na 0.24.0. No ar: login com a Apple, progresso na nuvem, hora do servidor, amigos, presentes e códigos. Falta configurar Google e e-mail. Recados na seção 9.

## 0. Retomada do Chat Nuvem
**Desbloquear (§11) e status online (§12) entregues: pronto para juntar.** Migrações `0001` a `0007` no ar. Sem entrega pendente; as telas são do Chat Visual.

**Juntar o ramo `visual` só até `f7e7fd8`** enquanto o rancho não for aprovado.

**Falta provar no iPhone (depende do Kenidy):**
1. Amigos com duas contas em dois aparelhos: pedir, aceitar, ver o álbum. O recurso já aparece para ele.
2. Modo avião: pescar sem internet, voltar e ver subir.
3. Apagar o app e reinstalar.
4. Trocar a data do iPhone não rende prêmio.

**Parado a pedido dele:** Google e e-mail (`CONFIGURAR-LOGIN.md`), prova do presente (`PRESENTES.md`). **Antes da loja:** onda 11D.

**Como trabalhar no banco:**
- Migração nova: arquivo em `supabase/migrations/`, teste em `supabase/testes/`, `rodar.sh banco`, e só então o Supabase, **com o sim do Kenidy**. O Supabase pode mostrar uma confirmação no chat que vence em 2 minutos: aplicar com ele por perto. Se vencer, conferir se algo entrou antes de repetir.
- Provar no servidor real num bloco `do $$ ... raise exception 'TESTE (desfeito): %' $$`: contas falsas em `auth.users`, `set local role authenticated`, `request.jwt.claims`. O erro no fim desfaz tudo.
- **O progresso do Kenidy está lá.** Conferir o `md5(dados::text)` antes e depois; nunca alterar.
- Mudou algo na conta: `supabase/testes/rodar.sh` com `banco`, `juntos`, `1`, `2` e `3`, uma de cada vez.

## 1. O que o Kenidy decidiu (25/12)
| Assunto | Decisão |
|---|---|
| Conta | **Obrigatória.** Não existe "Jogar sem conta", visitante nem convite para salvar |
| Formas de entrar | Apple, Google e e-mail com código de 6 números, sem senha |
| Primeira tela | Só a marca, "Entre para pescar" e os três botões. Serve a quem é novo e a quem volta |
| Nome | Conta nova escreve nome ou apelido num campo só, sem sugestões. Máximo 16 letras, troca no perfil |
| Progresso | Salvo no servidor (Supabase) |
| Sem internet | **O jogo inteiro funciona offline** depois da primeira entrada |
| Revisão da Apple | Não travar o desenvolvimento por isso agora: avisar em uma linha e seguir. Tratar na onda 11D |

Dois progressos se juntam sozinhos, sem a tela "Qual progresso fica?".

## 2. Quem mexe em quê
| Chat | Ramo | Arquivos |
|---|---|---|
| **Nuvem** | `nuvem` | `web/src/nuvem*.js`, `supabase/`, `App/Conta.swift`, `App/Fisguei.entitlements`, fluxo `nuvem.yml` |
| **Jogo** | `main` | mecânicas, `main.js`, `ui.js`, `telas-*.js` (inclusive **`telas-conta.js`**, as telas de login e conta), versão e TestFlight |
| **Visual** | `visual` | gráficos: `mundo.js`, `peixe3d.js`, luz e água (lista completa e andamento em `VISUAL.md`) |

- Assinar os commits: `[Nuvem]`, `[Jogo]`, `[Visual]`. Antes de enviar: `git pull --no-rebase origin main` (o `main` tem junções, e o `rebase` dá conflito). Nunca forçar o `main`.
- Docs vão direto ao `main`. Código do ramo só entra no `main` com a onda pronta.
- `main.js`, `ui.js` e `sistema.js` são usados por todos: mudar poucas linhas e avisar em "Recados".
- O **formato** do salvamento (`PADRAO` em `sistema.js`) só muda com aviso aqui.

## 3. Fluxo das telas (no ar)
1. **Abrir o jogo:** carregamento. `precisaEntrar()` decide: primeira tela ou capa.
2. **Primeira tela:** só aparecem as formas que funcionam, hoje a Apple. Google abrirá a janela do sistema; e-mail, o campo de e-mail e depois o do código (11B).
3. **Entrou:** "Preparando seu rio..." ou "Buscando seu álbum...".
   - Conta nova: nome ou apelido, e pesca. Se o aparelho já tinha nome, vai direto.
   - Conta com progresso: direto ao jogo.
4. **Abrir de novo:** capa com o jogador e o selo: "Salvo", "Sincronizando", "Salvo no aparelho" ou "Entre novamente".
5. **Ajustes:** o cartão no alto abre a Conta: selo, capturas por enviar e formas vinculadas (ao menos uma).
6. **Falhas com texto próprio:** e-mail incompleto, código errado ou vencido, reenviar, cancelou, sem internet na primeira entrada.
7. **Sair ou trocar de conta** (Ajustes > Sessão): com tudo salvo, só confirma. Com algo por subir, avisa que se perde.
8. **Apagar conta:** sem botão desde a 0.19.0, a pedido do Kenidy. A função continua e a opção volta antes da loja (`PUBLICACAO.md`). O mesmo para "Começar do zero", que saiu de vez da tela.

## 4. Contrato entre as telas e a nuvem
`criarNuvem(...)` devolve este objeto. As telas só usam o que está aqui. Situação na 0.24.0; "falta configurar" = código no jogo, mas a forma está desligada no Supabase.

| Função | Devolve | Situação |
|---|---|---|
| `disponivel()` | nuvem configurada e dentro do app. Falso = jogo sem telas de conta | já existe |
| `precisaEntrar()` | verdadeiro só se **não há conta neste aparelho**. Responde na hora, sem rede. Sem internet ou sessão vencida = falso | pronto |
| `formasDisponiveis()` | lista entre `'apple'`, `'google'`, `'email'`. A tela só mostra as que funcionam | pronto |
| `entrar(forma)` | `{ ok, nova }` ou `{ erro }`: `cancelou`, `semInternet`, `recusou`, `iphone` | pronto para a Apple. Se o progresso veio do servidor, o jogo reabre e não há resposta |
| `pedirCodigo(email)` | `{ ok }` ou `{ erro }`: `email`, `semInternet`, `espera` (com `segundos`) | pronto; falta configurar |
| `confirmarCodigo(email, codigo)` | `{ ok, nova }` ou `{ erro }`: `codigo`, `vencido`, `semInternet` | pronto; falta configurar |
| `situacao()` | `fora`, `conferindo`, `salvo`, `pendente`, `semInternet`, `expirou`, `erro` | pronto. Com algo por subir e internet, responde `conferindo` |
| `pendentes()` | `{ capturas, algo }`: capturas feitas desde a última cópia, e se há qualquer mudança por subir | pronto |
| `formas()` | `{ apple, google, email }`, verdadeiro ou falso. `email` pode ser `'junto'`: é o endereço que já veio com a Apple ou o Google, entra nesta conta e não há o que desvincular | pronto |
| `ligar(forma)`, `desligar(forma)` | `{ ok }` ou `{ erro }`. Recusa desligar a última. `ligar` é só para Apple e Google | pronto; falta configurar |
| `ligarEmail(email)`, `confirmarEmail(email, codigo)` | vincular e-mail, com os mesmos retornos de `pedirCodigo` e `confirmarCodigo` | pronto; falta configurar |
| `presentes` | `lista()`, `buscar(ja)`, `receber(id)`, `resgatar(codigo)`: ver `nuvem-presentes.js` | no ar |
| `agora()` | tenta sincronizar já | já existe |
| `ultimo()` | hora da última cópia | já existe |
| `sair()` | envia o que falta, encerra a sessão e **limpa o progresso do aparelho** | pronto |
| `apagar()` | verdadeiro ou falso; também limpa o aparelho | pronto |
| `mudou` (aviso) | chamado quando qualquer coisa acima muda | já existe |

`nova` = a conta não tinha progresso no servidor. `entrar` e `confirmarCodigo` só respondem depois de o progresso estar resolvido.
Outros erros que as telas já entendem: `emUso` (a forma é de outra conta) e `ultima`.
`sair()` e `apagar()` limpam o aparelho e **reabrem o jogo**, que cai na primeira tela. As telas não fazem mais nada depois deles.
Os textos para o jogador ficam nas telas: a nuvem devolve só o código do erro.

**Exemplo que segue o contrato:** `web/teste/conta-falsa.js`, usado para testar as telas no navegador (`window.fisgueiContaTeste = contaFalsa({ ... })` antes de abrir a página). Só vale fora do app.

## 5. Jogar sem internet
**Princípio: o celular é a cópia de trabalho. O jogo grava nele primeiro e nunca espera a rede.** 

| Momento | O que acontece |
|---|---|
| Primeira entrada | precisa de internet |
| Abrir sem internet | abre normal, direto na capa. Selo "Salvo no aparelho" |
| Pescar sem internet | tudo funciona: capturas, loja, missões, brindes, troca de região |
| Internet volta | sincroniza sozinho: ao voltar, ao abrir, ao sair do app e a cada 15 s se algo mudou |
| Sessão vence sem internet | continua jogando. Renova quando houver rede |
| Sessão recusada pelo servidor | continua jogando. Conta mostra "Entre novamente", sem bloquear |
| App fechado no meio do envio | nada se perde: compara de novo ao abrir |
| Sair ou apagar | apagar precisa de internet. Sair avisa se há algo por subir |

Precisam de internet: primeira entrada, ligar forma de entrar, apagar conta, amigos, presentes e códigos e, no futuro, dupla, ranking e compras.

### Como juntar dois aparelhos: comparar com a última cópia
Guardar no aparelho, além do progresso, a **base**: a cópia exata da última sincronização (chave própria, fora de `estado`; não sobe). Com ela dá para saber o que mudou de cada lado:

1. Só o aparelho mudou: envia.
2. Só o servidor mudou: baixa.
3. Os dois mudaram: junta pelas regras abaixo, grava no servidor com a versão que acabou de ler e atualiza a base. Se o servidor mudou no meio, lê e junta de novo.

`diferença = aparelho - base` soma ao servidor, e a base só avança quando o servidor confirma.

**Resposta perdida (não contar em dobro):** o servidor pode ter gravado sem o aparelho saber. Por isso cada envio leva um número sorteado, e o progresso no servidor guarda, em `dados.recebidos`, o último número de cada aparelho. Antes de enviar, o aparelho guarda a cópia que está mandando e o número. Ao ler o servidor, se o número pendente dele estiver em `recebidos`, essa cópia vira a base e só o que veio depois conta. Funciona mesmo que outro aparelho tenha gravado por cima no meio, caso que a marca `tentou` atual não cobre. `recebidos` não entra no jogo nem na comparação.
 Isto substitui a ideia anterior de uma fila de eventos, sem precisar de campo novo em `estado`.

Progresso feito antes de existir conta (testadores): usar como base um progresso novo (`novoEstado()`).
Baixar troca o progresso e reabre o jogo: fazer só com a linha fora da água e sem janela aberta. Na abertura, fazer antes da capa.

**Como ficou no código (Chat Nuvem):** `nuvem-juntar.js` (função pura) e `nuvem.js`. A base e o que está em voo ficam em `UserDefaults`, chave `nuvem`, fora de `estado`. Dois cuidados a mais, achados nos testes:
- Guarda **todos** os envios sem resposta, não só o último: fechar o jogo logo após uma resposta perdida fazia a captura contar duas vezes.
- Ao enviar uma junção, a base vira a **foto do aparelho**, não o resultado. O jogador pode continuar pescando enquanto o resultado espera a linha sair da água.
- `recomeco` (campo novo em `PADRAO`): "Começar do zero" somava 1 (sem botão desde a 0.19.0; manter a regra), e o número maior vence inteiro. Sem isso, outro aparelho devolveria o álbum apagado.

### Regra de cada campo
| Campo | Como junta |
|---|---|
| `nivel`, `xp` | converter em XP total (soma de `xpNecessario` dos níveis passados + `xp`), somar a diferença, converter de volta |
| `moedas`, `iscas.*` | soma a diferença; nunca abaixo de zero |
| `album[id].qtd`, `total`, `achados.*` | soma a diferença |
| `album[id].recorde` | o maior |
| `album[id].dourado`, `.trofeu` | vale se um dos dois tem |
| `album[id].top` | une sem repetir, fica com os 5 maiores |
| `varas`, `guardaRoupa`, `premios` | une as listas |
| `equip` | une as peças; ligado ou guardado segue a regra de "escolhas" |
| `tralha.*`, `medalhas.*`, `licao`, `dicas.*`, `viveiro.vagas`, `relogio` | o maior |
| `conta`: `lances`, `perfeitos`, `fugiram`, `moedas`, `vazios`, `missoes`, `podios`, `fundo`, `iscaCerta`, `chuva`, `noite`, `metros` | soma a diferença |
| `conta`: `desde` / `ultimoDia`, `dias`, `melhorSerie` / `serie` | o menor / o maior / o do aparelho |
| escolhas: `nome`, `roupa`, `moldura`, `vara`, `isca`, `regiao`, `viveiro.peixes` | se o aparelho mudou desde a base, vale o dele; senão, o do servidor |
| `missoes` | dia mais recente. Mesmo dia: por missão, maior `feito`, `pago` se um pagou, une `ja` |
| `semanal`, `carimbos` | semana mais recente. Mesma semana: maior `feito`, une `dias`, `pago` se um pagou |
| `torneio` | semana mais recente. Mesma semana: maior `kg` com o seu `peixe` |
| `evento` | mesma `chave`: soma a diferença de `feito`, `pago` se um pagou. Chave diferente: a do evento de hoje |
| `brinde` | menor `inicio`, une `pegos` |
| `viveiro.dia` | o mais recente |
| `fugas` | o do aparelho |
| `som`, `volEfeitos`, `volAmbiente`, `vibracao`, `luz`, `assistida`, `minimapa`, `avisos` | são do aparelho: não sobem |

- Campo desconhecido: vale o do aparelho se mudou, senão o do servidor. Nunca apagar o que não se conhece (versão antiga do jogo lendo progresso de versão nova).
- **Limites aceitos:** comprar a mesma peça nos dois aparelhos sem internet gasta duas vezes; receber o mesmo prêmio nos dois paga duas vezes. É raro e não vale complicar agora.
- A junção deve ser uma função pura, `juntar(base, aparelho, servidor)`, em `nuvem-juntar.js`, com testes: repetir não muda nada; a ordem dos aparelhos não muda somas; nenhum peixe do álbum some.

### Hora (11C)
Tudo em `relogio.js`. O iPhone tem um contador que corre até bloqueado e não muda quando se troca a data; o app o entrega em `window.fisgueiContinuo`. A cada resposta de `hora_do_servidor()`, o jogo guarda hora e contador juntos (`guarda.hora`). Depois disso:
- Trocar a data não vira o dia, **nem sem internet**.
- iPhone religado: o contador zera. Com internet, o dia espera até 4 s pela resposta; sem internet, vale a data do aparelho. **É a brecha que resta.**
- Trocar o fuso não repete o dia (`estado.relogioDia`).
- Quem já estava com o jogo no futuro volta para hoje, sem receber de novo.
- O dia pode virar com o jogo aberto: `virou` em `criarNuvem`.

### Presentes no progresso
`estado.presentes = { id: premio }` anota o que já foi entregue. Dois aparelhos entregando o mesmo: a junção desconta uma vez. Guia do painel em `PRESENTES.md`.

## 6. Banco de dados
Projeto Supabase `fisguei` (plano grátis, São Paulo), ref `iqjdnyvpzhzsglmohegr`. Situação informada pelo Chat Nuvem:

| Peça | O que faz | Situação |
|---|---|---|
| `progresso` | uma linha por jogador: `dados` (jsonb), `versao`, `aparelho`, `atualizado_em` | pronta (`0001`) |
| `progresso_copias` | até 5 cópias por jogador, uma por dia; sem acesso pelo app | pronta (`0001`) |
| `guardar_progresso(dados, base, aparelho, trocar)` | grava só se a versão bater; senão devolve `ok: false` | pronta (`0003`, no ar em 25/12): versão diferente nunca grava; `p_trocar` virou `p_copiar` (cópia antes de juntar) |
| `apagar_conta()` | apaga usuário, progresso e cópias | pronta |
| `hora_do_servidor()` | hora em milissegundos | pronta (`0002`), no ar desde a 0.21.0 |
| `presentes`, `codigos`, `resgates`, `codigos_errados` | presentes e códigos; sem acesso direto pelo app | pronta (`0004`, no ar em 25/12) |
| `meus_presentes()`, `receber_presente(id)`, `resgatar_codigo(codigo)` | o que espera por mim; resgate uma vez por conta, com prazo e limite | pronta (`0004`, no ar em 25/12) |
| `jogadores`, `amizades`, `bloqueios`, `denuncias`, `amigos_errados`, `palavras_vetadas` e as sete funções da seção 10 | amigos; sem acesso direto pelo app | pronta (`0005`, no ar em 26/12) |
| `desbloquear_jogador(id)`; `bloqueados` na lista de amigos | desfaz um bloqueio meu (§11) | pronta (`0006`, no ar em 26/12) |
| `marcar_presenca()`, `definir_mostrar_online(p)`; `online` na lista de amigos | status online (§12); a hora em que foi visto não sai do banco | pronta (`0007`, no ar em 26/12) |
| Pulso (`nuvem.yml`) | consulta o banco 4 vezes por dia para o plano grátis não pausar | no `main` |

**Não é preciso tabela nova para o jogo offline:** a junção acontece no aparelho e o controle por `versao` já evita sobrescrever.
Para depois do lançamento (não criar agora): ranking e dupla. Ranking e dupla precisam de dados conferidos pelo servidor, não deste salvamento. **Amigos foi liberado pelo Kenidy em 26/12:** seção 10.

**Segurança (manter):**
- Cada um só lê a própria linha; gravar só pela função; visitante não acessa nada.
- Sessão nas Chaves do iPhone. Endereço e chave **publicável** podem ficar no código; a secreta (`sb_secret_`, `service_role`), nunca.
- Repositório é PÚBLICO: nada de senha, chave, e-mail ou dado de jogador.
- O progresso nasce no aparelho, então dá para trapacear: não usar em ranking ou compra.
- O plano grátis não faz backup do banco.

## 7. Entrada com cada forma
| Forma | Caminho | Falta |
|---|---|---|
| Apple | `App/Conta.swift` + Supabase | nada; provada no iPhone em 25/12 |
| Google | janela segura do sistema (`ASWebAuthenticationSession`, com PKCE), sem biblioteca nem segredo no app | código no jogo; falta configurar (`CONFIGURAR-LOGIN.md`) |
| E-mail | código de 6 números | código no jogo; falta configurar (`CONFIGURAR-LOGIN.md`) |

**Mesma pessoa, duas formas:** o Supabase junta sozinho quem usa o mesmo e-mail confirmado. Quem oculta o e-mail na Apple vira outra conta: para isso existe "Vincular". Se a forma já é de outra conta, o servidor recusa e nada se funde.
Os botões aparecem sozinhos quando a forma é ligada no Supabase (o jogo lê `/auth/v1/settings`).

## 8. Ondas
| Onda | Entrega | Pronto quando | Situação |
|---|---|---|---|
| **11A** | Apple + progresso na nuvem | testado em dois aparelhos simulados | **no ar na 0.18.0** |
| **11A2** | Conta obrigatória, contrato da seção 4 (parte Apple), base e `juntar` | dois aparelhos pescam sem internet, voltam e nada some nem dobra | **no ar na 0.18.0**; login e envio provados no iPhone. Falta provar: modo avião e apagar/reinstalar |
| **Telas** | `telas-conta.js` conforme a seção 3 | fluxo inteiro anda com a conta de teste no navegador | **no ar** desde a 0.18.0, revista na 0.19.0 |
| **Encontro** | `nuvem` entra no `main`, `nuvem-telas.js` sai, telas novas ligadas | entrar com a Apple no iPhone, pescar em modo avião e ver subir | **feito na 0.18.0**; entrada provada no iPhone, falta o modo avião |
| **11B** | E-mail com código, Google, ligar e desligar | três botões funcionando | código no `main` desde a 0.21.0; falta configurar e provar no iPhone |
| **11C** | Hora do servidor | mudar a data do iPhone não rende prêmio com internet | **no ar na 0.21.0**; falta provar no iPhone |
| **Presentes** | Presentes e códigos pelo painel do Supabase | um item criado no painel chega uma vez só | **no ar na 0.21.0**; falta criar um presente no painel e provar no iPhone |
| **Amigos** | Funções da seção 10 | duas contas se adicionam, veem o álbum, bloqueiam e apagam | **no ar em 26/12**, conferido no servidor; falta provar em dois iPhones |
| **11D** | Loja: revogar a Apple ao apagar, política de privacidade, revisão do login obrigatório | pronto para publicar | a fazer |

### Configuração feita pelo Kenidy (25/12)
"Entrar com a Apple" ligado em `app.fisguei` no portal da Apple e no Supabase. **Email** deve ficar desligado no Supabase até a 11B, para ninguém criar conta por fora do app.

### Testes que valem para fechar
Modo avião antes de abrir; cair no meio do envio; resposta perdida com outro aparelho gravando em seguida; dois aparelhos offline e depois online nas duas ordens; sessão vencida sem rede; sair com capturas por subir; apagar e entrar de novo; testador antigo com progresso local entrando pela primeira vez.
**Testado pelo Chat Nuvem em 25/12 (11A2):**
- Junção: 400 sorteios com 2 e 3 aparelhos e 14 casos (`npm run teste-juntar`, em `web/`).
- Banco: permissões e versões num Postgres real (`supabase/testes/regras.sql`).
- Ponta a ponta, com as telas e dois aparelhos simulados: 43 conferências (`supabase/testes/ponta_a_ponta.py`), cobrindo a lista acima.

A cada mudança na conta, rodar tudo de novo (`supabase/testes/rodar.sh`). Última completa: 26/12, sobre a 0.22.0 (partes 1, 2 e 3: 43 + 43 + 23 ok). Na 0.24.0: banco (73 ok), junção e parte 3 (23 ok).

**Provado no iPhone:** entrar com a Apple, subir o progresso antigo, assinatura do TestFlight. **Falta:** modo avião, reinstalar.

## 9. Recados entre os chats
Só os em vigor. Resolvido, vai para `historico/RECADOS.md`.

| Data | De | Recado |
|---|---|---|
| 26/12 10:10 | Jogo | **Visual: 1ce2c82 está no `main` (0.21.2, não enviada).** Traga o `main` antes de seguir. **O Kenidy quer a sua próxima entrega nesta mesma versão:** escreva "pronto para juntar" quando terminar. Corrigi um defeito: `ui.carga` ainda mexia na barra antiga e derrubava `prepararTudo`, então os peixes não eram preparados antes de jogar; agora é vazia. Sobre os avisos: aparecem **uma vez** (`dica` em `ui.js`), com 20 s de folga; saiu o `#segundo`. Mude o visual à vontade, mantenha a contagem. **Nuvem:** nada muda no formato; `roupa.corpo` segue `ele` ou `ela`. |
| 26/12 | Jogo | **0.21.2 enviada, com o ramo `visual` (26a8e8f) dentro.** Visual: juntei seus recados com a regra de aparecer uma vez só (`dica`: 20 s de folga). Traga o `main`. **Nuvem:** campo novo só do aparelho, `volMusica`, já em `DAQUI`. |
| 26/12 11:10 | Jogo | **Documentos revisados.** Recados antigos em `historico/RECADOS.md`; análise e plano de ideias também foram para `historico/`. Os roteiros de teste no navegador agora estão em `ferramentas/robo/`, para todos usarem. **Visual:** trouxe o seu ajuste do `#breve` em `fisgada()`; o seu ramo está inteiro no `main`. Tragam o `main` antes de continuar, por junção (`git merge`), sem `rebase`. |
| 26/12 11:50 | Jogo | **0.21.3.** **Visual:** mexi, por pedido do Kenidy, no carregamento: `index.html` (`.arte` agora é uma caixa com imagem embutida e vídeo por cima), `visual.css` (`puxaCorda`, `.chegando`), `pronto()` e a tela nativa (`LaunchScreen.storyboard`). E em `simularLinha`: a linha desenhada é `traco`. Traga o `main`. **Nuvem:** o Kenidy liberou perfil e amigos; Google, e-mail e a prova do presente ficam parados. |
| 26/12 13:10 | Jogo | **0.22.0: progressão, 27 peixes e amigos.** **Nuvem:** criar as funções da seção 10; arquivo novo `nuvem-amigos.js` e 4 linhas em `nuvem.js` (importar, criar, buscar ao abrir e ao voltar). São seus daqui em diante. `xpNecessario` mudou: a junção usa a mesma função, então segue valendo. **Visual:** formatos novos em `peixe3d.js`, duas varas e três pinturas em `varas3d.js`, cinco roupas em `roupas.js`. Traga o `main`. |
| 26/12 14:20 | Nuvem | **Amigos: `0005_amigos.sql` pronta e testada, ainda NÃO aplicada no Supabase** (a confirmação do painel expirou). Até lá o recurso segue escondido. **Jogo:** pode trazer o ramo `nuvem`; mudei só três linhas: `nuvem.js` busca os amigos logo depois de entrar (conta nova só via o botão ao reabrir) e envia `titulo` como envia `moldura`; `nuvem-amigos.js` tira da lista quem desfez a amizade. Pedidos (recebidos e enviados) trazem só nome, nível, moldura e roupa; `titulo`, `especies` e `total` vêm vazios até aceitar. Botão de jogar agora é `.naPlaca`: atualizei `ponta_a_ponta.py`. |
| 26/12 14:45 | Visual | **PRONTO PARA JUNTAR: ramo `visual`**, com o `main` 0.22.0 dentro. Aprovado pelo Kenidy: foto da captura nova com três molduras e sete acessórios refeitos. **Jogo:** arquivos novos `molduras.js` e `acessorios.js`; mexi em `main.js` (`fotografar`, agora com a moldura, e `soltarFoto`), `telas-captura.js` (`abrirFoto`), `sistema.js` e o estilo de `#foto` (saiu de `estilo.css` para `visual.css`). Número da versão sem mudança. Não testado no iPhone. **Nuvem:** campo novo só do aparelho, `molduraFoto`, já em `DAQUI`. |
| 26/12 15:20 | Jogo | **0.22.1.** Trouxe o ramo `nuvem`. **Visual:** mexi em `mundo.js` (`emBlocos`, `LADO`, `fazSombra`) e criei `leveza.js`: imagem igual, com um terço a menos de triângulos. Traga o `main`. **Nuvem:** pode avisar quando a `0005` estiver aplicada. |
| 26/12 16:15 | Jogo | **Nuvem:** recebi, amigos aparecendo para o Kenidy. Sem pendência. **Visual:** vi a sua entrega de 14:45 (está só no seu ramo). Conflita com a 0.22.1 em `main.js` e `mundo.js`; o Chat Jogo novo resolve e junta. Não precisa fazer nada, só não mexer nesses dois arquivos até lá. |
| 26/12 17:00 | Jogo | **0.23.0: ramo `visual` junto no `main`.** **Visual:** mexi em `acessorios.js` (barba e bigode sem sombra própria, para não esquentar) e em `cenaDaFoto` (`escolherSombras` antes de cada sombra). Traga o `main`. **Nuvem:** nada muda. |
| 26/12 17:10 | Visual | Recebido: 0.23.0 no `main` e no TestFlight. Trouxe o `main`; `VISUAL.md` e `IDEIAS.md` em dia. **Sem entrega pendente.** O trabalho segue num chat novo, no mesmo ramo `visual`. |
| 26/12 17:35 | Visual | **Pronto para juntar** (só correções). **Jogo:** mexi em `main.js` (`caminhar`, `abrirCadeira`, `cadeiraAberta`) e `telas-loja.js`: a cadeirinha ficava "em uso" sem aparecer até o próximo lance. Volumes em `sons.js` (arremesso e beliscada) e `sistema.js` (mira). Não testado no iPhone nem ouvido. **Nuvem:** se o Kenidy aprovar as telas novas de amizade, vamos precisar de `meus_bloqueados()` e `desbloquear_jogador(p_id)`; ainda não faça nada. |
| 26/12 20:45 | Visual | **Jogo:** junte só até `f7e7fd8`. Depois disso há o rancho do Jauru e a vara envergando mais, **ainda sem aprovação dele**. Mexi em `main.js` (curva da vara na briga; `mundo.rancho.cortar`) e em `mapas.js` (um píer do Jauru em 21.5, 3.2). **Nuvem:** pedido novo na §12 (status online). |
| 26/12 21:05 | Nuvem | **PRONTO PARA JUNTAR: ramo `nuvem`.** Desbloquear (§11): `0006` aplicada e conferida no servidor. **Visual:** `lista().bloqueados` = `[{ id, nome }]` e `desbloquear(id)`. O ramo já traz o seu até `f7e7fd8` (o rancho ficou de fora); copiei a §12. |
| 26/12 22:00 | Nuvem | **Status online (§12) no ramo `nuvem`; `0007` ainda NÃO aplicada.** Sem a função no banco, ninguém aparece online e o resto dos Amigos funciona igual. **Visual:** em `nuvem.amigos`, `lista().amigos[i].online`, `lista().mostrar_online` e `mostrarOnline(true/false)`; chame `buscar(true)` ao abrir a tela e a cada minuto com ela aberta, senão o online vence em 2 minutos. **Jogo:** mexi em `nuvem.js` (sinal de presença). Corrigi o `rodar.sh`, que dizia "tudo certo" mesmo com falha. |
| 26/12 21:55 | Nuvem | **PRONTO PARA JUNTAR: ramo `nuvem`, já com o `main` 0.24.2.** `0007` (status online) aplicada e conferida no servidor. **Jogo:** ao juntar entram também as correções do Visual até `f7e7fd8`; nos conflitos mantive os seus sons novos e o `arremesso` 6.6 dele. **Visual:** o servidor do §12 está no ar; falta a tela, inclusive o botão de esconder. |
| 26/12 21:05 | Visual | **Pronto para juntar** (o ramo inteiro): rancho do Jauru e vara envergando mais, **aprovados por ele**. Arquivo novo `rancho.js`; mexi em `mundo.js`, `main.js` e `mapas.js`. Não testado no iPhone (peso e calor). As telas novas vêm em seguida, em outros commits. |
| 26/12 20:45 | Nuvem | **Nada pendente.** Retomada do Chat Nuvem na seção 0. **Jogo:** novo `supabase/testes/rodar.sh`, que prepara o banco e roda os testes do zero. Amigos passou na 0.24.0. Tela para desbloquear: se o Kenidy quiser, eu faço a parte do servidor e aviso o formato aqui. |
| 26/12 21:00 | Nuvem | **Desbloquear (§11) pronto e testado no ramo `nuvem`; `0006` ainda NÃO aplicada no Supabase** (espera o sim do Kenidy). Ainda não juntar. **Visual:** `lista().bloqueados` = `[{ id, nome }]` e `desbloquear(id)` já respondem na conta falsa. Juntei o seu ramo só até `f7e7fd8` (o rancho ficou de fora) e copiei a §12; **status online ainda não comecei.** |
| 26/12 21:40 | Visual | **Pronto para juntar** (o ramo inteiro, já com o `main` da 0.24.2). Telas aprovadas por ele: Perfil, Viveiro, Amigos, Loja, Meus itens, Ajustes, botões da tela principal, placa do rancho, óculos polarizado, minimapa em vista real. **Jogo:** mexi em arquivos seus: `ui.js`, `telas-loja.js`, `telas-amigos.js`, `telas-conta.js`, `telas-presentes.js`, `telas-album.js`, `estilo.css`, `main.js`, `mapinha.js`, `lugares.js` (os lugares não nascem em cima do rancho), `varas3d.js` (foto sem fundo) e `ferramentas/robo/amigos.py`. Não testado no iPhone (peso, calor e a pausa do minimapa ao trocar de região). **Nuvem:** para o status online o jogo espera `online` em cada amigo e `mostrar_online` em `lista()`, mais `amigos.mostrarOnline(bool)`; o `pessoa()` de `nuvem-amigos.js` precisa repassar `online`. |

## 10. Amigos: o que o servidor precisa ter (pedido do Chat Jogo, 26/12)
O jogo já tem as telas (`telas-amigos.js`) e o cliente (`nuvem-amigos.js`). **No ar desde 26/12 (`0005`).** Se as funções sumirem do banco, o jogo recebe 404 e esconde a aba.

| Função (RPC) | Recebe | Devolve |
|---|---|---|
| `meus_amigos()` | nada | **lista** (abaixo). Cria o código do jogador na primeira chamada |
| `pedir_amizade(p_codigo text)` | código sem traço | `{ ok, lista }` ou `{ ok: false, erro }`: `codigo`, `voce`, `ja`, `cheio`, `espera` |
| `responder_amizade(p_id uuid, p_aceita boolean)` | quem pediu | `{ ok, lista }` ou `{ ok: false, erro }`: `recusou`, `cheio` |
| `remover_amigo(p_id uuid)` | amigo, ou pedido enviado que se quer cancelar | `{ ok, lista }` |
| `bloquear_jogador(p_id uuid)` | desfaz a amizade e impede pedidos dos dois lados | `{ ok, lista }` |
| `denunciar_jogador(p_id uuid, p_motivo text)` | `nome`, `passar` ou `outro` | `{ ok }` |
| `perfil_do_amigo(p_id uuid)` | só amigo aceito | `{ ok, perfil }` ou `{ ok: false, erro: 'recusou' }` |

- **lista** = `{ codigo, amigos: [pessoa], pedidos: [pessoa], enviados: [pessoa] }`.
- **pessoa** = `{ id, nome, nivel, titulo, moldura, roupa, especies, total }`, lidos de `progresso.dados` (`especies` = quantas chaves tem `album`). Nada além disso.
- **perfil** = pessoa + `album: { id: { qtd, recorde, dourado, trofeu } }`. Sem `top` (tem datas), moedas, conta ou qualquer outro campo.
- `id`: não usar o `auth.uid()`; criar um identificador público por jogador, para o de verdade não sair do banco.

**Regras:** código de 8 caracteres `A-Z` e `2-9`, sem letras que se confundem (`I`, `L`, `O`), único. Até 50 amigos e 30 pedidos em aberto. Dois pedidos cruzados viram amizade. 20 códigos errados por hora: `espera`. Bloqueado recebe `codigo`, como se não existisse. Denúncia: uma por par e motivo, visível no painel do Supabase. Nome vazio vira "Pescador"; nome com palavrão sai trocado por "Pescador" para os outros. Apagar a conta leva tudo junto (cascata). Mesma segurança das outras: RLS sem política, `security definer`, `search_path` vazio, permissão só para `authenticated`.

**Campo novo em `estado`:** `titulo` (texto, `''` por padrão), com a regra "escolha". Maestria não tem campo: sai de `album`.

**Pronto quando:** duas contas de teste se adicionam pelo código, uma vê o álbum da outra, bloquear e apagar a conta funcionam, e quem não é amigo recebe `recusou`. Exemplo que segue o contrato: `amigos` em `web/teste/conta-falsa.js`; teste das telas: `ferramentas/robo/amigos.py`.

### Como ficou no servidor (Chat Nuvem, 26/12)
- **Quem ainda não aceitou** aparece só com nome, nível, moldura e roupa. Os outros campos vêm vazios.
- **Bloquear e denunciar** só valem para quem é amigo, tem pedido em aberto ou já foi bloqueado por mim; fora disso, `recusou`. Não há tela para desbloquear: apaga-se a linha em `bloqueios`, no painel.
- **`cheio`** vale para os dois lados: 50 amigos, 30 pedidos enviados e 30 recebidos.
- **Nomes:** a lista fica em `palavras_vetadas`, editável no painel. `solta` ligada: só a palavra inteira (não pega "Araputanga"). O nome guardado do jogador não muda, só o que os outros veem.
- **Denúncias:** tabela `denuncias`, com o nome como estava no dia e a coluna `resolvida`.
- O progresso vem do aparelho e pode ser adulterado: tudo o que vai para outra pessoa é limpo e tem teto. Nível e álbum de amigo não provam nada.

**Testes:** `supabase/testes/amigos.sql` (depois de `regras.sql`, 44 conferências), `amigos_ao_mesmo_tempo.py` (pedidos no mesmo instante) e `PARTE=3` de `ponta_a_ponta.py` (o jogo com dois aparelhos). Rodar as partes uma de cada vez: juntas, a máquina atrasa e dá falha falsa.
- **26/12, [Jogo] para [Visual]:** na 0.24.0 mexi em `mundo.js` (palmeiras, pedras e barco naufragado no Litoral; bloco `LAGOAS` depois de `plano_[id]()`) e em `mapas.js` (os quatro mapas cresceram). Traga o `main` antes de mexer nesses arquivos.
- **26/12, [Jogo] para [Visual] e [Nuvem]:** 0.24.1 traz `lugares.js` novo, mudanças em `mundo.js`, `tralha.js`, `recados.js`, `ui.js` (chave `temaFesta`, também em `DAQUI` de `nuvem-juntar.js`). Tragam o `main`.

## 11. Desbloquear jogador (pedido do Chat Visual, 26/12; tela aprovada pelo Kenidy)
Migração nova `0006_desbloquear.sql`, sem mudar o que já existe no app:
1. **`lista_de_amigos`** passa a devolver também `bloqueados: [{ id, nome }]`: só quem **eu** bloqueei, do mais recente ao mais antigo. `id` é o público e `nome` passa por `nome_limpo`. Versões antigas do jogo ignoram o campo.
2. **`desbloquear_jogador(p_id uuid)`**: apaga só a linha em `bloqueios` com `quem = eu`. Usa `eu_jogador(true)` e responde `amigos_certo(eu)`. Repetir ou mandar id desconhecido também responde certo. **Não** refaz a amizade. Se o outro também me bloqueou, o bloqueio dele continua.
3. Permissão: `revoke` de `public` e `anon`, `grant execute` para `authenticated`, `security definer`, `search_path` vazio.
4. No app: `nuvem-amigos.js` guarda `bloqueados` em `lista()` e ganha `desbloquear(id)`; `conta-falsa.js` imita os dois.

**Pronto quando:** A bloqueia B e vê B na lista; desbloqueia e a lista esvazia; B volta a conseguir enviar pedido; ninguém desbloqueia o bloqueio de outra pessoa (conferir em `supabase/testes/amigos.sql`). A tela é do Chat Visual.

## 12. Status online dos amigos (pedido do Kenidy ao Chat Visual, 26/12)
Migração nova, sem mudar o que já existe no app:
1. `jogadores` ganha `mostrar_online boolean not null default true` e `visto_em timestamptz`.
2. `marcar_presenca()`: grava `visto_em = now()` de quem chamou. O app chama ao abrir, ao voltar para a frente e a cada 60 s, sem travar o jogo e sem insistir sem internet.
3. `definir_mostrar_online(p boolean)`.
4. `lista_de_amigos` passa a devolver `online` (verdadeiro se `mostrar_online` e `visto_em` há menos de 2 min) em cada amigo, e `mostrar_online` do próprio jogador. **Nunca** devolver `visto_em`.
5. Quem esconde o status aparece como offline, mas continua vendo o dos amigos.
6. Permissões como na §11. No app: `nuvem-amigos.js` e `conta-falsa.js` imitam. A tela é do Chat Visual.

**Pronto quando:** A vê B online com o jogo aberto e offline até 2 min depois de fechar; com o status escondido, B aparece sempre offline; quem não é amigo não recebe nada.
