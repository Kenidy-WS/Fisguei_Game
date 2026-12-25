# Teste da 0.7.0: pontos para o próximo chat

Teste no iPhone em 24/12, 21h. Retorno geral: "funcionou bem". Nada abaixo foi alterado.

**Antes de mexer:** analisar, propor o plano e combinar com o Kenidy.

## O que o Kenidy apontou
| # | Ponto | Como deve ficar |
|---|---|---|
| 1 | Ações rápidas demais, "pulam" na tela | Ritmo mais calmo, com transições |
| 2 | Tela dá uma piscada na fisgada | Passagem suave para a briga |
| 3 | "Explosão" na captura, imediata, assusta | Retirada do peixe gradual e agradável |
| 4 | Câmera começa longe | Começar mais perto, mantendo o zoom (que funciona bem) |
| 5 | Botões sobrepostos e mal posicionados | Reorganizar. Ele vai mandar um print: pedir antes de mexer |

## Pistas no código (hipóteses, ainda não confirmadas no aparelho)
1. **Ritmo** (`main.js`): a câmera segue o alvo com `1 - exp(-dt * 4)`; arremesso dura 1,05 s; retirada, 0,8 s de arco e 2,8 s no total; painéis trocam sem transição de saída (`ui.js`, `mostrar`).
2. **Piscada na fisgada:** no mesmo instante somem o topo e o "!", entra o painel da briga, a câmera aproxima (`fase === 'briga' || 'fisgada'`), o peixe salta e há respingo.
3. **Explosão na captura** (`main.js`, fim da briga): `fx.respingo(origem, 34, 1.7)`, `fx.onda(origem, 2)`, `tremor = 0.3`, vibração forte e corte rápido para o close. As partículas aparecem como bolas brancas grandes no close.
4. **Câmera** (`main.js`, `ajustar`): distância `max(7 / (tan * aspect), 13 / tan)`; zoom de 0,55 a 1,35. `enquadrar()` volta o zoom para 1 a cada arremesso, o que desfaz o zoom do jogador e pode causar salto.
5. **Sobreposição** (`estilo.css`): pelas medidas do CSS, a dica `#aviso` (base + 196 px) invade a faixa de modos e iscas (`#opcoes`) e, na espera, o botão "Recolher a linha".

## A decidir no próximo chat
- Usar o Opus para analisar e planejar (e o Sonnet para executar) ou seguir com um só.
