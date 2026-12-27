# Visual do jogo

**Frente do Chat Visual (design).** Aberta em 25/12/2026. Assina os commits com `[Visual]`.

## Três chats, quem mexe em quê
| Chat | Ramo | Cuida de |
|---|---|---|
| Jogo | `main` | mecânicas, telas, regras, versão e TestFlight |
| Nuvem | `nuvem` | servidor e login (`NUVEM.md`) |
| Visual | `visual` | luz, água, materiais, cenário, peixes, pescador e marca |

**Arquivos do Chat Visual:** `mundo.js`, `peixe3d.js`, `pescador.js`, `animais.js`, `vila.js`, `efeitos.js`, `varas3d.js`, `placa.js`, `recados.js`, `acessorios.js`, `molduras.js`, `icones.js`, `logo.svg`, `visual.css`, `img/abertura.*`, `arte/` (menos `musica`), `ferramentas/visual/` e este arquivo. Nos arquivos divididos, só estes trechos:
- `main.js`: criação do `renderer`, luzes, `aplicarLuz()`, câmera do início (`VISTA_CAPA`), posição do peixe e da linha (`porPeixe`, `tralha.js`) e `cenaNaTela()`.
- `ui.js` e `index.html`: `#abertura`, `capa()`, `pronto()` e a aparência dos recados. A regra de quantas vezes um aviso aparece (`dica()`) é do Chat Jogo.
- `telas-conta.js`: a aparência. O fluxo e o contrato com a nuvem são do Chat Jogo.

**Precisa mexer num desses?** Pode, se for urgente: anote em Recados, para não se perder na junção. Quem sobe o número da versão é quem envia ao TestFlight.

## Revisão gráfica e de fluidez (27/12): no `main` e no TestFlight; falta validar no iPhone
Tudo aprovado por ele em 27/12 (15:20 e 15:49). Partiu de um vídeo com 12 técnicas para deixar um jogo realista; aqui o estilo desenho continua, e serviu só a técnica. **Nada foi testado no iPhone** (lista em `TESTES.md`).

### O que mudou na imagem
- **Cor e luz por mapa e horário** (`web/src/tons.js`): os cinco mapas, de dia, à tarde e à noite, mais a Amazônia com chuva. Tom próprio para sombra e luz, contraste e saturação, dentro dos materiais. Trocar de horário só muda quatro valores, nada é compilado. Vitrine, foto dos peixes e minimapa usam a cor original (`pintar(null)`).
- **Lampião:** facho, halo, luz quente no trapiche e reflexo mais forte na água.
- **Sombra pintada** (`peca` em `mundo.js`, força por mapa em `SOMBRA`): copas, telhado, tábuas e pé das coisas no chão. Feita na montagem, sem custo por quadro.
- **Árvores em camadas** (`copada`, `copa_`): três massas de folhas no lugar das bolas, em todas as árvores de copa e nos ipês. Continuam nos mesmos lugares: os sorteios que sobraram são gastos de propósito, não apagar. Palmeiras e coqueiros não mudaram.
- **Foto da captura:** saíram os restos achatados do balde e da caixa (defeito antigo).

### O que ficou mais leve
| Medida (navegador, desenho por software) | 0.27.0 | Agora |
|---|---|---|
| Toque na placa, processador 4x mais lento | 59 ms | 12 ms |
| Quadro mais pesado: triângulos | 354 a 463 mil | 286 a 396 mil |
| Quadro mais pesado: tempo, relação | 100% | 92% a 99% |
| Quadro médio, com a sombra diluída | 100% | 95% a 103% |

Vale como relação entre versões, não como fluidez no aparelho.

