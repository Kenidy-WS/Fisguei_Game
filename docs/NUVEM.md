# Conta, login, servidor e jogo sem internet

Documento de trabalho do **Chat Nuvem** e ponto de encontro dos três chats. Atualizado em 28/12/2026. No ar no servidor: login (Apple, Google e e-mail), progresso na nuvem, hora do servidor, amigos, status online, presentes e códigos, torneio semanal, nomes únicos e avisos do jogo (`0001` a `0009`). Recados na seção 9.

## 0. Retomada do Chat Nuvem
**No ramo `nuvem`, pronto para juntar (28/12):** cliente dos nomes únicos e dos avisos (§14) e a revisão das moedas (§5). O `main` ainda não tem nenhum dos dois. O servidor já está no ar. As telas de nome e avisos são do Chat Jogo. Abrir um **chat novo por entrega** e retomar por aqui.

**Falta provar no iPhone (depende do Kenidy):** lista única em `TESTES.md`.

**Parado a pedido dele:** prova do presente (`PRESENTES.md`). **Antes da loja:** onda 11D.

**Teste proporcional e tempo (27/12):** rodar só o que cobre a mudança e dizer o que não foi rodado. Passou de uns 30 minutos, avisar.

| Mudou | Rodar (`supabase/testes/rodar.sh` e `web/`) | Tempo |
|---|---|---|
| Só texto ou `site/` | nada | — |
| Só o banco | `banco` (e `juntos` se mexer em amizade ou em travas) | segundos |
| Cliente da nuvem (`nuvem-*.js`, fora a junção) | `banco`, `npm run build`, `npm run teste-juntar` | 1 min |
| Sincronização, junção, login ou sair (`nuvem.js`, `nuvem-juntar.js`, `nuvem-repetidos.js`) | o de cima **e a parte `1`** | cerca de 6 min |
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

## 3. Fluxo das telas
1. **Primeira abertura (sem conta):** "Como quer ser chamado?", com o botão "Já tenho uma conta", e o tutorial. A conta é opcional.
2. **Convite para entrar:** ao fim do tutorial e uma vez por dia, com "Agora não". Também em Ajustes, no cartão do alto.
3. **Entrando:** Apple, Google ou e-mail com código. Se a conta já tem progresso, o jogo junta (§5) e reabre.
4. **Abrir de novo:** capa com o jogador e, com conta, o selo: "Salvo", "Sincronizando", "Salvo no aparelho" ou "Entre novamente".
5. **Conta** (cartão dos Ajustes): selo, capturas por enviar e formas vinculadas (ao menos uma).
6. **Falhas com texto próprio:** e-mail incompleto, código errado ou vencido, reenviar, cancelou, sem internet.
7. **Sair ou trocar de conta** (Ajustes > Sessão): com tudo salvo, só confirma; com algo por subir, avisa que se perde. O aparelho é limpo e o jogo volta à primeira abertura.
8. **Excluir conta:** Conta > Privacidade e dados, com a palavra EXCLUIR, Face ID ou código do iPhone e código no e-mail da conta (endereço oculto da Apple: entrar de novo com a Apple).

## 4. Contrato entre as telas e a nuvem
`criarNuvem(...)` devolve este objeto. As telas só usam o que está aqui.

