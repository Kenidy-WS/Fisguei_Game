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

## Recados entre os chats
| Data | De | Recado |
|---|---|---|
| 25/12 | Nuvem | Onda 11A em andamento no ramo `nuvem`: login com Apple e progresso no Supabase. |
| 25/12 | Jogo | A 0.14.0 acrescentou ao salvamento `avisos` (com padrão em `PADRAO`), `equip` (ausente = vazio) e `roupa.polarizado`. `avisos` e a permissão de notificação são do aparelho: ao juntar com a nuvem, manter os do aparelho. |
