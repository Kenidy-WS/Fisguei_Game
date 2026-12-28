# Conta, login, servidor e jogo sem internet

Documento de trabalho do **Chat Nuvem** e ponto de encontro dos três chats. Atualizado em 27/12/2026, na 0.27.0. No ar: login com a Apple, progresso na nuvem, hora do servidor, amigos, presentes e códigos, Google, e-mail e torneio semanal. Recados na seção 9.

## 0. Retomada do Chat Nuvem
**Nomes, versão mínima e manutenção (§14): servidor no ar e cliente no ramo `nuvem`: pronto para juntar.** Migrações `0001` a `0009` no ar (`0009` aplicada em 28/12, progresso conferido sem mudança). As telas são do Chat Jogo. Abrir um **chat novo por entrega** e retomar por aqui.

**Falta provar no iPhone (depende do Kenidy):**
1. Amigos com duas contas em dois aparelhos: pedir, aceitar, ver o álbum. O recurso já aparece para ele.
2. Modo avião: pescar sem internet, voltar e ver subir.
3. Apagar o app e reinstalar.
4. Trocar a data do iPhone não rende prêmio.

**Parado a pedido dele:** prova do presente (`PRESENTES.md`). **Antes da loja:** onda 11D.

**Teste proporcional e tempo (27/12):** rodar só o que cobre a mudança e dizer o que não foi rodado. Passou de uns 30 minutos, avisar.

| Mudou | Rodar (`supabase/testes/rodar.sh` e `web/`) | Tempo |
|---|---|---|
| Só texto ou `site/` | nada | — |
| Só o banco | `banco` (e `juntos` se mexer em amizade ou em travas) | segundos |
| Cliente da nuvem (`nuvem-*.js`) | `banco`, `npm run build`, `npm run teste-juntar` | 1 min |
| Sincronização, junção, login ou sair (`nuvem.js`, `nuvem-juntar.js`) | o de cima **e a parte `1`** | cerca de 6 min |
| Presentes, hora ou formas de entrar | parte `2` | minutos |
| Amigos ou torneio | parte `3` | cerca de 3 min |
| Antes da loja, ou mudança grande na conta | tudo | — |

Não se corta: teste no Postgres local antes do Supabase, o sim do Kenidy, o `md5` do progresso e a parte `1` quando a sincronização muda. **Se um erro escapar por teste não rodado, voltar a rodar tudo** (`banco`, `juntos`, `1`, `2`, `3`) a cada mudança na conta e avisar o Kenidy.

O teste completo roda com o desenho 3D desligado (`__semDesenho`); com pasta de capturas, o desenho volta.

**Como trabalhar no banco:**
- Migração nova: arquivo em `supabase/migrations/`, teste em `supabase/testes/`, `rodar.sh banco`, e só então o Supabase, **com o sim do Kenidy**. O Supabase pode mostrar uma confirmação no chat que vence em 2 minutos: aplicar com ele por perto. Se vencer, conferir se algo entrou antes de repetir.
- Provar no servidor real num bloco `do $$ ... raise exception 'TESTE (desfeito): %' $$`: contas falsas em `auth.users`, `set local role authenticated`, `request.jwt.claims`. O erro no fim desfaz tudo.
- **O progresso do Kenidy está lá.** Conferir o `md5(dados::text)` antes e depois; nunca alterar.
- Quanto testar: tabela acima.


## 1. O que o Kenidy decidiu (25/12)
| Assunto | Decisão |
|---|---|
| Conta | **Opcional desde 27/12** (0.26.0): joga sem entrar, com convite ao fim do tutorial e uma vez por dia |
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
8. **Apagar conta:** de volta na 0.25.2, escondida: Conta > Privacidade e dados > Excluir conta, com a palavra EXCLUIR, Face ID ou código do iPhone e código no e-mail da conta (endereço oculto da Apple: entrar de novo com a Apple). A função `apagar_conta` não mudou; a segunda etapa é conferida só no app.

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
- **Compra e prêmio repetidos (28/12, pedido do Kenidy):** a mesma compra nos dois lados devolve o preço, e o mesmo prêmio pago nos dois conta uma vez (`nuvem-repetidos.js`). Iscas compradas nos dois somam e cobram as duas. Limite que fica: compras **diferentes** com o mesmo saldo valem as duas, e o saldo para em zero.
- **Saiu da conta, jogou sem ela e voltou:** se o aparelho já esteve na conta (`recebidos`), entram os peixes e a experiência; moedas, iscas, compras e prêmios ficam os da conta. Aparelho que nunca esteve soma uma vez, como antes. A lista `recebidos` guarda os últimos 8 aparelhos. O Kenidy decidiu manter assim (28/12); rever junto com as compras com dinheiro de verdade.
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

