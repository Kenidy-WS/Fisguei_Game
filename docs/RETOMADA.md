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

## Onda atual: 5, mapa vivo e remodelagem
**Estado:** 0.10.0. Andar, pontes, mapa maior, pescador esculpido, cenário novo, cardume, vibração nova. Testada no navegador; falta validar no iPhone (fluidez, tamanho dos toques, vibração).

**Pronto quando:** o Kenidy andar e pescar em pontos diferentes, sem travar, e aprovar o visual.

**Voltar atrás:** ramos `estavel-0.8.0` e `estavel-0.9.3`.

## Próximo passo
1. Ouvir o teste da 0.10.0 e do amigo (beta externo).
2. Peixes 3D com o mesmo cuidado do pescador (ainda são os antigos).
3. Combinar a onda 6 (clima, eventos, conquistas, mais ações na pescaria).

## Modelos
O pescador é gerado por `python3 arte/pescador.py`, que grava `web/src/modelos/pescador.bin`. O cenário é montado em `mundo.js`.

## Ainda não confirmado
Som (inclusive no silencioso), vibração e o registro com botão de copiar: sem retorno específico.

## Fila depois da onda 3
- Mais ações na pescaria (pedido de 24/12; mira e "Dar toque" foram o primeiro passo).
- Progresso no iCloud (sem conta), antes de publicar.
- Monetização (proposta em `docs/PROJETO.md`, nada implementado).

## Mapa do código
`web/src/`: `main.js` (partida, câmera, gestos), `mundo.js` e `mapas.js` (cenários), `pescador.js`, `peixes.js` (espécies, horários, desenho 2D), `peixe3d.js`, `regras.js`, `ui.js`, `sistema.js` (ponte, salvar, som), `efeitos.js`, `icones.js`, `desenhos.js`, `roupas.js`, `registro.js`.

## Comandos
- Testar no navegador: `cd web && npm ci && npm run build`, abrir `web/dist/index.html`.
- Enviar ao TestFlight: `git push -f origin main:testflight`.
