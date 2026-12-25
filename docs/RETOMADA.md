# Retomada

Atualizado em 25/12/2026.

## Onde paramos
**0.13.0:** ondas 7 a 10 numa entrega só, a pedido do Kenidy, mais a correção das travadinhas e da linha por baixo dos objetos, carregamento e início refeitos e marca nova. Regras em `PROJETO.md`; o que cada onda trouxe, em `ROADMAP.md`.

**Testado no navegador:** cinco regiões de dia e de noite, todas as telas, capturas, tutorial, robô de pesca e simulação da economia. **Falta no iPhone:** fluidez, salvar e compartilhar foto, vibração, som novo, e o Litoral, que ele nunca abriu.

**Voltar atrás:** ramos `estavel-0.8.0`, `estavel-0.9.3`, `estavel-0.10.0`, `estavel-0.11.0`, `estavel-0.12.0`.

## Próximo passo
1. Ouvir o teste da 0.13.0. Se houver engasgo, pedir o registro do jogo (mostra os quadros por segundo).
2. Ele escolher a marca: A Salto (no app), B Boia, C Pescador, D Madeira. `python3 arte/marca/gerar.py b` troca o ícone; o logo do jogo sai de `arte/logo.py`.
3. Onda 11: login, nuvem e hora do servidor. Depende de ele decidir o serviço e criar as contas.

## Modelos e artes
- Pescador: `arte/pescador.py` grava `web/src/modelos/pescador.bin`. Cabelos, chapéus e estampas ficam em `pescador.js`.
- Peixes: `peixe3d.js`. Cada espécie aponta para um formato (`FORMAS`, `DE`).
- Varas: `varas3d.js`. Cenário: `mundo.js`; armazém e enfeites de festa: `vila.js`.
- Marca e ícone: `arte/marca/`. Logo: `arte/logo.py`. Tela do mapa: `arte/mapa/`.

## Mapa do código (`web/src/`)
| Parte | Arquivos |
|---|---|
| Partida, câmera, gestos | `main.js` |
| Regras e números | `regras.js`, `relogio.js`, `progresso.js`, `peixes.js`, `roupas.js`, `lendas.js` |
| Cena | `mundo.js`, `vila.js`, `mapas.js`, `caminho.js`, `efeitos.js`, `pescador.js`, `peixe3d.js`, `varas3d.js`, `tralha.js`, `achados.js`, `vitrine.js` |
| Telas | `ui.js`, `telas-album.js`, `telas-loja.js`, `telas-diario.js`, `telas-captura.js`, `icones.js`, `desenhos.js`, `estilo.css` |
| iPhone, som, registro | `sistema.js`, `registro.js` |

## Comandos
- Testar no navegador: `cd web && npm ci && npm run build`, abrir `web/dist/index.html`.
- Economia: ver o topo de `ferramentas/economia.js`.
- Enviar ao TestFlight: `git push -f origin main:testflight`. Se faltar máquina `macos-15` no GitHub, usar `macos-15-intel` só no ramo de envio.
