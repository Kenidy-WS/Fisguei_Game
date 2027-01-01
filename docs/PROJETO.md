# Projeto do jogo

Regras em vigor. Atualizado em 29/12/2026. O que falta está em `ROADMAP.md`; de onde vieram as decisões, em `historico/`.

## Conceito
Pesca em 3D simples, entre o relaxante e o desafiador, com álbum de peixes.

## Regras que não mudam
- Risco por escolha: no raso, peixe comum e briga fácil; no fundo, peixe raro e forte.
- O que entrou no álbum nunca se perde.
- O jogo inteiro funciona sem internet depois da primeira entrada.

## Regiões e peixes
87 espécies: Lago 16, Jauru 15, Pantanal 15, Amazônia 20, Litoral 21. O marlim e o mero, lendários do Litoral, voltam para a água. Níveis para abrir: Lago da Fazenda 1, Rio Jauru 2, Pantanal 4, Amazônia 7, Litoral 10.
- Cada peixe morde mais em um horário do relógio real, e tem uma isca preferida. Nunca bloqueia. É valor de jogo, não dado científico.
- **Cardume:** ponto que borbulha, com mais peixe raro e mordida mais rápida; muda após 3 capturas ali.
- **Peixe do dia** paga em dobro; nunca é lendário. **Lendário** só no fundo.
- Os cinco mapas são ampliados (os outros quatro desde a 0.24.0), com pontos de pesca nas lagoas e ilhas. Povoamento com medida: algumas construções e muita mata; pontes só onde há caminho a ganhar. O tema das festas pode ser desligado nos Ajustes (prêmios do evento continuam). Barco: talvez só em alguns mapas. Troca de região sempre pela viagem, com a montagem coberta.

## Pontos de pesca, cardume e encomendas (31/12, 0.30.0)
- Cada mapa tem 3 pontos (`pontos.js`) e 6 peixes que só mordem neles; ficam fora do peixe do dia, das marcas do torneio e do teto de peso.
- O cardume aparece na água, evita os pontos e muda de lugar.
- Encomendas (`encomendas.js`): 3 por dia e 1 por semana, só com espécies já no álbum; o peixe pedido vai para o samburá e é vendido no armazém.
- Álbum por mapa: cada mapa marca o que foi pescado nele; a cachara é rara no Pantanal, com a mesma briga de lendário.
- O app pode crescer de tamanho; desempenho é prioridade.

## Pescar
- **Lançar:** tocar na água lança ali. Manter o dedo, ou arrastar a partir da água, mostra o alvo: soltar com os círculos juntos é lançamento perfeito; soltar no chão cancela.
- Alcance de 15, por cima de até 7 de terra; a isca cai antes da ponte, nunca do outro lado dela. Lançar tem prioridade sobre andar.
- **Mapa:** anda arrastando a partir do chão, com dois dedos ou pelo minimapa. Dois dedos aproximam.
- **Andar:** tocar no chão leva o pescador; tocar numa água distante faz ele ir à melhor margem e lançar. O caminho desvia do que é sólido (`caminho.js`).
- **Espera** (`isca.js`): cada lançamento tem um interesse do peixe, visto na sombra que rodeia e encosta.
  - **Com boia:** um toque a cada 1,2 s ou mais chama; muitos seguidos assustam. Beliscou (a boia treme, botão cinza): mexer é erro, dois erros espantam. Afundou: fisgar.
  - **Um botão só** (ideia dele, 26/12): tocar mexe a isca, segurar recolhe a linha aos poucos (uns 2,6 s, com os metros à vista), e é o mesmo botão da briga. Recolher não gasta a isca. Não há mais "Recolher a linha" à parte.
  - **Artificial:** sem boia. Segurar recolhe. Cada predador prefere um jeito: toques curtos, contínua ou puxa e para (`tecnicaDe`), que aparece na ficha depois de pescar. Não gasta; perde-se quando a linha arrebenta, e a caixa de iscas pode salvar.
  - **Volta da isca (29/12):** contorna pela água barco, pedra, planta, bicho e barranco, e para pouco antes da ponta da vara. Atrás de ponte, ou sem caminho pela água, a linha é recolhida de uma vez (pedido dele: a ponte fica como está).
  - Boa técnica, sem erro, sorteia o peso duas vezes e fica com o maior.
  - Tocar em outro ponto lança de novo.
