# Projeto do jogo

Atualizado em 25/12/2026, versão 0.19.0. Análise que deu origem às ondas: `ANALISE.md`.

## Conceito
Pesca em 3D simples, entre o relaxante e o desafiador, com álbum de peixes.

## Regras decididas
- Híbrido por escolha de risco: no raso, peixe comum e briga fácil; no fundo, peixe raro e forte.
- O que entrou no álbum nunca se perde.

## Implementado (0.14.0, ajustável após teste)
- Tocar na água lança ali. Manter o dedo, ou arrastar a partir da água ao alcance, mostra o alvo: soltar com os círculos juntos é lançamento perfeito, soltar no chão cancela, e perto da borda a vista acompanha. O mapa anda arrastando a partir do chão, com dois dedos ou pelo mapinha (0.15.0).
- Na espera, "Dar toque" mexe a isca e adianta a mordida, quantas vezes quiser. Tocar em outro ponto da água lança de novo ali.
- Na briga, segurar puxa; botão vermelho é para soltar. O anel é a tensão da linha; o número, a distância. Arrastar para o lado contrário cansa o peixe (opcional).
- O peixe aparece em 3D: salta, chega à flor d'água e sai pendurado na linha.
- Modo único. O risco vem da água e do peixe: no raso a linha escorrega duas vezes antes de arrebentar; no fundo arrebenta logo e paga 25% a mais. Lendário só no fundo. Pesca assistida (Ajustes) alivia sem tirar conteúdo. Números em `RISCO` (`regras.js`).
- Linha frouxa por 2 a 3 s avisa e, 2,2 s depois, o peixe escapa. Fora das sombras: 75% mordida, 10% achado, 15% vazio, nunca dois vazios seguidos. Perto de sombra ou cardume, mordida garantida; em cima da sombra, assusta. Sombra grande, peixe grande.
- Lançar tem prioridade sobre andar: até 15 de distância, por cima de ponte e de até 7 de terra. Só anda se não alcançar, pela margem mais perto a pé.
- 60 peixes em 5 regiões: Lago 1, Rio Jauru 2, Pantanal 4, Amazônia 7, Litoral 10 (níveis).
- Cada peixe morde mais em um horário do relógio real; é valor de jogo, não dado científico. Nunca bloqueia.
- Ajustes, perfil e menus só com a linha fora da água. A tela sempre segue a fase do jogo (`telaDaFase` em `main.js`) e se conserta sozinha.
- Andar: tocar no chão leva o pescador; tocar numa água distante faz ele ir à melhor margem e lançar. Cada região tem pontes, decks, trilhas, cabanas e acampamento. O caminho desvia do que é sólido (`caminho.js`).
- Cardume: um ponto do mapa que borbulha, com mais peixe raro e mordida mais rápida; muda após 3 capturas ali.
- Vibração: um desenho próprio e discreto por momento (`desenho` em `FisgueiApp.swift`). Só funciona com Acessibilidade > Toque > Vibração ligada no iPhone; o Kenidy prefere deixar desligada no dele.
- Perfil (tocar no nível): retrato com moldura, nome, título, conquistas, viveiro, maiores, números e achados. Lançamentos, fugas, dias e moedas contam a partir da 0.9.2.
- 5 varas, 5 iscas (cada peixe tem a preferida, na ficha dele), roupas e conjuntos, peixe do dia.
- Dois dedos aproximam, tocar no pescador faz acenar.
- Som mesmo com o iPhone no silencioso, com volumes e desligar nos ajustes; vibração com teste; luz automática, dia ou noite; registro de eventos com copiar.
- Progresso salvo no aparelho (UserDefaults), que é sempre a cópia de trabalho; a nuvem é a segunda cópia (onda 11).

- Varas: cada modelo tem forma própria (cabo, passadores, molinete). A pintura troca só as cores, vale para qualquer vara e não muda o desempenho.
- Árvore e telhado são sempre sólidos; quando tapam o pescador, aparece a silhueta clara dele (`coberto` em `pescador.js`). Só na câmera de perto (captura, provador) o que passa na frente some. Nada alto nasce na frente do armazém e do trapiche. À noite, a luz dele vem da lanterna no cinto.
- Troca de região sempre pela viagem (água sobe, cartão-postal, barco); a montagem acontece coberta.

