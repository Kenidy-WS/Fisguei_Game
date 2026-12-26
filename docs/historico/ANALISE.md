# Análises (histórico)

> Análise de 25/12 sobre a 0.11.0, que deu origem às ondas 6 a 11, e os testes anteriores. **Não é regra atual:** vale o que está em `PROJETO.md`, e o andamento está em `ROADMAP.md`.
>
> Mudou depois: a conta é **obrigatória**, sem visitante; o botão de apagar conta saiu da tela; o anel da briga mostra o progresso, não a tensão; soltar ou vender o peixe foi adiado.

## Análise geral para nível de estúdio (25/12, sobre a 0.11.0). APROVADA em 25/12

**Decisões do Kenidy (25/12):** tudo aprovado, inclusive modo único com Pesca assistida, ritmo mais lento, giro 360 do peixe e foto da captura. Exceções: **soltar ou vender o peixe não entra** (definir outra hora). "Encontrar no mapa" era achar os estabelecimentos; ver outros jogadores e ter amigos fica para depois do lançamento.

Base: versão 0.11.0, código lido, telas capturadas e economia simulada (60 partidas por modo, sem contar tempo em menus e caminhada; no aparelho os tempos serão maiores). Nada daqui foi implementado ainda.

## Resumo

O visual da pescaria já está perto do que você quer. O que falta para parecer jogo de estúdio está em três pontos, nesta ordem:

1. **Risco e surpresa na pesca.** Hoje todo arremesso dá peixe e, no Relaxante, nenhum escapa.
2. **Motivo para voltar.** O jogo inteiro abre em cerca de 20 minutos.
3. **Peixe como estrela.** Os 60 peixes usam a mesma silhueta, e a tela depois da captura joga fora a cena 3D.

## O que encontrei

### Dificuldade
| Fato | Medida |
|---|---|
| Arremessos que terminam em mordida | 100% |
| Relaxante, 3 minutos sem tocar na tela | O peixe continua preso |
| Álbum completo no Relaxante | Impossível: 6 lendários só aparecem no Desafio |

### Progressão
| Marco (Relaxante) | Tempo simulado |
|---|---|
| Rio Jauru e Pantanal abertos | 2 min |
| Amazônia | 9 min |
| Litoral, a última região | 20 min |
| Todas as 54 espécies possíveis | 84 min |
| Moedas para comprar tudo da loja (8.770) | cerca de 1h35 |

O jogador vê tudo no primeiro dia. Este é o maior problema para "abrir todo dia".

### Brechas e falhas
- **Relógio:** mudar a data do celular, para a frente ou para trás, renova as missões e rende 150 moedas por vez, sem limite.
- **Prêmio perdido:** missão cumprida e não recebida some à meia-noite.
- **Missões sempre iguais:** as mesmas três todo dia. A de espécie aponta para a região mais avançada, mesmo que você esteja em outra.
- **Peixe do dia** e missão de espécie costumam ser o mesmo peixe quando você está na última região aberta.
- **Moedas sem destino** depois que se compra tudo.

### Aparência
- **Peixes:** boa pintura, mas um só formato de corpo. Pirarucu, linguado, baiacu e jaú deveriam ser reconhecidos só pela silhueta.
- **Tela após a captura:** cobre a cena 3D com um véu verde e mostra um desenho plano no lugar do peixe que acabou de sair da água.
- **Loja:** varas ótimas. Iscas e roupas ainda são desenhos simples, em grade vazia.
- **Missões e perfil:** listas de aplicativo. Falta cara de jogo.
- **Ícone do app:** ainda é o provisório, não combina com o logo novo.
- **Som:** tudo é gerado por código. Trilha e efeitos gravados dão um salto grande de qualidade.

## Suas ideias: o que eu faria

| Ideia | Veredito |
|---|---|
| Peixe escapa se não fizer nada | Sim, primeira onda |
| Arremesso sem peixe | Sim, com cuidado para não irritar |
| Unificar os modos | Sim |
| Tela de captura refeita | Sim |
| Peixes em 3D nas telas | Sim |
| Brindes de 7 dias | Sim |
| Conquistas | Sim |
| Loja como estabelecimento | Sim, sem tirar o atalho |
| Avatar igual ao boneco | Sim |
| Mais roupas | Sim, junto do criador de personagem |
| Horário por servidor | Depois, com proteção desde já |
| Tela de login | Planejar agora, ligar perto do lançamento |

### Um modo só
- O risco passa a vir da **água e do peixe**, não de um botão: no raso a linha perdoa, no fundo pode arrebentar.
- Todos podem achar lendários. A recompensa cresce com o risco.
- Quem quiser sossego liga **Pesca assistida** nos Ajustes: linha mais resistente e mais tempo para fisgar, sem perder conteúdo.
- A abertura fica só com o botão Pescar.

### Peixe que escapa
- Linha frouxa por cerca de 3 segundos: aviso na tela e vibração ("Está soltando!").
- Mais 2 segundos sem reagir: ele escapa.
- Peixe comum dá mais tempo, raro dá menos. A ajuda após fugas seguidas continua.

