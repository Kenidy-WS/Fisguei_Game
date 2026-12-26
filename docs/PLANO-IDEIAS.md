# Fisguei: ideias organizadas e plano das próximas ondas

26/12/2026, a partir da 0.19.0 (`main` em `eb12889`) e das mensagens do Kenidy de 26/12. Escrito no canal de planejamento.

**Para os chats de desenvolvimento:** este documento é para análise e opinião. Nada aqui está aprovado para implementar, a não ser o que estiver marcado como decisão do Kenidy na seção 8. Discordâncias e alternativas são bem-vindas: escrevam o parecer e o Kenidy decide.

**Estado das decisões (26/12):**
- Metas de dificuldade da pesca padrão: **em aberto**.
- Limitar iscas no modo principal: **decisão provável dele: não limitar** ("cortaria o motor do jogo, que é a pesca"). Falta só ele confirmar.
- As demais (seção 8): em aberto.

**Como ler:** "confirmado no código" é o que li nos arquivos. "Estimativa" é conta minha a partir das regras do código (não joguei no iPhone e não rodei a briga). "Inferência" é opinião de design ou conhecimento geral que precisa ser conferido.

> **Decisões do Kenidy em 25/12, 21:58:** aprovadas as ondas 1, 2 e 4 da análise do Chat Jogo, numa versão só. Meta de 70 a 80% de mordida jogando bem e cerca de metade no automático. Iscas **sem** limite no modo principal. Pesca tranquila paga as moedas inteiras. Som separado, por depender de gravações de fora. Beta, monetização e loja ficam para o final.

---

## 1. Por que a pesca está fácil (diagnóstico)

### 1.1 O peixe vem quase sempre (confirmado no código)
`decidirSorte()` em `main.js` e `RISCO` em `regras.js`:
- Fora das sombras: 75% mordida, 10% objeto, 15% vazio. Lançamento perfeito tira 0,1 do sorteio (fica ~85% mordida).
- **Mordida garantida** em quatro casos: perto de uma sombra (raio 1,7), no cardume, nos 3 primeiros peixes da vida e **logo depois de qualquer vazio** ("nunca dois vazios seguidos").
- Cada "Mexer" tem 18% de chance de transformar um vazio em mordida ("insistir convence").
- Há 7 sombras sempre nadando no mapa, e o próprio tutorial ensina a lançar perto delas. Ou seja: o jogador aprende o jeito de ter 100% de mordida.

**Estimativa** (modelo simples das regras acima, 200 mil lançamentos, sem contar fisgada perdida nem briga perdida):

| Como a pessoa joga | Vem peixe | Objeto | Vazio | Espera média |
|---|---|---|---|---|
| Longe das sombras, sem mexer | 80% | 9% | 11% | 3,0 s |
| Longe das sombras, mexendo 4 vezes | 85% | 10% | 5% | 1,8 s |
| Perto da sombra em 6 de 10, mexendo | 94% | 4% | 2% | 1,8 s |
| Sempre perto da sombra | 100% | 0% | 0% | 1,8 s |

### 1.2 "Mexer" só adianta o relógio (confirmado no código)
`toquinho()`: cada toque corta a espera em 0,6 s × 0,8 elevado ao número de toques (0,6; 0,48; 0,38...), até sobrar 0,45 s. Somando, dá até ~3 s a menos. A espera base é 1,8 a 5 s (`espera` na fase `arremesso`). Resultado: quem toca rápido 3 ou 4 vezes tem mordida em menos de 1 a 2 segundos. É exatamente o "mal trabalha a isca e já fisga".
- Não existe toque errado: tocar demais nunca assusta o peixe.
- Não existe técnica: dois toques rápidos, pausa ou toque contínuo dão o mesmo efeito.
- As beliscadas (`beliscoes`) são só enfeite: o botão FISGAR só aparece na mordida real, então não há leitura da boia.

### 1.3 A fisgada tem janela larga (confirmado no código)
`prazo` na fase `fisgada`: (1,3 − força × 0,4) × janela da vara × anzol + 0,45 s no raso (0,2 no fundo). Para peixe comum com vara de bambu: ~1,7 s. Com vara de mão (janela 1,4) e anzol melhorado, passa de 2,5 s. Perder a fisgada é raro.

