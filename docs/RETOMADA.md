# Retomada

Atualizado em 27/12/2026, na 0.26.0.

## Onde paramos
**0.26.0.** Conta opcional (nome e tutorial sem entrar; convite ao fim e uma vez por dia); telas novas de carregamento e login (ramo `visual`); rancho com telhado de duas águas aprovado, sem toalhas e com pergolado sempre visível; braços soltos esculpidos; toque no pescador com área fixa; torneio por marcas de peso; entrada na pescaria sem travada (mapinha preparado no carregamento). **Não testado no iPhone.**

**No main, ainda não enviado:** ritmo do beta (meio-termo) e status online só em Amigos. **Segurar o TestFlight** até o Chat Nuvem entregar o torneio com jogadores reais (NUVEM.md, seção 13); depois fazer a tela e enviar tudo junto.

**0.25.7: rancho e mãos.** Rancho do Jauru 15% maior, telhado de uma água, alto na varanda (leitura do pedido "girar 180 graus"; conferir com ele). Sem a vara os braços descem ao lado do corpo (sentado, vão para o colo) e o aceno saiu. O app mantém a página parada quando o teclado abre. Testado no navegador; **não testado no iPhone** (o teclado só dá para provar lá).

**0.25.6: relatos dos testes das contas (27/12).** Tutorial: nome, aparência e primeiro peixe, faixa "Tutorial · passo 1/2 de 2", dica do arco da linha e tela "Tutorial concluído". Filtro de palavrão no nome (`web/src/palavrao.js`, espelho da lista de `0005`). Conta com código de amigo e "Sair ou trocar de conta". Campos de texto: cursor e edição (`isTextInteractionEnabled` ligado) e o cartão sobe enquanto se digita. Testado no navegador; **não testado no iPhone** (cursor, colar e teclado só dá para provar lá).

**Falta:** a travada ao tocar na placa.

**0.25.5: varanda com a casa inteira** (câmera de frente, sem cortar telhado nem parede). Testado no navegador; **não testado no iPhone**.

**0.25.4: sentar na varanda do rancho e guardar a vara** (toque no pescador; na casa é automático; ao lançar volta). Em cima, "Sentar": telhado inteiro e câmera baixa de frente para a casa; "Levantar" ou um toque na tela voltam. Testado no navegador; **não testado no iPhone**.

**0.25.3: ajustes relatados em 27/12.** Rancho do Jauru: o telhado só abre dentro de casa; botão "Subir"/"Descer" leva à varanda, onde dá para andar (sem pescar lá de cima). Diário: o aviso da Semana fica na aba Semana. Testado no navegador; **não testado no iPhone**.

**0.25.2: exclusão de conta e privacidade no app.** Conta > Privacidade e dados > Excluir conta, com a palavra EXCLUIR, Face ID ou código do iPhone e código no e-mail da conta (endereço oculto da Apple: entrar de novo com a Apple). Corrigido o botão do Google, que não abria na 0.25.1. Textos do site atualizados. Testado no navegador com conta falsa; **não testado no iPhone**.

**0.25.1: login com Google e e-mail.** Ramo `nuvem` junto (identificador do Google; Google e e-mail ligados no Supabase) e site de privacidade e termos no ar. Falta provar os dois logins no iPhone.

**0.25.0: ramos `nuvem` e `visual` juntos no `main`.** Telas novas (botões, Loja em vitrine, Meus itens, Perfil, Viveiro, Amigos em três abas, Ajustes), rancho do Jauru com a placa "Recanto do Guerreiro", minimapa em vista real, óculos polarizado, vara envergando mais, desbloquear jogador (`0006`) e status online (`0007`). Inclui os ajustes da 0.24.1 e da 0.24.2.

**Testado no navegador:** telas (110 toques), amigos com conta falsa e ponta a ponta com dois aparelhos, banco (91 conferências), junção de progresso, relógio, pesca automática em Jauru, tutorial de conta nova, desenhos por segundo. **Não testado:** iPhone. A lista está em `TESTES.md`.

## Próximo passo
1. Kenidy testa a 0.25.7. Depois: a travada da entrada.
2. **Proposta feita a ele em 26/12, aguardando resposta:** parar features novas, corrigir bugs, fechar os logins e abrir o teste externo (`ROADMAP.md`, seção 2).

**Barco: adiado por ele** (26/12, 22:02).

**Conta do Kenidy é de teste desde 25/12:** nível 12, moedas, varas, roupas e iscas liberados pelo servidor. Não serve para medir progressão nem economia. A tralha ficou no básico de propósito: o grau comprado não volta.

## Três chats
| Chat | Ramo | Agora |
|---|---|---|
| Jogo | `main` | correções do teste dele |
| Nuvem | `nuvem` | tudo no `main`; Google e e-mail ligados; site em `site/`; o site publica sozinho a partir do `main` |
| Visual | `visual` | tudo no `main`; sem entrega pendente |

Recados entre eles: seção 9 de `NUVEM.md`.

## Voltar atrás
Ramos `estavel-` seguidos da versão: 0.8.0, 0.9.3 e de 0.10.0 a 0.24.2. Os ramos `ensaio-nuvem` e `prova` são estudos antigos, fora do `main`.

## Mapa do código (`web/src/`)
| Parte | Arquivos |
|---|---|
| Partida, câmera, gestos | `main.js`, `isca.js`, `briga.js` |
| Regras e números | `regras.js`, `relogio.js`, `progresso.js`, `peixes.js`, `roupas.js`, `lendas.js` |
| Cena | `mundo.js`, `vila.js`, `festas.js`, `animais.js`, `mapas.js`, `mapinha.js`, `caminho.js`, `efeitos.js`, `leveza.js`, `pescador.js`, `acessorios.js`, `peixe3d.js`, `varas3d.js`, `tralha.js`, `placa.js`, `achados.js`, `vitrine.js` |
| Telas | `ui.js`, `telas-album.js`, `telas-loja.js`, `telas-diario.js`, `telas-captura.js`, `molduras.js`, `telas-conta.js`, `icones.js`, `desenhos.js`, `estilo.css`, `visual.css` |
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
