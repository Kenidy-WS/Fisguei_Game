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

### Cor trocável por peça de roupa: em pausa
Decisão do Kenidy em 25/12: por enquanto, as roupas têm cor fixa. Talvez, mais tarde, só a cor de acessório. O estudo funcionou e saiu do código; está guardado no commit `23108ea`, caso ele retome.

### Ícone, marca e céu (26/12, ramo `visual`, pronto para juntar)
- **Ícone `iscas`:** anzol com linha, escolhido por ele. Penas, pote e caixa ficaram de fora.
- **Marca:** o slogan passou de 50% para 73% da largura do nome (`logo.svg`, agora `780x422`). Vale na abertura e na foto da captura.
- **Tarde:** sol no horizonte e caminho de luz na água; a água deixou de ficar cor de areia (`CEU_AGUA`, `poente`). A emenda das nuvens foi para trás da câmera.
- **Foto da captura:** corrigido o defeito da 0.20.0 (`let tam` escondia a função `tam()` em `fotografar`).
- **Testado no navegador:** abertura, pesca no Jauru, foto. **Não testado:** iPhone.

### Telas de carregamento e início: protótipo, espera a escolha dele (26/12)
Pedido dele: sem cartão de perfil, com identidade rústica, slogan maior. O início usa a cena do próprio jogo ao pôr do sol, com a placa de madeira "Pescar".
- **Direção dele (26/12, 01:47):** as duas telas na mesma linhagem. O carregamento é uma arte fixa de pôr do sol; o início é a cena ao vivo, no mapa e na hora do jogo; "Pescar" leva a câmera direto para o mapa.
- **Arte do carregamento:** curva do rio no Jauru, sol, ipês, pássaros, proa da canoa e um dourado saltando. Barra de corda com a boia e uma frase curta de pesca.
- **Início:** dissolve da arte para a cena, com o horizonte na mesma altura. Placa "Pescar" em 3D (`placa.js`), letras de borda limpa. Um ângulo de câmera por região e corte de perto em 5,45, para nada cobrir a placa: tabela em `filma.py`.
- **Recusado:** carregamento debaixo d'água (destoava do início), faixa de água embaixo, placa desenhada por cima, saudação, botão de som.
- **3ª rodada no protótipo:** Lago de dia, Jauru à tarde e Pantanal à noite. Espera a aprovação dele.
- As estrelas da noite deixaram de sair achatadas (`mundo.js`, no ramo `visual`).
- Fontes em `arte/telas/` (cenas, filmagem e página). Os caminhos são os do ambiente do Chat Visual.
- **No jogo:** o carregamento seria um vídeo curto (0,3 a 1,4 MB), que segue liso enquanto o jogo monta; o início seria a cena ao vivo. **Não ligado no jogo ainda.**

## Recados
- **Para os Chats Jogo e Nuvem (25/12):** o ramo `visual` entrou no `main` na 0.16.0. Tragam o `main` antes de continuar. Em `telas-conta.js` só mudou a aparência: o contrato da seção 4 de `NUVEM.md` é o mesmo.
- Recados novos ficam na seção 9 de `NUVEM.md`.