| Função | Devolve |
|---|---|
| `disponivel()` | nuvem configurada e dentro do app. Falso = jogo sem telas de conta |
| `precisaEntrar()` | verdadeiro só se **não há conta neste aparelho**. Responde na hora, sem rede. Sem internet ou sessão vencida = falso |
| `formasDisponiveis()` | lista entre `'apple'`, `'google'`, `'email'`. A tela só mostra as que funcionam |
| `entrar(forma)` | `{ ok, nova }` ou `{ erro }`: `cancelou`, `semInternet`, `recusou`, `iphone` |
| `pedirCodigo(email)` | `{ ok }` ou `{ erro }`: `email`, `semInternet`, `espera` (com `segundos`) |
| `confirmarCodigo(email, codigo)` | `{ ok, nova }` ou `{ erro }`: `codigo`, `vencido`, `semInternet` |
| `situacao()` | `fora`, `conferindo`, `salvo`, `pendente`, `semInternet`, `expirou`, `erro` |
| `pendentes()` | `{ capturas, algo }`: capturas feitas desde a última cópia, e se há qualquer mudança por subir |
| `formas()` | `{ apple, google, email }`, verdadeiro ou falso. `email` pode ser `'junto'`: é o endereço que já veio com a Apple ou o Google, entra nesta conta e não há o que desvincular |
| `ligar(forma)`, `desligar(forma)` | `{ ok }` ou `{ erro }`. Recusa desligar a última. `ligar` é só para Apple e Google |
| `ligarEmail(email)`, `confirmarEmail(email, codigo)` | vincular e-mail, com os mesmos retornos de `pedirCodigo` e `confirmarCodigo` |
| `presentes` | `lista()`, `buscar(ja)`, `receber(id)`, `resgatar(codigo)`: ver `nuvem-presentes.js` |
| `agora()` | tenta sincronizar já |
| `ultimo()` | hora da última cópia |
| `sair()` | envia o que falta, encerra a sessão e **limpa o progresso do aparelho** |
| `apagar()` | verdadeiro ou falso; também limpa o aparelho |
| `mudou` (aviso) | chamado quando qualquer coisa acima muda |
| `amigos` | ver §10 a §12 (`nuvem-amigos.js`) |
| `torneio` | ver §13 (`nuvem-torneio.js`) |
| `nome`, `aviso` | ver §14 (`nuvem-nome.js`, `nuvem-avisos.js`; ainda só no ramo `nuvem`) |
| `confirmarDono()`, `pedirExclusao()`, `excluir(prova)` | exclusão de conta (§3) |
| `iniciar()`, `tela(fora)` | o `main.js` chama ao abrir e ao sair ou voltar |

`nova` = a conta não tinha progresso no servidor. `entrar` e `confirmarCodigo` só respondem depois de o progresso estar resolvido.
Outros erros que as telas já entendem: `emUso` (a forma é de outra conta) e `ultima`.
`sair()` e `apagar()` limpam o aparelho e **reabrem o jogo**, que cai na primeira tela. As telas não fazem mais nada depois deles.
Os textos para o jogador ficam nas telas: a nuvem devolve só o código do erro.

**Exemplo que segue o contrato:** `web/teste/conta-falsa.js`, usado para testar as telas no navegador (`window.fisgueiContaTeste = contaFalsa({ ... })` antes de abrir a página). Só vale fora do app.

## 5. Jogar sem internet
**Princípio: o celular é a cópia de trabalho. O jogo grava nele primeiro e nunca espera a rede.** 

| Momento | O que acontece |
|---|---|
| Entrar na conta | precisa de internet; jogar sem conta, não |
| Abrir sem internet | abre normal, direto na capa. Selo "Salvo no aparelho" |
| Pescar sem internet | tudo funciona: capturas, loja, missões, brindes, troca de região |
| Internet volta | sincroniza sozinho: ao abrir, ao voltar, ao sair do app e cerca de 8 s depois de algo mudar |
| Sessão vence sem internet | continua jogando. Renova quando houver rede |
| Sessão recusada pelo servidor | continua jogando. Conta mostra "Entre novamente", sem bloquear |
| App fechado no meio do envio | nada se perde: compara de novo ao abrir |
| Sair ou apagar | apagar precisa de internet. Sair avisa se há algo por subir |

Precisam de internet: entrar, ligar forma de entrar, apagar conta, amigos, presentes e códigos, torneio, trocar o nome e, no futuro, dupla e compras.

