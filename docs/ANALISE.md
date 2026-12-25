# Análise dos testes

## Teste da 0.7.0 (24/12), resolvido na 0.8.0 (falta validar no iPhone)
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

## Pedidos novos (24/12), a combinar
| Pedido | Causa confirmada |
|---|---|
| Parece app, não jogo; menu em barra; ícones ruins | Interface em cartões e barra, ícones de traço |
| Tocar num ponto do rio e lançar ali | Hoje o toque só escolhe a direção; a força decide a distância |
| Alcance curto | `mira()` limita a 9 unidades; no Lago há água até 13 à frente |
| Andar e pescar em outros pontos | Cada região tem um só trapiche (`doca`) e o pescador não anda |
| Gráfico geométrico, personagem sem detalhe | Tudo é montado por código com esferas, cilindros e caixas |
| Barras da briga imediatas e confusas | Duas barras, texto e ordem de arrastar aparecem juntos e já em movimento; o puxão enche a tensão em cerca de 1 s |
| Refazer loja, mapas, fontes e tamanhos | Mesma interface em cartões |

Tela inicial e mapa (`propostas/visual-2.jpg`): direção aprovada pelo Kenidy em 24/12. Os ícones chapados destoavam e foram refeitos em 3D com a luz do jogo (código em `propostas/icones3d.js`); falta o ok nesses ícones.

## Ideia técnica para o visual
Modelar personagem e cenário no Blender (`pip install bpy` baixa no ambiente do Claude; modelagem ainda não testada), exportar em glTF e carregar no Three.js.
