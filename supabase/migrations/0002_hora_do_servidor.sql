-- Hora do servidor, em milissegundos. Aberta a todos: não mostra dado nenhum.
-- Usada pelo pulso diário (.github/workflows/nuvem.yml) e, depois, pelo relógio do jogo.
create function public.hora_do_servidor() returns bigint language sql volatile set search_path = '' as $$
  select (extract(epoch from clock_timestamp()) * 1000)::bigint
$$;
revoke all on function public.hora_do_servidor() from public;
grant execute on function public.hora_do_servidor() to anon, authenticated;
