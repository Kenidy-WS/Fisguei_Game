# Pescador novo, por código (prova de 28/12)
Não está no jogo. Desenho próprio, sem usar nada do Tripo.

- `escultura.cpp`: forma e cor. Compilar: `g++ -O3 -march=native -ffast-math -fopenmp -shared -fPIC escultura.cpp -o p.so`
- `alta.py 0.005`: versão cheia (1,3 milhão de triângulos), para foto e loja.
- `leve.py 37000 1024 saida`: versão de jogo, 37 mil triângulos e textura de 1024 (256 KB), malha de uns 620 KB.
- Dependências: numpy, scipy, scikit-image, numba, opencv, fast-simplification, xatlas.

- `ossos.py`: 24 ossos e o peso de cada ponto. `leve.py` grava também `saida.bin` e `saida.jpg` (malha com ossos e textura).
- `boneco.js`: carrega o boneco e resolve braços e pernas até um alvo. `anima.js`: teste do andar e da briga, com a vara do jogo.

- `corpo.js` + `boneco-jogo.js`: o pescador novo atendendo às chamadas do antigo (`criarPescador`). `liga.sh` monta a cópia de teste em `/tmp/fisguei-novo` (precisa de `leve37.bin` e `leve37.jpg`, saída do `leve.py`) e traz os trechos exatos que mudam em `main.js` e `pescador.js`.
- Portas novas: `luta({segurando, tensao, puxada, forca, tam})`. Olhar de perto: arrastar começando nele gira; tocar fora sai; andar, lançar ou 7 s sem toque também saem.
- Medido em 28/12 no Jauru (computador, só vale como relação): 4% a mais por quadro, 304 chamadas de desenho contra 385. Inclinação na briga: lambari de 6 a -11 graus, dourado de 9 kg de 16 a -21, jaú de 60 kg de 19 a -24.
- `compacta.py`: malha de 2.187 para 875 KB; no pacote do jogo são 1,5 MB a mais que hoje, com o pescador antigo ainda junto. Sentado e noite conferidos em 28/12.
- `tecido.js`: cor e estampa (listra, xadrez, flor) das 15 roupas. A textura traz tecido neutro (0,5 = cor da peça; acima de 0,8 = costura) e `saida-pecas.png` diz o que é camisa (R), colete (G) e calça (B). Usa os mesmos valores de `TRAJES`. `vitrine.js`: fotos das 15.
- `gestos-guardados.js`: aceno e comemoração, fora por enquanto.

## Peças da cabeça (28/12, substitui `leve.py` e `compacta.py`)
- `python3 gera.py v2 [corpo] [pelos] [bone]`: gera o corpo com ossos (rosto limpo), 8 cabelos (mais o black com chapéu), 4 barbas e o boné, já compactos. `liga.sh` leva os `v2-*` para a cópia de teste.
- Em `escultura.cpp`, `GR` liga as partes por soma: 1 rosto, 2 boné, 4 barba, 8 cabelo, 16 corpo, 32 braços; `EB` e `EC` escolhem o estilo de barba e de cabelo.
- Tudo que muda de cor tem textura neutra: tecido e pele 0,5; cabelo 0,25; costura e estampa do lenço acima de 0,8. `v2-corpo-pecas2.png`: pele (R), sobrancelha (G), lenço (B).
- Lenço acompanha a roupa: tabela `LENCO` em `tecido.js`. `roupa.barba`: cheia (padrão), curta, cavanhaque, bigode, nenhuma.
- `chapeus.h` (`EH`): os 18 chapéus e coroas, as pás da hélice (giram) e os acessórios (óculos, polarizado, colar, mochila, remo). `python3 gera.py v2 chapeus`. A parte que troca de cor sai em `v2-chapeus-pecas.png`; `COR_CHAPEU` continua valendo.
- `ABERTOS` em `tecido.js`: chapéus que deixam o topo do cabelo à vista. Nos fechados, o cabelo é cortado na linha do chapéu e não faz sombra.
- No pacote: 4,4 MB a mais que hoje, com o pescador antigo ainda junto. Enxugar antes de ir para o `main`: arquivos fora do `jogo.js` (o texto em base64 custa um terço a mais) e tirar o pescador antigo.

## Pescadora (28/12, rosto aprovado)
- Rosto próprio na escultura (`FE=1`, peça `rostoela` do `gera.py`). O corpo é a mesma malha, remodelada em `ela.js` na hora de vestir: ombro, cintura, quadril, pernas, braços e mãos. Toda roupa, chapéu e acessório serve nos dois.
- Rosto refeito em 28/12 a pedido dele: olhos menores, nariz pequeno, queixo afinado e boca fechada (ele não gostou do sorriso com dentes). Aprovadas em 28/12 a 1 (`BOCA=0`, padrão) e a 3 (`BOCA=2`, guardada como segundo rosto). Relevo suave na pele e lábios desenhados na textura (`if(FE)` em `escultura.cpp`). Sobrancelha pintada. Cabelo comprido com ondas, atrás da orelha; chanel sem pontas finas.
- `relaxar()` em `corpo.js`: pose das miniaturas (braços caídos), a mesma chamada que o Chat Jogo criou em `pescador.js`.
- `B.forma(true)` em `boneco-jogo.js` troca malha e ossos; `corpo.js` chama no `vestir` com `roupa.corpo==='ela'` e muda o andar (mais quadril, pés mais juntos).
- Conferido no Jauru: parada, andando e na briga (dourado de 9 kg, de 16 a -21 graus, igual a ele). Não conferido com ela: sentada, noite, iPhone.
- Copa de palha, pantaneiro e arraial mais alta, a pedido dele.

## No jogo (28/12, aplicado no ramo `visual`)
- `integra.py` levou tudo para `web/src/`: `pescador.js` (chamadas do jogo, movimento, cadeirinha, silhueta e lanterna), `pescador-ossos.js`, `pescador-ela.js`, `pescador-tecido.js` e os `.bin` de `modelos/`. A partir daqui o código vale em `web/src/`; esta pasta guarda a escultura.
- O pescador antigo saiu (`acessorios.js`, `modelos/pescador.bin`); está no histórico do Git.
- Texturas em WebP. `jogo.js`: 6,25 MB. Por quadro no Jauru, no computador: cerca de 5% a mais, com 41 chamadas de desenho a menos.
- Conferido: mapa, briga, captura, foto, sentado, noite, silhueta, abas de Meus itens e pinturas da loja. Falta o iPhone.
- `acessorio:bigode` troca o estilo da barba; `acessorio:barba` mostra a cheia. Os estilos à venda (curta, cavanhaque) e os lenços ainda precisam da loja.
