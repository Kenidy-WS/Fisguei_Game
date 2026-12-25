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

## Onda atual: 4, cara de jogo
**Estado:** 0.9.3 (corrige travamento com janela aberta durante a pesca), com ajustes do teste da 0.9.0, perfil e ícones (telas novas, tocar e lançar, alcance, briga refeita). Testada no navegador; falta validar no iPhone.

**Pronto quando:** o Kenidy jogar uma pescaria inteira no iPhone sem nada confuso na tela.

**Voltar atrás:** a versão estável anterior está no ramo `estavel-0.8.0`.

**Em andamento:** onda 5 no ramo `mapa-vivo` (andar, pontes, cenário maior), ainda não terminada nem testada.

## Próximo passo
1. Ouvir o teste da 0.9.2 (vibração: qual tipo ele sentiu e o que o registro diz). Beta externo com um amigo em preparação.
2. Onda 5: mapa mais completo e pescar em qualquer ponto dele, com o boneco atual andando.
3. Onda 6: modelar o pescador e o cenário, mantendo o estilo, com antes e depois.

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
