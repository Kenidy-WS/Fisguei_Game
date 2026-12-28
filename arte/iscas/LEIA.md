# Ícones das iscas (28/12, tom 1 aprovado e aplicado em `desenhos.js`, `ui.js` e `estilo.css`)
Sete iscas esculpidas fora do jogo e gravadas como imagem: minhoca, massa, frutinha, especial, stick, popper e sapinho.

- `isca.cpp`: forma, cor e luz. Compilar: `g++ -O3 -march=native -ffast-math -fopenmp isca.cpp -o isca`. `faz.py 480` gera os PNG.
- `grava.py`: WebP de 192 px (coloridas, 48 KB as sete) e a versão queimada na madeira (47 KB).
- `poe.py <pasta de teste> A|B`: põe numa cópia do jogo. A: coloridas também na barra; B: queimadas na barra, coloridas nas outras telas. Trechos em `desenhos.js`, `ui.js` e `estilo.css`. Os caminhos dos scripts apontam para a pasta de trabalho.
- Conferido na barra, no balão das artificiais, em "Ver detalhes" e na loja. Falta conferir presentes, destaque da região na loja e o iPhone.
- Tom refeito em 28/12: ele gostou do formato, mas achou o primeiro realista e escuro demais. `TOM=1` (macio, padrão) ou `TOM=2` (ilustrado, dois tons e contorno) antes do `faz.py`. Para o jogo: sombra clara, cor limpa, pouca textura.