Quanto rodar a cada mudança: tabela na seção 0.

**Provado no iPhone:** entrar com a Apple, subir o progresso antigo, assinatura do TestFlight. **Falta:** modo avião, reinstalar.


- **28/12, [Jogo] para [Nuvem]: estoque da artificial agora é por tipo** (`iscas.popper`, `iscas.stick`, `iscas.sapo`; o antigo `iscas.artificial` vira popper). Sem mudança no banco. Ajustar antes do próximo envio, depois de trazer o `main` (`migrarIscas` e `estoque` estão em `regras.js`): (1) em `nuvem-juntar.js`, `migrarIscas` em base, aparelho e servidor dentro de `juntar`; (2) na mesma função, a última conferência usar `estoque(r) > 0` (hoje a artificial escolhida volta para minhoca depois de juntar); ao descontar presente repetido, `artificial` conta como `popper`; (3) em `nuvem-presentes.js`, chamar `migrarIscas(estado.iscas)` depois de `darPremio`. Cobrir com teste de junção (estoque antigo no servidor, novo no aparelho).
## 9. Recados entre os chats
Só os em vigor. Resolvido, vai para `historico/RECADOS.md`.

| Data | De | Recado |
|---|---|---|
| 28/12 | Nuvem | **Pronto para juntar** (ramo `nuvem`): revisão das moedas, a pedido do Kenidy. Mexi em arquivos do Jogo: `progresso.js` (presença e evento pagos ao virar), `telas-loja.js` (oferta respeita o nível; melhoria pede confirmação), `main.js` e `sistema.js` (isca volta se o jogo fechar antes da mordida; `reg.premiado` anota maestria paga), `regras.js` (`VAGAS`, `premioDoEvento`, `META_EVENTO`). Recado das artificiais atendido. Sem mudança no banco. |
| 28/12 | Nuvem | **Pronto para juntar** (ramo `nuvem`): nomes, versão mínima e manutenção, contrato na §14. `web/src/palavrao.js` precisa das palavras novas e da regra do número no fim (`0009`); sem conta, é o único filtro. |
| 27/12 11:12 | Nuvem | Compras e torneios anotados em `IDEIAS.md` e `ROADMAP.md` §8. Os dois exigem validação no servidor. |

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
| 27/12 00:30 | Jogo | 0.25.2: exclusão de conta no app com código por e-mail (`/auth/v1/otp` com `create_user:false`); conferir se o modelo de e-mail de código serve também para isso. Faltava `contaGoogle` em `FisgueiApp.swift`: na 0.25.1 o botão do Google não abria. Segue pendente revogar o acesso da Apple ao apagar (11D) |

## 13. Torneio semanal com jogadores reais (pedido do Kenidy, 27/12)
**Servidor no ar desde 27/12 (`0008`), conferido com contas de teste desfeitas.** Um torneio por semana e por mapa, no relógio de Brasília; `enviar_marca` confere espécie, mapa, peso e frequência; bloqueados não aparecem entre si; o prêmio é do servidor. Sem internet ou sem conta, valem as marcas.

**Para a tela (Chat Jogo)**, em `nuvem.torneio`:
- `classificacao(regiao?)` → `{ ok, semana, regiao, termina_em, participantes, primeiros: [{ lugar, id, nome, nivel, moldura, peixe, kg, eu }], eu: { lugar, kg, peixe } | null, antigo? }` ou `{ erro: 'semInternet' | 'recusou' }`. Sem `regiao`, vale a do torneio do jogador. Até 20 primeiros.
- Denunciar e bloquear usam as funções de amigos (`nuvem.amigos.denunciar(id, motivo)`, `bloquear(id)`), que agora aceitam quem está na classificação. A tela precisa oferecer as duas (nome de estranho aparece; a Apple exige).
- Sem internet ou sem conta: mostrar só as marcas, como hoje.
- Teste da tela: `q.torneio` em `web/teste/conta-falsa.js`.

**Já ligado:** a marca sobe sozinha depois de cada acerto da nuvem. `enviar_marca` recebe também `p_semana`, para peixe pescado sem internet não cair na semana seguinte. Limite de 30 envios por hora.

**Prêmio:** um presente por jogador por semana, o da melhor colocação entre os mapas: 500, 300, 180 e 40 moedas. É registrado na primeira chamada depois de segunda 00:00 (Brasília) e aparece em Presentes. Marca aceita pelo servidor (`estado.torneio.servidor`) não é mais paga no aparelho (uma linha em `progresso.js`).

