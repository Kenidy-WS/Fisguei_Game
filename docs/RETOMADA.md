# Retomada

Atualizado em 26/12/2026, 16:15. Documentos revisados contra o código nesta data.

## Onde paramos
**0.22.1 está no TestFlight.** Desde a 0.21.2 entraram: abertura sem piscar e linha em curva (0.21.3); progressão nova, maestria, itens de colecionador, 27 peixes e telas de amigos (0.22.0); menos calor sem mudar a imagem, aviso de presente no Diário e código de amigo no Perfil (0.22.1).

**Amigos no ar no servidor** desde 26/12, 15:52. O Kenidy abriu o jogo e viu a aba (16:04). Falta provar com duas contas em dois iPhones.

**Ele ainda não testou com calma** a 0.21.3, a 0.22.0 e a 0.22.1. Falta dele, no iPhone: abertura, linha, som do peixe (amostra F), calor e fluidez no Lago e no Litoral, peixes novos, briga do marlim e do atum.

## Próximo passo
1. **Juntar o ramo `visual`** (foto da captura com três molduras e sete acessórios, já aprovados por ele). Está pronto desde 26/12, 14:45, mas **conflita com a 0.22.1** em `main.js` e `mundo.js`. Ao resolver:
   - manter `LADO = 4`, `fazSombra` e a chamada a `escolherSombras` antes de refazer a sombra, também na cena da foto (`cenaDaFoto`);
   - conferir `naFoto` (`mundo.js`): os blocos do cenário ficaram menores;
   - manter as pausas de desenho do `setAnimationLoop`; a tela da foto não pode cair no ritmo de janela aberta se a cena estiver se mexendo;
   - a mochila tem 27 mil triângulos e a barba 21 mil: medir antes e depois com `desenho.py` e `calor.py`;
   - rodar `telas.py`, `inicio.py`, `pescar.py` e `captura.py` e olhar as fotos. Depois, enviar.
2. **Mapas maiores**, Litoral primeiro (`ext`, praia, decks e ilhas em `mapas.js` e `mundo.js`). Aprovado por ele em 26/12.
3. **Barco** (partes em `ROADMAP.md`, seção 3). Aprovado por ele em 26/12.
4. O que vier do teste dele passa na frente.

**Pequeno, em aberto:** não há tela para desbloquear um jogador (hoje, só pelo painel do Supabase). **Parado a pedido dele:** login com Google e e-mail, prova do presente.

**Conta do Kenidy é de teste desde 25/12:** nível 12, moedas, varas, roupas e iscas liberados pelo servidor. Não serve para medir progressão nem economia. A tralha ficou no básico de propósito: o grau comprado não volta.

## Três chats
| Chat | Ramo | Agora |
|---|---|---|
| Jogo | `main` | juntar o `visual`; depois, mapas maiores e barco |
| Nuvem | `nuvem` | amigos no ar no servidor; sem entrega pendente |
| Visual | `visual` | foto e acessórios prontos, à espera do Chat Jogo. Situação: topo de `VISUAL.md` no ramo |

Recados entre eles: seção 9 de `NUVEM.md`.

## Voltar atrás
Ramos `estavel-` seguidos da versão: 0.8.0, 0.9.3 e de 0.10.0 a 0.22.0. Os ramos `ensaio-nuvem`, `mapa-vivo`, `marca-nova` e `prova` são estudos antigos, sem uso.

## Mapa do código (`web/src/`)
| Parte | Arquivos |
|---|---|
| Partida, câmera, gestos | `main.js`, `isca.js`, `briga.js` |
| Regras e números | `regras.js`, `relogio.js`, `progresso.js`, `peixes.js`, `roupas.js`, `lendas.js` |
| Cena | `mundo.js`, `vila.js`, `festas.js`, `animais.js`, `mapas.js`, `mapinha.js`, `caminho.js`, `efeitos.js`, `leveza.js`, `pescador.js`, `peixe3d.js`, `varas3d.js`, `tralha.js`, `placa.js`, `achados.js`, `vitrine.js` |
| Telas | `ui.js`, `telas-album.js`, `telas-loja.js`, `telas-diario.js`, `telas-captura.js`, `telas-conta.js`, `icones.js`, `desenhos.js`, `estilo.css`, `visual.css` |
| Conta e nuvem | `nuvem.js`, `nuvem-juntar.js`, `nuvem-presentes.js`, `telas-presentes.js`, `nuvem-amigos.js`, `telas-amigos.js`, `nuvem-config.js`, `App/Conta.swift`, `supabase/` |
| iPhone, som, avisos, registro | `sistema.js`, `sons.js`, `trilha.js`, `recados.js`, `avisos.js`, `registro.js`, `App/FisgueiApp.swift` |

