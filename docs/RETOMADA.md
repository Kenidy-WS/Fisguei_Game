# Retomada

Atualizado em 25/12/2026.

## Onde paramos
**0.14.0:** responde ao teste dele da 0.13.0 (20 pedidos, em `IDEIAS.md`): fluidez, mapinha que desliza, captura com o peixe em destaque, rosto novo, peixes e cenário mais detalhados, nove festas automáticas, óculos polarizado, cadeirinha, telas condensadas, textos, marcas A e C refeitas, quatro ícones, notificações, foto em pé e carregamento novo.

**Testado no navegador:** cinco regiões, as nove festas com data simulada, todas as telas, capturas, tutorial e robô de pesca. **Falta no iPhone:** quadros por segundo (o registro da 0.13.0 mostrava 35 a 46), mapinha com o dedo, pinça no mapa, vibração, salvar foto, notificações.

**Voltar atrás:** ramos `estavel-0.8.0`, `0.9.3`, `0.10.0`, `0.11.0`, `0.12.0` e `0.13.0` (prefixo `estavel-`).

## Próximo passo
0. **Não enviar ao TestFlight antes de ele avaliar marca e ícone** (pedido dele em 25/12, 09:51; imagens de antes e agora já enviadas). Só esta versão.
1. Ouvir o teste da 0.14.0 e pedir o Relatório de problemas (Ajustes), que mostra os quadros por segundo.
2. Ele escolher marca e ícone: `python3 arte/marca/desenho.py marca c icone vara` grava os dois.
3. Onda 11 (login e nuvem): **em andamento em outro chat**, no ramo `nuvem`, com Supabase. Não começar por aqui; ver `NUVEM.md`.

## Modelos e artes
- Pescador: `arte/pescador.py` grava `web/src/modelos/pescador.bin`. Cabelos, chapéus e estampas ficam em `pescador.js`.
- Peixes: `peixe3d.js`. Cada espécie aponta para um formato (`FORMAS`, `DE`).
- Varas: `varas3d.js`. Cenário: `mundo.js`; armazém: `vila.js`; festas: `festas.js`; bichos: `animais.js`.
- Marca e ícone: `arte/marca/desenho.py` (tudo em curvas). `nado.py` faz os peixes que nadam na tela de carregar. Tela do mapa: `arte/mapa/`.

## Mapa do código (`web/src/`)
| Parte | Arquivos |
|---|---|
| Partida, câmera, gestos | `main.js` |
| Regras e números | `regras.js`, `relogio.js`, `progresso.js`, `peixes.js`, `roupas.js`, `lendas.js` |
| Cena | `mundo.js`, `vila.js`, `festas.js`, `animais.js`, `mapas.js`, `mapinha.js`, `caminho.js`, `efeitos.js`, `pescador.js`, `peixe3d.js`, `varas3d.js`, `tralha.js`, `achados.js`, `vitrine.js` |
| Telas | `ui.js`, `telas-album.js`, `telas-loja.js`, `telas-diario.js`, `telas-captura.js`, `icones.js`, `desenhos.js`, `estilo.css` |
| iPhone, som, registro | `sistema.js`, `registro.js` |

## Comandos
- Testar no navegador: `cd web && npm ci && npm run build`, abrir `web/dist/index.html`.
- Economia: ver o topo de `ferramentas/economia.js`.
- Enviar ao TestFlight: `git push -f origin main:testflight`. Se faltar máquina `macos-15` no GitHub, usar `macos-15-intel` só no ramo de envio.
