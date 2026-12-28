# Cena de "Meus itens" e do provador (28/12, quarto aprovado e aplicado em `web/src/palco.js`)
No lugar do mapa atrás dele, um palco próprio: cenário gravado como imagem (60 a 75 KB) e o personagem de verdade na frente.

- `cenario.cpp`: escultura do cenário. 0 quarto do rancho, 1 varanda. `python3 pinta.py 1000 3 01`. A câmera é a mesma do `palco.js` (abertura de 24 graus).
- No jogo: `web/src/palco.js` (câmera por aba) e `web/src/img/quarto.jpg` (saída de `pinta.py 1000 3 0`). A varanda (cena 1) ficou de fora; o desenho continua em `cenario.cpp`.
- Aprovado com mais detalhes: cachorro caramelo, fotos, flâmula, corda, puçá, livros, caneca e luz da janela.
- Medido no computador (relação): desenhar a tela caiu de 268 para 104 ms, e de 146 para 6 chamadas.
- Falta: tela larga (iPad) e o iPhone.
