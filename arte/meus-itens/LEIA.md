# Cena de "Meus itens" e do provador (28/12, em aprovação)
No lugar do mapa atrás dele, um palco próprio: cenário gravado como imagem (60 a 75 KB) e o personagem de verdade na frente.

- `cenario.cpp`: escultura do cenário. 0 quarto do rancho, 1 varanda. `python3 pinta.py 1000 3 01`. A câmera é a mesma do `palco.js` (abertura de 24 graus).
- `palco.js`: junta a imagem com o personagem. A câmera muda com a aba: corpo inteiro em roupas e varas, da cintura para cima em acessórios, rosto em chapéus e pessoa.
- `poe.py <cópia de teste>`: trechos que mudam em `main.js` e `telas-loja.js`. Vale também para o provador da loja.
- Medido no computador (relação): desenhar a tela caiu de 268 para 104 ms, e de 146 para 6 chamadas.
- Falta: aba Vara com a vara na mão, tela larga (iPad), primeiro carregamento e o iPhone.