### Entrou na 0.13.0
- **Tralha:** linha, molinete, anzol, boia e caixa de iscas, graus 0 a 5. Cada peça mexe em uma coisa. `DUREZA` faz o peixe puxar mais em região adiantada; é aí que a tralha pesa.
- **Economia** (`ferramentas/economia.js`, 15 min por dia): Pantanal no 2º dia, Amazônia no 8º, Litoral no 17º, 60 espécies perto do 27º. Cerca de 1.600 moedas por dia; tralha toda 41 mil, varas 5,6 mil, roupas 16 mil.
- **Diário:** 3 missões por dia (uma de cada dificuldade, só possíveis), missão e carimbo da semana, torneio contra pescadores do jogo, 22 conquistas de 3 medalhas, evento. Prêmio de missão não recebido é pago na virada do dia.
- **Brindes:** sete primeiros dias; dia perdido não volta (decisão dele).
- **Relógio:** voltar a data do aparelho não renova nada (`relogio.js`).
- **Clima:** muda a cada 3 horas por região. Chuva: mordida mais rápida e mais peixe de couro. Neblina: mais troféu. Lua cheia de verdade.
- **Eventos:** um por semana, e festas com data (Natal, Semana da Água, arraial, ipê) que enfeitam o trapiche e dão peça exclusiva.
- **Captura:** o peixe fica na cena; arrastar gira, pinça aproxima, foto salva ou compartilha. Sem soltar ou vender (decisão dele).
- **Armazém:** prédio em todas as regiões. No balcão há oferta do dia e isca da região; o botão Loja continua.
- **Viveiro:** peixes do álbum num aquário, com moedas por dia.

### Entrou na 0.14.0
- **Festas** (`FESTAS` em `regras.js`, decoração em `festas.js`): Natal 01 a 27/12, Virada 28/12 a 08/01, Carnaval (11 dias antes da terça até a Quarta de Cinzas), Páscoa (16 dias antes até a segunda seguinte), Semana da Água 18 a 26/03, Arraial 01/06 a 05/07, Ipê setembro, Criançada 03 a 13/10, Noite das Bruxas 17/10 a 02/11. Data do aparelho; Carnaval e Páscoa são calculados. Se duas coincidirem, vale a primeira da lista. Cada uma tem peça exclusiva.
- **Óculos polarizado** (650, nível 3): sombras nítidas e mostradas no mapa. **Cadeirinha** (380, nível 2): senta ao lançar, 10% a mais de XP. Ligam e desligam em `estado.equip`.
- **Mapa** (`mapinha.js`): desenhado uma vez e só deslizado; arrasta, amplia, e o do canto volta sozinho ao pescador.
- **Arremesso:** a vara arma atrás do ombro, chicoteia e a ponta, uma mola, verga e treme até parar (`vergar` em `main.js`).
- **Andar:** 4,2 a 7,8 por segundo (antes 2,9 a 5).
- **Fotos das telas** saem de um desenhista próprio, sempre em 3x.
- **Avisos no celular** (`avisos.js`, marcados pelo `Avisos` em `FisgueiApp.swift`): locais, sem servidor. No máximo um por dia, entre 9h e 20h, nenhum no dia em que já jogou; ausência é lembrada no 1º, 3º, 6º e 10º dia e depois só nas festas. Convite dentro do jogo antes da pergunta do iPhone.
- **Foto** em pé, 1080x1920, com margem para os botões dos stories.
- **Carregar:** debaixo d'água, no rio e na hora do jogador, com o nome dele; pronto, a câmera sobe e a superfície revela o jogo. Só `transform` e opacidade.
- **Perfil** cabe numa tela; Achados e Números são páginas à parte.

