# Caderno de ideias do Kenidy

Tudo o que ele pede entra aqui na hora, com data. Ao virar versão, marcar onde entrou. Não apagar: o que já foi feito vai para `historico/IDEIAS-feitas.md`.

**Versão ao lado = está no jogo.** Da 0.20.0 em diante, falta ele validar no iPhone o que não comentou.

## Em aberto
A lista única do que falta. A ordem de fazer está em `ROADMAP.md`.

| Data | Ideia | Quando |
|---|---|---|
| 28/12 | Testar o Tripo (conta grátis) com o personagem, só para análise, sem pôr no jogo; se for bom e o consumo razoável, ele assina | em avaliação, só o pescador, fora do jogo; sobram 30 dos 200 créditos. A 1ª versão ele achou péssima ("pequeno, parece uma criança"): quer adulto e com mais detalhes. Versão detalhada (H3.5, geometria e textura altas, 65 créditos; `model_id` 01a2bd61-7ae7-7bad-904b-5efdd4b8da8b): muito mais rica, mas atarracada. H3.5 só exporta em plano pago; o H2.5 (grátis) saiu manchado. Modelos da conta grátis não podem entrar no jogo. Falta provar: esqueleto com a vara, roupas e versão feminina |
| 28/12 | Pescador mais detalhado por código: prova em `arte/pescador-novo/`, fora do jogo. Tripo em pausa. | aprovado (28/12); falta enxugar e juntar |
| 28/12 | Pescador com mais movimento: na briga ele acompanha a vara, puxa para trás quando ela enverga, e a mão gira junto com a manivela. Mais interação com a cena | movimento aprovado em 28/12 (vídeo); a força acompanha o peixe; entra com o pescador novo |
| 28/12 | Tudo que se veste (roupas, chapéus, cabelos, acessórios) e a pescadora no padrão novo de qualidade e silhueta, antes de liberar | onda 4 do pescador novo: roupas, barbas, cabelos, pele, lenço, chapéus e acessórios aprovados em 28/12; rosto da pescadora aprovado (boca 1; a 3 fica como segundo rosto, a oferecer na personalização); copa alta (palha, pantaneiro, arraial) aprovada |
| 28/12 | Prioridade é a fluidez ao jogar, sem perder qualidade; tamanho do download pesa menos | vale para o pescador novo: medir no iPhone antes do `main` |
| 28/12 | Pele padrão de quem começa: Canela (`#d99a68`), em `ROUPA_PADRAO`; quem já joga mantém a sua (aprovado por ele) | na entrada do pescador novo |
| 28/12 | Chat Visual, depois do pescador: 1º o fim dos mapas (recado do Chat Jogo no `NUVEM.md` do `main`), 2º refazer todos os ícones das iscas, que ele achou feios e fora do padrão (tela de iscas, com os modelos novos) | 1º aprovado e aplicado no ramo; 2º aprovado (tom 1, macio) e aplicado no ramo, com a barra colorida (`arte/iscas/`) |
| 28/12 | Cena de "Meus itens" (trocar roupa): tem pouco detalhe; caprichar no cenário e aproximar a câmera do personagem para mostrar os detalhes da roupa. Visto na foto dele: o poste tapa parte do braço e o chapéu mostra duas cores laranja iguais | Chat Visual: protótipo pronto com duas cenas (quarto do rancho e varanda), aguardando a escolha dele (`arte/meus-itens/`); a cor repetida o Chat Jogo já tirou; miniaturas com o personagem novo, braços caídos e sem a vara (a pose o Chat Jogo já pôs no `main`) |
| 28/12 | Barba e lenço passam a ser o visual padrão; a loja vende estilos de barba e outros lenços; quem comprou barba, bigode ou lenço ganha um estilo novo no lugar (aprovado por ele) | na entrada do pescador novo; loja com o Chat Jogo |
| 28/12 | Olhar o pescador de perto no mapa, virar de frente e girar com o dedo, sem brigar com andar e arremessar | pronto na cópia de teste; entra com o pescador novo |
| 28/12 | Linha do arremesso do pescador novo indo para trás do ombro, num arco só | pronto na cópia de teste |
| 28/12 | Aceno e comemoração com o punho: **retirados por enquanto** a pedido dele | ideia futura; código em `arte/pescador-novo/gestos-guardados.js` |
| 28/12 | Telas (loja, itens, menu, perfil) abrindo de uma vez, com atraso, e itens piscando | feito no `main`: fotos prontas antes, entrada e saída suaves; validar no iPhone |
| 28/12 | Ranking do torneio: setas de subiu e caiu, sem lista grande demais | feito no `main`: 3 na aba Semana, até 20 na classificação; validar no iPhone |
| 28/12 | Conferir gastos e prêmios em moedas e corrigir as falhas | feito no ramo `nuvem`; validar no iPhone |
| 28/12 | Briga nunca sai do mapa; tirar a faixa translúcida do fim | feito no `main`, vai na próxima versão |
| 28/12 | Peixe grande corre mais longe; miúdo perto | feito no `main`; validar no iPhone |
| 28/12 | Caminhada um pouco mais lenta | feito no `main` (cerca de 12%); validar no iPhone |
| 28/12 | Isca artificial de superfície, visível sendo recolhida | protótipo: https://claude.ai/artifact/5pPvq1bv5ZSebSiupzGuJg (A stick, B popper, C sapinho); visual aprovado; três tipos no jogo (stick, popper, sapinho) |
| 28/12 | Cada predador prefere uma das três iscas; tela de escolha sem poluir | feito no `main` (balão A, com "Ver detalhes" nos cartões B); validar no iPhone |
| 28/12 | Outros tipos de artificial (meia-água, jig, colher, hélice) | ideia para depois |
| 28/12 | Fim dos mapas mais bonito, sem o jogador ver a borda | aprovado; aplicado em `mundo.js` no ramo `visual`, falta o Chat Jogo juntar e validar no iPhone |
| 28/12 | Vibração: aviso em Ajustes para ligar no iPhone | feito no `main` (dica fixa, opção A), vai na próxima versão |
| 28/12 | Nomes iguais (inclina a proibir) e trocar de nome custando moedas | telas feitas no `main`; validar no iPhone |
| 28/12 | Atualização obrigatória e aviso de manutenção em X minutos | telas feitas no `main`; validar no iPhone |
| 28/12 | Juntar tudo (com o Visual) numa versão nova para o beta externo | depois das ondas |
| 27/12 | Voltar com o gesto nas subtelas; faixa do torneio sem quinas; código de amigo só em Amigos; lag ao abrir e fechar telas | 0.27.0 (build nova), falta validar no iPhone |
| 27/12 | Torneio libera no 3º mapa, com sorteio semanal entre os três primeiros | 0.27.0, falta validar no iPhone |
| 27/12 | Liberar o beta externo (TestFlight) agora | enviar para análise; `PUBLICACAO.md` |
| 27/12 | Luz e cor dos mapas, árvores em camadas, jogo mais leve, entrada pela placa e caminhada sem engasgo | enviado ao TestFlight (0.27.0); falta validar no iPhone |
| 27/12 | Compras dentro do jogo, com validação no servidor | a desenvolver; `ROADMAP.md`, seção 8 |
| 26/12 | Tela de termos dentro do jogo, com o mesmo texto de `site/` | feito no `main` (termos e privacidade abrem no jogo); validar no iPhone |
| 26/12 | Barco para pescar embarcado | adiado por ele |
| 25/12 | Som de moeda melhor | recusou as amostras; só entra com aprovação |
| 25/12 | Liberar itens por presente | falta provar um |
| 25/12 | Painel de administração e festas pelo servidor | depois do lançamento |
| 25/12 | Ver outros jogadores no mapa; pescar em dupla | depois do lançamento |
| 25/12 | Mais varas, skins e estabelecimentos | melhoria |
| 25/12 | Soltar ou vender o peixe | adiada |
| 25/12 | Outros nomes e busca no INPI | antes da loja |
| 24/12 | Monetização leve (`PROJETO.md`) e teste externo no TestFlight | antes da loja |

