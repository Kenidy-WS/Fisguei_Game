-- O código de amigo passa a aparecer como "ID" no perfil de quem já é amigo (pedido do Kenidy, 30/12).
-- Só amizade aceita: pedidos, enviados, bloqueados e classificação continuam sem o código.
create or replace function public.lista_de_amigos(eu uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('codigo', (select j.codigo from public.jogadores j where j.usuario = eu),
    'mostrar_online', (select j.mostrar_online from public.jogadores j where j.usuario = eu),
    'amigos', (select coalesce(jsonb_agg(public.pessoa(f.quem, true) || jsonb_build_object('codigo', j.codigo, 'online', coalesce(j.mostrar_online and j.visto_em > now() - interval '2 minutes', false)) order by f.criado_em), '[]'::jsonb)
      from (select case when a.de = eu then a.para else a.de end as quem, a.criado_em from public.amizades a where a.aceita and eu in (a.de, a.para)) f left join public.jogadores j on j.usuario = f.quem),
    'pedidos', (select coalesce(jsonb_agg(public.pessoa(a.de, false) order by a.criado_em), '[]'::jsonb) from public.amizades a where not a.aceita and a.para = eu),
    'enviados', (select coalesce(jsonb_agg(public.pessoa(a.para, false) order by a.criado_em), '[]'::jsonb) from public.amizades a where not a.aceita and a.de = eu),
    'bloqueados', (select coalesce(jsonb_agg(jsonb_build_object('id', j.publico, 'nome', public.nome_publico(b.alvo)) order by b.criado_em desc), '[]'::jsonb)
      from public.bloqueios b join public.jogadores j on j.usuario = b.alvo left join public.progresso d on d.usuario = b.alvo where b.quem = eu))
$$;

create or replace function public.perfil_do_amigo(p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(false); outro uuid := (select j.usuario from public.jogadores j where j.publico = p_id);
begin
  if not exists (select 1 from public.amizades a where a.aceita and ((a.de = eu and a.para = outro) or (a.de = outro and a.para = eu))) then return public.amigos_erro('recusou'); end if;
  return jsonb_build_object('ok', true, 'perfil', public.pessoa(outro, true) || jsonb_build_object('codigo', (select j.codigo from public.jogadores j where j.usuario = outro),
    'album', public.album_limpo((select d.dados -> 'album' from public.progresso d where d.usuario = outro))));
end $$;