### 1.4 A briga tem várias redes de proteção (confirmado no código)
`briga.js` e o trecho `fase === 'briga'` de `main.js`:
- Truque nunca arrebenta a linha: durante um truque a tensão trava em 0,95.
- No raso, a linha "escorrega" 2 vezes antes de arrebentar (`RISCO.escorrega`).
- Os primeiros 0,45 s de cada arrancada puxam menos (tempo de reação).
- Soltando durante a corrida, o peixe nunca leva o anel abaixo de 0,07.
- Linha frouxa só solta o peixe depois de 2,2 a 3,4 s parado mais 2,2 s de aviso.
- **Ajuda escondida:** cada peixe perdido seguido deixa a próxima briga mais fácil, até 36% menos tensão e mais tempo (`ajuda()`). Ela zera a cada captura.
- A simulação de economia (`ferramentas/economia.js`) supõe perda de 4% × raridade × 0,7 no raso e 12% × raridade × 0,7 no fundo: um peixe comum no raso escapa em ~3 de 100 brigas.

### 1.5 Conclusão
O jogo hoje não tem **incerteza** (o peixe vem), não tem **decisão** (não há jeito errado de esperar) e quase não tem **consequência** (a briga perdoa). A dificuldade não está "alta ou baixa": ela simplesmente não está sendo medida pelo que o jogador faz. Por isso dá sensação de repetitivo, mesmo com peixes diferentes.

---

## 2. Como criar dificuldade sem deixar chato (princípios e metas)

Concordo com o que já foi dito no canal, e o código confirma. Os princípios, com o que mudaria:

1. **A dificuldade vem da leitura e da escolha, não da punição.** Onde lançar, qual isca, que hora, como trabalhar. Quem lê bem pesca mais; quem não lê ainda pesca, só menos.
2. **Falhar é barato e explicado.** Um vazio custa poucos segundos e sempre vem com o motivo provável ("Nenhum peixe se interessou pela massa aqui"). Nunca perder progresso do álbum.
3. **Sempre há algo acontecendo na água.** Espera sem evento é que deixa chato, não espera longa. Sombra se aproximando, rodeando, beliscada, bolha: a espera vira leitura.
4. **Habilidade paga melhor, não só "passa".** Técnica certa = mordida mais rápida, peixe maior, mais raro.
5. **Variedade de sinais e de ritmo.** Cada isca e cada família de peixe pedem um trabalho diferente.
6. **Nunca trancar o jogo.** Isca básica sem limite (é a regra "sem energia" do `PROJETO.md`).

### Metas propostas (para medir com simulação antes e depois)
Inferência: números de partida, a calibrar com o simulador e com o teste dele.

| Medida | Hoje (estimativa) | Meta na pesca padrão |
|---|---|---|
| Lançamentos que viram mordida, jogando bem | 94 a 100% | 70 a 80% |
| Lançamentos que viram mordida, jogando no automático | ~85% | 45 a 55% |
| Espera até a mordida | 1 a 3 s | 4 a 10 s, com eventos a cada 2 a 3 s |
| Fisgadas perdidas | quase nenhuma | 10 a 15% (puxou cedo ou atrasou) |
| Briga ganha, peixe comum no raso | ~97% | 90 a 95% |
| Briga ganha, raro no fundo | ~80% (economia) | 65 a 75% |
| Lendário na primeira tentativa | alta | 35 a 50% |
| Peixes por 15 minutos | alto | 20 a 30% menos que hoje |

A última linha tem efeito na economia: com menos peixes por hora, as moedas caem junto. A onda de dificuldade precisa refazer a simulação de `economia.js` e ajustar preços ou valores, senão a progressão fica mais lenta sem ninguém ter decidido isso.

---

## 3. Proposta para a pesca (detalhe)