- **Chance de vir peixe** (`CHANCE` em `isca.js`): perto da sombra 86%, no cardume 92%, longe 36% a 68% conforme a isca e a hora. Nunca três vazios seguidos (antes, dois). Em cima da sombra, assusta. Sombra grande, peixe grande. Todo vazio diz o motivo e só o "levou a isca" gasta. Meta aprovada por ele: 7 a 8 em 10 jogando bem, metade no automático.
- Iscas sem limite no modo principal: minhoca infinita (decisão dele).

## Briga (`briga.js`, números em `RISCO` de `regras.js`)
- **O anel do botão é o quanto do peixe já é seu.** Ele só sai da água com o anel cheio.
- **O arco acima do botão é a tensão.** Se encher: no raso a linha escorrega duas vezes antes de arrebentar; no fundo arrebenta logo, e a captura paga 25% a mais.
- **Três atos** (`passoDaBriga`): primeira corrida, cabo de guerra e última arrancada, com câmera baixa e perto. Comum perto de 13 s, incomum 25, raro 40, lendário 60. Os metros de linha aparecem no arco.
- **Zona amarela do arco:** puxa 1,55 vez mais. Recompensa quem trabalha perto do limite.
- **Metros da linha:** a distância que se vê na tela, uma unidade por metro (`metrosAte`).
- Segurar puxa, soltar alivia. Cor do botão: verde segure, vermelho solte, cinza espere, azul dê toques, roxo arraste para o lado da seta.
- **Saltos por espécie (0.28.5):** os de fama (dourado, tucunarés, matrinxã, camurupim, marlim e outros, lista em `main.js`) saltam muito e alto; os demais, de vez em quando; fundo e bruto não saltam no fim da corrida.
- **Peixe comum só corre.** Os outros têm no máximo dois truques: salta, trava no fundo ou enrosca. Nunca o mesmo duas vezes seguidas. Acertar cansa o peixe; errar aperta a linha, mas o truque sozinho nunca arrebenta.
- Nas duas primeiras vezes de cada truque o tempo anda devagar e a tela explica.
- **Distância:** peixe grande corre mais longe que o miúdo; a briga nunca sai da água do mapa.
- O começo de cada arrancada (0,45 s) puxa menos a linha: tempo de uma pessoa reagir.
- Arrastar para o lado contrário ao da corrida cansa mais o peixe (opcional).
- Linha frouxa por 2 a 3 s avisa e, 2,2 s depois, o peixe escapa.
- **Lendários:** três etapas, com nome na tela e três bolinhas.
- O jeito de brigar de cada espécie aparece na ficha do álbum depois de pescar.
- **Modo de pesca** (Ajustes > Jogo): **Esportiva**, a padrão, e **Tranquila** (campo `assistida`): peixe quase sempre, linha que não arrebenta, sem erro na espera, com os mesmos peixes, moedas e prêmios. No tutorial não há truques.

## Captura e álbum
- O peixe fica na cena: arrastar gira, pinça aproxima. Foto em pé, 1080x1920, para salvar ou compartilhar. O jogador desliza entre três molduras (Retrato, Varal e Quadro) e o jogo lembra a última (ideia dele, 26/12).
- **Tamanho:** centímetros pelo peso e pela espécie (`CM` em `peixe3d.js`); mandi, jaú, piraíba e tuvira conferidos em FishBase, Embrapa e Wikipédia, os outros são estimativa. Na cena o peixe segue os centímetros, com o pescador de régua.
- **Posição na captura:** começa com a barriga virada para o pescador (pedido dele, 25/12). O dedo gira; parado, volta à posição e só balança. À noite, uma luz ilumina o peixe.
- Porte pequeno, bom ou troféu, e dourado. Ficam guardados os 5 maiores de cada espécie.
- Sem soltar ou vender (decisão dele).
- **Viveiro:** peixes do álbum num aquário, com moedas por dia.