**Espécie nova ou peso novo em `peixes.js`** pede migração na tabela `especies`; `rodar.sh banco` acusa a diferença.

**Limite:** o peso continua vindo do aparelho. A conferência barra valores impossíveis, não um peso inventado dentro do limite da espécie.


**[Jogo] 28/12, para o Chat Visual:** (1) o fim dos mapas ainda mostra a borda reta do terreno (vista de perto do limite norte); o Kenidy quer cenário que esconda o fim, em todos os mapas, com protótipo antes. (2) Mudei em `mundo.js` a escala dos morros do horizonte (1,45) e em `main.js` a velocidade de `caminhar()`: conferir ao mexer na animação.

**[Jogo] 28/12, para o Chat Nuvem:** pedidos do Kenidy na seção 14.

## 14. Nomes únicos, atualização obrigatória e manutenção (pedido do Kenidy, 28/12)
O beta externo está no ar. O Chat Nuvem faz o servidor e o cliente `nuvem-*.js`; as telas são do Chat Jogo.

1. **Nome único** (decidido): sem diferenciar maiúsculas, acentos e espaços. O servidor confere e reserva. Quem já tem nome repetido fica até trocar (o primeiro a ter o nome é o dono). Sem conta, o nome é só local; se estiver em uso ao vincular, a tela pede outro, sem custo.
2. **Troca paga** (decidido): primeiro nome grátis, cada troca 3.000 moedas, validada no servidor. Trocar exige internet.
3. **Versão mínima obrigatória:** o servidor informa; o jogo consulta ao abrir e ao voltar, sem travar quem está sem internet. Só vale a partir da próxima versão.
4. **Aviso de manutenção:** o servidor informa o horário; o jogo mostra a contagem ("Manutenção em X minutos"). Ligar e desligar sem publicar versão.

Devolver aqui o contrato (funções e respostas) para o Chat Jogo fazer as telas. Migração só com o sim do Kenidy, testada antes em Postgres local. Antes das compras (não é agora): fechar a soma de recompensas de quem sai, joga sem conta e entra de novo.

### Contrato para as telas (Chat Nuvem, 28/12)
**Estado:** `0009` no Supabase desde 28/12, conferida com contas de teste desfeitas. Cliente testado no navegador simulado, não no iPhone. Os avisos `mudou` já existentes também valem para nome e manutenção.

**Nome, em `nuvem.nome`**
| Função | Devolve |
|---|---|
| `situacao()` | `{ nome, escolher, custo, chegou }`. `nome` = o registrado (ou `null`). `escolher` = `'emUso'`, `'vetado'` ou `null`. `custo` = 3000 |
| `definir(texto)` | `{ ok, nome, cobrado }` ou `{ erro }`: `semConta`, `semInternet`, `emUso`, `vetado`, `invalido`, `moedas` (com `custo`), `recusou` |

- **Com conta:** usar sempre `definir` (primeira escolha e troca). Ele já atualiza `estado.nome` e `estado.moedas`, sem reabrir. Não gravar `estado.nome` direto.
- **Sem conta** (`semConta`): a tela grava `estado.nome`, como hoje.
- **`escolher` preenchido** (nome do aparelho já em uso ao vincular): pedir outro, sem custo. Conferir depois de `entrar`/`confirmarCodigo` e no aviso `mudou`.
- **Confirmar antes de cobrar:** com `nome` preenchido e texto diferente, a tela mostra o custo e pede o sim. Mudar só maiúscula ou acento também é troca.
- Até 16 caracteres. O servidor registra o primeiro nome livre sozinho, também no app 0.27.0. Troca feita no app antigo não aparece para os outros.

**Versão e manutenção, em `nuvem.aviso`** (com ou sem conta, só dentro do app; consulta ao abrir, ao voltar e a cada 60 s)
| Função | Devolve |
|---|---|
| `precisaAtualizar(VERSAO)` | verdadeiro = mostrar a tela de atualização, sem fechar. Sem internet, falso |
| `manutencao()` | `null`, ou os minutos que faltam (`0` = em manutenção). Reler a cada 15 a 30 s |

Textos, botão da App Store e quando mostrar o aviso (por exemplo, fora da briga) são da tela. Teste no navegador: `q.nome`, `q.emUso`, `q.versaoMinima`, `q.manutencao` em `web/teste/conta-falsa.js`.

**Ligar e desligar** (painel do Supabase, SQL):
- `update public.ajustes_do_jogo set manutencao_em = now() + interval '15 minutes';` (desligar: `= null`; esquecida ligada, some 2 h depois)
- `update public.ajustes_do_jogo set versao_minima = '0.28.0';` (só depois de a versão estar disponível para todos)
