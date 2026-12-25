# Ondas até o lançamento

Plano aprovado pelo Kenidy em 25/12. Detalhe em `ANALISE.md`. Uma onda só fecha quando ele validar no iPhone.

| Onda | Entrega | Pronto quando |
|---|---|---|
| 1 a 5 ✅ | Base, jogo jogável, sensação, cara de jogo, mapa vivo, remodelagem (0.11.0; validar no iPhone) | Validado no iPhone |
| 6 Pesca com risco (0.12.0, validar) | Modo único e Pesca assistida, peixe que escapa, arremesso vazio e achados, sombras com tamanho, tutorial | Perder um peixe dá vontade de tentar de novo |
| 7 O peixe é a estrela | Cerca de 10 formatos de corpo, tela de captura com giro 360 e foto, álbum 3D, tamanhos | Dá orgulho mostrar a captura |
| 8 Voltar amanhã | Economia mais lenta, **evolução da tralha** (equipamentos além da vara), trava do relógio, missões, conquistas, brindes de 7 dias | Algo novo em cada um dos 7 primeiros dias |
| 9 Vila e personagem | Loja no mapa, **um mapa principal maior**, minimapa, criador de personagem, avatar, roupas, telas refeitas | O boneco parece seu |
| 10 Mundo vivo | Clima, eventos, viveiro, melhoria de vara, trilha sonora | Dois dias seguidos são diferentes |
| 11 Conta e lançamento | Visitante e login, nuvem, hora do servidor, monetização, ícone, loja da Apple | Aprovado pela Apple |
| Depois | Amigos, álbum dos amigos, **pescar em dupla**, outros jogadores no mapa | A definir |

## O que cada onda já deixa preparado
Pedido do Kenidy (25/12): o que for produzido deve servir para as ideias seguintes.
- **Evolução da tralha:** atributos ficam em tabela (`regras.js`), nunca espalhados na briga. Proposta de peças: vara, molinete, linha, anzol, boia, caixa de iscas, chapéu ou colete. Cada peça mexe em um atributo só: resistência, recolhimento, tempo de fisgada, alcance, iscas que carrega, chance de raro. Começo: bambu e tralha básica.
- **Mapa principal maior:** o tamanho andável hoje é fixo (`CHAO`, `ANDAVEL` em `main.js`; `P, X0, Z0, NX, NZ` em `caminho.js`; `larg, comp` em `mundo.js`). Ao criar o mapa grande, passar isso para dentro de cada mapa em `mapas.js`.
- **Dupla e amigos:** pescador, vara, linha e peixe já são objetos criados por função (`criarPescador`, `criarVara`, `criarPeixe3D`), então dá para ter dois na cena. Ao mexer na partida, evitar novas variáveis globais do jogador e guardar o progresso num formato que possa ir para a nuvem.
- **Ranking por peso:** ao refazer o álbum (onda 7), guardar os maiores de cada espécie com data e lugar, não só o recorde.