### 3.1 Peixe que nem sempre vem
- Trocar "mordida garantida" por **chance alta**: perto da sombra ~85%, cardume ~90%, fora delas 40 a 55% (depende da isca e da hora).
- Trocar "nunca dois vazios" por **"nunca quatro vazios"**: depois de 3 vazios seguidos, o próximo lançamento atrai uma sombra para perto (o jogo ajuda, mas sem dar o peixe).
- Tirar o "insistir convence" (18% por toque) e pôr a técnica no lugar (3.2).
- Vazios com motivo, e cada motivo vira uma dica útil:
  - isca errada para os peixes dali ("Os peixes daqui não quiseram massa");
  - hora fraca ("Pouco movimento agora. Peixes de couro preferem o fim da tarde");
  - lançou em cima da sombra (já existe);
  - mexeu demais ("Muito movimento: o peixe se assustou");
  - puxou cedo ("Você fisgou na beliscada").

**Onde e como a dica aparece** (inferência de interface):
- Cartão pequeno no alto, centralizado, abaixo do topo (não perto do botão), com ícone e uma frase. Fica 4 a 5 s ou até o próximo toque. Tocar nele fecha.
- No máximo uma dica a cada 3 lançamentos, e a mesma dica no máximo 2 vezes por dia. Depois disso só um ícone discreto (lâmpada) que abre a dica se tocar.
- Dicas que já ajudaram viram anotação na ficha do peixe no álbum.

### 3.2 Trabalhar a isca (técnicas que mudam o resultado)
Cada lançamento ganha um **interesse** do peixe (escondido), que sobe ou desce com o que o jogador faz. Mostrado pela sombra: ela se aproxima, rodeia, encosta.
- **Com boia (minhoca, massa, frutinha):** parado é bom; um toque leve de vez em quando (a cada 2 a 3 s) sobe o interesse; tocar seguido assusta. A boia dá sinais: treme (beliscada), afunda de leve (prova), afunda de vez (mordida).
- **Fisgar na hora certa:** o botão de fisgar fica ativo a espera toda. Fisgar na beliscada = erro leve (o peixe desconfia, interesse cai, isca pode sair). Fisgar na afundada = bom. Isso cria leitura sem punição grande.
- **Artificial (sem boia, ver 4.3):** a mordida acontece no recolhimento. Técnicas:
  - dois toques rápidos e pausa (chamar predador como traíra, tucunaré, black bass);
  - recolher contínuo e firme (dourado, cachorra, bicuda);
  - recolher devagar no fundo (robalo, garoupa).
  Cada espécie predadora tem uma técnica preferida, como já tem isca e hora preferida. Aparece na ficha depois de pescar.
- Mais tarde, outras ideias de técnica: lançar na beira da galhada (mais peixe, mais enrosco), ceva no ponto (bolhas, mais peixe por alguns minutos).

### 3.3 Briga
- **Pesca padrão:** escorregar só 1 vez no raso (hoje 2); manter "truque não arrebenta" e o tempo de reação (são justos); diminuir a ajuda escondida para no máximo 12% (hoje 36%) ou mostrar ela ("Linha reforçada nesta briga").
- No fundo, peixes raros puxam um pouco mais, e a tralha volta a fazer diferença.
- Manter o "Pesca assistida" para quem quer, mas como modo (ver 4).

---

## 4. Modos e iscas (a ideia dele de dois modos)

### 4.1 A ideia como veio
Padrão difícil, que progride, com iscas limitadas que a pessoa precisa administrar; relaxante fácil, com isca infinita.

### 4.2 Prós e riscos
- **Pró:** deixa claro para quem é cada coisa: quem quer desafio e quem quer só relaxar.
- **Risco 1:** iscas iniciais limitadas, inclusive a minhoca, viram "energia": acabou a isca, acabou a sessão. Isso fere a regra do próprio projeto ("Sem energia que trava o jogo") e é o que mais faz jogo de celular parecer chato ou caça-níquel.
- **Risco 2:** se o relaxante também progride com isca infinita (inclusive a especial), ninguém joga o padrão. Se não progride, quase ninguém joga o relaxante.
- **Risco 3:** dois modos com economias diferentes dobram o trabalho de equilíbrio e a junção do salvamento na nuvem.

