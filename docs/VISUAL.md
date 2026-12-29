# Visual do jogo

**Frente do Chat Visual (design).** Aberta em 25/12/2026. Assina os commits com `[Visual]`.

## Três chats, quem mexe em quê
| Chat | Ramo | Cuida de |
|---|---|---|
| Jogo | `main` | mecânicas, telas, regras, versão e TestFlight |
| Nuvem | `nuvem` | servidor e login (`NUVEM.md`) |
| Visual | `visual` | luz, água, materiais, cenário, peixes, pescador e marca |

**Arquivos do Chat Visual:** `mundo.js`, `peixe3d.js`, `pescador.js`, `animais.js`, `vila.js`, `pescador-ossos.js`, `pescador-ela.js`, `pescador-tecido.js`, `modelos/`, `palco.js`, `rancho.js`, `efeitos.js`, `varas3d.js`, `placa.js`, `recados.js`, `molduras.js`, `icones.js`, `logo.svg`, `visual.css`, `img/abertura.*`, `arte/` (menos `musica`), `ferramentas/visual/` e este arquivo. Nos arquivos divididos, só estes trechos:
- `main.js`: criação do `renderer`, luzes, `aplicarLuz()`, câmera do início (`VISTA_CAPA`), posição do peixe e da linha (`porPeixe`, `tralha.js`) e `cenaNaTela()`.
- `ui.js` e `index.html`: `#abertura`, `capa()`, `pronto()` e a aparência dos recados. A regra de quantas vezes um aviso aparece (`dica()`) é do Chat Jogo.
- `telas-conta.js`: a aparência. O fluxo e o contrato com a nuvem são do Chat Jogo.

**Precisa mexer num desses?** Pode, se for urgente: anote em Recados, para não se perder na junção. Quem sobe o número da versão é quem envia ao TestFlight.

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

## Situação
No jogo (última junção na 0.28.2): tudo o que o Kenidy aprovou, incluindo pescador e pescadora novos, fim dos mapas e quarto de Meus itens. Sem entrega pendente; o que falta ver no iPhone está em `TESTES.md`. Diário das entregas: `historico/VISUAL-ondas.md` e `historico/VISUAL-28-12.md`.

Pedido em pausa: cor trocável de roupa (estudo no commit `23108ea`).

## Cuidados no código
- `mundo.js`, árvores (`copada`): os sorteios que sobraram são gastos de propósito, para nada mudar de lugar. Não apagar.
- Sombra: a do cenário é desenhada uma vez e copiada (`guardarSombras`, `leveza.js`); o que se mexe é refeito a cada 2 quadros.
- Vitrine, foto dos peixes e minimapa usam a cor original (`pintar(null)`, `tons.js`).

## Telas de início
- Carregamento de dia (`img/abertura.webp`, mesma imagem da tela nativa do iPhone) e entrada no fim de tarde (`img/entrada.webp`). Refazer: `python3 ferramentas/visual/entrada.py` (pantanal, sem placa, balde, poste e mato da frente).
- Marca: `img/marca.webp`, gerada de `logo.svg` por `ferramentas/visual/marca.py`.
- Ele recusou: vídeo ou cena debaixo d'água, render liso composto à parte, silhueta, traço de tinta, textura por material.

## Como testar
Capturas no navegador para avaliar o visual: `ferramentas/visual/LEIAME.md`. Robô do Chat Jogo, que pesca e abre todas as telas: `ferramentas/robo/`. Não medem fluidez; isso só no iPhone. Compilação do app a partir do ramo: `gh workflow run build.yml --ref visual`.

## Trabalhar junto com os outros chats
- Trazer o `main` com `git fetch` e `git merge origin/main`, sem `rebase`, antes de começar e antes de entregar.
- **Nunca copiar pastas de um ramo para o outro** (`git checkout ramo -- docs`): em 26/12 isso apagou por instantes os documentos novos do Chat Jogo no `main`. Foi desfeito na hora, sem perda. Usar sempre junção.
- Entregar com "pronto para juntar" na seção 9 de `NUVEM.md`. Quem junta o código e envia ao TestFlight é o Chat Jogo.

## Recados
Ficam na seção 9 de `NUVEM.md`.
