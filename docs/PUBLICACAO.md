# Publicação (iOS)

| Item | Valor |
|---|---|
| Nome | Fisguei: Pesca e Coleção |
| Bundle ID | app.fisguei |
| SKU | fisguei |
| Idioma principal | Português (Brasil) |

## Segredos no GitHub Actions
- `ASC_KEY_ID`, `ASC_ISSUER_ID`: chave da App Store Connect API
- `APPLE_TEAM_ID`: conta de desenvolvedor, em Membership
- `ASC_KEY_P8`: conteúdo do arquivo `.p8`

## Envio
Pelo workflow "Enviar ao TestFlight": manual ou por envio ao ramo `testflight`. Cada envio consome um número de build.

Versão e build no ar: tabela "Versões". Último envio: run 52791404650, sucesso. Os ramos `estavel-` guardam as versões anteriores.

As compilações usam `macos-15-intel`: a fila das máquinas arm64 recusava o trabalho ("job was not acquired by Runner"). O GitHub encerra as Intel em 2027; até lá, voltar para arm64.

O envio só sai se o app assinado tiver a permissão "Entrar com a Apple".

## Versões
| Onde | Versão | Desde |
|---|---|---|
| TestFlight interno (última enviada) | 0.29.3, build 63 | 30/12 |
| Beta externo (link público desde 28/12) | 0.29.0, build 59 | 29/12 |
| Versão mínima no servidor | 0.29.0 | 29/12 |

Cada envio sobe o número da versão (`X.Y.Z`), e não só a build: a versão mínima compara o número, sem olhar a build. A primeira build de cada versão passa pela análise da Apple antes de chegar ao grupo externo.

## Versão mínima
Quem está abaixo dela vê "Atualize o jogo", sem fechar. Funciona a partir da 0.28.0; sem internet, não bloqueia.

1. **Só sobe depois que a versão está disponível para quem joga.** No beta: aparece para o grupo externo no TestFlight (aprovada não basta). Na loja: publicada, sem lançamento em fases, e passadas 24 horas.
2. **Acompanha cada versão liberada** (pedido dele, 29/12). Nunca fica acima da versão que todos conseguem instalar; com beta e loja ao mesmo tempo, vale a menor das duas.
3. **Quem faz:** o Kenidy avisa que liberou (o aviso é o sim); o Chat Jogo muda, confere a resposta do servidor e atualiza a tabela acima.
4. **Comando** (Supabase): `update public.ajustes_do_jogo set versao_minima = 'X.Y.Z';` Conferir com `select public.situacao_do_jogo();`
5. **Desfazer:** voltar ao valor anterior, ou `null` para não bloquear ninguém.

Automatizar (GitHub Actions consultando a App Store Connect e gravando no servidor) é possível, mas pede uma chave secreta do Supabase no GitHub. Avaliar antes da loja.

## Beta externo
1. Depois do envio, App Store Connect > Fisguei > TestFlight > grupo externo > adicionar a build.
2. Preencher "O que testar" e enviar para análise.
3. Quando aparecer para o grupo, avisar o Chat Jogo (versão mínima).

## Falta antes da loja
| Item | Situação |
|---|---|
| **Apagar conta dentro do app** (regra 5.1.1(v) da Apple) | feito na 0.25.2; falta testar no iPhone |
| Revogar o acesso da Apple ao apagar a conta | a fazer (11D em `NUVEM.md`) |
| Conta | Opcional: o revisor joga sem entrar. A exclusão de conta continua no app |
| Entrar com Google | Se entrar, manter a opção da Apple ao lado |
| Política de privacidade, termos de uso e página de suporte | no ar em https://fisguei.pages.dev (/privacidade, /termos); fonte em `site/`, o projeto `fisguei` do Cloudflare Pages está ligado ao GitHub e publica sozinho quando uma mudança em `site/` chega ao `main`. Falta pôr os links no Google e na App Store. Revisar com advogado e definir o nome do responsável antes da loja |
| Nome e marca | conferir nas lojas e no INPI |
| Botão "Atualizar" (`FisgueiApp.swift`) | trocar o endereço genérico pelo link do app na App Store |
| Ficha da loja | descrição, palavras-chave, capturas, classificação etária e questionário de privacidade |
| Conta para a revisão da Apple testar | a definir na 11D |
| Empresa para faturar | confirmar com contador |