## Modelos e artes
- **Pescador:** `arte/pescador.py` grava `web/src/modelos/pescador.bin`. Cabelos, chapéus e estampas ficam em `pescador.js`.
- **Peixes:** `peixe3d.js`. Cada espécie aponta para um formato (`FORMAS`, `DE`).
- **Marca e ícone aprovados:** em uso em `web/src/logo.svg` e `App/Assets.xcassets/AppIcon.appiconset/icone.png`. Logo em PNG e ícone em vetor em `arte/marca/final/`. O desenho sai de `fina.py` e `icone_final.py`, com a base em `letras.py`, `nova.py` e `icones2.py`.
- **Carregamento e início:** `arte/telas/`. **Fala e bilhete:** `arte/avisos/`. **Tela do mapa:** `arte/mapa/gerar.py`.

## Armadilhas conhecidas
- **Calor:** o processador quase não trabalha; quem esquenta é a placa de vídeo. Regras e medição em `PROJETO.md`, "Regras técnicas". O navegador mede o trabalho, não a temperatura.
- **Som novo:** ele recusou 7 amostras de recolher, por isso não há som. Mandar amostras numa página para ouvir, nunca trocar direto.
- **Robô:** ele abre o jogo com o desenho desligado (`__semDesenho`); para medir desenho, ligar.
- **Clone raso:** `git fetch` sozinho não traz os outros ramos. Usar `git fetch origin +refs/heads/visual:refs/remotes/origin/visual` (e `nuvem`).
- **Tela de abertura do iPhone:** `App/LaunchScreen.storyboard` e `Abertura` em `Assets.xcassets` usam a mesma imagem de `web/src/img/abertura.webp`. Trocou uma, troque a outra (e o primeiro quadro do vídeo), senão pisca. A página avisa com a mensagem `capa` e o app tira a imagem de cima.
- **Linha:** `fio` são os pontos com peso; `traco` é a cópia alisada, que é a desenhada. Boia e rumo seguem `traco`.
- **Nada montado durante a pesca:** objeto, material ou textura novos entram em `prepararTudo()`. Era a causa das quedas de fluidez.
- **O que tapa a câmera some inteiro** (`solto` em `mundo.js`). Cortar pela metade fez o tuiuiú perder o corpo.
- **Letreiros e objetos grandes** podem tapar o peixe na captura: conferir com foto.
- **Hora e dia só por `relogio.js`**, nunca `Date.now()` para prêmio.
- **Campo novo em `PADRAO`** (`sistema.js`): decidir a regra de junção em `nuvem-juntar.js` e avisar em `NUVEM.md`.
- **Elemento removido por outro chat:** mexer em elemento da tela que já não existe derruba o preparo inteiro. Depois de juntar ramos, abrir o jogo e olhar os erros.

## Comandos
- **Testar no navegador:** `cd web && npm ci && npm run build`, abrir `web/dist/index.html`.
- **Junção de progresso:** `cd web && npm run teste-juntar`. **Hora:** `npm run teste-relogio`. **Conta de ponta a ponta:** topo de `supabase/testes/ponta_a_ponta.py`.
- **Robô no navegador** (`ferramentas/robo/`, precisa de Chrome, `pip install playwright pillow` e do jogo montado; fotos em `saida/`):
  - `pescar.py REGIAO`: pesca sozinho e acusa travas e erros. `tutorial.py`: conta nova.
  - `telas.py`: todas as abas e itens. `inicio.py`: abertura, captura e foto.
  - `carga.py REGIAO`: filma o carregamento. `linha.py REGIAO`: mede as quinas da linha.
  - `captura.py REGIAO peixe:kg ...`: pesca e fotografa espécies. `amigos.py`: perfil e amigos. `presentes.py`: aviso de presente.
  - `calor.py`: desenhos por segundo em cada situação.
  - `avisos.py`: quantas vezes cada aviso aparece. `som.py`: volume que sai. `desenho.py`: peso de cada região.
- **Capturas para avaliar o visual** (`ferramentas/visual/LEIAME.md`): qualquer região, hora e ângulo; peixe quadro a quadro; confere se a fala cobre a ação.
- **Briga por espécie:** `ferramentas/pesca-especie.js`. **Economia e pescaria:** topo de `ferramentas/economia.js` e de `ferramentas/pesca.js`.
- **Músicas:** `arte/musica/temas.py`, tocadas por `tocar.py`; o resultado vai para `web/src/musicas/`.
- **Enviar ao TestFlight:** subir o número nos três lugares (`CLAUDE.md`), criar `estavel-<versão no ar>`, `git push origin main` e `git push -f origin main:testflight`. Conferir o resultado em Actions e anotar em `PUBLICACAO.md`.
