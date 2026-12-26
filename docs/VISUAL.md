# Visual do jogo

**Frente do Chat Visual (design).** Aberta em 25/12/2026. Assina os commits com `[Visual]`.

## Três chats, quem mexe em quê
| Chat | Ramo | Cuida de |
|---|---|---|
| Jogo | `main` | mecânicas, telas, regras, versão e TestFlight |
| Nuvem | `nuvem` | servidor e login (`NUVEM.md`) |
| Visual | `visual` | luz, água, materiais, cenário, peixes, pescador e marca |

**Arquivos do Chat Visual:** `mundo.js`, `peixe3d.js`, `pescador.js`, `animais.js`, `vila.js`, `efeitos.js`, `varas3d.js`, **`visual.css`** (luz sobre a cena e desenho das telas de entrada e conta), `arte/` e este arquivo. Nos arquivos divididos, só estes trechos:
- `main.js`: criação do `renderer`, luzes, `aplicarLuz()` e as chamadas a `mundo.luz` e `mundo.polarizado`.
- `telas-conta.js`: a aparência. O fluxo e o contrato com a nuvem são do Chat Jogo.

**Precisa mexer num desses?** Pode, se for urgente: anote em Recados, para não se perder na junção. Quem sobe o número da versão é quem envia ao TestFlight.

## Direção (decisão do Kenidy, 25/12)
- Desenho bonito, **não realismo**, inclusive no pescador e nos peixes. Colorido e aconchegante.
- Beleza vem de luz, água e material, não de mais peças. Peça nova só se fizer falta.
- **Nada é montado durante a pesca:** objeto, material ou textura novos entram em `prepararTudo()` (`main.js`). Criar no meio do jogo era a causa das quedas de fluidez (0.19.0).
- Ferramentas externas só grátis e com licença que permita vender o jogo.

## Ondas
| Onda | Entrega | Situação |
|---|---|---|
| 1 | Luz, água e cenário mais leve | na 0.16.0 |
| 2 | Peixe e captura: brilho molhado, água pingando | na 0.16.0 |
| 3 | Vegetação, chão e fundo | na 0.16.0 |
| 4 | Noite, clima e vida | na 0.16.0 |
| 5 | Pescador refeito | na 0.16.0 |
| 6 | Telas de entrada e conta | na 0.16.0; no ar desde a 0.18.0, textos e Ajustes revistos na 0.19.0 |

No ar desde a 0.16.0. Falta em todas: a aprovação dele e a medida de fluidez no iPhone.

## O que mudou
### Onda 1 (25/12, 0.16.0)
- **Luz** (`aplicarLuz`): sol mais forte que a luz geral, cores próprias de dia, tarde e noite, `NeutralToneMapping`.
- **Água** (`materialAgua`): reflexo do céu, brilho do sol ou da lua, fundo claro no raso, espuma irregular. Cores do céu por período em `CEU_AGUA`. Com chuva ou neblina o brilho cai.
- **Óculos polarizado** agora tira o reflexo da água, como o de verdade (`mundo.polarizado`).
- **Cenário:** pé dos objetos mais escuro, contraluz nas bordas, chão com manchas de tom.
- **Litoral:** sumiu a faixa azul dura no horizonte.
- **Desempenho:** ruído lido de uma textura (`mapaRuido`) em vez de calculado por ponto; mata distante e folhas soltas quase sem sombra. Quem faz sombra caiu de 680 para 414 mil triângulos (Lago) e de 678 para 356 mil (Amazônia).
- **Correção:** o mapa era montado duas vezes ao abrir o jogo; `mundo.regiao` agora não refaz o que já está montado.
- **Testado no navegador:** cinco regiões, dia, tarde e noite, troca de região, captura e telas. **Falta:** festas e quadros por segundo no iPhone.