### 4.3 Recomendação
**O Kenidy, em 26/12, tende a não limitar as iscas**, pelo mesmo motivo do risco 1: limitar corta o principal motor do jogo. A recomendação abaixo segue essa linha.

Um modo principal e um modo calmo, com a mesma coleção:
- **Pesca esportiva (padrão, a de entrada):** dificuldade das seções 3 e o progresso todo (moedas, missões, torneio, conquistas).
  - **Minhoca sempre ilimitada.** É o "chão" do jogo.
  - **Massa, frutinha e especial** continuam por pacote e gastam (como hoje), mas valem mais a pena porque a isca certa passa a fazer diferença de verdade.
  - **Artificial vira equipamento, não pacote:** compra uma vez, usa quantas vezes quiser. Ela **se perde** quando a linha arrebenta ou quando enrosca na galhada. Esse é o "trabalhar a isca" do mundo real: o cuidado é não perder a isca, não contar quantas sobram. Modelos diferentes (colher, meia-água, de superfície) servem a técnicas e peixes diferentes.
  - **Artificial sem boia:** linha direta, a isca afunda até a profundidade dela e é recolhida com trabalho (3.2). A caixa de iscas, para artificial, passa a ser "chance de soltar do enrosco" em vez de "não gastar".
- **Pesca tranquila (no lugar da Pesca assistida):** mordida mais frequente, briga sem arrebentar, sem truques difíceis. Vale álbum, XP e conquistas de coleção; paga 50% das moedas e não entra no torneio. Isca especial continua gastando (senão vira atalho para raros).
- Troca de modo nos Ajustes, a qualquer hora, sem perder nada.

### 4.4 Situação hoje (confirmado no código)
- A artificial é pacote de 5 (90 moedas) e gasta como as outras (`ISCAS`, `arremessar()`).
- A boia aparece sempre, com qualquer isca (`criarBoia()` em `tralha.js` desenha a artificial pendurada no chicote da boia).
- A artificial abre no nível 4.

---

## 5. Respostas às dúvidas

### 5.1 As peças dos conjuntos podem ser trocadas uma a uma? (confirmado no código)
Sim. Comprar um conjunto (`telas-loja.js`) coloca cada peça no guarda-roupa como item separado. Depois, no "Personalizar", cada categoria é trocada sozinha e dá para misturar com qualquer outra peça.
**Cor:** só o chapéu tem cor separada (categoria "Cor do chapéu"). Camisa, colete e calça não: cada cor é um item diferente, e as estampas (listra do Marinheiro, xadrez, florida) têm as cores fixas. Os conjuntos têm 5 ou 6 peças; a camisa listrada "Marinheiro" faz parte do Caiçara.
**Sugestão (inferência):** "tinta" por peça lisa, com a paleta do jogo (comprada uma vez por peça ou por pacote de cores). Estampas continuam fixas, ou ganham duas cores trocáveis numa etapa posterior. Isso multiplica as combinações sem desenhar roupa nova e é um bom item para vender.

### 5.2 Como as festas são marcadas hoje (confirmado no código)
Fixas no código, em `FESTAS` (`regras.js`), pela data do aparelho (`hoje()` de `relogio.js`). Páscoa e Carnaval são calculados a partir da data da Páscoa. A decoração está em `festas.js`, e o brinde é uma peça que já existe no jogo. Funciona sem internet. Não dá para mudar data sem nova versão do app.
**É o ideal?** Para começar, sim: calendário fixo no app é o certo como padrão, porque funciona offline. O que falta é uma camada do servidor por cima, para estender, encurtar ou criar um evento-surpresa (ver 5.3). Depende da hora do servidor (11C), senão quem muda a data do iPhone abre a festa.

### 5.3 Painel de administração (o que o Supabase tem e o que faltaria)
**Hoje (confirmado no código):** só a tabela `progresso` (o salvamento inteiro em um campo), cópias de segurança, a função `guardar_progresso` e `hora_do_servidor`. O próprio arquivo avisa: o progresso nasce no aparelho, então não serve para ranking nem compras. Não há itens, códigos, eventos, perfis ou amigos no servidor.

