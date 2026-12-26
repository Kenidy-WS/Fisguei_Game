# Ondas até o lançamento

Atualizado em 26/12/2026, na 0.22.0. Plano aprovado pelo Kenidy em 25/12. Uma onda só fecha quando ele validar no iPhone.

## 1. Feito
| Onda | Entrega | Versão |
|---|---|---|
| 1 a 5 | Base, jogo jogável, cara de jogo, mapa vivo, remodelagem | até 0.11.0 |
| 6 | Pesca com risco, peixe que escapa, achados, tutorial | 0.12.0 |
| 7 a 10 | Peixe em destaque, volta diária, armazém e personagem, clima, eventos e viveiro | 0.13.0 |
| Ajustes | Fluidez, festas, óculos, cadeirinha, notificações, foto, marca e ícone | 0.14.0 |
| Mira | Arrastar na água mira; telas de conta | 0.15.0 |
| Gráficos | Luz, água, peixes, vegetação, noite, pescador | 0.16.0 |
| Briga | Um jeito por espécie, lendários em etapas | 0.17.0 |
| 11A | Conta com a Apple, nuvem e jogo sem internet | 0.18.0 |
| Revisão | Briga legível, início, Ajustes, textos | 0.19.0 |
| Pescaria | Mordida menos garantida, trabalhar a isca, artificial, tamanhos | 0.20.0 |
| Emoção | Briga em três atos, Loja e Armário, sons gravados | 0.21.0 |
| N2 e N3 | Hora do servidor; presentes e códigos | 0.21.0 |
| Correções | Botão único, acessórios combinados, abas | 0.21.1 |
| Som e início | Telas de início, captura e recados do Visual, música por mapa, pescadora, cadeirinha no cenário | 0.21.2 |
| Fluidez da abertura | Imagem desde o toque no ícone, barra sem salto, viagem só abre com a cena firme, linha em curva | 0.21.3 |
| Progressão, peixes e amigos | Curva mais longa, maestria, colecionador; 27 peixes; telas de amigos (servidor a fazer) | 0.22.0 |

### Ondas propostas em `historico/PLANO-IDEIAS.md`
| Onda | Situação |
|---|---|
| 1. Briga e captura legíveis | feita |
| 2. Medir antes de mexer | feita (`ferramentas/`) |
| 3. Peixe que nem sempre vem | feita |
| 4. Trabalhar a isca | feita |
| 5. Iscas e modos | feita |
| 6. Som | feita na 0.21.2; faltam moeda melhor e variações |
| N1. E-mail e Google | código pronto; falta configurar |
| N2. Hora do servidor | feita |
| N3. Presentes e códigos | feita; falta provar com um presente de verdade |
| N4. Eventos pelo servidor | não começou |
| Social. Perfil público, amigos, dupla | não começou |
| Tinta por peça | cancelada por ele: roupa tem cor fixa |

## 2. Agora: 0.22.0 no TestFlight
Kenidy avalia o som do peixe (F), a progressão e os peixes novos. O Chat Nuvem cria as funções de amigos (`NUVEM.md`, seção 10).

**Ordem aprovada por ele em 26/12, 12:25:** 1. sons e progressão, 2. peixes novos, 3. perfil e amigos (feitas no jogo), **4. mapas maiores, 5. barco**. Login com Google e e-mail e a prova do presente ficam parados.

## 3. Próximas ondas
| Ordem | Onda | Entrega | Quem | Pronto quando |
|---|---|---|---|---|
| 1 | Progressão | Curva mais longa depois da Amazônia e metas depois do álbum (seção 4) | Jogo | Simulação nos marcos novos e ele aprovar |
| 2 | Entrar com e-mail e Google | Configurar (`CONFIGURAR-LOGIN.md`) | Kenidy e Nuvem | Três formas funcionando |
| 3 | Provar um presente | Criar um presente e resgatar | Kenidy e Nuvem | Chega uma vez só |
| 4 | Perfil e amigos, 1ª parte | Perfil público e amigos por código, com álbum do amigo | Nuvem e Jogo | Duas contas se veem |
| 5 | Mapas maiores | Litoral primeiro (pedido dele), depois Jauru, Pantanal e Amazônia, do tamanho do Lago | Jogo | Cada um com dois ou mais pontos de pesca próprios |
| 6 | Monetização | Anúncio opcional com recompensa e compra para remover anúncios (a confirmar) | Jogo | Testados no TestFlight |
| 7 | Nome e beta externo | INPI; grupo de testadores | Kenidy | Um amigo jogando |
| 8 | 11D, Loja | Exigências da Apple, ficha, capturas (`PUBLICACAO.md`) | todos | Aprovado pela Apple |