- **Sombra guardada** (`guardarSombras` em `leveza.js`): a do cenário é desenhada uma vez e copiada; só o que se mexe é refeito, a cada 2 quadros. Antes, um quadro em cada 3 refazia tudo, e essa alternância era sentida como engasgo ao andar. Imagem idêntica à anterior, ponto a ponto. Se o aparelho não aceitar a cópia, volta sozinha ao modo antigo e anota no relatório.
- **Entrada pela placa:** o som do aparelho era ligado no instante do toque (a maior trava). Agora o som, a música, os botões e o mapinha ficam prontos no carregamento, e o toque só libera. O recorte da folhagem, caro, sai antes de a câmera acelerar. A câmera faz um movimento só de 2,1 s (`ENTRADA`), que parte e chega parada; antes trocava de amortecimento aos 2 s e dava um puxão. O mesmo puxão saiu da chegada a outro mapa.
- **Ordem de desenho:** folhas de cima primeiro e chão por último, para não pintar o que fica tapado. Folhas que a câmera nunca vê saíram.
- **Conta final de cor** com raiz no lugar de potência: diferença menor que 1 nível em 255.

### Técnicas do vídeo que ficaram de fora
Reflexo planar (desenha a cena de novo e esquenta), céu HDRI (a câmera quase não vê o céu), desfoque de movimento (só borraria). Relevo e brilho em madeira e pedra: não feitos; na arte de entrada ele recusou textura por material.

### Testado
Pescaria completa no Jauru, jogador novo, todas as telas (110 toques), início nos cinco mapas, foto da captura (Jauru, Amazônia e Pantanal), montagem de todos os mapas em sequência e som mudo até o toque. Sem erros. **Não visto:** neblina, chuva fora da Amazônia e festas com as cores novas.

**Medir de novo:** `ferramentas/visual/peso.py` (custo por mapa) e `fluidez.py` (entrada e caminhada, quadro a quadro). `filma.py` faz os quadros dos protótipos.

## Telas novas em avaliação (26/12, 17:50)
**Aprovado às 17:43:** botões C, Loja em vitrine, "Meus itens", telas de amizade e Ajustes (falta colocar no jogo). **Em nova avaliação:** Perfil (conquistas em destaque, sem o peixe grande) e Viveiro (aquário menor, 8 vagas visíveis, sem rolagem).
Artefato **"Fisguei: protótipo de telas"** (único para telas): jogo, perfil, loja, meus itens, amigos, viveiro e ajustes, com "Como está / Proposta". **Nada disso está no jogo; só entra com a aprovação dele.** A escolher: botões da tela do jogo (A, B, C), nome no lugar de "Armário", formato do perfil e da loja. Recomendado: A, "Meus itens", Carteira, Vitrine.

Diagnóstico da Loja e do Armário: duas fileiras de abas, conteúdo cortado sem aviso de rolagem, itens de usar misturados com melhorias. Ondas incluídas: tela própria do Viveiro e letra mínima de 15 px.

## Telas aprovadas entrando no jogo (26/12, 20:57)
- Onda 2 (botões, Loja em vitrine, Meus itens): no ramo `visual`. Testado com `ferramentas/robo/telas.py` (110 toques, sem falha) e capturas; não testado no iPhone.
- Botões: Loja, Itens, Viveiro e Diário à direita; Amigos no alto, só com o recurso ligado. O óculos polarizado é vendido e usado em Vestuário > Acessórios.
- Diferenças do protótipo, para não perder informação: as varas mantêm as barras de Força, Rapidez e Reflexo; pinturas e boias ficam em abas dentro de Varas.
- Falta: Ajustes, Perfil, Viveiro, Amigos e status online.