## Progressão
- **Varas:** 5 modelos, cada um com forma própria. A pintura muda só as cores.
- **Tralha:** linha, molinete, anzol, boia e caixa de iscas, graus 0 a 5. Cada peça mexe em uma coisa. `DUREZA` faz o peixe puxar mais em região adiantada; é aí que a tralha pesa.
- **Óculos polarizado** (650, nível 3): sombras nítidas e no minimapa. **Cadeirinha** (380, nível 2): 10% a mais de XP. Abre onde ele lança e fica no cenário. Ele continua sentado depois de recolher; só levanta para andar ou mostrar o peixe. Andar até 5 unidades não mexe nela; mais que isso, ela é recolhida. Novo lançamento: ela vem para onde ele está. O botão embaixo do minimapa só existe com ela aberta e serve para guardar; volta em Armário > Pesca > Equipamento.
- **Loja vende, "Itens" usa o que já é seu.** Loja em vitrine: Varas, Equipamentos, Iscas, Vestuário. Meus itens: Equipamentos, Vara, Vestuário, Pessoa. Viveiro tem tela e botão próprios.
- **Roupa é um conjunto de cor fixa: outra cor é outra roupa** (decisão dele, 25/12). Trocam de cor só as peças lisas: chapéu, pintura da vara e boia. Pele, cabelo e cor do cabelo são livres.
- **Barba e lenço (28/12):** barba cheia e lenço vêm com o personagem, e a barba pode ser tirada. A loja vende Bigode (120) e Cavanhaque (150). A barba curta saiu (idêntica à cheia). Quem comprou barba ganha o cavanhaque; bigode, o bigode; lenço recebe 110 moedas de volta (`migrarBarba`).
- **Acessórios se combinam por lugar:** rosto, olhos, pescoço e costas (`LUGAR` em `roupas.js`). Tocar de novo tira. O polarizado conta como óculos. Toda marca de "Em uso" sai de `usando()`.
- **Pescadora:** rosto próprio e corpo remodelado da mesma malha (`pescador-ela.js`), com cabelo longo ao escolher. Toda roupa serve nos dois.
- **Criar o personagem:** nada antes do primeiro peixe; ao fim do tutorial, um convite único; depois, sempre em Itens > Pessoa.
- **Peixes em mais de uma região** (`tambem` em `peixes.js`): dourado, pintado, piraputanga e pacu também vivem no Jauru; cachara e pacu, também no Pantanal. Contam no álbum da região de origem.
- **5 iscas** e molduras. **Armazém** no mapa: oferta do dia e isca da região; o botão Loja continua.
- **Curva (ritmo do beta, 27/12):** `xpNecessario` é reta até o nível 4 e depois sobe mais, multiplicada por 1 no nível 1, 1,25 nos níveis 2 e 3, 1,6 do 4 ao 6 e 2 do 7 em diante. Moedas por peixe x0,75. Ajustar com o que os testadores mostrarem. Tralha graus 3 a 5: 1.100, 3.400 e 8.500.
- **Maestria por peixe** (`METAS_MAESTRIA`): bronze, prata e ouro por quantidade; o ouro pede um troféu. Sai do álbum, sem campo novo. Paga moedas e XP, libera molduras e títulos (`TITULOS_MAESTRIA`, escolhido em `estado.titulo`).
- **De colecionador:** duas varas, três pinturas e cinco roupas, de 3.500 a 22.000. Nunca mais fortes que a vara de carbono.
- **Economia** (`ferramentas/economia.js`, simulação de 27/12; 15 min por dia, entre parênteses 45): Pantanal no dia 2, Litoral no 41 (14), 87 espécies depois do 60 (34).

