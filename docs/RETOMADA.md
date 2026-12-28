# Retomada

Atualizado em 28/12/2026. Última versão enviada: 0.28.1.

## Onde paramos
**0.27.0.** Torneio semanal com jogadores reais (aba Semana: primeiros colocados, classificação completa, denunciar e bloquear; `telas-torneio.js`), ritmo do beta em meio-termo e status online só em Amigos. Validado por ele no iPhone em 27/12: conta nova do zero, vínculo com conta existente (dados recuperados), troca de contas e torneio com duas contas.

Versões anteriores: `historico/VERSOES.md`.

## Próximo passo
**28/12 (noite):** 0.28.1 (provador, boia e iscas menores, peixe do perfil e marca sem piscar, aviso sem a frase do progresso). **Onda 2:** refazer as telas de carregamento e de entrada com o pescador novo (`web/src/img/abertura.webp` e `entrada.webp`, `App/Assets.xcassets/Abertura.imageset`, `arte/entrada/`; como fazer em `VISUAL.md`), com protótipo em artefato antes de entrar.

**28/12 (tarde):** 0.28.0 enviada ao TestFlight: `nuvem` e `visual` juntados, telas prontas e suaves, setas no ranking, telas de nome, atualização, manutenção e termos, barba. Falta: ele validar no iPhone (`TESTES.md`) e mandar ao beta externo. Antes da loja: trocar o endereço do botão "Atualizar" (`FisgueiApp.swift`, caso `atualizar`).

**28/12:** beta externo no ar. No `main`, sem envio ainda: briga presa ao mapa, sem faixa no fim, corrida por porte e caminhada mais lenta. Também feitos: aviso de vibração, três artificiais na água e venda por tipo na loja. **Antes de enviar:** juntar o ramo `nuvem` (estoque das artificiais, revisão das moedas, nomes e avisos; `NUVEM.md` §9) e o Visual. Faltam as telas de nome, atualização obrigatória e manutenção (`NUVEM.md` §14).

1. Revisão gráfica e fluidez juntada ao `main` e enviada: ele testa a seção 0 de `TESTES.md`.

**Torneio:** libera no Pantanal; sorteio semanal entre os três primeiros mapas, igual para todos (decidido em 27/12).

**Barco: adiado por ele** (26/12, 22:02).

**Conta do Kenidy é de teste desde 25/12:** nível 12, moedas, varas, roupas e iscas liberados pelo servidor. Não serve para medir progressão nem economia. A tralha ficou no básico de propósito: o grau comprado não volta.

## Três chats
| Chat | Ramo | Agora |
|---|---|---|
| Jogo | `main` | 0.28.1 enviada; falta a onda 2 do teste dele |
| Nuvem | `nuvem` | juntado ao `main` |
| Visual | `visual` | entrega juntada e enviada na 0.28.0 |

Recados entre eles: seção 9 de `NUVEM.md`.

## Voltar atrás
Ramos `estavel-` seguidos da versão: 0.8.0, 0.9.3 e de 0.10.0 a 0.26.0. Os ramos `ensaio-nuvem` e `prova` são estudos antigos, fora do `main`.

## Mapa do código (`web/src/`)
| Parte | Arquivos |
|---|---|
| Partida, câmera, gestos | `main.js`, `isca.js`, `briga.js` |
| Regras e números | `regras.js`, `relogio.js`, `progresso.js`, `peixes.js`, `roupas.js`, `lendas.js` |
| Cena | `mundo.js`, `vila.js`, `festas.js`, `animais.js`, `mapas.js`, `mapinha.js`, `caminho.js`, `efeitos.js`, `leveza.js`, `pescador.js`, `pescador-ossos.js`, `pescador-ela.js`, `pescador-tecido.js`, `palco.js`, `peixe3d.js`, `varas3d.js`, `tralha.js`, `placa.js`, `achados.js`, `vitrine.js` |
| Telas | `ui.js`, `telas-album.js`, `telas-loja.js`, `telas-diario.js`, `telas-captura.js`, `molduras.js`, `telas-conta.js`, `icones.js`, `desenhos.js`, `estilo.css`, `visual.css` |
| Conta e nuvem | `nuvem.js`, `nuvem-juntar.js`, `nuvem-presentes.js`, `telas-presentes.js`, `nuvem-amigos.js`, `telas-amigos.js`, `nuvem-torneio.js`, `telas-torneio.js`, `nuvem-nome.js`, `nuvem-avisos.js`, `nuvem-repetidos.js`, `nuvem-config.js`, `App/Conta.swift`, `supabase/` |
| iPhone, som, avisos, registro | `sistema.js`, `sons.js`, `trilha.js`, `recados.js`, `avisos.js`, `registro.js`, `App/FisgueiApp.swift` |

## Modelos e artes
- **Pescador:** escultura em `arte/pescador-novo/`, gravada em `web/src/modelos/`. Cores e estampas em `pescador-tecido.js`. **Iscas:** `arte/iscas/`. **Quarto de Meus itens:** `arte/meus-itens/`.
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
- **Junção de progresso:** `cd web && npm run teste-juntar`. **Hora:** `npm run teste-relogio`. **Conta e servidor:** `supabase/testes/rodar.sh` (opções no topo do arquivo).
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
