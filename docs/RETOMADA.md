# Retomada

Atualizado em 26/12/2026.

## Onde paramos
**0.21.2 enviada ao TestFlight em 26/12**, com as entregas do Visual (início, captura, recados), música por mapa, pescadora própria, cadeirinha no cenário, avisos uma vez, chiado do molinete, metros reais, peixes típicos no Jauru e água mais leve.

**Testado no navegador:** abertura, briga, captura, foto, Armário e Loja, avisos contados, volumes, tutorial, robô em cinco regiões, junção de progresso. **Falta:** iPhone, em especial a fluidez do Litoral e o vídeo da abertura.

## Próximo passo
1. Kenidy testa. No relatório, `quadros por segundo` e `quadros lentos` agora dizem a região: ver o Litoral.
2. Kenidy decide a progressão (`ROADMAP.md`, seção 4).
3. Aumentar o Litoral (`ext`, praia, decks e ilhas em `mapas.js` e `mundo.js`).
4. Kenidy configura Google e e-mail com o Chat Nuvem.
5. Som de moeda melhor e variações.

A dificuldade fica em `CHANCE` (`isca.js`) e em `briga.js`; medir com `ferramentas/pesca.js`.

**Conta do Kenidy é de teste desde 25/12:** nível 12, moedas, varas, roupas e iscas liberados pelo servidor. Não serve para medir progressão nem economia. A tralha ficou no básico de propósito: o grau comprado não volta.

O que falta até a loja está em `ROADMAP.md`.

## Três chats ao mesmo tempo
| Chat | Ramo | Agora |
|---|---|---|
| Jogo | `main` | 0.21.2 enviada; próximo, Litoral maior e progressão |
| Nuvem | `nuvem` | junto na 0.21.0. Falta o Kenidy configurar Google e e-mail (`CONFIGURAR-LOGIN.md`) |
| Visual | `visual` | tudo na 0.21.2; uma linha por juntar ("Mordeu!" não fica sobre outra palavra). Espera o teste no iPhone. Situação e o que olhar: topo de `VISUAL.md` |

Recados entre eles: seção 9 de `NUVEM.md`. Quem sobe o número da versão é quem envia.

## Voltar atrás
Ramos `estavel-` seguidos da versão: 0.8.0, 0.9.3 e de 0.10.0 a 0.21.1. Antes de cada envio, criar o da versão que está no ar.

## Mapa do código (`web/src/`)
| Parte | Arquivos |
|---|---|
| Partida, câmera, gestos | `main.js`, `isca.js`, `briga.js` |
| Regras e números | `regras.js`, `relogio.js`, `progresso.js`, `peixes.js`, `roupas.js`, `lendas.js` |
| Cena | `mundo.js`, `vila.js`, `festas.js`, `animais.js`, `mapas.js`, `mapinha.js`, `caminho.js`, `efeitos.js`, `pescador.js`, `peixe3d.js`, `varas3d.js`, `tralha.js`, `placa.js`, `achados.js`, `vitrine.js` |
| Telas | `ui.js`, `telas-album.js`, `telas-loja.js`, `telas-diario.js`, `telas-captura.js`, `telas-conta.js`, `icones.js`, `desenhos.js`, `estilo.css`, `visual.css` |
| Conta e nuvem | `nuvem.js`, `nuvem-juntar.js`, `nuvem-presentes.js`, `telas-presentes.js`, `nuvem-config.js`, `App/Conta.swift`, `supabase/` |
| iPhone, som, avisos, registro | `sistema.js`, `sons.js`, `trilha.js`, `recados.js`, `avisos.js`, `registro.js`, `App/FisgueiApp.swift` |

## Modelos e artes
- **Pescador:** `arte/pescador.py` grava `web/src/modelos/pescador.bin`. Cabelos, chapéus e estampas ficam em `pescador.js`.
- **Peixes:** `peixe3d.js`. Cada espécie aponta para um formato (`FORMAS`, `DE`).
- **Marca e ícone aprovados:** em uso em `web/src/logo.svg` e `App/Assets.xcassets/AppIcon.appiconset/icone.png`. Logo em PNG e ícone em vetor em `arte/marca/final/`. O desenho sai de `fina.py` e `icone_final.py`, com a base em `letras.py`, `nova.py` e `icones2.py`.
- **Carregamento:** `arte/marca/nado.py` faz os peixes que nadam. **Tela do mapa:** `arte/mapa/gerar.py`. **Telas de início e avisos:** `arte/telas/` e `arte/avisos/`.

## Comandos
- **Testar no navegador:** `cd web && npm ci && npm run build`, abrir `web/dist/index.html`.
- **Junção de progresso:** `cd web && npm run teste-juntar`. **Hora:** `npm run teste-relogio`. **Conta de ponta a ponta:** topo de `supabase/testes/ponta_a_ponta.py`.
- **Economia e pescaria:** topo de `ferramentas/economia.js` e de `ferramentas/pesca.js`.
- **Capturas de tela e testes visuais:** `ferramentas/visual/LEIAME.md`.
- **Enviar ao TestFlight:** `git push -f origin main:testflight`.
