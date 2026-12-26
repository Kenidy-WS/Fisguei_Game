# Retomada

Atualizado em 25/12/2026.

## Onde paramos
**0.20.0 enviada ao TestFlight.** Ondas de pescaria do `PLANO-IDEIAS.md`: `isca.js` (espera, chances, técnicas), artificial sem boia, modos Esportiva e Tranquila, botão e avisos novos, tamanho dos peixes, economia refeita.

**Testado no navegador:** robô pescando em quatro regiões, tutorial, artificial, linha arrebentada, telas em 393x852 e 375x667, junção de progresso.
**Falta:** tudo no iPhone. A ponta a ponta da conta não foi rodada (nada mudou na conta nem no formato do salvamento).

## Próximo passo
**Plano aprovado em 25/12, 21:58.** O Kenidy testa a 0.20.0 e manda o relatório: a linha `resumo:` traz lançamentos, mordidas, vazios por motivo e perdas. Ajustar a dificuldade por `CHANCE` em `isca.js`, medindo com `ferramentas/pesca.js`.

**Conta do Kenidy é de teste desde 25/12:** nível 12, moedas, varas, roupas e iscas liberados pelo servidor. Não serve para medir progressão nem economia. A tralha ficou no básico de propósito: o grau comprado não volta.

**Teste da 0.19.0 no iPhone (20:55 a 21:04):** 57 quadros por segundo na abertura, nenhum "quadros lentos"; 10 arremessos, 7 peixes, 2 perdidos. Falta a opinião dele, o modo avião e reinstalar.

1. **Kenidy testa a 0.20.0** e manda o relatório de Ajustes > Relatar um problema.
2. Chat Jogo: onda de som. Os arquivos estão listados em `IDEIAS.md`; `opengameart.org` está bloqueado no ambiente, e ele precisa liberar o endereço ou anexar os arquivos.
3. Chat Nuvem: 11B, e-mail e Google.
4. Chat Visual: ajustar o que ele apontar.

O que falta até a loja está em `ROADMAP.md`.

## Três chats ao mesmo tempo
| Chat | Ramo | Agora |
|---|---|---|
| Jogo | `main` | 0.20.0 enviada; próxima é o som |
| Nuvem | `nuvem` | 11C, 11B e presentes **prontos para juntar**, banco no ar. Falta o Kenidy configurar Google e e-mail (`CONFIGURAR-LOGIN.md`) |
| Visual | `visual` | fazendo ícone de iscas e cor por peça |

Recados entre eles: seção 9 de `NUVEM.md`. Quem sobe o número da versão é quem envia.

## Voltar atrás
Ramos `estavel-` seguidos da versão: 0.8.0, 0.9.3 e de 0.10.0 a 0.19.0. Antes de cada envio, criar o da versão que está no ar.

## Mapa do código (`web/src/`)
| Parte | Arquivos |
|---|---|
| Partida, câmera, gestos | `main.js`, `isca.js`, `briga.js` |
| Regras e números | `regras.js`, `relogio.js`, `progresso.js`, `peixes.js`, `roupas.js`, `lendas.js` |
| Cena | `mundo.js`, `vila.js`, `festas.js`, `animais.js`, `mapas.js`, `mapinha.js`, `caminho.js`, `efeitos.js`, `pescador.js`, `peixe3d.js`, `varas3d.js`, `tralha.js`, `achados.js`, `vitrine.js` |
| Telas | `ui.js`, `telas-album.js`, `telas-loja.js`, `telas-diario.js`, `telas-captura.js`, `telas-conta.js`, `icones.js`, `desenhos.js`, `estilo.css`, `visual.css` |
| Conta e nuvem | `nuvem.js`, `nuvem-juntar.js`, `nuvem-presentes.js`, `telas-presentes.js`, `nuvem-config.js`, `App/Conta.swift`, `supabase/` |
| iPhone, som, avisos, registro | `sistema.js`, `avisos.js`, `registro.js`, `App/FisgueiApp.swift` |

## Modelos e artes
- **Pescador:** `arte/pescador.py` grava `web/src/modelos/pescador.bin`. Cabelos, chapéus e estampas ficam em `pescador.js`.
- **Peixes:** `peixe3d.js`. Cada espécie aponta para um formato (`FORMAS`, `DE`).
- **Marca e ícone aprovados:** em uso em `web/src/logo.svg` e `App/Assets.xcassets/AppIcon.appiconset/icone.png`. Logo em PNG e ícone em vetor em `arte/marca/final/`. O desenho sai de `fina.py` e `icone_final.py`, com a base em `letras.py`, `nova.py` e `icones2.py`.
- **Carregamento:** `arte/marca/nado.py` faz os peixes que nadam. **Tela do mapa:** `arte/mapa/gerar.py`.

## Comandos
- **Testar no navegador:** `cd web && npm ci && npm run build`, abrir `web/dist/index.html`.
- **Junção de progresso:** `cd web && npm run teste-juntar`. **Hora:** `npm run teste-relogio`. **Conta de ponta a ponta:** topo de `supabase/testes/ponta_a_ponta.py`.
- **Economia e pescaria:** topo de `ferramentas/economia.js` e de `ferramentas/pesca.js`.
- **Enviar ao TestFlight:** `git push -f origin main:testflight`.
