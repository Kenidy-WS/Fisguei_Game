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

## Onda atual: 3, sensação (ritmo, câmera e botões)
**Estado:** 0.7.0 testada no iPhone em 24/12; funcionou bem, com ajustes anotados em `docs/ANALISE_0.7.0.md`. Kenidy pediu para ficar só na análise: **nada foi alterado no jogo depois do teste.**

**Pronto quando:** as ações forem suaves, a câmera começar mais perto e os botões não se sobrepuserem, validado no iPhone.

## Próximo chat
1. Ler `docs/ANALISE_0.7.0.md` e pedir o print dos botões.
2. Analisar, propor o plano em passos e combinar antes de implementar.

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