**O que seria preciso (inferência de arquitetura):**
- **Presente para todos** (ex.: gorro de Natal grátis): tabela `presentes` (o que dá, de quando até quando) e tabela `resgates` (quem já recebeu). O jogo pergunta ao abrir "tenho presente?", mostra numa caixa de presentes e grava no progresso. Uma conta recebe uma vez.
- **Código de presente:** tabela `codigos` (texto, recompensa, validade, limite de usos) e a mesma `resgates`. Função `resgatar_codigo` no servidor, que confere e marca. Tela "Resgatar código" nos Ajustes.
- **Festas pelo servidor:** tabela `eventos` com início, fim e multiplicador, que soma ou substitui a lista fixa. Sem internet, vale a lista do app.
- **Limite importante:** o servidor só pode liberar o que **já existe dentro do app**. Uma roupa nova (desenho, modelo 3D) precisa de nova versão. Dá para pôr no app itens "guardados" que só aparecem quando o servidor liberar.
- **Painel:** no começo, o próprio painel do Supabase (editor de tabelas) basta para uma pessoa: criar um presente é preencher uma linha. Um painel próprio (página com login de administrador) só depois, quando houver rotina de eventos. Nunca colocar a chave de administrador dentro do jogo.
- **Apple (aviso):** código pode dar item grátis; não pode vender código fora da compra da Apple para liberar conteúdo pago.

### 5.4 Multiplayer (o que faltaria)
**Já preparado no jogo (confirmado em `ROADMAP.md`):** pescador, vara, linha e peixe são criados por função (cabem dois na cena), e o torneio separa placar e rivais.
**No servidor, nada ainda.** Ordem sugerida, cada passo útil sozinho:
1. **Perfil público:** nome, roupa, nível, número de espécies, peixe favorito. Tabela `perfis`, que o jogo atualiza ao salvar.
2. **Amigos por código:** cada um tem um código curto; pedido e aceite. Tabela `amizades`. Amigo vê o perfil e o álbum do outro.
3. **Amigo online e convite:** presença em tempo real (Supabase Realtime).
4. **Pescar junto:** mesma região, ver o outro pescador andar e lançar, cada um com seus peixes (sem disputar o mesmo peixe). Só posição e acontecimentos passam pela rede.
5. **Torneio entre amigos.**
**Cuidados (inferência):** como o progresso é do aparelho, perfil e álbum são "declarados"; serve para amigos, não para ranking geral com prêmio. Nome livre precisa de filtro, e a Apple pede bloquear e denunciar quando há interação entre pessoas. Menores de idade: rever o ECA Digital antes de abrir conversa ou ver desconhecidos.

---

## 6. Todos os pontos, por tema

Legenda: **novo** = da mensagem de 26/12; **planejado** = já estava em `ROADMAP.md` ou `IDEIAS.md`; **acréscimo** = sugestão minha.

### 6.1 Interface da briga
| Ponto | Situação no código | Proposta |
|---|---|---|
| **Botão de fisgar pequeno, texto e ícone apertados** (novo) | 118 × 124 px na tela do celular; o miolo colorido tem cerca de 70 px, com ícone e "FISGAR!" de 16 px dentro (`estilo.css`, `#btAcao`) | Botão maior (~150 px); dentro só o ícone; a palavra embaixo, fora do círculo |
| **Não fica claro quando segurar e quando soltar** (novo) | O estado é passado quase só pela cor (verde, vermelho, cinza, azul, roxo) e uma palavra | Cada estado com ícone próprio e movimento: mão fechando e manivela girando (segure), mão abrindo e seta para cima (solte), relógio (espere). Aviso 0,6 s antes da arrancada (já existe "Atenção...", passa a ser visual no botão) e vibração diferente para segurar e soltar. Não depender só de cor (daltonismo) |
| **Frases da briga embaixo, perto do botão, rápidas** (novo) | Instrução (`#dica`) troca a cada mudança de estado, às vezes várias por segundo; o fim da briga ("A linha arrebentou...") vai para `#aviso`, logo acima do botão, 18 px, some em 3,2 s | Três camadas: a instrução contínua é o próprio botão (sem texto que pisca); acontecimentos curtos ("Saltou!") em destaque no centro, 1,2 s; o resultado (escapou, arrebentou) num cartão no alto que fica até o toque, com o motivo e o que fazer. Nenhuma frase troca antes de 0,6 s |
| **Barra "Linha" com visual fraco** (novo) | Pílula de 124 × 11 px com zona vermelha a partir de 78% | Medidor em arco (meia-lua) acima do botão, com faixas verde, amarela e vermelha e um ponteiro; treme e pulsa no vermelho. A vara curvando na cena continua como segundo sinal |