### Ondas 2 a 5 (25/12, 0.16.0)
- **Peixe** (`peixe3d.js`): escamas mais suaves, olhos maiores, borda molhada com leve furta-cor; pinga ao sair da água (`fx.pinga`).
- **Cenário** (`mundo.js`): folhas em pinceladas que balançam (`vento`), tufos de capim, três camadas de morros, céu com nuvens, lua e estrelas desenhadas, `bruma` que clareia o que está longe.
- **Noite e vida** (`efeitos.js`): lampião aceso com reflexo na água, vaga-lumes à noite e pólen de dia (`criarAr`).
- **Pescador** (`arte/pescador.py`, `pescador.js`): cabeça e olhos maiores, sorriso, cabelo em mechas, contraluz na borda. Feito com o processo de escultura que já existia; Blender e Tripo não foram usados.
- **Custo:** com menos triângulos, mas cada ponto da tela faz mais conta. No desenhista por software, a 0.16.0 saiu uns 20% mais pesada por quadro que a 0.15.0. Se o iPhone passar de 21 ms por quadro, a nitidez baixa sozinha (`NITIDEZ`). Se não bastar, cortar primeiro as pinceladas de `folha` e as do chão.

### Onda 6: telas de entrada e conta (25/12, 0.16.0)
- **Entrada:** cartão de papel igual ao da capa, sem escurecer o rio; o botão tocado vira "Entrando..." com a boia.
- **E-mail, código e nome:** folha solta logo abaixo da marca, para caber acima do teclado; seis casas para o código (um campo só por baixo, para o iPhone preencher sozinho); retrato ao lado do nome.
- **Conta:** retrato, nível, peixes e selo; símbolos da Apple, do Google e do e-mail; botões Ligar e Ligada. Sair com desenho e o que se perde (o botão de apagar saiu na 0.19.0).
- **Testado** com `conta-falsa.js` em 393x852 e 375x667. **Falta:** teclado de verdade no iPhone.

### Testado na 0.16.0 (navegador)
Cinco regiões, dia, tarde, noite e chuva, quatro festas, lançar, fisgar e brigar, captura, foto, loja, brindes e as telas de conta, sem erros. **Não testado:** iPhone, as outras cinco festas, todas as roupas.

### Cor trocável por peça lisa: estudo (25/12, noite, ramo `visual`, fora da loja)
**Conclusão: dá para fazer, sem modelar nada.** A camisa, o colete e a calça lisos já guardam a própria cor no salvamento (`camisa: '#2f7d8c'`), então aceitam qualquer tinta hoje.
- **Código novo:** bota, lenço e mochila tinham cor fixa. `vestir()` agora lê `corBota` e `corAcessorio`; sem esses campos, fica como antes.
- **Base pronta em `roupas.js`:** `TINTAS` (16 cores), `campoDaTinta()` (que campo pintar, ou nulo se a peça não aceita) e `tintasDe()` (o que o jogador já tem). Nada disso aparece na loja ainda.
- **Aceitam tinta:** chapéu (7 modelos), camisa lisa, colete, calça, bota, lenço, mochila. **Não aceitam:** chapéu de festa, óculos, colar, remo, barba.
- **Compra (sugestão, falta decidir):** uma tinta vale para todas as peças, gravada como `tinta:#cor` em `guardaRoupa`, que a nuvem já junta sem regra nova. Quem já comprou uma cor de peça ganha essa tinta. Preço a definir na economia.
- **Estampa:** o desenho aceita duas cores livres (`#cor|xadrez|#cor`). Fica para uma etapa seguinte.
- **Combinações de camisa, colete e calça lisos:** de 294 para 4.096.
- **Cuidado:** com o boné Areia, o peixe bordado some, porque é da mesma cor (já acontece hoje).
- **Fluidez:** trocar tinta não cria programa novo na placa de vídeo (28 antes e depois). Lenço e mochila criam material ao vestir, como já faziam, fora da pesca.
- **Testado:** 15 combinações, dia, no navegador. **Não testado:** iPhone, noite.

## Recados
- **Para os Chats Jogo e Nuvem (25/12):** o ramo `visual` entrou no `main` na 0.16.0. Tragam o `main` antes de continuar. Em `telas-conta.js` só mudou a aparência: o contrato da seção 4 de `NUVEM.md` é o mesmo.
- Recados novos ficam na seção 9 de `NUVEM.md`.
