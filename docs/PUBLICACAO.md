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

Última versão enviada: 0.19.0 (25/12/2026).

Se o envio aparecer cancelado com "job was not acquired by Runner", é falta de máquina macOS no GitHub, não erro do jogo: enviar um novo commit ao ramo `testflight`.

Alternativa que funcionou em 24/12: trocar `runs-on: macos-15` por `macos-15-intel` só no ramo `testflight` (fila separada, uns 10 min). O GitHub encerra essas máquinas em 2027.

## Beta externo
1. App Store Connect > Fisguei > TestFlight. Precisa existir um grupo interno.
2. "+" ao lado de Teste externo, criar o grupo e adicionar a compilação.
3. Preencher informações de teste e enviar para análise. A primeira compilação de cada versão passa por análise completa; as seguintes podem não precisar.
4. Depois de aprovado, criar o link público no grupo (dá para limitar o número de testadores).

Durante o beta, evitar trocar o número da versão a cada ajuste: enviar novas compilações da mesma versão.

## Pendências antes da loja
- Conferir nome e marca (lojas e INPI).
- Política de privacidade e suporte.
- Enquadramento da empresa para faturar (confirmar com contador).

## Repor antes de enviar para a loja
- **Apagar conta dentro do app:** a Apple exige (regra 5.1.1v) quando há criação de conta. O Kenidy pediu para tirar o botão em 25/12; `nuvem.apagar()` continua pronta e testada. Falta só devolver a opção em Ajustes > Conta.
- Termos de uso e política de privacidade.