### 6.2 Ícone de iscas (novo)
Hoje (`icones.js`, `iscas`): anzol com uma minhoca grossa cruzando por cima; em 62 px a forma fica confusa. Sugestões para o chat Visual desenhar, no mesmo estilo de madeira queimada: pote de minhoca aberto com uma minhoca saindo; caixa de iscas aberta com divisórias; ou uma isca artificial com garatéia, de perfil. Recomendo o pote ou a caixa: dizem "iscas" para qualquer tipo.

### 6.3 Dificuldade (novo, prioridade)
Seções 1 a 3. Acréscimo: registrar no relatório do jogo, por sessão, taxa de mordida, fisgadas perdidas e brigas perdidas, para calibrar com o teste dele e do beta externo.

### 6.4 Modos (novo)
Seção 4. Planejado relacionado: "Rever modos Relaxante e Desafio" (feito na 0.12.0, virou modo único + Pesca assistida).

### 6.5 Iscas e tralha
- **Artificial sem boia e reutilizável** (novo): seção 4.3.
- Acréscimo: a isca é perdida quando a linha arrebenta (hoje só a especial é citada na mensagem; confirmar se a massa também deveria).
- Acréscimo: tipos de artificial (superfície, meia-água, fundo) como equipamento, com técnica.
- Acréscimo: a caixa de iscas muda de função para artificial (soltar do enrosco).

### 6.6 Tamanho e peso dos peixes (novo)
**Confirmado no código:** o comprimento sai do peso por fórmula (`centimetros()` em `peixe3d.js`: comprimento de um peixe de 1 kg daquele formato × raiz cúbica do peso). Todos os bagres usam o mesmo formato (48 cm para 1 kg), do mandi ao jaú.
- **Mandi-amarelo:** peso de 0,1 a 1,0 kg, então 22 a 48 cm. Inferência (conhecimento geral, conferir em fonte como FishBase): a relação peso e tamanho até é plausível para um bagre, mas a faixa está alta: o mandi pescado costuma ter 15 a 30 cm e até ~0,4 kg. O erro está no limite da espécie, não na fórmula.
- Outros que eu revisaria (inferência): lambari até 21 cm (costuma ficar em 10 a 15 cm), sardinha até 22 cm, tuvira até 0,6 kg e 66 cm (é fina e leve), piau até 1,8 kg. Os gigantes (jaú, piraíba, pirarucu, mero) parecem coerentes.
- **Proposta:** cada espécie ganha faixa de comprimento típica e recorde, e o peso é calculado pelo comprimento com o formato do corpo. Fica mais fácil de conferir com tabelas reais.

**Tamanho na tela da captura (confirmado no código):** `tamanhoNaCena()` dá 1,0 para tudo até ~0,25 kg e vai até 2,3 nos gigantes; e a câmera se afasta junto com o peixe (`d = 7,9 + tamanho × 2,45`). Na prática: lambari de 20 g e tilápia de 300 g aparecem do mesmo tamanho, e o maior peixe do jogo aparece menos de 2 vezes maior que o menor. Na briga, o peixe na flor d'água tem escala fixa (`porPeixe(..., 1.45)`).
- **Proposta:** escala pelo comprimento real (cm) em relação ao pescador, com a câmera fixa para peixes pequenos e médios (o pescador serve de régua) e só se afastando para os gigantes. Na foto, a régua com os centímetros ajuda a ler o tamanho.

