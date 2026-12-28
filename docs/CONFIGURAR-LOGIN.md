# Ligar o Google e o e-mail

**Feito em 26/12:** os dois estão ligados, e o Kenidy confirmou que os logins funcionam. O texto abaixo fica como referência.

O jogo pergunta ao servidor quais formas estão ligadas: o botão aparece sozinho, sem nova versão. O Google precisa também do identificador no código.

## Google
1. console.cloud.google.com > criar o projeto "Fisguei".
2. Google Auth Platform (tela de consentimento): nome **Fisguei**, público **Externo**, e-mail de contato. Depois **Publicar app** (pede página inicial e política: `fisguei.pages.dev`).
3. Clients > Create client > **iOS**, Bundle ID `app.fisguei`. Copiar o **Client ID** (termina em `.apps.googleusercontent.com`). É público e vai em `web/src/nuvem-config.js`, `ID_GOOGLE`.
4. Supabase > Authentication > Sign In / Providers > **Google**: ligar e pôr o Client ID em **Client IDs**. Deixar "Skip nonce check" **desligado**: o app envia o nonce.
   Se o painel exigir "Client Secret", criar no Google outro cliente, tipo **Web**, e pôr os dois identificadores (o Web primeiro, separados por vírgula) com o segredo do Web. O segredo fica só no painel.

## E-mail com código
O envio do próprio Supabase só entrega à equipe do projeto e tem limite de 2 por hora. É preciso um serviço de envio.

| Caminho | Serve para | Precisa |
|---|---|---|
| Gmail próprio do jogo | testes e poucos jogadores | conta Gmail nova, verificação em duas etapas e "senha de app" |
| Serviço de envio (Resend, Brevo) | lançamento | domínio próprio |

1. Authentication > Emails > **SMTP Settings**. Gmail: `smtp.gmail.com`, porta 465, usuário e remetente o endereço, senha a **senha de app**. Só no painel, nunca em chat nem no repositório.
2. Emails > **Templates**: nos três, **Confirm signup**, **Magic link** e **Change email address**, assunto `Seu código do Fisguei` e corpo:
   ```html
   <h2>Seu código do Fisguei</h2>
   <p style="font-size:28px;letter-spacing:6px"><b>{{ .Token }}</b></p>
   <p>Digite no jogo. Vale por uma hora. Se não foi você, ignore este e-mail.</p>
   ```
   Sem nenhum link: um link deixaria entrar só com o toque, fora do jogo.
3. Sign In / Providers > **Email**: ligar. "Confirm email" **ligado**, "Secure email change" **desligado** (senão o vínculo pede código também no e-mail antigo, que pode ser o oculto da Apple), "Email OTP length" **6**.

**Ligar o Email só depois do SMTP e dos modelos:** o botão aparece no jogo na mesma hora.

## Vincular contas
Authentication > Sign In / Providers > **Allow manual linking**: ligar. Sem isso, "Vincular" responde que não foi possível.