### Como juntar dois aparelhos: comparar com a última cópia
Guardar no aparelho, além do progresso, a **base**: a cópia exata da última sincronização (chave própria, fora de `estado`; não sobe). Com ela dá para saber o que mudou de cada lado:

1. Só o aparelho mudou: envia.
2. Só o servidor mudou: baixa.
3. Os dois mudaram: junta pelas regras abaixo, grava no servidor com a versão que acabou de ler e atualiza a base. Se o servidor mudou no meio, lê e junta de novo.

`diferença = aparelho - base` soma ao servidor, e a base só avança quando o servidor confirma.

**Resposta perdida (não contar em dobro):** o servidor pode ter gravado sem o aparelho saber. Por isso cada envio leva um número sorteado, e o progresso no servidor guarda, em `dados.recebidos`, o último número de cada aparelho. Antes de enviar, o aparelho guarda a cópia que está mandando e o número. Ao ler o servidor, se o número pendente dele estiver em `recebidos`, essa cópia vira a base e só o que veio depois conta. Funciona mesmo que outro aparelho tenha gravado por cima no meio. `recebidos` não entra no jogo nem na comparação.

Progresso feito sem conta: a base é um progresso novo (`novoEstado()`).
Baixar troca o progresso e reabre o jogo: só com a linha fora da água e sem janela aberta, ou ainda na capa.

**Como ficou no código (Chat Nuvem):** `nuvem-juntar.js` (função pura) e `nuvem.js`. A base e o que está em voo ficam em `UserDefaults`, chave `nuvem`, fora de `estado`. Dois cuidados a mais, achados nos testes:
- Guarda **todos** os envios sem resposta, não só o último: fechar o jogo logo após uma resposta perdida fazia a captura contar duas vezes.
- Ao enviar uma junção, a base vira a **foto do aparelho**, não o resultado. O jogador pode continuar pescando enquanto o resultado espera a linha sair da água.
- `recomeco` (campo novo em `PADRAO`): "Começar do zero" somava 1 (sem botão desde a 0.19.0; manter a regra), e o número maior vence inteiro. Sem isso, outro aparelho devolveria o álbum apagado.

### Regra de cada campo
| Campo | Como junta |
|---|---|
| `nivel`, `xp` | converter em XP total (soma de `xpNecessario` dos níveis passados + `xp`), somar a diferença, converter de volta |
| `moedas`, `iscas.*` | soma a diferença; nunca abaixo de zero. Artificial é por tipo (`popper`, `stick`, `sapo`); o antigo `iscas.artificial` vira `popper` |
| `album[id].qtd`, `total`, `achados.*` | soma a diferença |
| `album[id].recorde` | o maior |
| `album[id].dourado`, `.trofeu` | vale se um dos dois tem |
| `album[id].premiado` (maestria já paga) | o maior |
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
| `viveiro.dia`, `ofertaDia`, `relogioDia` | o mais recente |
| `presentes` | une |
| `recomeco` | quem recomeçou por último fica inteiro |
| `fugas` | o do aparelho |
| `som`, `volEfeitos`, `volAmbiente`, `volMusica`, `mesa`, `vibracao`, `luz`, `assistida`, `minimapa`, `temaFesta`, `avisos`, `molduraFoto`, `conviteConta`, `iscaNaAgua` | são do aparelho: não sobem (`DAQUI`) |