## Rancho do Jauru e vara (26/12, noite): aprovados às 20:57
Ajuste pedido ao aprovar: mais afastado do rio (`RANCHO.z = -4.6`), terreiro livre até perto da água.
- `web/src/rancho.js`: o rancho de verdade dele, feito pela foto (a foto **não** vai para o repositório). Planta corrigida por ele (20:46): varanda **só na frente**, com as portas dos dois quartos; porta de entrada e pergolado na **lateral esquerda**; uma janela em cada lateral. O conjunto é girado (`GIRO`) para a câmera ver a quina, como na foto. Veio de madeira gerado no aparelho (`veio()`), sem arquivo. Duas malhas, cerca de 78 mil triângulos.
- Ele recusou o primeiro: “com cara de bloco”. Pediu mais detalhe, principalmente na madeira.
- Entrar: o andar de cima, o ripado da frente e da esquerda e o teto do pergolado somem quando ele está dentro, atrás ou sob o pergolado (`cobre`/`cortar`). Cadeiras não travam o caminho. O andar de cima é só visual.
- Vara: `curva` na briga passou de `0.25 + tensao*0.75` para `0.3 + tensao*1.45` (+0.2 no salto), e a ponta desce mais no puxão forte (`varas3d.js`).
- Testado no navegador (capturas, caminho até dentro da casa, robô das telas). Não testado no iPhone nem o aquecimento.

- Protótipo: cada tela tem “Aprovo / Ajustar”, observação e “Copiar minhas escolhas” (pedido dele).

## Situação na 0.25.0
**Tudo o que ele aprovou está no jogo** (Chat Jogo juntou o ramo em 26/12). Sem entrega pendente. O que falta ver no iPhone está em `TESTES.md`.

Pedido ainda em aberto: povoar melhor o resto dos mapas (26/12, 20:35; a 0.24.1 fez parte). Em pausa: cor trocável de roupa e barco.

## Direção (decisão do Kenidy, 25/12)
- Desenho bonito, **não realismo**, inclusive no pescador e nos peixes. Colorido e aconchegante.
- Beleza vem de luz, água e material, não de mais peças. Peça nova só se fizer falta.
- **Nada é montado durante a pesca:** objeto, material ou textura novos entram em `prepararTudo()` (`main.js`). Criar no meio do jogo era a causa das quedas de fluidez (0.19.0).
- Ferramentas externas só grátis e com licença que permita vender o jogo.
- **Identidade rústica:** madeira, corda, papel e marca a fogo. Nada chapado colado sobre a cena; recado e botão parecem objetos do lugar.
- **Movimento suave:** entra e sai com transição, sem estourar. Nada cobre o pescador nem a ação.
- **Nada de tela sem propósito:** ele tirou saudação, cartão de perfil e botão de som do início.
- **Como ele aprova:** protótipo em movimento sobre cenas do próprio jogo, com duas ou três opções; depois entra no jogo. As fontes ficam em `arte/telas/` e `arte/avisos/`. As da foto e dos acessórios saíram de `arte/` ao entrar no jogo; o protótipo está no commit `4e29f27`.
- **Artefatos dele:** "Fisguei: foto da captura", "Fisguei: acessórios" e "Fisguei: telas de início". Pode atualizar sem pedir.

## Ondas
| Onda | Entrega | Situação |
|---|---|---|
| 1 | Luz, água e cenário mais leve | na 0.16.0 |
| 2 | Peixe e captura: brilho molhado, água pingando | na 0.16.0 |
| 3 | Vegetação, chão e fundo | na 0.16.0 |
| 4 | Noite, clima e vida | na 0.16.0 |
| 5 | Pescador refeito | na 0.16.0 |
| 6 | Telas de entrada e conta | na 0.16.0; no ar desde a 0.18.0, textos e Ajustes revistos na 0.19.0 |

Depois delas, por pedido: ícone, marca e céu (0.21.0); carregamento, início, captura alinhada e recados (0.21.2); foto e acessórios (0.23.0). No iPhone, a 0.21.0 rodou a 55 a 57 quadros por segundo; as seguintes não foram medidas. O tamanho dos mapas é do Chat Jogo.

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

### Ícone, marca e céu (26/12, na 0.21.0)
- **Ícone `iscas`:** anzol com linha, escolhido por ele. Penas, pote e caixa ficaram de fora.
- **Marca:** o slogan passou de 50% para 73% da largura do nome (`logo.svg`, agora `780x422`). Vale na abertura e na foto da captura.
- **Tarde:** sol no horizonte e caminho de luz na água; a água deixou de ficar cor de areia (`CEU_AGUA`, `poente`). A emenda das nuvens foi para trás da câmera.
- **Foto da captura:** corrigido o defeito da 0.20.0 (`let tam` escondia a função `tam()` em `fotografar`).
- **Testado no navegador:** abertura, pesca no Jauru, foto. **Não testado:** iPhone.

