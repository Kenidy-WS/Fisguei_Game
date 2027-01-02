# Versões anteriores (só consulta)

**0.30.1 (01/01):** fotos das telas guardadas no aparelho e retratos preparados no carregamento; adiantamento das fotos não desiste na primeira lenta; registro mede toque até a tela, foto da captura e o botão antes de cada travada.

**0.30.0 (31/12):** 30 peixes novos (6 por mapa, só nos pontos de pesca); pontos de pesca e cardume visível; encomendas, samburá e venda no armazém; álbum por mapa; píer, ponte e luminárias detalhados; linha só até a ponta da vara; foto com menos memória; montagem dos mapas cerca de duas vezes mais rápida no navegador.

**0.29.4 (30/12):** Correio (presentes e notícias) abaixo de Amigos; "Falta neste mapa" pelo contador de peixes; mochila pendurada na cadeirinha; borda de linha tensa anotada no registro.

**0.29.3 (30/12):** escolha de personagem obrigatória; viveiro sem pulsar; cartões da captura sem sobreposição; ID no perfil; "faltam a você".

**0.29.2 (29/12):** dica de fisgada própria da artificial; o registro distingue objeto achado de peixe e não corta a linha do minuto; toque que fecha a barra de iscas ou vem logo depois de fechar janela não anda; isca contorna o barranco e para antes da ponta da vara (na ponte, sem mudança).

**0.29.1 (29/12):** a nitidez volta sozinha; registro com uma linha por minuto (quadros e tempo por fase, peso da cena, calor, bateria) e a montagem do cenário por etapas. Sem limite de 30 quadros.

**0.29.0 (29/12):** caminho guarda os passos já conferidos (toque para andar e montagem do cenário mais rápidos; rotas iguais às anteriores); registro do jogo com tempos, travadas e memória.

**0.28.8 (29/12):** corrigidos: arremesso de ao lado da ponte para o outro lado; linha em V na captura; corrimão fechando o cruzamento e a ilhota do Pantanal; selos sobre o tipo do peixe; travadas no começo (os programas gráficos das miniaturas eram recompilados a cada foto); piscada no viveiro e no álbum.

**0.28.7 (28/12):** isca (todas), toquinho e peixe dão a volta em barcos, pedras, vitórias-régias e bichos; corrimão barra o personagem; linha passa por baixo da ponte; arremesso cai antes da ponte; foto sem nada atravessando; stick mais contida; previsão do tempo certa depois da meia-noite.

**0.28.6 (28/12):** linha com uma curva só; andar mais calmo; linguado sem o terceiro olho.

**0.28.5 (28/12):** saltos por espécie.

**0.28.4 (28/12):** revisão da 0.28.3: noite refeita, linha e isca contornam objetos, corrida e saltos, abas, lâmpadas das festas.

**0.28.3 (28/12):** primeira tentativa dos ajustes pedidos após a 0.28.2; refeita na 0.28.4.

**0.28.2 (28/12):** carregamento e entrada com o pescador novo; artificiais menores; peixe corre mais na briga.

**0.28.1 (28/12):** boneco e cartões menores em Meus itens; boia e iscas menores; maior peixe do Perfil e marca sem piscar.

**0.28.0 (28/12):** `nuvem` e `visual` juntados; telas de nome, atualização e manutenção; três artificiais; barba; telas prontas e suaves; setas no ranking.

**0.27.0 (27/12):** torneio semanal com jogadores reais, ritmo do beta e status online só em Amigos. Validado por ele no iPhone: contas e torneio.

**0.25.7: rancho e mãos.** Rancho do Jauru 15% maior, telhado de uma água, alto na varanda (leitura do pedido "girar 180 graus"; conferir com ele). Sem a vara os braços descem ao lado do corpo (sentado, vão para o colo) e o aceno saiu. O app mantém a página parada quando o teclado abre. Testado no navegador; **não testado no iPhone** (o teclado só dá para provar lá).

**0.25.6: relatos dos testes das contas (27/12).** Tutorial: nome, aparência e primeiro peixe, faixa "Tutorial · passo 1/2 de 2", dica do arco da linha e tela "Tutorial concluído". Filtro de palavrão no nome (`web/src/palavrao.js`, espelho da lista de `0005`). Conta com código de amigo e "Sair ou trocar de conta". Campos de texto: cursor e edição (`isTextInteractionEnabled` ligado) e o cartão sobe enquanto se digita. Testado no navegador; **não testado no iPhone** (cursor, colar e teclado só dá para provar lá).

**Falta:** a travada ao tocar na placa.

**0.25.5: varanda com a casa inteira** (câmera de frente, sem cortar telhado nem parede). Testado no navegador; **não testado no iPhone**.

**0.25.4: sentar na varanda do rancho e guardar a vara** (toque no pescador; na casa é automático; ao lançar volta). Em cima, "Sentar": telhado inteiro e câmera baixa de frente para a casa; "Levantar" ou um toque na tela voltam. Testado no navegador; **não testado no iPhone**.

**0.25.3: ajustes relatados em 27/12.** Rancho do Jauru: o telhado só abre dentro de casa; botão "Subir"/"Descer" leva à varanda, onde dá para andar (sem pescar lá de cima). Diário: o aviso da Semana fica na aba Semana. Testado no navegador; **não testado no iPhone**.

**0.25.2: exclusão de conta e privacidade no app.** Conta > Privacidade e dados > Excluir conta, com a palavra EXCLUIR, Face ID ou código do iPhone e código no e-mail da conta (endereço oculto da Apple: entrar de novo com a Apple). Corrigido o botão do Google, que não abria na 0.25.1. Textos do site atualizados. Testado no navegador com conta falsa; **não testado no iPhone**.

**0.25.1: login com Google e e-mail.** Ramo `nuvem` junto (identificador do Google; Google e e-mail ligados no Supabase) e site de privacidade e termos no ar. Falta provar os dois logins no iPhone.

**0.25.0: ramos `nuvem` e `visual` juntos no `main`.** Telas novas (botões, Loja em vitrine, Meus itens, Perfil, Viveiro, Amigos em três abas, Ajustes), rancho do Jauru com a placa "Recanto do Guerreiro", minimapa em vista real, óculos polarizado, vara envergando mais, desbloquear jogador (`0006`) e status online (`0007`). Inclui os ajustes da 0.24.1 e da 0.24.2.

**Testado no navegador:** telas (110 toques), amigos com conta falsa e ponta a ponta com dois aparelhos, banco (91 conferências), junção de progresso, relógio, pesca automática em Jauru, tutorial de conta nova, desenhos por segundo. **Não testado:** iPhone. A lista está em `TESTES.md`.

- 01/01, iPhone, 0.30.1: imagens guardadas confirmadas (0 na primeira abertura, 54 na segunda). Abertura no Litoral: 7,4 s e 6,4 s; Loja 314 ms.

- 02/01, 0.30.2: copas de árvores e capim passam a ser um modelo repetido. No navegador: montagem de 3 a 19% menor, memória das formas de 15 a 45% menor, chamadas de desenho por quadro maiores. Capturas de antes e depois iguais (Amazônia, Jauru, Pantanal, Lago e abertura).