- Campo desconhecido: vale o do aparelho se mudou, senão o do servidor. Nunca apagar o que não se conhece (versão antiga do jogo lendo progresso de versão nova).
- **Compra e prêmio repetidos (28/12, pedido do Kenidy):** a mesma compra nos dois lados devolve o preço, e o mesmo prêmio pago nos dois conta uma vez (`nuvem-repetidos.js`). Iscas compradas nos dois somam e cobram as duas. Limite que fica: compras **diferentes** com o mesmo saldo valem as duas, e o saldo para em zero.
- **Saiu da conta, jogou sem ela e voltou:** se o aparelho já esteve na conta (`recebidos`), entram os peixes e a experiência; moedas, iscas, compras e prêmios ficam os da conta. Aparelho que nunca esteve soma uma vez, como antes. A lista `recebidos` guarda os últimos 8 aparelhos. O Kenidy decidiu manter assim (28/12); rever junto com as compras com dinheiro de verdade.
- A junção é uma função pura, `juntar(base, aparelho, servidor, { jaEsteve })`, em `nuvem-juntar.js`, com testes (`npm run teste-juntar`): repetir não muda nada; a ordem dos aparelhos não muda somas; nenhum peixe do álbum some.
- Conta nova (sem progresso no servidor): sobe tudo o que foi feito sem conta.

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
Projeto Supabase `fisguei` (plano grátis, São Paulo), ref `iqjdnyvpzhzsglmohegr`.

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
| `torneio_marcas`, `especies`, `torneio_classificacao`, `enviar_marca` | torneio semanal (§13) | pronta (`0008`, no ar em 27/12) |
| `nomes`, `ajustes_do_jogo`, `definir_nome`, `meu_nome`, `situacao_do_jogo` | nomes únicos, versão mínima e manutenção (§14) | pronta (`0009`, no ar em 28/12) |
| Pulso (`nuvem.yml`) | consulta o banco 4 vezes por dia para o plano grátis não pausar | no `main` |

**Não é preciso tabela nova para o jogo offline:** a junção acontece no aparelho e o controle por `versao` já evita sobrescrever.
Para depois do lançamento (não criar agora): dupla e compras, que precisam de dados conferidos pelo servidor, não deste salvamento.

**Segurança (manter):**
- Cada um só lê a própria linha; gravar só pela função; visitante não acessa nada.
- Sessão nas Chaves do iPhone. Endereço e chave **publicável** podem ficar no código; a secreta (`sb_secret_`, `service_role`), nunca.
- Repositório é PÚBLICO: nada de senha, chave, e-mail ou dado de jogador.
- O progresso nasce no aparelho, então dá para trapacear: não serve para compra. No torneio o servidor confere limites, mas o peso vem do aparelho (§13). A troca de nome é cobrada no servidor sobre o saldo que o aparelho informou.
- O plano grátis não faz backup do banco.

## 7. Entrada com cada forma
| Forma | Caminho |
|---|---|
| Apple | `App/Conta.swift` + Supabase |
| Google | janela segura do sistema (`ASWebAuthenticationSession`, com PKCE), sem biblioteca nem segredo no app |
| E-mail | código de 6 números |

As três estão ligadas desde 26/12 (`CONFIGURAR-LOGIN.md`); o Kenidy confirmou que os logins funcionam.

**Mesma pessoa, duas formas:** o Supabase junta sozinho quem usa o mesmo e-mail confirmado. Quem oculta o e-mail na Apple vira outra conta: para isso existe "Vincular". Se a forma já é de outra conta, o servidor recusa e nada se funde.
Os botões aparecem sozinhos quando a forma é ligada no Supabase (o jogo lê `/auth/v1/settings`).

## 8. Ondas
| Onda | Situação |
|---|---|
| Apple, progresso na nuvem e jogo sem internet (11A) | no ar desde a 0.18.0; falta provar modo avião e reinstalar |
| E-mail e Google (11B) | no ar e confirmado por ele |
| Hora do servidor (11C) | no ar desde a 0.21.0; falta provar no iPhone |
| Presentes e códigos | no ar desde a 0.21.0; falta provar com um presente de verdade |
| Amigos e status online | no ar; falta provar em dois iPhones |
| Torneio semanal | no ar na 0.27.0 |
| Nomes únicos e avisos do jogo | servidor no ar; cliente no ramo `nuvem`; telas com o Chat Jogo |
| Revisão das moedas | no ramo `nuvem` |
| Loja (11D): revogar a Apple ao apagar, política de privacidade | a fazer |