### Ideias para discutir depois (não fazer agora)
- Torneios multiplayer: inscrição paga com moeda do jogo; tempo limitado; vence o maior peixe de uma região; limite de participantes.
- Torneios do jogo e torneios criados por jogadores (públicos ou privados, com código ou link), com nome e critérios de vitória que dá para ligar e desligar.
- Segunda moeda mais rara (diamante), possivelmente paga, para inscrever e criar torneios.
- Loja com dinheiro real: baús de diamantes em várias quantidades e pacotes (vara, carretilha, isca), com ofertas semanais. Decidir se usa a moeda atual ou uma nova.

## Sugestões do Chat Jogo, à espera dele
- Opção de 30 quadros por segundo, para economizar bateria, se a 0.22.1 ainda esquentar.
- Variações de cor dos peixes, além do dourado.
- Vibração própria para cada truque da briga.
- 28/12 13:32 **Novas iscas só na loja**: cada uma comprada, preço que desafie sem quebrar a economia; rever estoque e recompensas. Feito (preços aprovados, estoque antigo virou popper); ajuste da Nuvem juntado; testar no iPhone.
- 28/12 14:26: miniaturas de roupa com os braços relaxados e sem a cor do chapéu repetida. Feito no `main`; testar no iPhone.
- 28/12 14:52: proteger o repositório público (licença e aviso de direitos; avaliar INPI, marca e repositório privado). Feito: LICENSE, aviso no README e TERCEIROS.md. Marca: deixar para depois. Fechar o repositório quando houver menos versões por dia.