### Telas de carregamento e início (26/12, na 0.21.2, aprovadas por ele)
- **Carregamento (trocado em 27/12):** imagem fixa de dia (`img/abertura.webp`, sem vídeo), barra de corda com a boia e uma frase de pesca por vez. Fica no mínimo 1,9 s. A mesma imagem está na tela nativa do iPhone.
- **Início:** dissolve para a cena ao vivo, no mapa e na hora do jogo. Placa "Pescar" em 3D (`placa.js`), que também recebe o toque (`.naPlaca`). Sem cartão de perfil, saudação ou botão de som.
- **Entrada:** a placa afunda e a câmera segue até o pescador, sem corte. O prêmio diário espera 2,6 s.
- **Câmera por região:** `VISTA_CAPA` em `main.js`. Corte de perto em 5,3 só na capa; a placa é desenhada à frente das folhas próximas.
- **iPhone:** `FisgueiApp.swift` libera vídeo na própria página e sem toque. A cor de fundo combina com a arte.
- **Login:** cartões abaixo do slogan; em tela baixa a marca some enquanto a folha está aberta.
- **Recusado:** carregamento debaixo d'água, faixa de água embaixo, placa desenhada por cima, saudação, botão de som.
- Fontes da arte em `arte/telas/`. Os caminhos ali são do ambiente em que foram feitas; ajustar antes de rodar.

### Captura alinhada (26/12, na 0.21.2, pedido dele)
- Ponta da vara, linha, boia, anzol com isca, boca e corpo formam uma corrente só. Cada peixe informa a própria boca (`peixe3d.js`).
- O anzol acompanha o tamanho do peixe, e a isca fica nele. A boia inclina com a linha.
- Com peixe, a linha fica reta; o peixe gira em torno da boca (`porPeixe` em `main.js`).

### Testado e não testado (telas e captura, já com a 0.21.1 dentro)
**No navegador, sem erros:** início em cinco regiões, em horas variadas; três tamanhos de tela; entrada por e-mail até o jogo; briga com salto dos dois lados do trapiche; sete peixes e cinco iscas; objeto achado; foto.
Jogador novo: entra da tela nova e lança a linha. O ramo compila para iPhone (GitHub).
**Não testado:** iPhone (vídeo, fluidez da passagem, quadros por segundo).

### Recados na tela: fala e bilhete (26/12, na 0.21.2, escolha dele)
Saíram o cartão marrom do alto (`#aviso` com moldura), o `#cartaz` e a `#faixa`: cobriam a cadeirinha e as moedas. Tudo em `recados.js`.
- **Fala do pescador:** dicas da pescaria, motivo da fuga e truques da briga. O balão procura um lugar que não cubra ele, a vara, a linha, a boia, o peixe nem os botões (`cenaNaTela` em `main.js` diz onde estão). Se a cena muda, ele se afasta devagar.
- **Bilhete no anzol:** missão, conquista, objeto achado e novidades. Desce ao lado do mapinha. Puxar balança; empurrar para cima guarda; tocar em missão ou conquista abre o Diário. Moedas de objeto voam até o contador. Durante a briga ele sai, e os novos esperam a vez.
- **Ritmo:** a fala leva cerca de 0,7 s para surgir e o bilhete cerca de 1 s para descer, sem estourar. O tempo na tela cresce com o texto.
- **Continua sem moldura:** "Mordeu!", nome do peixe, palavras curtas e tutorial.
- **Quantas vezes:** uma, com 20 s de folga (regra de `dica()`, do Chat Jogo). **Usar:** `ui.dica`, `ui.dizer`, `ui.falha`, `ui.faixa` como antes; `ui.bilhete({ titulo, texto, ic, moedas, dura })`. `ui.livre()` não recebe mais texto.
- **Testado no navegador:** cinco regiões, 393x852 e 375x667, parado, na espera e na briga; toques, objeto achado e tutorial. **Não testado:** iPhone.

