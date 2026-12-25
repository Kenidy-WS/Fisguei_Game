# Ondas até o lançamento

Plano aprovado pelo Kenidy em 25/12. Detalhe em `ANALISE.md`. Uma onda só fecha quando ele validar no iPhone.

| Onda | Entrega | Pronto quando |
|---|---|---|
| 1 a 5 ✅ | Base, jogo jogável, sensação, cara de jogo, mapa vivo, remodelagem (0.11.0; validar no iPhone) | Validado no iPhone |
| 6 Pesca com risco (0.12.0, validar) | Modo único e Pesca assistida, peixe que escapa, arremesso vazio e achados, sombras com tamanho, tutorial | Perder um peixe dá vontade de tentar de novo |
| 7 O peixe é a estrela (0.13.0, validar) | 16 formatos de corpo, captura na cena com giro 360, pinça e foto, álbum e ficha em 3D, porte e maiores de cada espécie | Dá orgulho mostrar a captura |
| 8 Voltar amanhã (0.13.0, validar) | Economia refeita, 5 peças de tralha com 5 graus, relógio que não volta, 23 missões, semanal, torneio, 22 conquistas, brindes de 7 dias | Algo novo em cada um dos 7 primeiros dias |
| 9 Vila e personagem (0.13.0, validar) | Armazém no mapa, Lago maior, mapinha, criador de personagem, retrato com moldura, conjuntos de roupa, telas refeitas | O boneco parece seu |
| 10 Mundo vivo (0.13.0, validar) | Chuva, neblina, lua cheia, eventos semanais e festas, viveiro, lendas, trilha por região | Dois dias seguidos são diferentes |
| Ajustes do teste (0.14.0, validar) | Fluidez, mapinha, captura, personagem, peixes, festas, polarizado, cadeirinha, telas condensadas, textos, marcas e ícones | Ele aprovar no iPhone |
| Mira e telas de entrada (0.15.0, validar; telas escondidas até a nuvem) | Arrastar na água mira; telas de login e conta (`telas-conta.js`) | Ele aprovar no iPhone |
| Gráficos (0.16.0, validar; `VISUAL.md`) | Luz e água; peixe; vegetação e fundo; noite e clima; pescador; telas de entrada e conta | Bonito sem perder fluidez no iPhone |
| Briga com personalidade (0.17.0, validar) | Truques por espécie, lendários em três etapas | Reconhecer o peixe pela briga |
| 11 Conta e lançamento (etapas 11A a 11D em `NUVEM.md`) | Login obrigatório, nuvem, jogo sem internet, hora do servidor, monetização, ícone, loja da Apple | Aprovado pela Apple |
| Depois | Amigos, álbum dos amigos, **pescar em dupla**, outros jogadores no mapa | A definir |

## O que cada onda já deixa preparado
Pedido do Kenidy (25/12): o que for produzido deve servir para as ideias seguintes.
- **Conta e nuvem:** todo o progresso é um objeto só (`estado`, em `sistema.js`), pronto para subir inteiro. A hora vem só de `relogio.js`: trocar pela do servidor é mexer num arquivo.
- **Dupla e amigos:** pescador, vara, linha e peixe são criados por função, então cabem dois na cena. O torneio já separa placar e rivais (`torneio` em `regras.js`): rival de verdade entra no lugar dos do jogo.
- **Mapas maiores:** o tamanho é de cada mapa (`ext` em `mapas.js`). Para crescer outro, mudar `ext`, o desenho da água, pontes e decks.
- **Outros prédios:** `vila.js` ergue o armazém a partir de uma posição; oficina e roupeiro podem seguir o mesmo caminho.