## Voltar todo dia
- **Diário:** 3 missões por dia, uma de cada dificuldade e só as possíveis; missão e carimbo da semana; torneio da semana a partir do Pantanal (nível 4), com um mapa sorteado entre Lago, Jauru e Pantanal, o mesmo para todos (decisão de 27/12), por marcas de peso (ouro, prata, bronze e participação, sem jogadores inventados; com conta e internet, classificação real por mapa e prêmio do servidor: um por semana, o da melhor colocação, 500, 300, 180 ou 40 moedas, entregue em Presentes; `NUVEM.md` §13); 23 conquistas de 3 medalhas; evento. Prêmio de missão não recebido é pago na virada do dia.
- **Prêmio diário:** sete primeiros dias; dia perdido não volta (decisão dele).
- **Relógio:** a hora do prêmio vem do servidor quando há internet (`relogio.js`); voltar a data do aparelho não renova nada.
- **Clima:** muda a cada 3 horas por região. Chuva: mordida mais rápida e mais peixe de couro. Neblina: mais troféu. Lua cheia de verdade.
- **Festas** (`FESTAS` em `regras.js`, decoração em `festas.js`), com peça exclusiva cada uma: Natal 01 a 27/12, Virada 28/12 a 08/01, Carnaval (11 dias antes da terça até a Quarta de Cinzas), Páscoa (16 dias antes até a segunda seguinte), Semana da Água 18 a 26/03, Arraial 01/06 a 05/07, Ipê setembro, Criançada 03 a 13/10, Noite das Bruxas 17/10 a 02/11. Se duas coincidirem, vale a primeira da lista. Fora delas, um evento por semana.
- **Notificações** (`avisos.js`): locais, sem servidor. Até duas por dia, de assuntos diferentes e com pelo menos 4 horas entre elas, das 9h às 20h; nenhuma no dia em que já jogou. Quem some é lembrado cada vez menos. O convite aparece uma vez, ao receber o prêmio diário, e só para quem ainda não ativou.

## Telas
- **Avisos, três níveis:** o que fazer está no botão (desenho, cor e uma palavra embaixo); acontecimento curto ("Saltou!") acima dele; dica e truque na **fala do pescador**, um balão que não cobre a ação; missão, conquista e novidade no **bilhete no anzol**, ao lado do minimapa (`recados.js`, escolha dele em 26/12). Peixe perdido: a fala diz o motivo e o conselho. Nada fixo no canto.
- **Início:** carregamento com arte fixa de dia e barra de corda com boia (entrada da conta no fim de tarde); depois, a cena ao vivo no mapa e na hora do jogo, com a placa "Pescar" em 3D. Sem cartão de perfil, saudação nem botão de som.
- **Ajustes:** cartão da conta, Preferências (Jogo, Som e vibração, Notificações), Ajuda (Como jogar, Relatar um problema) e "Sair ou trocar de conta". Sem "Começar do zero". Vara: toque no pescador guarda ou pega (sem botão); na casa fica guardada; ao lançar volta. Exclusão escondida de propósito (27/12): Conta > Privacidade e dados > Excluir conta, com a palavra EXCLUIR, Face ID ou código do iPhone e código no e-mail da conta (endereço oculto da Apple: entrar de novo com a Apple). Privacidade e termos ficam na mesma tela e abrem dentro do jogo.
- **Submenu** tem seta de voltar no alto (`comVolta`). **Transições:** a janela seguinte vem da direita, voltar vem da esquerda, abas deslizam para o lado delas.
- Ajustes, perfil e menus só com a linha fora da água. A tela sempre segue a fase do jogo (`telaDaFase` em `main.js`) e se conserta sozinha.
- **Avisos de ensino aparecem uma vez** (pedido dele, reforçado em 26/12), com 20 s entre um e outro. Duas vezes só: "Beliscou" e "Arraste para girar". Depois do primeiro aviso, o mesmo acontecimento mostra só uma ou duas palavras. Novo aviso segue `dica()` em `ui.js`.
- **Perfil** (tocar no nível) cabe numa tela; Objetos encontrados e Estatísticas são páginas à parte.

## Som e vibração
- O som toca mesmo com o iPhone no silencioso e só com o jogo na tela.
- **Sons gravados** (`sons.js`, arquivos em `src/sons/`), com os volumes que o Kenidy escolheu em 25/12 e corrigiu em 26/12, depois de ouvir no iPhone: grilo e sapo quase sumidos, conquista grave e curta, molinete mais baixo, arremesso mais alto. A isca na água e as moedas seguem feitas por código. Sem som, por escolha dele: recolher a linha, mordida, peixe se debatendo e batida da briga.
- **Mira:** estalo baixo do molinete a cada trecho de linha e um toque macio no ponto certo.
- **Música por mapa** (`trilha.js`, `src/musicas/`, composta em `arte/musica/temas.py`): Lago, viola e assobio; Jauru, xote; Pantanal, chamamé; Amazônia, carimbó; Litoral, tambor de aço. Toca o tema, 12 s de respiro, 1 minuto da música calma e volta. **A calma é de todos os mapas** e, à noite, toca quase o tempo todo. Aprovadas por ele em 26/12, com menos agudos e bem sutis; volume próprio nos Ajustes.
- **Molinete:** recolher não tem som (decisão dele, 26/12). Os estalos só tocam quando o peixe leva linha, e na mira, mais baixos.
- **O som entra aos poucos:** 9 s ao abrir (água, depois bichos, depois música), 5 s ao voltar para o jogo, 6 s ao viajar.
- Nos Ajustes, o meio do controle é o volume aprovado. Som novo só entra com aprovação dele.
- Vibração com um desenho discreto por momento (`desenho` em `FisgueiApp.swift`). Depende de Acessibilidade > Toque > Vibração; o Kenidy prefere deixar desligada no dele.