### Arremesso sem peixe
Proposta para cada arremesso comum:

| Resultado | Chance inicial |
|---|---|
| Mordida | 75% |
| Achado (garrafa, bota, baú pequeno, peça de coleção) | 10% |
| Roubou a isca ou não quis | 15% |

Para não ficar chato:
- O resultado vazio aparece em até 5 segundos, e um toque já lança de novo.
- Nunca dois vazios seguidos.
- Lançar perto da **sombra de um peixe** ou no cardume garante a mordida. O vazio vira incentivo para mirar.
- Vazio não gasta a isca comprada. Só "roubou a isca" gasta.

### Loja no mapa
Faz sentido se tiver motivo próprio; se só abrir a mesma tela, é redundante. Eu faria assim:
- Um prédio perto do trapiche. Tocar nele leva o boneco até a porta e abre a loja.
- O botão Loja continua como atalho, para ninguém ser obrigado a andar.
- Só no balcão: **oferta do dia** e **item daquela região**.
- Um minimapa simples mostra loja, cardume e você.

Entendi "ser encontrado no mapa" como achar os lugares no mapa. Se era ver **outros jogadores**, isso exige servidor e fica para depois do lançamento.

### Tela depois da captura
- Continua na cena 3D, com o pescador segurando o peixe. Nada de véu.
- Uma ficha de papel, como página de diário, sobe da parte de baixo com nome, peso, tamanho e carimbo de raridade.
- Carimbo de "Novo" ou "Recorde" batendo na página, com som.
- Raro ganha luz e água; lendário ganha entrada própria.

### Peixes
- Cerca de 10 formatos de corpo (comprido, alto, bagre, chato, bico, redondo etc.) no lugar de um.
- Modelo 3D girando com o dedo na ficha do álbum. Na grade, foto tirada do próprio modelo, como já fiz com as varas.
- Tamanhos: pequeno, bom e troféu, com moldura no álbum.

### Brindes dos 7 dias
Valores pequenos, porque hoje se ganham cerca de 90 moedas por minuto jogando. Rever depois do ajuste da economia.

| Dia | Brinde |
|---|---|
| 1 | 50 moedas |
| 2 | 3 iscas de massa |
| 3 | 100 moedas |
| 4 | Boia exclusiva |
| 5 | 2 iscas especiais |
| 6 | 150 moedas |
| 7 | Chapéu exclusivo |

- Perdeu o dia, perdeu **aquele** brinde. O calendário segue no dia seguinte, sem voltar ao início.
- Depois da primeira semana, um carimbo semanal menor: pescar em 5 dias rende um prêmio.

### Horários
- **Agora:** relógio do celular com trava. O jogo guarda a última data vista; se ela voltar, nada renova. Adiantar o relógio consome os dias adiantados.
- **Depois:** hora do servidor, junto com a conta.
- Deixo a hora saindo de um único lugar no código, para a troca ser simples.
- Limite honesto: sem servidor, quem adianta o relógio ainda ganha algo uma vez. Sem ranking, isso só afeta o próprio jogador.

### Conquistas e missões
- Conquistas em 4 famílias: coleção, habilidade, exploração e dedicação, com três níveis cada.
- Missões sorteadas de uma lista de 20 ou mais, só para lugares abertos e peixes possíveis naquele dia.
- Prêmio cumprido fica guardado até receber.
- Uma missão semanal maior.

### Personagem e avatar
- Hoje só dá para trocar roupa. Faltam **tom de pele, cabelo, rosto e corpo feminino**. É o que mais faz a pessoa se reconhecer.
- O avatar é uma foto do próprio boneco, atualizada quando ele troca de roupa. Aparece no topo e no perfil.
- Molduras do avatar vêm de conquistas.
- Conjuntos temáticos (pantaneiro, ribeirinho, caiçara) valem mais que cores soltas.

### Login
- Primeiro acesso sempre como **visitante**. Exigir conta antes de jogar afasta gente e pode reprovar na Apple, que pede acesso livre ao que não depende de conta.
- O convite aparece depois de um tempo de jogo: "Salve seu progresso".
- Entrar com Apple primeiro. Se entrar Google, a Apple exige uma alternativa com privacidade equivalente.
- Quem cria conta precisa conseguir apagá-la dentro do app.

## O que falta e eu acrescentaria

| Mecânica | Por que vale |
|---|---|
| Tutorial jogando | Hoje a pessoa aprende por dicas soltas |
| Clima (chuva, neblina, lua cheia) que muda os peixes | Cada dia fica diferente |
| Sombra do peixe mostra o tamanho | Mirar vira decisão |
| Isca certa para cada peixe | Dá uso às moedas e ao álbum |
| Melhorar a vara favorita | Destino para moedas a longo prazo |
| Viveiro ou aquário com seus peixes | Coleção vira algo para ver |
| Eventos do calendário brasileiro (piracema, festa junina) | Identidade própria |
| Peixe lendário com história e pistas | Objetivo grande por região |
| Torneio semanal contra pescadores do jogo | Competição sem servidor |

