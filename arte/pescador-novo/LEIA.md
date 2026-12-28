# Pescador novo, por código (prova de 28/12)
Não está no jogo. Desenho próprio, sem usar nada do Tripo.

- `escultura.cpp`: forma e cor. Compilar: `g++ -O3 -march=native -ffast-math -fopenmp -shared -fPIC escultura.cpp -o p.so`
- `alta.py 0.005`: versão cheia (1,3 milhão de triângulos), para foto e loja.
- `leve.py 37000 1024 saida`: versão de jogo, 37 mil triângulos e textura de 1024 (256 KB), malha de uns 620 KB.
- Dependências: numpy, scipy, scikit-image, numba, opencv, fast-simplification, xatlas.

- `ossos.py`: 24 ossos e o peso de cada ponto. `leve.py` grava também `saida.bin` e `saida.jpg` (malha com ossos e textura).
- `boneco.js`: carrega o boneco e resolve braços e pernas até um alvo. `anima.js`: teste do andar e da briga, com a vara do jogo.

Falta: levar para o jogo (andar, arremesso, briga ligada ao peixe, sentar, comemorar), roupas e acessórios, versão feminina, medir no iPhone.