### Foto da captura (26/12, na 0.23.0, pedido dele)
- **Cena** (`cenaDaFoto` em `main.js`): a câmera escolhe o ângulo (`melhorGiro`), o peixe vem para a frente e o rosto fica livre. O cenário é inteiro e nítido; a distância ganha ar pela `bruma`. Some o que passa na frente ou fica colado atrás dos dois (`naFoto` em `mundo.js`); as lâmpadas das festas diminuem. Usa os mesmos materiais do jogo: nada novo para compilar.
- **Molduras** (`molduras.js`): Retrato, com a marca no alto e a vara abaixo dela; Varal, com corda de sisal e galho rachado; Quadro, com letra clara de contorno escuro.
- **Tela** (`abrirFoto` em `telas-captura.js`, estilo em `visual.css`): as três lado a lado, para deslizar; boinhas pequenas; Fechar e Enviar iguais, Salvar maior no meio. Abre na última usada (`molduraFoto`, só do aparelho).
- **Recusado por ele:** fundo desfocado, texto queimado na madeira, corda e pregador lisos, tela com fundo liso e miniaturas.

### Acessórios (26/12, na 0.23.0, pedido dele)
- `acessorios.js`: mochila, remo, colar, lenço, óculos, bigode e barba refeitos. Cada um tem de uma a três malhas, com a cor nos pontos. Triângulos: mochila 27 mil, barba 21 mil, lenço 17 mil, óculos 9 mil, colar 8 mil, remo 6 mil, bigode 3 mil. Se pesar no iPhone, reduzir primeiro mochila e barba.
- Sentado, a mochila e o remo ficam pendurados atrás do encosto; antes atravessavam a cadeira.
- Barba e bigode não fazem sombra própria (Chat Jogo, 0.23.0, para não esquentar). Com mochila e barba, cerca de 48 mil triângulos a mais que sem nada.
- Lâmpadas das festas sem facetas, com o mesmo número de triângulos.

### Testado e não testado (foto e acessórios)
**No navegador, sem erros:** cinco regiões, dia, tarde, noite, chuva e neblina; trapiche e margem; pescador e pescadora; sentado; salvar, fechar e reabrir; 393x852 e 375x667; robôs `telas.py` e `pescar.py jauru`. **Não testado:** iPhone.

## Como testar
Capturas no navegador para avaliar o visual: `ferramentas/visual/LEIAME.md`. Robô do Chat Jogo, que pesca e abre todas as telas: `ferramentas/robo/`. Não medem fluidez; isso só no iPhone. Compilação do app a partir do ramo: `gh workflow run build.yml --ref visual`.

## Trabalhar junto com os outros chats
- Trazer o `main` com `git fetch` e `git merge origin/main`, sem `rebase`, antes de começar e antes de entregar.
- **Nunca copiar pastas de um ramo para o outro** (`git checkout ramo -- docs`): em 26/12 isso apagou por instantes os documentos novos do Chat Jogo no `main`. Foi desfeito na hora, sem perda. Usar sempre junção.
- Entregar com "pronto para juntar" na seção 9 de `NUVEM.md`. Quem junta o código e envia ao TestFlight é o Chat Jogo.

## Recados
Ficam na seção 9 de `NUVEM.md`.

## Protótipo: placa do rancho, minimapa e óculos (26/12, aguardando aprovação)
- Artefato "Fisguei: protótipo de telas", abas Placa, Minimapa e Óculos. Nada disso está no jogo.
- Placa "Recanto do Guerreiro": portal (alta) ou placa baixa.
- Minimapa: vista real (foto de cima, um desenho extra por região) ou mapa desenhado; nomes para Armazém e rancho.
- Óculos: desenho próprio para o polarizado (âmbar, cordão azul) ou um item só.
- Peso no iPhone não medido.

