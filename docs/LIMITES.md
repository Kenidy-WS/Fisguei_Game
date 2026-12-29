# Limites do começo (planos gratuitos) e quando subir

Decisão de 26/12: lançar tudo no gratuito e só gastar quando os jogadores justificarem.
Números conferidos em 26/12/2026 (exceto onde indicado). Planos mudam: conferir de novo antes de decidir.

## O que aperta primeiro
| Ordem | Limite | Sinal | O que fazer |
|---|---|---|---|
| 1 | **E-mails de código: 30 por hora** (padrão do Supabase com SMTP próprio) | "aguarde" ao pedir código em dia de divulgação | Subir em Authentication > Rate Limits (grátis), sem passar do limite do Gmail |
| 2 | **Sem cópia de segurança do banco** (Supabase grátis) | não avisa: só aparece quando se perde dado | Exportar o banco de tempos em tempos; no Pro há cópia diária |
| 3 | **Gmail pessoal para enviar** (cerca de 500 destinatários por dia, fonte não oficial) | código no spam, envio bloqueado | Domínio próprio + serviço de envio |
| 4 | Banco de 500 MB e 5 GB de tráfego | painel Reports / Usage | Plano Pro |

## Por serviço
| Serviço | Grátis hoje | Pago |
|---|---|---|
| Supabase | 50 mil usuários ativos/mês, banco 500 MB, tráfego 5 GB, 2 projetos, registros por 1 dia, **pausa após 1 semana parado** | Pro a partir de US$ 25/mês: 100 mil usuários, 8 GB, 250 GB, cópia diária por 7 dias, sem pausa |
| Google (login) | Sem custo. Limite de 100 usuários só para permissões sensíveis ou restritas; o jogo pede só o e-mail | Nada |
| E-mail (Gmail) | Para testes e poucos jogadores | Resend ou Brevo com domínio próprio (preço a conferir) |
| Cloudflare Pages | 500 publicações/mês, 20 mil arquivos, 25 MiB por arquivo | Pro, não deve ser preciso |
| Endereço do site | `fisguei.pages.dev` | Domínio `.com.br`, cerca de R$ 40/ano (não conferido) |
| GitHub Actions | Sem custo em repositório público nas máquinas padrão (não conferido hoje). As máquinas Intel saem em 2027 (`PUBLICACAO.md`) | Só se o repositório virar privado |
| Apple | Já é pago: US$ 99/ano (não conferido hoje) | |

O pulso de `.github/workflows/nuvem.yml` consulta o banco para o projeto não pausar. O GitHub desliga agendamentos de repositório público parado por 60 dias: se o projeto esfriar, conferir.

## Pendências sem custo ligadas a isso
- Nome "Fisguei" na tela do Google: verificação da marca (Search Console). Com domínio próprio é mais garantido.
- O nome do responsável pelos dados na política, antes da loja.

## Ordem sugerida de gasto
1. Domínio próprio (site, e-mail e marca no Google).
2. Serviço de envio de e-mail.
3. Supabase Pro (cópias de segurança e sem pausa), de preferência antes de vender qualquer coisa.

## Quando revisar
Durante o beta externo, antes da loja e a cada salto de jogadores (100, 1.000, 10.000).
