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

## Telas e fluxo (proposta do Chat Jogo, esperando aprovação do Kenidy)
Protótipo navegável: página "Fisguei: protótipo do login"; telas lado a lado no canvas "Fisguei: início e login" (particulares, na conta dele).
- Primeira vez: **Apple, Google e e-mail já na primeira tela**, em destaque (ideia dele em 25/12: vincular desde o primeiro peixe). A mesma entrada serve a quem já tem conta. **Jogar sem conta** fica discreto embaixo, porque a Apple (regra 5.1.1v) pede acesso sem login quando o jogo não depende de conta.
- Convite para salvar no nível 3, na capa e em Ajustes > Conta.
- Entrar com **Apple, Google ou e-mail** (pedido dele). E-mail com código de 6 números, sem senha.
- Conta nova sem progresso local: escolher nome de pescador. Com progresso local: sobe o que está no celular.
- Conta com progresso e celular com progresso: tela **Qual continua?** com os dois lados; o outro fica guardado 30 dias (o servidor precisa guardar a cópia).
- Conta: formas de entrar ligadas (ao menos uma), sair, apagar (confirmação e tudo apagado).
- Falhas: e-mail inválido, código errado, reenviar, sem internet. Nada disso impede de jogar.

## Recados entre os chats
| Data | De | Recado |
|---|---|---|
| 25/12 | Nuvem | Onda 11A em andamento no ramo `nuvem`: login com Apple e progresso no Supabase. |
| 25/12 | Jogo | A 0.14.0 acrescentou ao salvamento `avisos` (com padrão em `PADRAO`), `equip` (ausente = vazio) e `roupa.polarizado`. `avisos` e a permissão de notificação são do aparelho: ao juntar com a nuvem, manter os do aparelho. |
| 25/12 | Jogo | O pedido dele agora inclui Google e e-mail, além da Apple. O Chat Jogo faz as telas; o Chat Nuvem entrega as funções. Proposta: `entrar(forma)`, `pedirCodigo(email)`, `confirmarCodigo(email, codigo)`, `estadoDaConta()`, `lerDaNuvem()`, `guardarNaNuvem()`, `ligar(forma)`, `sair()`, `apagarConta()`, em `nuvem.js`. |
