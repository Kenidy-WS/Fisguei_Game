# Fisguei: Pesca e Coleção

Jogo mobile 3D de pesca, simples e interativo. Nome provisório.

## Antes de começar (todo chat novo)
1. Ler `docs/RETOMADA.md` (onde paramos e o próximo passo).
2. Ler `docs/PROJETO.md` (regras do jogo e decisões) e `docs/ROADMAP.md`.
3. Para envio à Apple, ler `docs/PUBLICACAO.md`.

## Como trabalhar
- Responder em português, tratando por "você", de forma direta (leitura no celular).
- Trabalhar em ondas: um objetivo, 2 a 4 passos, "pronto quando" claro. Mostrar só a onda atual e o progresso.
- Verificar antes de afirmar. Dizer o que não foi testado.
- Enviar ao TestFlight a última versão pronta, sem pedir confirmação (pedido do Kenidy em 24/12). Não precisa enviar cada versão intermediária.
- Qualidade gráfica e fluidez são prioridade; testar com capturas de tela antes de enviar.
- Ao fim de cada onda, atualizar `docs/RETOMADA.md`.
- Decisão nova ou alterada vai para `docs/PROJETO.md`.

## Técnica (proposta, a validar no primeiro protótipo)
- Jogo em Three.js (3D low poly), rodando no navegador e dentro de um app iOS (WKWebView).
- iOS primeiro. Android pode vir depois, reaproveitando o jogo.
- Build no GitHub Actions; envio ao TestFlight com disparo manual.
- Arquivos do jogo embutidos no app (funciona offline, sem CDN).

## Segurança
- O repositório é PÚBLICO. Nunca gravar chaves, `.p8`, senhas ou dados pessoais.
- Segredos ficam só em GitHub Actions Secrets.