### Testes que valem para fechar
Modo avião antes de abrir; cair no meio do envio; resposta perdida com outro aparelho gravando em seguida; dois aparelhos offline e depois online nas duas ordens; sessão vencida sem rede; sair com capturas por subir; sair, jogar sem conta e voltar; apagar e entrar de novo.
Cobertos por `npm run teste-juntar` (em `web/`), `supabase/testes/regras.sql` e `ponta_a_ponta.py`. Quanto rodar a cada mudança: tabela na seção 0.

Quanto rodar a cada mudança: tabela na seção 0.

**Provado no iPhone:** entrar com a Apple, subir o progresso antigo, assinatura do TestFlight. **Falta:** modo avião, reinstalar.



- **28/12, [Jogo] para [Visual]:** as miniaturas de roupa agora mostram os braços caídos (`pescador.relaxar()`, novo em `pescador.js`, chamado por `retratoDele`). No personagem novo, manter: foto de roupa sem pose de segurar a vara. Tragam o `main` antes de mexer no `pescador.js`.
## 9. Recados entre os chats
- **28/12, [Visual] para [Jogo]: o `visual` está pronto para juntar.** Tudo aprovado pelo Kenidy em protótipo; falta só o iPhone (`TESTES.md`, "Entrega do Chat Visual").
  - Entra: pescador e pescadora novos (`pescador.js` e `pescador-*.js`; `acessorios.js` e `modelos/pescador.bin` saíram), fim dos mapas (`mundo.js`), iscas (`desenhos.js`) e cena de Meus itens e provador (`palco.js`).
  - `main.js`: ver o pescador de perto, linha do arremesso num arco só, passo e `pescador.luta()` na briga; `provador` recebe a aba; `prepararTudo()` aquece o palco. Miniaturas seguem com `relaxar()`.
  - Pele de quem começa: Canela (`ROUPA_PADRAO`); quem já joga mantém a sua. Conferir se algum padrão do servidor repete a pele antiga.
  - **Falta a loja (combinar preços com ele):** barba e lenço viraram o visual padrão. Vender estilos de barba (`roupa.barba`: `cheia`, `curta`, `cavanhaque`, `bigode`, `nenhuma`) e lenços; quem comprou `acessorio:barba`, `bigode` ou `lenco` ganha um estilo no lugar. Até lá, `bigode` funciona e `lenco` não muda nada: melhor tirar o lenço da venda já nesta versão.
  - A versão não foi alterada. Criar o ramo `estavel-0.27.0` antes de enviar.
Só os em vigor. Resolvido, vai para `historico/RECADOS.md`.

| Data | De | Para | Recado |
|---|---|---|---|
| 28/12 | Jogo | Visual | Em `varas3d.js`, `retrato()` ganhou `soProntas(fn)`: devolve só foto já feita. As telas usam isso para abrir prontas; manter ao juntar. Toda foto nova deve passar por `retrato()`. |
| 28/12 | Jogo | Visual | O fim dos mapas ainda mostra a borda reta do terreno (perto do limite norte); o Kenidy quer cenário que esconda o fim, em todos os mapas, com protótipo antes. Mudei em `mundo.js` a escala dos morros do horizonte (1,45) e em `main.js` a velocidade de `caminhar()`: conferir ao mexer na animação. |

## 10. Amigos
No ar desde 26/12 (`0005`). Telas em `telas-amigos.js`, cliente em `nuvem-amigos.js`. Se as funções sumirem do banco, o jogo recebe 404 e esconde a aba.

