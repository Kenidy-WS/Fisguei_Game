# Caderno de ideias do Kenidy

Tudo o que ele pede entra aqui na hora, com data. **Aqui fica só o que está em aberto:** feito vai para `historico/IDEIAS-feitas.md`, e o que falta validar no iPhone fica em `TESTES.md`.

## Em aberto
A ordem de fazer está em `ROADMAP.md`.

| Data | Ideia | Quando |
|---|---|---|
| 28/12 (pendente) | Juntar tudo numa versão para o beta externo | 0.28.2 pronta; falta ele mandar ao beta |
| 28/12 | Segundo rosto da pescadora (boca 3, que ele também gostou) | ideia para a personalização; `BOCA=2` em `arte/pescador-novo/` |
| 28/12 | Aceno e comemoração com o punho: retirados a pedido dele | ideia futura; `arte/pescador-novo/gestos-guardados.js` |
| 28/12 | Outros tipos de artificial (meia-água, jig, colher, hélice) | ideia para depois |
| 28/12 | Linha e iscas atravessando objetos: devem contornar; se não der (ex.: pontes), recolher (hoje já é assim) ou outra sugestão | ajuste; ele pediu análise |
| 28/12 | Lanterna do pescador muito fraca à noite (`pescador.js`, `lanterna`) | ajuste |
| 28/12 | Faltam pontos de iluminação nos mapas à noite (rancho e outros pontos também) | ajuste |
| 28/12 | Opção "Iluminação" diz que segue o celular, mas hoje usa o servidor: remover a opção e manter a mesma para todos (`ui.js`, `relogio.js`) | ajuste; verificar antes |
| 28/12 | Texto do botão "Tema das festas" a melhorar (`ui.js`) | ajuste |
| 28/12 | Tema de ano novo: fogos exagerados, piscam o tempo todo e são o único enfeite. Opções: repensar, reduzir, mostrar só ao entrar no jogo, ou remover (`festas.js`) | a decidir com ele |
| 28/12 | Peixe corre rápido demais: ir um pouco mais devagar, sem perder distância (`main.js`, `corrida`) | ajuste da briga |
| 28/12 | Peixe salta demais; alguns saltam muito alto e engasgam. Ver se é todo peixe ou só alguns (`peixes.js`, briga) | ajuste da briga; não é prioridade |
| 28/12 | Linha que sai da vara após a mordida fica reta para baixo e depois faz curva, e essa parte segue. Revisar | baixa prioridade, ele pediu |
| 28/12 | Diário, aba Semana: aparece o texto "Semana&lt;i&gt;1&lt;/i&gt;" em vez do título (erro na escrita) | bug |
| 28/12 | Meus itens: abas (Roupas, Chapéus, Barbas, Acessórios) passam por baixo da placa do título e o X cobre a aba | bug |
| 28/12 | Barra de carregamento: afinar o traço da borda | ajuste |
| 28/12 | Cadeira bugou: colocada num ponto de um mapa, ao trocar de mapa continuou ativa e apareceu no meio do rio do novo mapa | bug |
| 28/12 | Personagem flutuando na beira da ponte; recolher de uma vez com toque difícil, compete com o lançamento | bug |
| 28/12 | Jogo engasga de leve ao voltar do segundo plano (`main.js`, `visibilitychange`) | bug |
| 27/12 | Compras dentro do jogo, com validação no servidor | a desenvolver; `ROADMAP.md` §7 |
| 26/12 | Barco para pescar embarcado | adiado por ele |
| 25/12 | Som de moeda melhor | recusou as amostras; só entra com aprovação |
| 25/12 | Liberar itens por presente | falta provar um |
| 25/12 | Painel de administração e festas pelo servidor | depois do lançamento |
| 25/12 | Ver outros jogadores no mapa; pescar em dupla | depois do lançamento |
| 25/12 | Mais varas, skins e estabelecimentos | melhoria |
| 25/12 | Soltar ou vender o peixe | adiada |
| 25/12 | Outros nomes e busca no INPI (marca deixada para depois) | antes da loja |
| 25/12 | Fechar o repositório quando houver menos versões por dia (LICENSE e TERCEIROS.md feitos em 28/12) | antes da loja |
| 24/12 | Monetização leve (`PROJETO.md`) | antes da loja |

### Ideias para discutir depois (não fazer agora)
- Torneios multiplayer: inscrição paga com moeda do jogo; tempo limitado; vence o maior peixe de uma região; limite de participantes.
- Torneios do jogo e torneios criados por jogadores (públicos ou privados, com código ou link), com nome e critérios de vitória que dá para ligar e desligar.
- Segunda moeda mais rara (diamante), possivelmente paga, para inscrever e criar torneios.
- Loja com dinheiro real: baús de diamantes em várias quantidades e pacotes (vara, carretilha, isca), com ofertas semanais. Decidir se usa a moeda atual ou uma nova.

## Sugestões do Chat Jogo, à espera dele
- Opção de 30 quadros por segundo, para economizar bateria, se ainda esquentar.
- Variações de cor dos peixes, além do dourado.
- Vibração própria para cada truque da briga.
