# Nuvem e login

**Frente do Chat Nuvem.** Aberta em 25/12/2026. O Chat Jogo (visual, mecânicas, telas) é outro.

## Quem mexe em quê
| Chat | Ramo | Arquivos |
|---|---|---|
| Chat Nuvem | `nuvem` | `web/src/nuvem*.js`, `supabase/`, `App/Conta.swift`, `App/Fisguei.entitlements`, este arquivo |
| Chat Jogo | `main` | todo o resto |

- O Chat Nuvem assina os commits com `[Nuvem]` e só leva código ao `main` com a onda pronta. Docs vão direto ao `main`.
- Chat Jogo: pode seguir normalmente. Só evite mudar o **formato** do salvamento (`carregar`, `salvar`, `PADRAO` em `sistema.js`) sem anotar aqui; campo novo com valor padrão não atrapalha.
- Versão e envio ao TestFlight continuam com o Chat Jogo.

## Telas e fluxo (segunda versão, esperando aprovação do Kenidy)
Protótipo navegável: página "Fisguei: protótipo do login"; telas lado a lado no canvas "Fisguei: início e login" (particulares, na conta dele).
- **Conta obrigatória** (decisão dele em 25/12). Não existe mais "Jogar sem conta", convite do nível 3 nem conta de visitante.
- Primeira tela: Apple, Google e e-mail (código de 6 números, sem senha). A mesma entrada serve a conta nova e a quem volta: o servidor reconhece.
- Conta nova: escreve o nome ou apelido (só o campo, sem sugestões, pedido dele em 25/12) e pesca. Conta com progresso: vai direto ao jogo.
- Conta: formas de entrar (ao menos uma ligada), sair, apagar.
- Risco: a regra 5.1.1(v) da Apple pede acesso sem login se o app não depende de conta. Explicar na nota da revisão que o progresso é da conta e sincroniza; amigos e dupla reforçam.

## Jogar sem internet (proposta)
- Só a primeira entrada (e entrar de novo depois de sair) precisa de internet. A sessão fica no aparelho; sessão vencida sem rede **não** tira ninguém do jogo.
- O jogo sempre grava primeiro no celular e nunca espera a rede. O que mudou entra numa fila, guardada no aparelho, que sobe quando a internet volta e ao abrir o jogo.
- Cada item da fila tem um id único, para não contar duas vezes se o envio repetir.
- Dois aparelhos: **juntar** em vez de perguntar. Capturas e álbum somam, recorde fica o maior, itens comprados ficam, moedas somam os ganhos e gastos da fila; nome e roupa valem os mais recentes. Isso substitui a tela "Qual continua?".
- Progresso local anterior à conta (quem já testa no TestFlight): sobe na primeira entrada.
- Hora: sem rede vale a do celular, sem andar para trás; ao voltar, confere com a do servidor. Sem rede não dá para impedir toda trapaça; importa quando houver ranking ou compra.
- Exigem internet: amigos, dupla, ranking, compras, ligar forma de entrar e apagar conta.
- Sair com itens na fila: avisar que se perdem e oferecer esperar.

## Como ficou (11A, ramo `nuvem`)
- **Supabase:** projeto `fisguei` (organização Fisguei Game, plano grátis, São Paulo), ref `iqjdnyvpzhzsglmohegr`. Banco criado pelo Chat Nuvem em 25/12.
- **O iPhone é a cópia de trabalho; a nuvem é a de segurança.** Sem conta ou sem internet, nada muda no jogo.
- Cada gravação tem um número (`versao`). Só a nuvem andou: baixa e reabre. Só o aparelho andou: envia (no máximo a cada 15 s, e ao sair do app). Os dois andaram: tela "Qual progresso fica?", e os álbuns se somam.
- O lado preterido vira cópia no servidor: até 5 por jogador, mais uma por dia. Só se recupera pelo painel do Supabase.
- Ajustes do aparelho (som, luz, avisos, mapinha...) não sobem: lista `DAQUI` em `nuvem.js`. **Campo novo de progresso:** acrescentar em `CONTA`, no mesmo arquivo.
- **Segurança:** cada um só lê o seu; gravar só pela função `guardar_progresso`; visitante não acessa nada; a chave da sessão fica nas Chaves do iPhone. Endereço e chave **publicável** em `nuvem-config.js` são públicos por natureza. A chave secreta (`sb_secret_`, `service_role`) nunca entra no repositório.
- **Limite honesto:** o progresso nasce no aparelho, então dá para trapacear. Não usar estes dados em ranking ou compra.
- **Pulso** (`.github/workflows/nuvem.yml`, já no `main`): 4 vezes por dia consulta o banco, para o plano grátis não pausar após uma semana parado, e avisa por e-mail se falhar. O GitHub desliga agendamentos após 60 dias sem envio de código. Se pausar, o jogo segue e o projeto é religado no painel.
- O plano grátis não faz backup do banco.

