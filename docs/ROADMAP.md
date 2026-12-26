# Ondas até o lançamento

Atualizado em 26/12/2026, na 0.21.1. Plano aprovado pelo Kenidy em 25/12. Uma onda só fecha quando ele validar no iPhone.

## Feito
| Onda | Entrega | Versão |
|---|---|---|
| 1 a 5 | Base, jogo jogável, cara de jogo, mapa vivo, remodelagem | até 0.11.0 |
| 6 | Pesca com risco: modo único, peixe que escapa, achados, tutorial | 0.12.0 |
| 7 a 10 | Peixe em destaque, volta diária, armazém e personagem, clima, eventos e viveiro | 0.13.0 |
| Ajustes | Fluidez, festas, óculos, cadeirinha, notificações, foto em pé, marca e ícone | 0.14.0 |
| Mira | Arrastar na água mira; telas de conta | 0.15.0 |
| Gráficos | Luz, água, peixes, vegetação, noite, pescador (`VISUAL.md`) | 0.16.0 |
| Briga | Um jeito por espécie, lendários em três etapas | 0.17.0 |
| 11A | Conta obrigatória com a Apple, nuvem e jogo sem internet (`NUVEM.md`) | 0.18.0 |
| Revisão | Briga legível, início, Ajustes, textos, transições, fluidez | 0.19.0 |
| Pescaria | Mordida menos garantida, trabalhar a isca, artificial, modos, botão e avisos novos, tamanho dos peixes | 0.20.0 |
| Emoção | Briga em três atos, Loja e Armário, sons gravados, presentes, hora do servidor, e-mail e Google prontos para configurar | 0.21.0 |

## Validar no iPhone (0.21.1)
Botão único de mexer e recolher, cadeirinha, acessórios combinados, volumes novos.

Da 0.21.0:
Emoção e duração da briga, abertura sem travar, sons e entrada gradativa, Loja e Armário, presentes nos Ajustes.

Da 0.20.0:
Dificuldade da mordida, leitura do botão, artificial, avisos.

Da 0.19.0:
Fluidez, tempo de reação na briga, arrasto no botão, transições, teclado nas telas de conta, modo avião, apagar e reinstalar.

## Falta para lançar
| Onda | Entrega | Quem | Pronto quando |
|---|---|---|---|
| Início | Tela de início nova | Visual | Ele aprovar |
| Trilha | Música por região; mais variações dos sons e moeda melhor. Cada som passa pela aprovação dele | Jogo | Cada região reconhecível de olhos fechados |
| 11B | Entrar com e-mail e Google: código pronto, falta configurar (`CONFIGURAR-LOGIN.md`) | Kenidy | Três formas funcionando |
| Presentes | No app desde a 0.21.0; falta provar com um presente de verdade | Kenidy e Nuvem | Um presente chega a uma conta uma vez só |
| Monetização | Anúncio opcional com recompensa e compra para remover anúncios (proposta em `PROJETO.md`, a confirmar) | Jogo | Compra e anúncio testados no TestFlight |
| Nome | Busca no INPI; decidir nome e slogan | Kenidy | Nome confirmado |
| Beta externo | Grupo de testadores de fora (`PUBLICACAO.md`) | Kenidy e Jogo | Um amigo jogando |
| 11D | Loja: exigências da Apple, ficha, capturas de tela (`PUBLICACAO.md`) | todos | Aprovado pela Apple |

## Melhorias, sem travar o lançamento
- Crescer Rio Jauru, Pantanal, Amazônia e Litoral: só o Lago tem mapa ampliado.
- Mais varas, pinturas e roupas, para dar destino às moedas depois da Amazônia.
- Outros prédios, como oficina e roupeiro.
- Sugestões à espera do Kenidy: opção de qualidade gráfica ou economia de bateria; vibração própria para cada truque da briga.

## Depois do lançamento
Exigem servidor: amigos, álbum dos amigos, pescar em dupla, outros jogadores no mapa. Também: Android.

Adiado por decisão dele: soltar ou vender o peixe.

## O que o código já deixa preparado
- **Hora:** vem só de `relogio.js`. Trocar pela do servidor é mexer num arquivo.
- **Dupla e amigos:** pescador, vara, linha e peixe são criados por função, então cabem dois na cena. O torneio separa placar e rivais (`torneio` em `regras.js`).
- **Mapas maiores:** o tamanho é de cada mapa (`ext` em `mapas.js`). Para crescer outro: `ext`, o desenho da água, pontes e decks.
- **Outros prédios:** `vila.js` ergue o armazém a partir de uma posição.
- **Varas:** modelo novo entra em `varas3d.js` e `VARAS`.
