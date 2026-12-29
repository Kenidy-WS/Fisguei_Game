# Retomada

Atualizado em 28/12/2026. Última versão enviada: 0.28.2.

## Onde paramos
**0.28.3 em andamento (28/12, noite). Nada enviado ao TestFlight ainda.** Estado de cada item (feito no código = corrigido e rodado no navegador do robô, sem erro; "não testado" = só escrito, sem checagem):
- Cadeirinha some ao trocar de mapa (`main.js`, `vestirRegiao`): feito, não testado no jogo.
- Pé flutuando na ponte (`mapas.js` `sobreTabua`, `main.js`): feito, conferido com os dados dos 5 mapas (fim da ponte cai para a água).
- Aba Semana com `<i>` como texto (`telas-diario.js`): feito, abre sem erro.
- Meus itens, abas por baixo do título (`estilo.css`): ajuste preventivo; não reproduzi o corte.
- Engasgo ao voltar do segundo plano: NÃO corrigido. Só há um log `primeiro quadro ao voltar` para medir.
- Recolher com um toque no pescador (`main.js`, `toque`): feito, não testado.
- Opção Iluminação removida; hora do servidor para todos: feito, conferido (texto sumiu do menu).
- Lampiões nas pontes e decks à noite (`mundo.js`): feito, visto na captura noturna.
- Lampiões da varanda do rancho (`rancho.js`): feito, NÃO confirmado visualmente.
- Lanterna do pescador à noite (`main.js`): feito, visto na captura noturna.
- Corrida mais lenta e pulo menor (`main.js`): feito; duas capturas pescadas sem erro; sensação no iPhone não testada.
- Textos de enfeites de festas (`ui.js`): feito.
- Ano Novo, versão A (`festas.js`): fogo a cada 12 a 22 s, um por vez, 36 pontos, brilho 0,6, estrela no letreiro. Os fogos foram checados pelo código; a estrela não apareceu na captura (câmera longe do letreiro).
- Barra de carregamento (`visual.css`): borda 1,5 px e 2,5 px. Aplicada, sem comparação visual no jogo ainda.
- Linha durante a briga (`main.js`, `simularLinha`): gravidade reduzida quando a linha está esticada e tensão mínima de 0,6 na briga. Na captura, a linha durante a briga ficou em arco contínuo; antes, descia reta da ponta e dobrava. A linha antes da mordida (solta, pendurada) não mudou.
- Protótipo publicado: https://claude.ai/artifact/Q3WtgHgYy44RAkQ5A79CWS (barra e Ano Novo, versão A).

Pendências: engasgo; linha antes da mordida; checar no iPhone a estrela, a barra, os lampiões do rancho e a briga.

**0.28.2 no TestFlight** (build 52, 28/12), beta externo no ar. Entrou desde a 0.27.0: `nuvem` e `visual` juntados (pescador novo, fim dos mapas, quarto de Meus itens), telas de nome, atualização e manutenção, três iscas artificiais, barba, provador, carregamento e entrada com o pescador novo e peixe correndo mais na briga. Versões: `historico/VERSOES.md`.

## Próximo passo
1. **Ele valida no iPhone** (`TESTES.md`). Perguntar primeiro se a corrida do peixe ficou pouca, boa ou exagerada (`main.js`, variável `corrida`) e se a marca parou de piscar.
2. Mandar a versão ao beta externo (App Store Connect; ele faz).
3. Antes da loja: endereço real no botão "Atualizar" (`FisgueiApp.swift`, caso `atualizar`) e a lista de `PUBLICACAO.md`.

**Decisões em vigor:** barco adiado (26/12). A conta dele é de teste desde 25/12 (nível 12, tudo liberado): não serve para medir progressão; a tralha ficou no básico de propósito.

## Três chats
| Chat | Ramo | Agora |
|---|---|---|
| Jogo | `main` | aguardando o teste dele |
| Nuvem | `nuvem` | tudo juntado ao `main`; sem pendência de código |
| Visual | `visual` | tudo juntado ao `main`; trazer o `main` antes de mexer (ver recados) |

Recados: `NUVEM.md` §9.

## Voltar atrás
`estavel-X` guarda o código da versão X, que estava no ar antes do envio seguinte: 0.8.0, 0.9.3, de 0.10.0 a 0.28.1 (`0.27.0-48` e `-49` são builds da 0.27.0). `ensaio-nuvem`, `prova`, `mapa-vivo` e `marca-nova` são estudos antigos.

## Mapa do código (`web/src/`)
| Parte | Arquivos |
|---|---|
| Partida, câmera, gestos | `main.js`, `isca.js`, `briga.js` |
| Regras e números | `regras.js`, `relogio.js`, `progresso.js`, `peixes.js`, `roupas.js`, `lendas.js` |
| Cena | `mundo.js`, `vila.js`, `festas.js`, `animais.js`, `mapas.js`, `mapinha.js`, `caminho.js`, `efeitos.js`, `leveza.js`, `pescador.js`, `pescador-ossos.js`, `pescador-ela.js`, `pescador-tecido.js`, `palco.js`, `rancho.js`, `placa-rancho.js`, `lugares.js`, `tons.js`, `iscas3d.js`, `peixe3d.js`, `varas3d.js`, `tralha.js`, `placa.js`, `achados.js`, `vitrine.js` |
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
- **Enviar ao TestFlight:** subir o número nos três lugares (`CLAUDE.md`); criar `estavel-<versão no ar>` no commit do último envio (`gh run list -w "Enviar ao TestFlight" -L 1 --json headSha`); `git push origin main` e `git push -f origin main:testflight`. Conferir em Actions e anotar em `PUBLICACAO.md`.
