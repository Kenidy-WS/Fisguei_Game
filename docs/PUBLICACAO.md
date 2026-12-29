# Publicação (iOS)

| Item | Valor |
|---|---|
| Nome | Fisguei: Pesca e Coleção |
| Bundle ID | app.fisguei |
| SKU | fisguei |
| Idioma principal | Português (Brasil) |

## Segredos no GitHub Actions
- `ASC_KEY_ID`, `ASC_ISSUER_ID`: chave da App Store Connect API
- `APPLE_TEAM_ID`: conta de desenvolvedor, em Membership
- `ASC_KEY_P8`: conteúdo do arquivo `.p8`

## Envio
Pelo workflow "Enviar ao TestFlight": manual ou por envio ao ramo `testflight`. Cada envio consome um número de build.

Última versão enviada: 0.28.8, build 58 (29/12/2026 UTC, run 52451646363, sucesso). Ramos `estavel-0.28.3` a `estavel-0.28.7` guardam as versões anteriores.

As compilações usam `macos-15-intel`: a fila das máquinas arm64 recusava o trabalho ("job was not acquired by Runner"). O GitHub encerra as Intel em 2027; até lá, voltar para arm64.

O envio só sai se o app assinado tiver a permissão "Entrar com a Apple".

## Beta externo
**No ar desde 28/12.** A 0.28.3 ainda precisa ser adicionada ao grupo externo.

1. App Store Connect > Fisguei > TestFlight. Precisa existir um grupo interno.
2. "+" ao lado de Teste externo, criar o grupo e adicionar a compilação.
3. Preencher informações de teste e enviar para análise. A primeira compilação de cada versão passa por análise completa; as seguintes podem não precisar.
4. Depois de aprovado, criar o link público no grupo (dá para limitar o número de testadores).

Durante o beta, evitar trocar o número da versão a cada ajuste: enviar novas compilações da mesma versão.

## Falta antes da loja
| Item | Situação |
|---|---|
| **Apagar conta dentro do app** (regra 5.1.1(v) da Apple) | feito na 0.25.2; falta testar no iPhone |
| Revogar o acesso da Apple ao apagar a conta | a fazer (11D em `NUVEM.md`) |
| Conta | Opcional: o revisor joga sem entrar. A exclusão de conta continua no app |
| Entrar com Google | Se entrar, manter a opção da Apple ao lado |
| Política de privacidade, termos de uso e página de suporte | no ar em https://fisguei.pages.dev (/privacidade, /termos); fonte em `site/`, o projeto `fisguei` do Cloudflare Pages está ligado ao GitHub e publica sozinho quando uma mudança em `site/` chega ao `main`. Falta pôr os links no Google e na App Store. Revisar com advogado e definir o nome do responsável antes da loja |
| Nome e marca | conferir nas lojas e no INPI |
| Botão "Atualizar" (`FisgueiApp.swift`) | trocar o endereço genérico pelo link do app na App Store |
| Ficha da loja | descrição, palavras-chave, capturas, classificação etária e questionário de privacidade |
| Conta para a revisão da Apple testar | a definir na 11D |
| Empresa para faturar | confirmar com contador |
