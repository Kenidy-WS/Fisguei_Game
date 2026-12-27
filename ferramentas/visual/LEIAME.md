# Testes visuais no navegador
Capturas do jogo sem iPhone, com o desenho feito por software (lento, não mede fluidez).

**Preciso:** Node, Python com `playwright` (e o Chromium dele) e ImageMagick. As imagens saem na pasta em que você está; use uma pasta fora do repositório.

1. `bash ferramentas/visual/preparar.sh` monta a cópia de teste em `/tmp/fisguei-prova`. Repetir a cada mudança no código.
2. Rodar com `python3 <repositório>/ferramentas/visual/...`:

| Arquivo | Para quê |
|---|---|
| `inicio.py jauru@17:30,login@10:30 [L A]` | carregamento, início e entrada no mapa (`i0a.png` a `i0e.png`) |
| `captura.py nome dourado,lambari [regiao]` | peixe saindo da água, quadro a quadro (`cap_nome.jpg`) |
| `perto.py` | boca, anzol e isca de perto (`p1.jpg`) e cartões da captura (`p2.png`) |
| `briga.py` | espera, briga e salto, dos dois lados (`br.jpg`) |
| `recados.py jauru:3.5:-2:dourado,... [L A]` | fala e bilhete; diz se o balão cobre a ação (`v.png`) |
| `toques.py` | bilhete puxado e tocado, objeto achado, tutorial, tempos de entrada (`v.png`) |
| `foto.py jauru@2026-12-26T17:40:dourado:20:terra ...` | foto da captura nas três molduras (`foto_0.jpg`) e a tela de escolha (`tela_0.png`). No fim: peso e `terra`, `sentado` ou `ela` |
| `cena.py saida.png regiao hora 'x,y,z,ax,ay,az,fov'` | qualquer ângulo, em relação ao pescador |
| `peso.py` | custo de desenhar e de montar cada mapa; comparar com `PROVA=` de outra versão |
| `fluidez.py [mapas]` | entrada pela placa e caminhada, quadro a quadro |
| `filma.py regiao hora clima quadros saida` | quadros para vídeo de protótipo |

Regiões: `lago`, `jauru`, `pantanal`, `amazonia`, `litoral`.