## O que eu não faria agora
- **Multijogador, chat e ranking mundial:** exigem servidor, moderação e proteção contra trapaça.
- **Energia que acaba:** contraria o clima do jogo e a regra que já definimos.
- **Andar obrigatório até a loja:** cansa depois da terceira vez.
- **Fabricação complexa de itens:** pesa num jogo que deve ser simples.

## Ondas propostas

| Onda | Entrega | Pronto quando |
|---|---|---|
| 6. Pesca com risco | Modo único, peixe que escapa, arremesso vazio e achados, sombras com tamanho, tutorial | Perder um peixe dá vontade de tentar de novo |
| 7. O peixe é a estrela | Formatos de corpo, tela de captura, álbum 3D, tamanhos | Dá orgulho mostrar a captura |
| 8. Voltar amanhã | Economia mais lenta, trava do relógio, missões, conquistas, brindes | Há algo novo em cada um dos 7 primeiros dias |
| 9. Vila e personagem | Loja no mapa, minimapa, criador de personagem, avatar, roupas, telas refeitas | O boneco parece seu |
| 10. Mundo vivo | Clima, eventos, viveiro, melhoria de vara, trilha sonora | Dois dias seguidos são diferentes |
| 11. Conta e lançamento | Visitante e login, nuvem, hora do servidor, ícone, loja da Apple | Aprovado pela Apple |

A economia entra junto da onda 8 porque depende da nova chance de mordida, definida na onda 6. Quem já está testando pode precisar recomeçar o progresso nesse momento.

## Decisões suas
1. Unificar os modos, com Pesca assistida nos Ajustes?
2. Ritmo: primeira região completa em uns 2 dias e Litoral em 2 a 3 semanas, jogando 15 minutos por dia?
4. "Ser encontrado no mapa" era achar lugares ou ver outros jogadores?

## Análise dos testes

## Teste da 0.7.0 (24/12), resolvido na 0.8.0
| Ponto | Causa | O que mudou |
|---|---|---|
| Ações pulam | Câmera arrancava e painéis sumiam de uma vez | Câmera acelera e freia; painéis e pose do pescador com transição |
| Piscada na fisgada | Material do peixe era compilado em toda fisgada, junto com a troca de painéis | Peixe preparado na espera; salto 0,4 s depois |
| "Explosão" na captura | Câmera 3x mais perto em 0,6 s, 34 gotas, tremor | Retirada de 1,6 s, cena de 4 s, 9 gotas menores, sem tremor |
| Câmera longe | Zoom inicial 1, refeito a cada arremesso | Começa em 0,8 e respeita o zoom do jogador |
| Sobreposição | Medidas fixas no CSS | Dica, opções e botão com espaço próprio (conferido em 375, 393 e 430 px) |
| Bordas do mapa | Vista passava do terreno | Vista limitada ao terreno (`conterVista`) |
| Som ao minimizar | Áudio não era suspenso | Som e partida param fora da tela (`fisgueiPausa`, `pausarSom`) |
| Cartão no canto | Peixe do dia fixo na tela | Foi para Missões |

## Pedidos de 24/12 à noite
| Pedido | Estado |
|---|---|
| Parecia app; menu em barra; ícones com cara de IA | 0.9.0: placas de madeira com marca a fogo, letras sobre a cena, sem barra |
| Tocar no rio e lançar ali; alcance curto | 0.9.0: cai no ponto tocado, até 15 unidades, parando na primeira terra do caminho |
| Briga confusa e sem harmonia | 0.9.0: um medidor (anel do botão), distância em metros, puxões em cadência e em curva; o peixe corre rio adentro e leva linha |
| Loja, mapa, álbum, fontes e tamanhos | 0.9.0: refeitos |
| Personagem e cenário com mais detalhe | Onda 5. Blender (`pip install bpy`) disponível no ambiente do Claude; modelagem ainda não testada |
| Andar e pescar em outros pontos | Onda 6; depende do personagem novo com animação de andar |

## Teste da 0.9.0 (24/12, 23h): "melhorou bastante a jogabilidade"
| Ponto | Causa | 0.9.1 |
|---|---|---|
| Toque em sequência não funciona | "Dar toque" rápido atrasava a mordida (22 s no registro); tocar na água durante a espera não fazia nada | Cada toque vale; tocar em outro ponto lança de novo, mesmo em voo |
| Arremesso pouco fluido | Movimento em linha reta | Curvas para vara e boia |
| Arrastar o mapa rápido demais | Chão andava 1,6x o dedo | Acompanha o dedo |
| Vibração não funciona | Não confirmada. Suspeita: motor preso à sessão de áudio, que o iOS interrompe | Motor próprio, três tipos nos Ajustes e resultado no registro |
| Peixe perdido ao voltar ao app | Mordida logo na volta | 2 s de respiro |

## Equilíbrio da briga (simulação, reação de 0,3 s, vara de bambu)
| Raridade | Relaxante | Desafio |
|---|---|---|
| Comum | 8 s | 8 s |
| Incomum | 11 s | 13 s |
| Raro | 19 s | 22 s |
| Lendário | não aparece | 22 s (71% de captura) |

No Desafio, segurar sem parar sempre perde.
