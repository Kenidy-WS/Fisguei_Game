# Visual do jogo

**Frente do Chat Visual (design).** Aberta em 25/12/2026. Assina os commits com `[Visual]`.

## Três chats, quem mexe em quê
| Chat | Ramo | Cuida de |
|---|---|---|
| Jogo | `main` | mecânicas, telas, regras, versão e TestFlight |
| Nuvem | `nuvem` | servidor e login (`NUVEM.md`) |
| Visual | `visual` | luz, água, materiais, cenário, peixes, pescador e marca |

**Arquivos do Chat Visual:** `mundo.js`, `peixe3d.js`, `pescador.js`, `animais.js`, `vila.js`, `efeitos.js`, `varas3d.js`, `arte/` e este arquivo. Nos arquivos divididos, só estes trechos:
- `main.js`: criação do `renderer`, luzes, `aplicarLuz()` e as chamadas a `mundo.luz` e `mundo.polarizado`.
- `estilo.css`: a regra `body::before` no fim (luz e bordas escuras sobre a cena).

**Precisa mexer num desses?** Pode, se for urgente: anote em Recados, para não se perder na junção. **Combinado com o Kenidy (25/12):** a 0.15.0 é a versão estável de volta (`estavel-0.15.0`). O Chat Visual faz as ondas 1 a 5 no ramo `visual`, junta ao `main` ele mesmo e envia tudo **numa versão só, a 0.16.0**. Quem precisar lançar antes usa 0.15.x.

## Direção (decisão do Kenidy, 25/12)
- Desenho bonito, **não realismo**, inclusive no pescador e nos peixes. Colorido e aconchegante.
- Beleza vem de luz, água e material, não de mais peças. Peça nova só se fizer falta.
- Ferramentas externas só grátis e com licença que permita vender o jogo.

## Ondas
| Onda | Entrega | Situação |
|---|---|---|
| 1 | Luz, água e cenário mais leve | aprovada por imagem; falta medir no iPhone |
| 2 | Peixe e captura: brilho molhado, cena de troféu | a fazer |
| 3 | Vegetação, chão e fundo | a fazer |
| 4 | Noite, clima e vida | a fazer |
| 5 | Pescador refeito no Blender | a fazer, com amostra antes |

## O que mudou
### Onda 1 (25/12, ramo `visual`)
- **Luz** (`aplicarLuz`): sol mais forte que a luz geral, cores próprias de dia, tarde e noite, `NeutralToneMapping`.
- **Água** (`materialAgua`): reflexo do céu, brilho do sol ou da lua, fundo claro no raso, espuma irregular. Cores do céu por período em `CEU_AGUA`. Com chuva ou neblina o brilho cai.
- **Óculos polarizado** agora tira o reflexo da água, como o de verdade (`mundo.polarizado`).
- **Cenário:** pé dos objetos mais escuro, contraluz nas bordas, chão com manchas de tom.
- **Litoral:** sumiu a faixa azul dura no horizonte.
- **Desempenho:** ruído lido de uma textura (`mapaRuido`) em vez de calculado por ponto; mata distante e folhas soltas quase sem sombra. Quem faz sombra caiu de 680 para 414 mil triângulos (Lago) e de 678 para 356 mil (Amazônia).
- **Correção:** o mapa era montado duas vezes ao abrir o jogo; `mundo.regiao` agora não refaz o que já está montado.
- **Testado no navegador:** cinco regiões, dia, tarde e noite, troca de região, captura e telas. **Falta:** festas e quadros por segundo no iPhone.

## Recados
- **Para os Chats Jogo e Nuvem (25/12):** onda 1 aprovada por ele. **Não juntem o ramo `visual`:** eu junto quando as cinco ondas estiverem prontas, trazendo o `main` da hora. O número 0.16.0 está reservado para o visual.
