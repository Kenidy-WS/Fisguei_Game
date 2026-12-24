# Retomada

Atualizado em 24/12/2026.

## Feito
- Onda 1: conexão com a Apple e app no TestFlight.
- Versão 0.2.0 (onda 2): cenário novo, pescador, pesca completa, 48 peixes em 4 regiões, álbum, níveis, loja, iscas, missões, som, vibração e progresso salvo no aparelho.

## Onda atual: 2, em validação
**Pronto quando:** Kenidy testar a 0.2.0 no iPhone e disser o que ajustar.

A conferir no aparelho: fluidez, som (a chave de silêncio pode calar), vibração, enquadramento, progresso após fechar o app.

## Próximo
Onda 3 (ver `docs/ROADMAP.md`).

## Mapa do código
`web/src/`: `main.js` (regras da partida), `mundo.js` (cenário e água), `pescador.js`, `peixes.js` (espécies e desenho), `regras.js` (varas, iscas, missões), `ui.js`, `sistema.js` (ponte, salvar, som), `efeitos.js`.

## Referência
O envio ao TestFlight segue o mesmo modelo do app Limiar (`.github/workflows/testflight.yml` em LimiarI/limiar_IOS).

## Comandos
- Testar o jogo no navegador: `cd web && npm ci && npm run build`, abrir `web/dist/index.html`.
- Enviar ao TestFlight: Actions > Enviar ao TestFlight, ou `git push -f origin main:testflight`.
