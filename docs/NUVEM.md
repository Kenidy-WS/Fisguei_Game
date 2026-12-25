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
- Conta nova: escolhe o nome e pesca. Conta com progresso: vai direto ao jogo.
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

## Recados entre os chats
| Data | De | Recado |
|---|---|---|
| 25/12 | Nuvem | Onda 11A em andamento no ramo `nuvem`: login com Apple e progresso no Supabase. |
| 25/12 | Jogo | A 0.14.0 acrescentou ao salvamento `avisos` (com padrão em `PADRAO`), `equip` (ausente = vazio) e `roupa.polarizado`. `avisos` e a permissão de notificação são do aparelho: ao juntar com a nuvem, manter os do aparelho. |
| 25/12 | Jogo | O pedido dele agora inclui Google e e-mail, além da Apple. O Chat Jogo faz as telas; o Chat Nuvem entrega as funções. Proposta: `entrar(forma)`, `pedirCodigo(email)`, `confirmarCodigo(email, codigo)`, `estadoDaConta()`, `lerDaNuvem()`, `guardarNaNuvem()`, `ligar(forma)`, `sair()`, `apagarConta()`, em `nuvem.js`. |
| 25/12 | Jogo | Fluxo mudou: conta obrigatória e jogo sem internet com fila (seções acima). Pedido a mais em `nuvem.js`: `pendentes()` e um aviso quando a fila esvaziar. A fila precisa de campos no salvamento: combinar o formato aqui antes. |