## Conta e progresso
Conta **opcional** (decisão de 27/12): o jogo abre no nome e no tutorial; o convite para entrar aparece ao fim dele e uma vez por dia, com "Agora não". Amigos, status online e presentes exigem conta. **Correio** (30/12): botão abaixo de Amigos, com presentes à espera e notícias (peixe do dia, evento e novidades da versão); código de presente segue em Ajustes. Tocar no contador de peixes mostra o que falta no mapa, sem revelar o nome. O que foi feito sem conta sobe ao entrar; numa conta que já existe, soma, e o nome e a aparência dela ficam. Exceção: aparelho que já esteve na conta, saiu e jogou sem ela leva só peixes e experiência (28/12). Compra ou prêmio repetido em dois aparelhos conta uma vez. **Nome único**, o primeiro grátis e cada troca por 3.000 moedas; versão mínima e aviso de manutenção pelo servidor (28/12, `NUVEM.md` §14). Progresso no Supabase com cópia de trabalho no aparelho. Presentes e códigos ficam nos Ajustes. Dois aparelhos se juntam sozinhos, sem perguntar. Regras por campo, contrato e ondas em `NUVEM.md`.

**Amigos** (`telas-amigos.js`): por código, com aceite. Um vê o perfil e o álbum do outro, nunca moedas nem datas. Tem remover, bloquear e denunciar. Status online, com a chave só na tela de Amigos (27/12).

## Regras técnicas
- **Noite (0.28.4):** pontos de luz são pintados num mapa de luz por região (`luzes.js`), somados sem estourar; o pescador tem um halo próprio. Sem luzes dinâmicas, para não pesar. A iluminação é a mesma para todos.
- **Forma da linha (0.28.6):** esperando e na briga é uma curva só, reta quando esticada; o peixe mergulhado não muda isso.
- **Nada se atravessa (28/12):** isca (todas) e peixe dão a volta em barco, pedra, vitória-régia e bicho; sem volta, a linha é recolhida. O corrimão barra o personagem, menos onde a ponte passa por terra ou cruza outra (ali há abertura). Peixe que vai para baixo da ponte leva a linha por baixo e não salta ali. Na foto, pescador, vara e peixe são desenhados por cima do cenário. Código: `obstaculos.js`, `mapas.js` (`mergulho`, `noCorrimao`).
- **Medidas no registro (0.29.0):** linhas `tempo …`, `travada` (acima de 100 ms) e `memória:`. Caminhada: o que é caro e não muda (corrimão por passo, em `caminho.js`) é guardado.
- **Durante a pesca nada é montado.** Peixes, materiais e texturas da região ficam prontos no carregamento e na viagem (`prepararTudo`); os que abrem ao subir de nível, durante a tela da captura. Não criar objetos 3D com o jogo rodando.
- **Calor (0.22.1):** o cenário é cortado em blocos de 4 x 4 (`LADO`, em `mundo.js`); bloco maior desenha à toa fora da tela. A sombra do cenário fica guardada e só a do que se mexe é refeita, a cada 2 quadros (`guardarSombras`, `leveza.js`, 27/12). **Nada pesado no toque da placa:** o que ele usa fica pronto em `prepararTudo` (`prepararSom`, `ui.adiantar`). Atrás de janela, ou sem toque há 25 s, 30 quadros por segundo; com a pescaria em pausa, 4. Medir com `ferramentas/robo/calor.py`.
- Se o aparelho não acompanhar, a nitidez baixa sozinha e volta um degrau por vez depois de um tempo fluido (`nitidez.js`); se cair de novo logo, espera o dobro. O registro anota uma linha por minuto (`medidas.js`). Limitar a 30 quadros no calor: **não** por enquanto (29/12); decidir com o registro.
- Árvore e telhado são sempre sólidos; quando tapam o pescador, aparece a silhueta clara dele. Nada alto nasce na frente do armazém e do trapiche.
- Fotos das telas saem de um desenhista próprio, sempre em 3x. O mapa é desenhado uma vez e só deslizado.

