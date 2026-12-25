# Retomada

Atualizado em 24/12/2026.

## Feito
- Onda 1: conexão com a Apple e app no TestFlight.
- 0.2.0 a 0.4.0: cenários próprios, 48 peixes, álbum, níveis, loja, visual, modos Relaxante e Desafio.
- 0.7.0 (feedback dos testes da 0.4.0):
  - Peixe 3D: salta na fisgada e na briga e sai da água pendurado na linha.
  - Mira (toque ou arraste na água, ou deslize segurando Lançar), "Dar toque" na espera.
  - Rio Jauru (região nova, 60 peixes no total), horário em que cada peixe morde mais.
  - Arrastar na terra passeia, dois dedos aproximam, toque no pescador acena.
  - Botão único de ação, dicas que somem, álbum e loja refeitos, pescador com roupa, volume, registro com copiar.

## Onda atual: validação da 0.7.0 no iPhone
**Pronto quando:** Kenidy testar e disser o que ajustar.

Não testado fora do aparelho: som (inclusive com o iPhone no silencioso), vibração, fluidez e o gesto de dois dedos.

## Próximo
1. Ajustes do teste.
2. Revisar as ações da pescaria (o que mais dá para fazer com o peixe na linha).
3. Salvar o progresso no iCloud (sem conta), antes de publicar.

## Mapa do código
`web/src/`: `main.js` (partida, câmera, gestos), `mundo.js` e `mapas.js` (cenários), `pescador.js`, `peixes.js` (espécies, horários, desenho 2D), `peixe3d.js`, `regras.js`, `ui.js`, `sistema.js` (ponte, salvar, som), `efeitos.js`, `icones.js`, `desenhos.js`, `roupas.js`, `registro.js`.

## Comandos
- Testar no navegador: `cd web && npm ci && npm run build`, abrir `web/dist/index.html`.
- Enviar ao TestFlight: `git push -f origin main:testflight`.

## Anotado no teste da 0.7.0 (24/12, 21h): analisar antes de mexer
Kenidy pediu só anotar. Não implementar sem combinar.
- Ritmo rápido demais: as ações "pulam" na tela.
- Na fisgada, a tela dá uma piscada.
- Na captura, há uma "explosão" na tela; muito imediato, chega a assustar. Quer transições suaves.
- Câmera começa longe demais; pode começar mais perto (o zoom funciona bem).
- Botões mal posicionados, um sobrepondo o outro. Ele vai mandar um print.
- O restante funcionou bem.
