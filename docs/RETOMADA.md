# Retomada

Atualizado em 24/12/2026.

## Feito
- Conexão com a Apple: Bundle ID `app.fisguei` e 4 segredos no GitHub.
- Projeto iOS criado (versão 0.1.0): `App/` (casca WKWebView) e `web/` (jogo em Three.js).

## Onda atual: primeira build no TestFlight
**Pronto quando:** o app abre no iPhone e a boia vai aonde se toca.

## Próxima onda
Pesca completa: fisgada e briga.

## Referência
O envio ao TestFlight segue o mesmo modelo do app Limiar (`.github/workflows/testflight.yml` em LimiarI/limiar_IOS).

## Comandos
- Testar o jogo no navegador: `cd web && npm ci && npm run build`, abrir `web/dist/index.html`.
- Enviar ao TestFlight: Actions > Enviar ao TestFlight, ou `git push -f origin main:testflight`.