### Entrou na 0.17.0
- **Briga com personalidade** (`briga.js`). O botão é um só e cada truque pede uma resposta: saltou, solte; cabeçadas, segure firme; travou no fundo, dê toques; correu para a galhada, arraste para o lado contrário; corrida, solte. Nunca vêm dois truques iguais seguidos.
- Acertar cansa o peixe e alivia a linha; errar devolve fôlego e aperta a linha, mas o truque sozinho nunca arrebenta.
- Nove jeitos de brigar para os 54 peixes que não são lendários (`JEITOS` e `DE`), mostrados na ficha do álbum depois de pescar. O campo `estilo` de `peixes.js` ficou só para eventos.
- **Lendários** têm briga própria em três etapas (`LENDARIOS`), com nome de cada etapa e três bolinhas na tela.
- Soltar durante a corrida nunca mais acaba com a briga sozinho: antes, Xaréu e Mero eram impossíveis mesmo jogando certo.
- Na Pesca assistida, os truques dão mais tempo e o erro custa a metade. No tutorial não há truques.

### Entrou na 0.19.0 (vale sobre o que a 0.17.0 dizia da briga)
- **Uma regra só na briga:** o anel do botão é o quanto do peixe já é seu, e ele só sai da água com o anel cheio; a barra "Linha" é a tensão, e se encher arrebenta. Antes o anel mostrava a tensão, e parecia que o peixe era pego antes da hora.
- Cor do botão: verde segure, vermelho solte, cinza espere, azul dê toques, roxo arraste para o lado da seta.
- **Peixe comum não tem truque.** Os outros têm no máximo dois: salta, trava no fundo ou enrosca. As cabeçadas saíram. Nas duas primeiras vezes de cada truque o tempo anda devagar e a tela explica.
- O começo de cada arrancada (0,45 s) puxa menos a linha: tempo de uma pessoa reagir.
- **Durante a pesca nada é montado.** Peixes, materiais e texturas da região ficam prontos no carregamento e na viagem (`prepararTudo`); os que abrem ao subir de nível, durante a tela da captura. Não voltar a criar objetos 3D com o jogo rodando.
- **Início:** carregamento com barra real, capa só com jogador e "Pescar". Nada de frase de efeito.
- **Ajustes:** cartão da conta, Preferências (Jogo, Som e vibração, Notificações), Ajuda e "Sair ou trocar de conta". Sem "Começar do zero" e sem apagar conta. Submenu tem seta de voltar no alto (`comVolta`).
- **Transições:** janela seguinte vem da direita, voltar vem da esquerda, abas deslizam para o lado delas, botões do menu surgem em sequência.
- **Tom dos textos: profissional, claro e curto** (pedido dele em 25/12). Dizer o que fazer ou o que acontece. Sem gíria, piada ou causo na interface; as lendas dos peixes lendários continuam.

## Preferências do Kenidy
- Telas condensadas: mais informação em menos espaço, sem figura maior que o necessário (25/12).
- Textos: formais em ajustes e avisos sérios; de pescador, com gíria leve, no resto (25/12).
- Visual profissional, sem cara de IA nem excesso de ícones.
- Tela limpa e jogável, com cara de jogo e não de aplicativo (24/12).
- Som só com o jogo na tela (24/12).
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

## Monetização (proposta)
Grátis para jogar. Vender conforto e enfeite, nunca vitória.
- Primeira versão: anúncio opcional com recompensa e compra para remover anúncios.
- Depois: visuais, mapas extras, passe de temporada.

## Limites
- Sem caixa de recompensa paga (ECA Digital, Lei 15.211/2025).
- Sem energia que trava o jogo e sem punição por sumir.
- Revisar regras de anúncio para menores antes de ligar anúncios.

## Conta e progresso entre aparelhos (decidido, em desenvolvimento)
Conta obrigatória (Apple, Google ou e-mail) com progresso no Supabase, e jogo funcionando sem internet depois da primeira entrada (decisão do Kenidy em 25/12). Dois aparelhos se juntam sozinhos, sem perguntar. Regras por campo, contrato e ondas em `NUVEM.md`.

## Nome
"Fisguei: Pesca e Coleção", provisório. Marca e lojas ainda sem verificação formal.

## Marca
Aprovada em 25/12: a Pescador original com ajuste fino (`arte/marca/fina.py`). Ícone: boia na água com a sombra do peixe por baixo (1A). Arquivos finais em `arte/marca/final/`.
