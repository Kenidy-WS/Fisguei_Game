# Fim dos mapas (28/12, aprovado e aplicado em `web/src/mundo.js`)
Com a câmera baixa (captura, tela de início), o chão acabava numa linha reta. Andando, com a vista de cima, a borda não aparece.

- `bordas.py <pasta de teste>`: aplica a proposta em `mundo.js` de uma cópia montada por `ferramentas/visual/preparar.sh`. Traz os trechos exatos que mudam.
- O que faz: o chão e a água seguem até os morros com malha cada vez mais larga; o rio faz uma curva e some atrás da mata; colinas suaves; quatro carreiras de árvores de fundo, dentro do raio dos morros (75).
- `limite.py`: fotos do limite de cada mapa.
- Medido no computador (só vale como relação), em lago, Jauru e Amazônia: tempo por quadro igual, com diferença de até 5% entre medições; montar o mapa, até 0,1 s a mais. Não medido no iPhone.
- Não muda onde se anda nem onde se pesca. Tarde, noite e captura perto do limite conferidas em 28/12. Falta o iPhone.
