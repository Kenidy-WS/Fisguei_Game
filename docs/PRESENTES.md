# Presentes e códigos

Como dar itens aos jogadores pelo painel do Supabase, sem nova versão do jogo. Tabelas da migração `0004`.

**Só dá para dar o que já existe no jogo instalado.** Se o item ainda não existe na versão da pessoa, ele fica guardado e chega quando ela atualizar.

## Criar um presente
Supabase > Table Editor > `presentes` > Insert row.

| Campo | O que pôr |
|---|---|
| `titulo` | Até 40 letras. Aparece no jogo |
| `mensagem` | Opcional, até 160 letras |
| `premio` | O que a pessoa ganha (abaixo) |
| `para_todos` | `true`: aparece para todas as contas |
| `usuario` | Só para uma conta: o id dela em Authentication > Users. Deixe `para_todos` em `false` |
| `inicio`, `fim` | Quando vale. `fim` vazio = sem prazo |

Com `para_todos` em `false` e `usuario` vazio, o presente só sai por código.

### Prêmio
```json
{"moedas": 300}
{"isca": "especial", "qtd": 5}
{"item": ["chapeu", "gorro"]}
{"moedas": 300, "isca": "especial", "qtd": 5, "item": ["chapeu", "gorro"]}
```
- Moedas: 1 a 99999. Iscas: 1 a 999, com o nome de `ISCAS` em `regras.js`. `artificial` entrega **popper**; stick e sapinho ainda não podem ser dados como presente.
- Item: categoria e valor, iguais aos de `CATEGORIAS` em `roupas.js`.
- O painel recusa formato errado, mas não sabe se o item existe: confira o nome.

## Criar um código
Primeiro o presente. Depois `codigos` > Insert row: `codigo` (4 a 20 letras e números, sem acento), `presente` (o id), `limite` (vazio = sem limite) e `fim` (vazio = segue o presente).

- `natal-2026`, `NATAL 2026` e `natal2026` são o mesmo código.
- Vários códigos podem dar o mesmo presente, um por canal. Cada conta recebe uma vez só, por qualquer um deles.
- Dez códigos errados em uma hora: a conta espera uma hora.

## Parar ou acompanhar
- **Parar:** `ativo` em `false`. Não apague: quem já recebeu está ligado a ele, e o painel recusa.
- **Quantos receberam:** `usos` em `codigos`, ou as linhas de `resgates`.
- Mudar o prêmio depois não muda o que já foi dado.

## Como chega ao jogo
O jogo pergunta ao abrir, ao voltar (no máximo a cada 10 min) e ao entrar na tela Presentes. O servidor marca o resgate e o jogo soma ao progresso, anotando em `estado.presentes`. Resposta perdida, jogo fechado no meio ou dois aparelhos: chega uma vez só.

**Limite:** quem apaga a conta e cria outra pode receber de novo, na conta nova e vazia.