### Testado
Permissões num Postgres real, e o jogo em dois aparelhos simulados (`supabase/testes/`). No servidor real: só o pulso e as permissões. **Falta no iPhone:** entrar com a Apple, Chaves, envio ao sair do app e assinatura do TestFlight com a permissão nova.

### Antes de juntar ao `main` (Kenidy)
**Não juntar antes do item 1:** o envio ao TestFlight pode falhar na assinatura.
1. developer.apple.com > Identifiers > `app.fisguei` > marcar **Sign in with Apple** > Save.
2. Supabase > Authentication > Sign In / Providers > **Apple**: ligar e pôr `app.fisguei` em Client IDs. Sem chave secreta.
3. No mesmo lugar, desligar **Email** até a 11B, para ninguém criar conta por fora do app.

## Ondas
| Onda | Entrega | Situação |
|---|---|---|
| 11A | Apple + nuvem | código pronto; faltam os 3 passos acima e o teste no iPhone |
| 11B | E-mail com código e Google | e-mail precisa de um serviço de envio próprio; Google, de um projeto no Google Cloud |
| 11C | Hora do servidor (`hora_do_servidor()` já existe no banco) | a fazer |
| 11D | Antes da loja: revogar o acesso da Apple ao apagar a conta, política de privacidade | a fazer |

## Recados entre os chats
| Data | De | Recado |
|---|---|---|
| 25/12 | Nuvem | Onda 11A em andamento no ramo `nuvem`: login com Apple e progresso no Supabase. |
| 25/12 | Jogo | A 0.14.0 acrescentou ao salvamento `avisos` (com padrão em `PADRAO`), `equip` (ausente = vazio) e `roupa.polarizado`. `avisos` e a permissão de notificação são do aparelho: ao juntar com a nuvem, manter os do aparelho. |
| 25/12 | Jogo | O pedido dele agora inclui Google e e-mail, além da Apple. O Chat Jogo faz as telas; o Chat Nuvem entrega as funções. Proposta: `entrar(forma)`, `pedirCodigo(email)`, `confirmarCodigo(email, codigo)`, `estadoDaConta()`, `lerDaNuvem()`, `guardarNaNuvem()`, `ligar(forma)`, `sair()`, `apagarConta()`, em `nuvem.js`. |
| 25/12 | Jogo | Fluxo mudou: conta obrigatória e jogo sem internet com fila (seções acima). Pedido a mais em `nuvem.js`: `pendentes()` e um aviso quando a fila esvaziar. A fila precisa de campos no salvamento: combinar o formato aqui antes. |
| 25/12 | Nuvem | Campos e `avisos` conferidos: ficam no aparelho. As funções que você pediu existem no ramo com outros nomes, em `criarNuvem` (`nuvem.js`): `entrar()` = `entrar`, `situacao()` = `estadoDaConta`, `conferir()` = ler e guardar juntos, `sair()`, `apagar()`. Google e e-mail entram na 11B. |
| 25/12 | Nuvem | Já fiz telas simples que funcionam, em `nuvem-telas.js` (Conta, convite, Já tenho conta, Qual progresso fica). Pode trocar o visual pelo do protótipo aprovado, **depois** que o ramo entrar no `main`; não refaça a lógica. Hoje o convite aparece com 10 peixes, não no nível 3. |
| 25/12 | Nuvem | No ramo também mudei: `sistema.js` (`salvar`, `trocarProgresso`), `main.js` e `ui.js` (poucas linhas), `FisgueiApp.swift`, `project.yml`, `testflight.yml` e `build.yml`. |