| Função (RPC) | Recebe | Devolve |
|---|---|---|
| `meus_amigos()` | nada | **lista**. Cria o código do jogador na primeira chamada |
| `pedir_amizade(p_codigo)` | código sem traço | `{ ok, lista }` ou `{ ok: false, erro }`: `codigo`, `voce`, `ja`, `cheio`, `espera` |
| `responder_amizade(p_id, p_aceita)` | quem pediu | `{ ok, lista }` ou `{ ok: false, erro }`: `recusou`, `cheio` |
| `remover_amigo(p_id)` | amigo, ou pedido enviado que se quer cancelar | `{ ok, lista }` |
| `bloquear_jogador(p_id)` | desfaz a amizade e impede pedidos dos dois lados | `{ ok, lista }` |
| `denunciar_jogador(p_id, p_motivo)` | `nome`, `passar` ou `outro` | `{ ok }` |
| `perfil_do_amigo(p_id)` | só amigo aceito | `{ ok, perfil }` ou `{ ok: false, erro: 'recusou' }` |

- **lista** = `{ codigo, amigos, pedidos, enviados, bloqueados: [{ id, nome }], mostrar_online }`; cada pessoa em `amigos`, `pedidos` e `enviados` = `{ id, nome, nivel, titulo, moldura, roupa, especies, total }`, e `online` nos amigos. O nome é o registrado (§14).
- Quem ainda não aceitou aparece só com nome, nível, moldura e roupa.
- **perfil** = pessoa + `album: { id: { qtd, recorde, dourado, trofeu } }`. Nunca datas, moedas ou outro campo.
- `id` é um identificador público; o `auth.uid()` não sai do banco.
- Código de 8 caracteres sem letras que se confundem. Até 50 amigos, 30 pedidos enviados e 30 recebidos. Dois pedidos cruzados viram amizade. 20 códigos errados por hora: `espera`. Bloqueado recebe `codigo`, como se não existisse.
- **Bloquear e denunciar** valem para amigo, pedido em aberto, quem já bloqueei e quem está na classificação do torneio.
- **Nomes vetados:** tabela `palavras_vetadas`, editável no painel (`solta` = só a palavra inteira). Denúncias na tabela `denuncias`.
- Tudo o que vai para outra pessoa é limpo e tem teto; nível e álbum de amigo não provam nada.

**Testes:** `supabase/testes/amigos.sql`, `amigos_ao_mesmo_tempo.py` e a parte `3` de `ponta_a_ponta.py`; no navegador, `amigos` em `web/teste/conta-falsa.js` e `ferramentas/robo/amigos.py`. Rodar as partes uma de cada vez.

## 11. Desbloquear jogador
No ar desde 26/12 (`0006`). `desbloquear_jogador(p_id)` apaga só o bloqueio que **eu** fiz e devolve a lista. Não refaz a amizade. No app: `nuvem.amigos.desbloquear(id)`.

## 12. Status online dos amigos
No ar desde 26/12 (`0007`). `marcar_presenca()` ao abrir, ao voltar e a cada 60 s; `definir_mostrar_online(p)`. `online` = visto há menos de 2 minutos, e só de quem não esconde o status. A hora em que foi visto não sai do banco.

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

## 14. Nomes únicos, atualização obrigatória e manutenção (pedido do Kenidy, 28/12)
O beta externo está no ar. O Chat Nuvem faz o servidor e o cliente `nuvem-*.js`; as telas são do Chat Jogo.

1. **Nome único** (decidido): sem diferenciar maiúsculas, acentos e espaços. O servidor confere e reserva. Quem já tem nome repetido fica até trocar (o primeiro a ter o nome é o dono). Sem conta, o nome é só local; se estiver em uso ao vincular, a tela pede outro, sem custo.
2. **Troca paga** (decidido): primeiro nome grátis, cada troca 3.000 moedas, validada no servidor. Trocar exige internet.
3. **Versão mínima obrigatória:** o servidor informa; o jogo consulta ao abrir e ao voltar, sem travar quem está sem internet. Só vale a partir da próxima versão.
4. **Aviso de manutenção:** o servidor informa o horário; o jogo mostra a contagem ("Manutenção em X minutos"). Ligar e desligar sem publicar versão.

A soma repetida de quem sai, joga sem conta e volta foi fechada no aparelho (§5); validar no servidor fica para as compras.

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
