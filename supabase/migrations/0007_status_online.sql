-- Status online dos amigos: contrato na seção 12 de docs/NUVEM.md. A hora em que cada um foi visto nunca sai do banco.

alter table public.jogadores add column mostrar_online boolean not null default true, add column visto_em timestamptz;

-- O app chama ao abrir, ao voltar e a cada 60 s.
create function public.marcar_presenca() returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(false);
begin
  update public.jogadores set visto_em = now() where usuario = eu;
  return '{"ok": true}'::jsonb;
end $$;

create function public.definir_mostrar_online(p boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(true);
begin
  update public.jogadores set mostrar_online = coalesce(p, mostrar_online) where usuario = eu;
  return public.amigos_certo(eu);
end $$;

-- Igual à 0006, mais "online" em cada amigo aceito e o meu "mostrar_online".
create or replace function public.lista_de_amigos(eu uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('codigo', (select j.codigo from public.jogadores j where j.usuario = eu),
    'mostrar_online', (select j.mostrar_online from public.jogadores j where j.usuario = eu),
    'amigos', (select coalesce(jsonb_agg(public.pessoa(f.quem, true) || jsonb_build_object('online', coalesce(j.mostrar_online and j.visto_em > now() - interval '2 minutes', false)) order by f.criado_em), '[]'::jsonb)
      from (select case when a.de = eu then a.para else a.de end as quem, a.criado_em from public.amizades a where a.aceita and eu in (a.de, a.para)) f left join public.jogadores j on j.usuario = f.quem),
    'pedidos', (select coalesce(jsonb_agg(public.pessoa(a.de, false) order by a.criado_em), '[]'::jsonb) from public.amizades a where not a.aceita and a.para = eu),
    'enviados', (select coalesce(jsonb_agg(public.pessoa(a.para, false) order by a.criado_em), '[]'::jsonb) from public.amizades a where not a.aceita and a.de = eu),
    'bloqueados', (select coalesce(jsonb_agg(jsonb_build_object('id', j.publico, 'nome', public.nome_limpo(d.dados -> 'nome')) order by b.criado_em desc), '[]'::jsonb)
      from public.bloqueios b join public.jogadores j on j.usuario = b.alvo left join public.progresso d on d.usuario = b.alvo where b.quem = eu))
$$;

revoke all on function public.marcar_presenca(), public.definir_mostrar_online(boolean) from public, anon, authenticated;
grant execute on function public.marcar_presenca(), public.definir_mostrar_online(boolean) to authenticated;
