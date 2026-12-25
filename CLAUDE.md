# Fisguei: Pesca e Coleção

Jogo mobile 3D de pesca, simples e interativo. Nome provisório.

## Antes de começar (todo chat novo)
1. Ler `docs/RETOMADA.md` (onde paramos e o próximo passo).
2. Ler `docs/PROJETO.md` (regras do jogo e decisões), `docs/IDEIAS.md` (pedidos) e `docs/ROADMAP.md`.
3. Para envio à Apple, ler `docs/PUBLICACAO.md`.
4. Há três chats no projeto: **Jogo** (`main`), **Nuvem** (`nuvem`) e **Visual** (`visual`). Ler `docs/NUVEM.md` (divisão de arquivos, contrato e recados) e assinar os commits com `[Jogo]`, `[Nuvem]` ou `[Visual]`.
5. Se `docs/RETOMADA.md` apontar uma análise pendente, ler e combinar o plano antes de implementar.

## Como trabalhar
- Responder em português, tratando por "você", de forma direta (leitura no celular).
- Trabalhar em ondas: um objetivo, 2 a 4 passos, "pronto quando" claro. Mostrar só a onda atual e o progresso.
- Exigências da Apple que não travam o desenvolvimento: avisar em uma linha e seguir (pedido dele em 25/12).
- Textos do jogo: tom profissional, claros e curtos, sem gíria nem frase de efeito (pedido dele em 25/12).
- Verificar antes de afirmar. Dizer o que não foi testado.
- Enviar ao TestFlight a última versão pronta, sem pedir confirmação (pedido do Kenidy em 24/12). Não precisa enviar cada versão intermediária.
- Qualidade gráfica e fluidez são prioridade; testar com capturas de tela antes de enviar.
- Ao fim de cada onda, atualizar `docs/RETOMADA.md`.
- Toda ideia ou pedido do Kenidy vai na hora para `docs/IDEIAS.md` (pedido dele em 24/12).
- Decisão nova ou alterada vai para `docs/PROJETO.md`.

## Técnica
- Jogo em Three.js 3D (`web/`, empacotado com esbuild), dentro de um app iOS SwiftUI + WKWebView (`App/`, `project.yml` com XcodeGen).
- iOS primeiro. Android pode vir depois, reaproveitando o jogo.
- GitHub Actions: compila a cada envio ao `main`; TestFlight com `git push -f origin main:testflight` ou disparo manual.
- Arquivos do jogo embutidos no app (funciona offline, sem CDN).
- Conta obrigatória e progresso no Supabase, com jogo completo sem internet: `docs/NUVEM.md`. O jogo nunca espera a rede.

## Segurança
- O repositório é PÚBLICO. Nunca gravar chaves, `.p8`, senhas ou dados pessoais.
- Segredos ficam só em GitHub Actions Secrets.
