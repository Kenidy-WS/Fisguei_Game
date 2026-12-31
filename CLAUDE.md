# Fisguei: Pesca e Coleção

Jogo mobile 3D de pesca, simples e interativo. Nome provisório.

## Antes de começar (todo chat novo)
1. Ler `docs/RETOMADA.md` (onde paramos e o próximo passo).
2. Ler `docs/PROJETO.md` (regras do jogo e decisões), `docs/IDEIAS.md` (pedidos) e `docs/ROADMAP.md`.
3. Para envio à Apple, ler `docs/PUBLICACAO.md`. Limites dos planos gratuitos: `docs/LIMITES.md`.
4. Há três chats no projeto: **Jogo** (`main`), **Nuvem** (`nuvem`) e **Visual** (`visual`). Ler `docs/NUVEM.md` (divisão de arquivos, contrato e recados) e assinar os commits com `[Jogo]`, `[Nuvem]` ou `[Visual]`.
5. Se `docs/RETOMADA.md` apontar uma decisão pendente do Kenidy, perguntar antes de implementar.
6. `docs/historico/` é só consulta: não é regra atual. Testes pendentes no iPhone: `docs/TESTES.md`.

## Como trabalhar
- Responder em português, tratando por "você", de forma direta (leitura no celular).
- Trabalhar em ondas: um objetivo, 2 a 4 passos, "pronto quando" claro. Mostrar só a onda atual e o progresso.
- Exigências da Apple que não travam o desenvolvimento: avisar em uma linha e seguir (pedido dele em 25/12).
- Textos do jogo: tom profissional, claros e curtos, sem gíria nem frase de efeito (pedido dele em 25/12).
- Verificar antes de afirmar. Dizer o que não foi testado.
- Enviar ao TestFlight a última versão pronta, sem pedir confirmação (pedido do Kenidy em 24/12). Não precisa enviar cada versão intermediária.
- Qualidade gráfica e fluidez são prioridade; conferir com capturas de tela o que mudou (`ferramentas/robo/`, comandos em `docs/RETOMADA.md`).
- **Teste proporcional (27/12):** rodar só o que cobre a mudança, nos cenários afetados. Nada de jogo inteiro nem de todos os mapas sem motivo; bateria completa só se ele pedir ou se a mudança atingir o jogo todo. Dizer o que não foi testado.
- **Limite de tempo (27/12):** passou de uns 30 minutos, avisar onde está, o que falta e por quê.
- **Documentos curtos (27/12):** item concluído sai de `IDEIAS.md` e `RETOMADA.md` e vai para `docs/historico/`. Não copiar histórico para os documentos ativos.
- **Versão mínima (29/12):** muda a cada versão liberada aos testadores, **só depois** de ele avisar que está disponível. Regra em `docs/PUBLICACAO.md`, "Versão mínima".
- **Uma informação, um lugar (29/12):** versão no ar e versão mínima ficam em `PUBLICACAO.md`; os outros documentos apontam para lá.
- **Novidades junto com a versão (31/12):** todo envio leva a entrada da versão em `NOVIDADES` (Correio), com onde achar cada novidade e imagem quando ajudar.
- Antes de cada envio, criar o ramo `estavel-<versão que está no ar>` no commit do último envio (comando em `RETOMADA.md`). Quem sobe o número da versão é quem envia.
- Protótipo para ele avaliar vai em artefato, funcionando como no jogo, não em imagem solta (28/12).
- Som ou música nova só entra com a aprovação dele.
- Avisos de ensino aparecem uma vez: usar `dica()` de `ui.js`.
- Ao fim de cada onda, atualizar `docs/RETOMADA.md`.
- Toda ideia ou pedido do Kenidy vai na hora para `docs/IDEIAS.md` (pedido dele em 24/12).
- Decisão nova ou alterada vai para `docs/PROJETO.md`.

## Técnica
- Jogo em Three.js 3D (`web/`, empacotado com esbuild), dentro de um app iOS SwiftUI + WKWebView (`App/`, `project.yml` com XcodeGen).
- O número da versão fica em três lugares: `project.yml`, `VERSAO` em `web/src/ui.js` e `web/package.json`.
- Trazer ramos com `git merge`, nunca `rebase` no `main`.
- iOS primeiro. Android pode vir depois, reaproveitando o jogo.
- GitHub Actions: compila a cada envio ao `main`; TestFlight com `git push -f origin main:testflight` ou disparo manual.
- Arquivos do jogo embutidos no app (funciona offline, sem CDN).
- Conta opcional e progresso no Supabase, com jogo completo sem internet: `docs/NUVEM.md`. O jogo nunca espera a rede.

## Segurança
- O repositório é PÚBLICO. Nunca gravar chaves, `.p8`, senhas ou dados pessoais.
- Segredos ficam só em GitHub Actions Secrets.
