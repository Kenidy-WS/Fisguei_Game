# Retomada

Atualizado em 31/12/2026. Versões no ar e versão mínima: `PUBLICACAO.md`.

## Onde paramos
**0.30.1 (01/01):** só fluidez, enviada ao TestFlight; **prioridade dele: congelamentos e demora ao tocar**. Próximo: com o registro do iPhone, atacar a montagem do mapa (3,7 a 4 s, quase não mudou na 0.30.0) e a primeira abertura após atualizar (24 s).

**0.30.0 (31/12):** enviada ao TestFlight; o que mudou está em `historico/VERSOES.md` e o que validar em `TESTES.md`. A cada versão, acrescentar o que o jogador percebe em `NOVIDADES`.

**Pendências achadas:** perfil do amigo mostra só peixes nativos; o torneio do servidor não conhece os peixes novos (ficam fora das marcas); medalhas do torneio no Jauru ficaram fáceis com os visitantes. Mexer no servidor só com o sim dele.

**Em aberto:** escurecimento na briga, não reproduzido; mapa pré-montado e foto do mapa guardada (não testados; decidir com o registro do iPhone).

**Falta:** vara animada ao recolher (ele avalia um protótipo antes; `pescador.js` e `varas3d.js` são do Visual).

## Próximo passo
**Registros de 29/12:** na 0.29.1, 58–60 quadros na Amazônia com nitidez 2,0, de normal a quente em cerca de 8 min, sem engasgo.

**Registro da 0.29.0 no iPhone (29/12, carregando na tomada):** toque para andar rápido; montagem 1,8–2,1 s ao abrir, 3,1 s (Jauru) e 5,0 s (Amazônia) ao viajar; preparo dos peixes 0,8–1,6 s, sem travada; memória estável; na Amazônia, depois de uns 4 min pescando, caiu de 46+ para 30–45 quadros (23–33 na briga, travadas de 110–180 ms); a nitidez baixa (1,35) e não volta.

**Ordem:**
1. Ele joga (de preferência frio e fora da tomada) e manda o registro.
2. Briga: com o custo por fase no registro, aliviar o que pesa; decidir o limite no calor conforme o tempo em cada nível.
3. Viagem: reduzir ou dividir as etapas caras de `montar` (no navegador: plantas do mapa, rancho e lagoas, paisagem, festa).
4. Análise da auditoria externa: https://claude.ai/artifact/DbfxDEPxNiM9hMA3Cp6HYv (a lista numerada de lá é um retrato de 29/12; vale o `TESTES.md`).
5. Próxima versão ao beta externo quando ele validar (ele faz no App Store Connect e avisa).
6. Antes da loja: endereço real no botão "Atualizar" (`FisgueiApp.swift`, caso `atualizar`) e a lista de `PUBLICACAO.md`.

**Decisões em vigor:** barco adiado (26/12). A conta dele é de teste desde 25/12 (nível 12, tudo liberado): não serve para medir progressão; a tralha ficou no básico de propósito.

## Três chats
| Chat | Ramo | Agora |
|---|---|---|
| Jogo | `main` | 0.30.1 enviada; aguardando teste |
| Nuvem | `nuvem` | tudo juntado ao `main`; sem pendência de código |
| Visual | `visual` | tudo juntado ao `main`; trazer o `main` antes de mexer (ver recados) |

Recados: `NUVEM.md` §9.

## Voltar atrás
`estavel-X` guarda o código da versão X, que estava no ar antes do envio seguinte: 0.8.0, 0.9.3, de 0.10.0 a 0.29.4 (`0.27.0-48` e `-49` são builds da 0.27.0). `ensaio-nuvem`, `prova`, `mapa-vivo` e `marca-nova` são estudos antigos.

## Mapa do código (`web/src/`)
| Parte | Arquivos |
|---|---|
| Partida, câmera, gestos | `main.js`, `isca.js`, `briga.js` |
| Regras e números | `regras.js`, `relogio.js`, `progresso.js`, `peixes.js`, `roupas.js`, `lendas.js`, `encomendas.js` |
| Cena | `mundo.js`, `vila.js`, `festas.js`, `animais.js`, `mapas.js`, `mapinha.js`, `caminho.js`, `efeitos.js`, `leveza.js`, `pescador.js`, `pescador-ossos.js`, `pescador-ela.js`, `pescador-tecido.js`, `palco.js`, `rancho.js`, `luzes.js`, `obstaculos.js`, `placa-rancho.js`, `lugares.js`, `tons.js`, `iscas3d.js`, `peixe3d.js`, `varas3d.js`, `tralha.js`, `placa.js`, `achados.js`, `vitrine.js`, `pontos.js`, `sambura.js` |
| Telas | `ui.js`, `telas-album.js`, `telas-loja.js`, `telas-diario.js`, `telas-captura.js`, `molduras.js`, `telas-conta.js`, `telas-avisos.js`, `palavrao.js`, `icones.js`, `desenhos.js`, `presentes.css`, `estilo.css`, `visual.css` |
| Conta e nuvem | `nuvem.js`, `nuvem-juntar.js`, `nuvem-presentes.js`, `telas-presentes.js`, `nuvem-amigos.js`, `telas-amigos.js`, `nuvem-torneio.js`, `telas-torneio.js`, `nuvem-nome.js`, `nuvem-avisos.js`, `nuvem-repetidos.js`, `nuvem-config.js`, `App/Conta.swift`, `supabase/` |
| iPhone, som, avisos, registro | `sistema.js`, `sons.js`, `sons-arquivos.js`, `trilha.js`, `recados.js`, `avisos.js`, `registro.js`, `App/FisgueiApp.swift` |