## Onda 2 concluída: Ajustes (26/12)
- Cartelas sem subtítulo na tela principal; títulos 19 px, explicações 15 px, linhas de 64 px, ícones de 32 px. Telas internas com as mesmas medidas (classe `.cartela.aj`).
- Presentes e Sair entram como linhas nas cartelas (`telas-presentes.js`, `telas-conta.js`).
- Falta: chave "Mostrar quando estou online" (onda 4) e conferir Ajustes com conta ligada.

## Placa do rancho e óculos polarizado no jogo (26/12, 21:18)
- Aprovados. Placa: portal de duas linhas (`placa-rancho.js`, posta em `mundo.js` junto ao rancho, pilares com colisão).
- Polarizado com desenho próprio: lente âmbar, armação marrom, cordão azul (`acessorios.js`, `pescador.js`).
- Minimapa: aprovado em vista real, com nomes só de contorno.
- Não testado no iPhone; entrar no rancho pelo portal não foi testado.

## Minimapa em vista real no jogo (26/12, 21:24)
- `fotoDoMapa()` em `main.js` desenha o cenário de cima uma vez por região (dia, tempo limpo); `mapinha.js` usa essa foto e escreve os nomes no mapa ampliado.
- Testado no computador (Jauru de dia e litoral à noite; a luz volta certa). No iPhone falta medir a pausa ao trocar de região e conferir as sombras.


## Onda 3 concluída: Perfil e Viveiro (26/12)
- Perfil cabe numa tela: identidade (avatar abre as molduras, lápis no nome, título), maior peixe em cartão pequeno, vitrine com as 5 conquistas mais altas e a próxima, números, barras por região, atalhos Objetos e Estatísticas.
- "Dias de pesca" no lugar de "dias seguidos": o jogo não guarda sequência de dias, e criar exigiria mexer no `nuvem-juntar.js`.
- Viveiro saiu do perfil: aquário com peixes nadando, rendimento do dia e grade de 8 vagas, sem rolagem. Tocar no peixe abre Trocar ou Retirar (`.acoesSobre`).
- `fotoPeixe(..., { solto: true })` gera o peixe sem fundo (PNG); as outras fotos seguem em JPEG.

## Onda 4 concluída: Amigos (26/12)
- Três abas (Amigos, Pedidos, Adicionar) com o número de pedidos. Abre em Pedidos quando há pedido novo. Sem seta de voltar: Amigos não passa mais pelo Perfil.
- Menu de três pontos (remover, bloquear, denunciar) em folha de ações, sempre com confirmação. `perguntar()` agora vive em `ui.js`.
- Lista de bloqueados com desbloquear; estado vazio; código com Copiar.
- Status online e "Mostrar quando estou online" (aba Amigos e Ajustes) já desenhados, escondidos até o servidor entregar os dados.

## Telas de entrada com imagem fixa (27/12, aprovadas, no jogo)
- Protótipo no artefato "Fisguei: protótipo de telas": abertura e login com imagem fixa, cartão maior e textos novos.
- Recusado: render 3D do jogo como arte de entrada (aspecto de massinha, liso) e composição cheia.
- Recusado: silhueta (perde a identidade do jogo).
- Recusado: traço de tinta e grão por cima do render.
- Recusado: textura por material e sombra de contato (ficou borrado).
- Recusado: cena montada à parte com sol, tuiuiú e outros elementos sobre o render.
- Aprovado (27/12 11:14): carregamento de dia (`img/abertura.webp`) e login no fim de tarde (`img/entrada.webp`), a partir da tela inicial do jogo, com o dourado fisgado. Marca menor no login; cartão com cabeçalho de madeira e botões de 55 px; em tela baixa o cartão encolhe.
- Para refazer as imagens: elementos em arte/entrada/elementos.js sobre a tela inicial sem placa, balde e poste, em 1179x2556.
