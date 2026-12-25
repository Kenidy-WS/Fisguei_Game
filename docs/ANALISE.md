# Análise dos testes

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
