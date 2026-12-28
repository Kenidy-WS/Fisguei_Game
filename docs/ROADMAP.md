# Ondas até o lançamento

Atualizado em 28/12/2026. Última versão enviada: 0.27.0. Plano aprovado pelo Kenidy em 25/12. Uma onda só fecha quando ele validar no iPhone.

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
| Progressão, peixes e amigos | Curva mais longa, maestria, colecionador; 27 peixes; amigos por código, com servidor no ar em 26/12 | 0.22.0 |
| Calor | Um terço a menos de triângulos com a mesma imagem, 30 quadros atrás das telas; aviso de presente no Diário | 0.22.1 |
| Foto e acessórios | Foto da captura com três molduras e sete acessórios refeitos | 0.23.0 |
| Mapas maiores | Litoral com cabo e ilhas; lagoas em Jauru, Pantanal e Amazônia; lugares e bosques | 0.24.0 e 0.24.1 |
| Câmera | Afasta no lançamento longo | 0.24.2 |
| Telas, rancho e amigos | Telas novas, rancho do Jauru, minimapa real, desbloquear, status online | 0.25.0 |
| Contas | Google e e-mail, exclusão de conta, conta opcional, telas de carregamento e login | 0.25.1 a 0.26.0 |
| Torneio e ritmo | Torneio semanal com jogadores reais e progressão do beta | 0.27.0 |

### Ondas propostas em `historico/PLANO-IDEIAS.md`
| Onda | Situação |
|---|---|
| 1. Briga e captura legíveis | feita |
| 2. Medir antes de mexer | feita (`ferramentas/`) |
| 3. Peixe que nem sempre vem | feita |
| 4. Trabalhar a isca | feita |
| 5. Iscas e modos | feita |
| 6. Som | feita na 0.21.2; faltam moeda melhor e variações |
| N1. E-mail e Google | feita; ele confirmou que os logins funcionam |
| N2. Hora do servidor | feita |
| N3. Presentes e códigos | feita; falta provar com um presente de verdade |
| N4. Eventos pelo servidor | não começou |
| Social. Perfil público, amigos, dupla | perfil e amigos feitos na 0.22.0; dupla não começou |
| Tinta por peça | cancelada por ele: roupa tem cor fixa |

## 2. Sequência até o teste externo (aprovada em 27/12)
Sem features novas até o teste externo.

| Ordem | Etapa | Entrega | Quem | Pronto quando |
|---|---|---|---|---|
| 1 | Validar a 0.27.0 | Testes de `TESTES.md` e correções | Kenidy e Jogo | Sem bug que atrapalhe jogar |
| 2 | Logins | Google e e-mail no jogo; ele confirmou que os logins funcionam | Kenidy e Nuvem | Três formas entrando no iPhone |
| 3 | Exigências | E-mail de contato, link de privacidade no App Store Connect e informações do teste ("Excluir conta" e privacidade no app: feitos na 0.25.2) | Jogo e Kenidy | Lista de `PUBLICACAO.md` atendida |
| 4 | Teste externo | Grupo, análise da Apple e link público | Kenidy | Um amigo jogando |

## 3. Depois
| Item | Situação |
|---|---|
| Barco | adiado por ele em 26/12. Partes: embarcar no trapiche; guiar pela água; lançar e brigar a bordo; balanço, rastro, som e modelos |
| Provar um presente de verdade | parado |
| Monetização | a confirmar |
| Nome (INPI) e loja (11D) | antes de publicar |
| Ver depois | pescar em dupla, torneio entre amigos, eventos pelo servidor, Android, mais ilhas |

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
Lista única em `TESTES.md`.

## 6. Melhorias, sem travar o lançamento
- Som de moeda melhor e variações de cada som.
- Mais varas, pinturas e roupas. Outros prédios, como oficina e roupeiro.
- À espera do Kenidy: opção de 30 quadros por segundo nos Ajustes, se ainda esquentar; variações de cor dos peixes; vibração própria para cada truque da briga.

## 7. O que o código já deixa preparado
- **Hora:** vem só de `relogio.js`.
- **Dupla e amigos:** pescador, vara, linha e peixe são criados por função, então cabem dois na cena. As marcas do torneio ficam em `torneio` (`regras.js`); a classificação real, em `nuvem-torneio.js` e `telas-torneio.js`.
- **Mapas maiores:** o tamanho é de cada mapa (`ext` em `mapas.js`). Para crescer outro: `ext`, o desenho da água, pontes e decks.
- **Outros prédios:** `vila.js` ergue o armazém a partir de uma posição.
- **Varas:** modelo novo entra em `varas3d.js` e `VARAS`.

## 8. Antes de compras e torneios (anotado em 27/12, a pedido dele)
Hoje o progresso nasce no aparelho e o servidor aceita o que recebe (`0001`); só o torneio e a troca de nome são conferidos lá. Serve para o jogo gratuito, não para dinheiro nem disputa. Planejar junto com o recurso, antes de fazer as telas.

**Compras**
- Item digital no iOS é vendido pela compra no app da Apple (In-App Purchase).
- O servidor confere o recibo com a Apple e registra o que foi comprado; o aparelho não decide.
- Saldo e itens pagos ficam em tabelas que o app não grava, separados do progresso.
- Prever restaurar compras, reembolso, conta apagada e uso sem internet.
- Antes: cadastro de contratos e dados bancários no App Store Connect, revisar termos e privacidade (`site/`).

**Torneios** (o semanal já está no servidor: `NUVEM.md` §13; o abaixo vale para os próximos formatos)
- O servidor define início, fim, regras e prêmio, e entrega o prêmio.
- O resultado enviado pelo aparelho precisa ser conferido (limites por peixe, tempo e quantidade de capturas). Conferir reduz a trapaça, não elimina.
- Precisa de internet; o resto do jogo continua funcionando sem ela.