### 6.7 Sons
- Planejado: sons gravados e trilha por região (aprovado em 25/12).
- **Novo:** arremesso, recolhimento, passos, tudo sutil.
- Confirmado no código: já existem, gerados por código, sopro de arremesso, ploc da água, cliques do molinete na briga e passos (madeira ou chão) em `sistema.js`. Falta recolher a linha sem peixe e a ponta da vara "chicoteando". Na onda de som, gravar: arremesso (vara cortando o ar e linha saindo), isca caindo (leve para boia, mais firme para artificial), molinete recolhendo vazio e sob carga, passos em madeira, terra, grama e areia, beliscada na boia, peixe saltando.
- Acréscimo: mixagem com volumes por grupo (ambiente, ações, trilha) e nada mais alto que a mordida.

### 6.8 Personalização
Seção 5.1. Planejado: mais varas, pinturas e roupas depois da Amazônia.

### 6.9 Administração e eventos
Seções 5.2 e 5.3. Planejado relacionado: 11C (hora do servidor), que é pré-requisito.

### 6.10 Multiplayer
Seção 5.4. Planejado: amigos, álbum dos amigos, pescar em dupla, outros jogadores no mapa (depois do lançamento).

### 6.11 O que já estava planejado e continua (de `ROADMAP.md` e `IDEIAS.md`)
- Validar a 0.19.0 no iPhone (fluidez, tempo de reação, arrasto no botão, modo avião, reinstalar).
- 11B: e-mail e Google (Nuvem). 11C: hora do servidor (Nuvem).
- Monetização leve, a confirmar. Nome e busca no INPI. Beta externo. 11D: loja da Apple (inclui voltar com "Apagar conta").
- Melhorias: crescer os outros mapas, outros prédios, mais varas e roupas.
- Sugestões à espera dele: opção de qualidade gráfica ou economia de bateria; vibração própria para cada truque.
- Adiado: soltar ou vender o peixe.

### 6.12 O que faltou na lista e eu acrescentaria
1. **Recalibrar a economia** junto com a dificuldade (seção 2, última linha da tabela).
2. **Tutorial novo** para as técnicas (beliscada, toque certo, artificial), aprendendo fazendo, como hoje.
3. **Salvamento:** campos novos (modo, iscas artificiais como itens, técnica aprendida) precisam de regra em `nuvem-juntar.js` e aviso ao chat Nuvem.
4. **Medição no relatório** (6.3), para decidir com dados e não só com sensação.
5. **Acessibilidade do botão:** estado por forma e ícone, não só por cor.
6. **Ficha do álbum com a técnica** de cada espécie, como já tem a isca e a hora.

---

## 7. Sequência proposta (ondas)

Por que esta ordem:
- A onda 1 resolve o que ele vê em toda briga e não depende de nenhuma decisão. Dá progresso visível enquanto ele pensa na dificuldade.
- A dificuldade vem antes do som porque cria sons novos (beliscada, isca artificial, recolhimento). Gravar antes seria refazer.
- Medir antes de mexer: sem números, cada ajuste vira chute e o jogo oscila entre fácil e chato.
- Iscas e modos vêm depois da técnica, porque a artificial sem boia é uma técnica.
- Servidor segue em paralelo no chat Nuvem, porque não mexe nos mesmos arquivos.