## Modelos e artes
- **Pescador:** escultura em `arte/pescador-novo/`, gravada em `web/src/modelos/`. Cores e estampas em `pescador-tecido.js`. **Iscas:** `arte/iscas/`. **Quarto de Meus itens:** `arte/meus-itens/`.
- **Peixes:** `peixe3d.js`. Cada espécie aponta para um formato (`FORMAS`, `DE`).
- **Marca e ícone aprovados:** em uso em `web/src/logo.svg` e `App/Assets.xcassets/AppIcon.appiconset/icone.png`. Logo em PNG e ícone em vetor em `arte/marca/final/`. O desenho sai de `fina.py` e `icone_final.py`, com a base em `letras.py`, `nova.py` e `icones2.py`.
- **Carregamento e entrada:** `ferramentas/visual/entrada.py` (com `arte/entrada/`). **Marca das telas de início:** `ferramentas/visual/marca.py`. **Fala e bilhete:** `arte/avisos/`. **Tela do mapa:** `arte/mapa/gerar.py`.

## Armadilhas conhecidas
- **Calor:** o processador quase não trabalha; quem esquenta é a placa de vídeo. Regras e medição em `PROJETO.md`, "Regras técnicas". O navegador mede o trabalho, não a temperatura.
- **Som novo:** ele recusou 7 amostras de recolher, por isso não há som. Mandar amostras numa página para ouvir, nunca trocar direto.
- **Robô:** ele abre o jogo com o desenho desligado (`__semDesenho`); para medir desenho, ligar.
- **Clone raso:** `git fetch` sozinho não atualiza os outros ramos, nem `origin/testflight`. Usar `git fetch origin +refs/heads/*:refs/remotes/origin/*`. Em 28/12 isso criou dois ramos `estavel-` no código errado.
- **Tela de abertura do iPhone:** `App/LaunchScreen.storyboard` e `Abertura` em `Assets.xcassets` usam a mesma imagem de `web/src/img/abertura.webp`. Trocar sempre juntas (o `entrada.py` faz isso), senão pisca. A página avisa com a mensagem `capa` e o app tira a imagem de cima.
- **Linha:** `fio` são os pontos com peso; `traco` é a cópia alisada, que é a desenhada. Boia e rumo seguem `traco`.
- **Luz da noite:** não se cria luz do Three.js; é um mapa de luz pintado por região (`luzes.js`). Quem muda `onBeforeCompile` não pode injetar duas vezes (o pescador sumiu assim).
- **Obstáculos:** `obstaculos.js` lê as peças com `vertexColors`; o que se mexe fica marcado onde nasceu.
- **Nada montado durante a pesca:** objeto, material ou textura novos entram em `prepararTudo()`. Era a causa das quedas de fluidez.
- **Miniaturas (`retrato`, `varas3d.js`):** não descartar o último material de cada tipo, senão o programa gráfico é recompilado a cada foto (travava o começo do jogo até a 0.28.7). Foto nova que as telas usam entra em `fotosDasTelas` (`ui.js`).
- **Pontes (`mapas.js`):** `cruzaPonte` barra o arremesso, `mergulho` passa a linha por baixo (só com isca ou peixe na água) e `temCorrimao` decide onde há vão. O desenho do corrimão (`mundo.js`) e o caminho usam a mesma regra.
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
- **Enviar ao TestFlight:** subir o número nos três lugares (`CLAUDE.md`); criar `estavel-<versão no ar>` no commit do último envio (`gh run list -w "Enviar ao TestFlight" -L 1 --json headSha`); `git push origin main` e `git push -f origin main:testflight`. Conferir em Actions e anotar em `PUBLICACAO.md`.

## Medição da montagem (01/01, navegador)
- Gerar as peças fixas é cerca de metade da montagem; guardá-las ocuparia 30 a 64 MB por mapa.
- Copas da mata distante: 24 a 28% dos vértices (Amazônia e Jauru). Próximo passo proposto: repetir o mesmo modelo (instancing); aguarda o ok dele.