## Preferências do Kenidy
- **Textos em tom profissional, claro e curto** (25/12, vale sobre o pedido anterior de gíria leve). Dizer o que fazer ou o que acontece. Sem gíria, piada ou frase de efeito na interface; as lendas dos peixes lendários continuam.
- Telas condensadas: mais informação em menos espaço.
- Tela limpa, com cara de jogo e não de aplicativo.
- Visual profissional, sem cara de IA nem excesso de ícones.
- Completo e profundo, sem ser maçante nem carregado.
- Gráfico, física e fluidez bem feitos.

## Direção visual
**Ícones (24/12):** rodelas de madeira com silhueta queimada, só objetos de pescaria (`placa()` em `icones.js`). O Kenidy recusou ícones chapados com contorno e ícones 3D brilhantes ("cara de IA").

**Decisão de 24/12:** manter o estilo atual (cores, formas arredondadas, câmera de cima, clima aconchegante). A modelagem nova só acrescenta detalhe e melhora as formas. Em 25/12 ele pediu tudo numa entrega só, sem aprovação peça a peça.

Identidade própria: cada região com paisagem e água diferentes, ícones e desenhos próprios, sem emojis.
Referência enviada em 24/12:
- Aconchegante e colorido, formas arredondadas, câmera de cima em diagonal.
- Lago com juncos, vitórias-régias, trapiche, barco e sombras de peixes.
- Cartão inferior com silhuetas dos peixes, álbum e botão grande "Jogar a linha".
- Arte própria: a referência guia o estilo, sem copiar.

As regras de gráfico em vigor (desenho bonito, sem realismo) estão em `VISUAL.md`.

## Monetização (proposta)
Decisão de 26/12: lançar usando só planos gratuitos; gastar apenas quando o número de jogadores justificar.

Grátis para jogar. Vender conforto e enfeite, nunca vitória.
- Primeira versão: anúncio opcional com recompensa e compra para remover anúncios.
- Depois: visuais, mapas extras, passe de temporada.

## Limites
- Sem caixa de recompensa paga (ECA Digital, Lei 15.211/2025).
- Sem energia que trava o jogo e sem punição por sumir.
- Revisar regras de anúncio para menores antes de ligar anúncios.

## Nome e marca
"Fisguei: Pesca e Coleção", provisório: falta a busca no INPI. Marca aprovada em 25/12: a Pescador original com ajuste fino. Ícone: boia na água com a sombra do peixe por baixo. Onde estão os arquivos: `RETOMADA.md`.

- 27/12 (0.25.6): tutorial na ordem nome → aparência → primeiro peixe → andar, sempre com o passo à vista.
- 30/12 (0.29.3): a aparência é obrigatória na própria tela (Pescador ou Pescadora e pele; a pescadora já vem de cabelo longo); só sai escolhendo. ID do jogador = código de amigo.

## Três iscas artificiais (decidido em 28/12)
Stick (toques curtos), Popper (puxa e para) e Sapinho (recolhida contínua), no mesmo estoque e preço. Cada predador prefere um tipo (`MODELOS` e `modeloDe` em `regras.js`); o ritmo vem do tipo escolhido. Escolha num balão acima da barra de iscas, com "Ver detalhes". A isca aparece na água, com bolhas e rastro (protótipo aprovado: https://claude.ai/artifact/5pPvq1bv5ZSebSiupzGuJg).

- **Artificiais na loja (28/12, aprovado):** cada tipo é comprado e estocado separado: popper 300 (nível 4), sapinho 450 (nível 5), stick 600 (nível 6). Só na loja, nunca em brinde. Não gasta; perde-se quando a linha arrebenta. Estoque antigo virou popper.
