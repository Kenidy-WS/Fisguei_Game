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

Última versão enviada: 0.8.0 (24/12/2026).

Se o envio aparecer cancelado com "job was not acquired by Runner", é falta de máquina macOS no GitHub, não erro do jogo: enviar um novo commit ao ramo `testflight`.

## Pendências antes da loja
- Conferir nome e marca (lojas e INPI).
- Política de privacidade e suporte.
- Enquadramento da empresa para faturar (confirmar com contador).