| Onda | Objetivo | Passos | Pronto quando | Chat |
|---|---|---|---|---|
| 1 | Briga e captura fáceis de ler | 1. Botão maior, ícone por estado, palavra fora do círculo. 2. Avisos em três camadas, cartão do resultado no alto. 3. Novo medidor da linha e novo ícone de iscas. 4. Peixe na captura do tamanho certo e faixas de tamanho revisadas (mandi e outros) | Ele entende segurar e soltar sem ler, lê o motivo de cada peixe perdido, e um lambari parece menor que uma tilápia | Jogo (botão, avisos, captura, faixas) e Visual (desenho do botão, medidor e ícone) |
| 2 | Medir antes de mexer | 1. Simulador do lançamento à briga, com jogador "bom" e "no automático". 2. Números de hoje, comparados à tabela da seção 2. 3. Registro no relatório do jogo (mordida, fisgada, briga) | Tabela "hoje × meta" com números do simulador, e as metas aprovadas por ele | Jogo |
| 3 | Peixe que nem sempre vem | 1. Chances no lugar das garantias e "nunca quatro vazios". 2. Vazio com motivo e dica no alto, com limite de repetição. 3. Espera viva: sombra que se aproxima, rodeia e desiste | O simulador bate a meta de mordida e ele sente, no iPhone, que escolher lugar, isca e hora muda o resultado | Jogo |
| 4 | Trabalhar a isca | 1. Interesse do peixe e toque certo ou demais. 2. Beliscada real: fisgar ativo a espera toda, puxar cedo é erro leve. 3. Briga do modo padrão um pouco mais firme e ajuda escondida menor. 4. Tutorial das técnicas | Dois jogadores com técnicas diferentes têm resultados diferentes, e a briga bate as metas da seção 2 | Jogo |
| 5 | Iscas e modos | 1. Artificial sem boia, reutilizável, que se perde ao arrebentar ou enroscar, com técnica de recolhimento. 2. Pesca esportiva e Pesca tranquila nos Ajustes. 3. Economia recalibrada. 4. Campos novos no salvamento, avisados ao Nuvem | Artificial funciona de outro jeito que a minhoca, os dois modos existem e a simulação de economia volta aos marcos combinados | Jogo (e Nuvem para a junção) |
| 6 | Som (já aprovado) | 1. Sons gravados das ações, incluindo arremesso, recolhimento e passos por chão. 2. Ambiente e trilha por região. 3. Mixagem por grupo | Cada região reconhecível de olhos fechados, e cada ação tem som discreto | Jogo |
| N1 | Contas | 11B: e-mail e Google | Três formas de entrar funcionando | Nuvem |
| N2 | Hora certa | 11C: hora do servidor | Mudar a data do iPhone não abre festa nem prêmio | Nuvem |
| N3 | Presentes e códigos | 1. Tabelas de presentes, códigos e resgates, e a função de resgate. 2. Caixa de presentes e "Resgatar código" no jogo. 3. Primeiro presente criado pelo painel do Supabase | Um item liberado pelo painel chega a uma conta de teste uma vez só | Nuvem (telas com o Jogo) |
| N4 | Eventos pelo servidor | Tabela de eventos por cima do calendário fixo, com volta ao fixo sem internet | Estender uma festa pelo painel muda o jogo sem nova versão | Nuvem |
| Depois | Social | Perfil público, amigos por código, ver álbum, presença, pescar junto (seção 5.4) | Um passo por vez, cada um testado | Nuvem e Jogo |
| Em paralelo | Personalização | Tinta por peça lisa (se ele aprovar) e mais roupas | Combinar cores no Personalizar | Visual e Jogo |

---

## 8. Decisões que são dele (uma de cada vez)
1. **Metas de dificuldade (em aberto):** aceita os alvos da seção 2 (ex.: jogando bem, 7 a 8 em 10 lançamentos viram mordida; no automático, metade)?
2. **Iscas no modo padrão:** minhoca sempre ilimitada, e o desafio vem das iscas boas e da artificial que pode ser perdida, no lugar de um estoque inicial limitado? **Provável: não limitar** (ele, 26/12); falta confirmar.
3. **Modos:** Pesca esportiva (padrão) e Pesca tranquila (no lugar da Pesca assistida, com metade das moedas e sem torneio)?
4. **Ordem:** fazer a onda 1 e a dificuldade antes da onda de som?
5. **Roupas:** quer tinta por peça?
6. **Administração:** começar pelo painel do Supabase e só depois um painel próprio?

## 9. O que não foi verificado
- Não joguei a 0.19.0 nem rodei a briga: as porcentagens da briga são da simulação de economia e da leitura das regras.
- A tabela da seção 1.1 é um modelo simples das regras do código, não o jogo rodando.
- Faixas reais de tamanho e peso das espécies precisam ser conferidas em fonte de biologia na onda 1.