**Entraram em 26/12, 11:52 (ordem sugerida, a confirmar com ele):**
- **Peixes novos**, depois da progressão. Pesquisar em fonte confiável antes de criar. Candidatos: trairão, tucunaré-azul, apapá, piranha-preta, pirapitinga, poraquê, arraia de rio, camurupim, olho-de-boi, dourado-do-mar, atum, marlim-azul. Mexe na meta do álbum e na economia: rodar a simulação de novo.
- **Barco**, junto ou depois de "Mapas maiores". Partes: 1. embarcar e desembarcar no trapiche; 2. guiar tocando na água, com caminho só por água; 3. lançar, brigar e mostrar o peixe a bordo; 4. balanço, rastro, som e modelos de barco. Peixes de mar aberto combinam com ele.

A onda 4 estava para depois do lançamento. Pode continuar lá: não trava a loja. Se entrar antes, exige bloquear, denunciar e filtro de nome.

Depois do lançamento: amigo online, pescar em dupla, torneio entre amigos, eventos pelo servidor, Android. Adiado por ele: soltar ou vender o peixe.

## 4. Progressão: avaliação de 26/12
Simulação de `ferramentas/economia.js` (`MIN=45` para 45 minutos), sem ajuda de compra ou presente.

| Marco | 15 min por dia | 45 min por dia |
|---|---|---|
| Pantanal | dia 2 | dia 1 |
| Amazônia | dia 8 | dia 3 |
| Litoral | dia 17 | dia 6 |
| 60 espécies | dia 28 | dia 10 |
| Tralha no máximo | dia 31 | dia 14 |
| Moedas paradas no dia 60 | 43 mil | 161 mil |

**Conclusão:** começo bom, fim curto. Quem joga muito acaba em duas semanas e as moedas perdem a função.

**Aprovada por ele em 26/12, 11:20, com as quatro partes. Feita na 0.22.0; números em vigor em `PROJETO.md`:**
1. Manter a primeira semana como está, com os prêmios de chegada.
2. Esticar só depois do nível 5: níveis, graus 3 a 5 da tralha e varas de topo. Primeira conta testada: XP `120 + 420(n-1) + 85·max(0, n-4)²`, graus 90, 300, 1.100, 3.400 e 8.500, carbono 4.800, carretilha 2.200. Resultado: 60 espécies no dia 40 (15 min) e 14 (45 min); tralha no dia 51 e 22.
3. Só preço não basta para quem joga muito. Criar **maestria por peixe** (bronze, prata e ouro, por quantidade e troféu), com molduras e títulos. São 180 metas com os mesmos 60 peixes.
4. Destino para as moedas: varas e roupas de colecionador.

## 5. Validar no iPhone
- **0.21.2:** abertura com vídeo, cadeirinha, pescadora, músicas, som de mira, avisos.
- **0.21.1:** botão único, acessórios combinados, volumes.
- **0.21.0:** emoção e duração da briga, sons, presentes nos Ajustes.
- **Antes:** modo avião, apagar e reinstalar.

## 6. Melhorias, sem travar o lançamento
- Som de moeda melhor e variações de cada som.
- Mais varas, pinturas e roupas. Outros prédios, como oficina e roupeiro.
- À espera do Kenidy: opção de qualidade gráfica ou economia de bateria; vibração própria para cada truque da briga.

## 7. O que o código já deixa preparado
- **Hora:** vem só de `relogio.js`.
- **Dupla e amigos:** pescador, vara, linha e peixe são criados por função, então cabem dois na cena. O torneio separa placar e rivais (`torneio` em `regras.js`).
- **Mapas maiores:** o tamanho é de cada mapa (`ext` em `mapas.js`). Para crescer outro: `ext`, o desenho da água, pontes e decks.
- **Outros prédios:** `vila.js` ergue o armazém a partir de uma posição.
- **Varas:** modelo novo entra em `varas3d.js` e `VARAS`.
