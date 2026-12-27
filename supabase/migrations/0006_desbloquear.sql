-- Desbloquear jogador: contrato na seção 11 de docs/NUVEM.md. A lista passa a trazer quem eu bloqueei, e uma função desfaz o bloqueio.

-- create or replace mantém as permissões da 0005 (ninguém chama a lista direto).
create or replace function public.lista_de_amigos(eu uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('codigo', (select j.codigo from public.jogadores j where j.usuario = eu),
    'amigos', (select coalesce(jsonb_agg(public.pessoa(case when a.de = eu then a.para else a.de end, true) order by a.criado_em), '[]'::jsonb) from public.amizades a where a.aceita and eu in (a.de, a.para)),
    'pedidos', (select coalesce(jsonb_agg(public.pessoa(a.de, false) order by a.criado_em), '[]'::jsonb) from public.amizades a where not a.aceita and a.para = eu),
    'enviados', (select coalesce(jsonb_agg(public.pessoa(a.para, false) order by a.criado_em), '[]'::jsonb) from public.amizades a where not a.aceita and a.de = eu),
    'bloqueados', (select coalesce(jsonb_agg(jsonb_build_object('id', j.publico, 'nome', public.nome_limpo(d.dados -> 'nome')) order by b.criado_em desc), '[]'::jsonb)
      from public.bloqueios b join public.jogadores j on j.usuario = b.alvo left join public.progresso d on d.usuario = b.alvo where b.quem = eu))
$$;

-- Só apaga o meu bloqueio. Não refaz a amizade. Repetir ou mandar um id desconhecido também responde certo.
create function public.desbloquear_jogador(p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(true);
begin
  delete from public.bloqueios b where b.quem = eu and b.alvo = (select j.usuario from public.jogadores j where j.publico = p_id);
  return public.amigos_certo(eu);
end $$;

revoke all on function public.desbloquear_jogador(uuid) from public, anon, authenticated;
grant execute on function public.desbloquear_jogador(uuid) to authenticated;
