# Retomada

Atualizado em 25/12/2026.

## Onde paramos
**0.14.0:** responde ao teste dele da 0.13.0 (20 pedidos, em `IDEIAS.md`): fluidez, mapinha que desliza, captura com o peixe em destaque, rosto novo, peixes e cenário mais detalhados, nove festas automáticas, óculos polarizado, cadeirinha, telas condensadas, textos, marca Pescador e ícone da boia aprovados, notificações, foto em pé e carregamento novo.

**Testado no navegador:** cinco regiões, as nove festas com data simulada, todas as telas, capturas, tutorial e robô de pesca. **Falta no iPhone:** quadros por segundo (o registro da 0.13.0 mostrava 35 a 46), mapinha com o dedo, pinça no mapa, vibração, salvar foto, notificações.

**Voltar atrás:** ramos `estavel-0.8.0`, `0.9.3`, `0.10.0`, `0.11.0`, `0.12.0` `0.13.0` e `0.15.0` (prefixo `estavel-`).

**0.15.0:** arrastar na água mira, em vez de mover o mapa, e as telas de login e conta (`telas-conta.js`), que ficam escondidas até o ramo `nuvem` entrar. Testado no navegador: mira nas cinco regiões e o fluxo inteiro com a conta de teste (`web/teste/conta-falsa.js`). Falta no iPhone: a mira com o dedo, o teclado sobre as folhas de e-mail, código e nome.

**0.19.0:** briga legível, início, Ajustes, textos, transições e fluidez, a partir do teste dele na 0.18.0 (login com a Apple provado no iPhone dele). O relatório agora registra "quadros lentos" e em que fase. Volta: `estavel-0.18.0`.

**0.18.0:** conta obrigatória com a Apple, progresso na nuvem e jogo sem internet (`nuvem.js`, `App/Conta.swift`). Testada com servidor simulado e banco de verdade; falta entrar com a Apple num iPhone. A volta é o ramo `estavel-0.17.0`.

**0.17.0:** briga com personalidade (`briga.js`). Testada no navegador por um robô que responde aos truques e outro que os ignora, em 23 espécies e nas cinco regiões. Falta no iPhone: tempo de reação, vibração e o arrasto no botão.

**0.16.0:** só visual (`VISUAL.md`): luz, água, peixes, vegetação, noite, pescador novo e telas de entrada e conta redesenhadas. A mira da 0.15.0 vai junto. Falta no iPhone: quadros por segundo e a aprovação dele. **Se ele não gostar:** voltar ao ramo `estavel-0.15.0`.

## Três chats ao mesmo tempo
| Chat | Ramo | Agora |
|---|---|---|
| Jogo | `main` | 0.18.0 no TestFlight, com conta e nuvem |
| Nuvem | `nuvem` | 11A2 no ar; login e envio provados no iPhone. Falta modo avião e reinstalar. Depois: 11B |
| Visual | `visual` | 0.16.0 no `main` e no TestFlight; espera o teste dele (`VISUAL.md`) |

## Próximo passo
1. **Kenidy testar a 0.19.0 no iPhone:** abertura, briga (anel e barra) e fluidez; mandar o relatório de Ajustes > Relatar um problema.
2. Pescar em modo avião e ver o selo voltar para "Salvo".
3. Chat Jogo: som gravado e trilha por região (aprovado por ele em 25/12).
4. Chat Nuvem: 11B, entrar com e-mail e Google.
5. Chat Visual: ajustar o que ele apontar (`VISUAL.md`).
6. Nome e slogan: ele quer avaliar outros; falta busca no INPI (`IDEIAS.md`).

## Modelos e artes
- Pescador: `arte/pescador.py` grava `web/src/modelos/pescador.bin`. Cabelos, chapéus e estampas ficam em `pescador.js`.
- Peixes: `peixe3d.js`. Cada espécie aponta para um formato (`FORMAS`, `DE`).
- Varas: `varas3d.js`. Cenário: `mundo.js`; armazém: `vila.js`; festas: `festas.js`; bichos: `animais.js`.
- Marca e ícone aprovados: `arte/marca/final/` (saem de `fina.py` e `icone_final.py`). No app: `web/src/logo.svg` e `AppIcon`. `nado.py` faz os peixes que nadam na tela de carregar. Tela do mapa: `arte/mapa/`.

## Mapa do código (`web/src/`)
| Parte | Arquivos |
|---|---|
| Partida, câmera, gestos | `main.js` |
| Regras e números | `regras.js`, `relogio.js`, `progresso.js`, `peixes.js`, `roupas.js`, `lendas.js` |
| Cena | `mundo.js`, `vila.js`, `festas.js`, `animais.js`, `mapas.js`, `mapinha.js`, `caminho.js`, `efeitos.js`, `pescador.js`, `peixe3d.js`, `varas3d.js`, `tralha.js`, `achados.js`, `vitrine.js` |
| Telas | `ui.js`, `telas-album.js`, `telas-loja.js`, `telas-diario.js`, `telas-captura.js`, `telas-conta.js`, `icones.js`, `desenhos.js`, `estilo.css` |
| Conta e nuvem (ramo `nuvem`) | `nuvem.js`, `nuvem-config.js`, `App/Conta.swift`, `supabase/` |
| iPhone, som, registro | `sistema.js`, `registro.js` |

## Comandos
- Testar no navegador: `cd web && npm ci && npm run build`, abrir `web/dist/index.html`.
- Economia: ver o topo de `ferramentas/economia.js`.
- Enviar ao TestFlight: `git push -f origin main:testflight`. Se faltar máquina `macos-15` no GitHub, usar `macos-15-intel` só no ramo de envio.
