# Projeto do jogo

Atualizado em 24/12/2026, versão 0.10.0. Pedidos em análise: `ANALISE.md`.

## Conceito
Pesca em 3D simples, entre o relaxante e o desafiador, com álbum de peixes.

## Regras decididas
- Híbrido por escolha de risco: no raso, peixe comum e briga fácil; no fundo, peixe raro e forte.
- O que entrou no álbum nunca se perde.

## Implementado (0.12.0, ajustável após teste)
- Tocar na água lança ali. Manter o dedo mostra o alvo: soltar com os círculos juntos é lançamento perfeito. Arrastar rápido passeia pelo mapa.
- Na espera, "Dar toque" mexe a isca e adianta a mordida, quantas vezes quiser. Tocar em outro ponto da água lança de novo ali.
- Na briga, segurar puxa; botão vermelho é para soltar. O anel é a tensão da linha; o número, a distância. Arrastar para o lado contrário cansa o peixe (opcional).
- O peixe aparece em 3D: salta, chega à flor d'água e sai pendurado na linha.
- Modo único. O risco vem da água e do peixe: no raso a linha escorrega duas vezes antes de arrebentar; no fundo arrebenta logo e paga 25% a mais. Lendário só no fundo. Pesca assistida (Ajustes) alivia sem tirar conteúdo. Números em `RISCO` (`regras.js`).
- Linha frouxa por 2 a 3 s avisa e, 2,2 s depois, o peixe escapa. Fora das sombras: 75% mordida, 10% achado, 15% vazio, nunca dois vazios seguidos. Perto de sombra ou cardume, mordida garantida; em cima da sombra, assusta. Sombra grande, peixe grande.
- Lançar tem prioridade sobre andar: até 15 de distância, por cima de ponte e de até 7 de terra. Só anda se não alcançar, pela margem mais perto a pé.
- 60 peixes em 5 regiões: Lago 1, Rio Jauru 2, Pantanal 4, Amazônia 7, Litoral 10.
- Cada peixe morde mais em um horário do relógio real; é valor de jogo, não dado científico. Nunca bloqueia.
- Ajustes, perfil e menus só com a linha fora da água. A tela sempre segue a fase do jogo (`telaDaFase` em `main.js`) e se conserta sozinha.
- Andar: tocar no chão leva o pescador; tocar numa água distante faz ele ir à melhor margem e lançar. Cada região tem pontes, decks, trilhas, cabanas e acampamento. O caminho desvia do que é sólido (`caminho.js`).
- Cardume: um ponto do mapa que borbulha, com mais peixe raro e mordida mais rápida; muda após 3 capturas ali.
- Vibração: um desenho próprio e discreto por momento (`desenho` em `FisgueiApp.swift`). Só funciona com Acessibilidade > Toque > Vibração ligada no iPhone; o Kenidy prefere deixar desligada no dele.
- Perfil (tocar no nível): nome, título, mais pescado, maior peixe, números e progresso por região. Lançamentos, fugas, dias e moedas contam a partir da 0.9.2.
- 5 varas, 3 iscas, roupas, missões diárias, peixe do dia (dentro de Missões).
- Dois dedos aproximam, tocar no pescador faz acenar.
- Som mesmo com o iPhone no silencioso, com volumes e desligar nos ajustes; vibração com teste; luz automática, dia ou noite; registro de eventos com copiar.
- Progresso salvo no aparelho (UserDefaults).

- Varas: cada modelo tem forma própria (cabo, passadores, molinete). A pintura troca só as cores, vale para qualquer vara e não muda o desempenho.
- O que tapa o pescador fica translúcido por inteiro (nunca pontilhado). À noite, a luz dele vem da lanterna no cinto.
- Troca de região sempre pela viagem (água sobe, cartão-postal, barco); a montagem acontece coberta.

## Preferências do Kenidy
- Visual profissional, sem cara de IA nem excesso de ícones.
- Tela limpa e jogável, com cara de jogo e não de aplicativo (24/12).
- Som só com o jogo na tela (24/12).
- Completo e profundo, sem ser maçante nem carregado.
- Gráfico, física e fluidez bem feitos.

## Depois
Clima, piracema, eventos, conquistas, mais ações na pescaria.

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

## Progresso entre aparelhos (proposta)
Primeiro iCloud (chave e valor), sem cadastro. Conta e banco de dados só se entrar compra ou ranking.

## Nome
"Fisguei: Pesca e Coleção", provisório. Marca e lojas ainda sem verificação formal.
