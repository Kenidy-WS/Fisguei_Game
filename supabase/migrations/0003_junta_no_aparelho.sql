-- A junção de dois aparelhos passou para o jogo (web/src/nuvem-juntar.js). Aqui a regra fica única e rígida:
-- versão diferente, não grava. p_copiar guarda uma cópia antes de gravar um progresso juntado.
drop function public.guardar_progresso(jsonb, integer, text, boolean);

create function public.guardar_progresso(p_dados jsonb, p_base integer, p_aparelho text, p_copiar boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  eu uuid := auth.uid();
  tem public.progresso%rowtype;
  nova integer;
begin
  if eu is null then raise exception 'sem conta' using errcode = '42501'; end if;
  if p_dados is null or p_base is null or jsonb_typeof(p_dados) <> 'object' or jsonb_typeof(p_dados -> 'nivel') is distinct from 'number'
     or jsonb_typeof(p_dados -> 'album') is distinct from 'object' then
    raise exception 'progresso invalido' using errcode = '22023';
  end if;
  if octet_length(p_dados::text) > 262144 then raise exception 'progresso grande demais' using errcode = '22023'; end if;
  if p_aparelho is null or length(p_aparelho) not between 8 and 64 then raise exception 'aparelho invalido' using errcode = '22023'; end if;

  -- um de cada vez por jogador, inclusive na primeira gravação
  perform pg_advisory_xact_lock(hashtextextended(eu::text, 0));
  select * into tem from public.progresso where usuario = eu;
  if not found then
    insert into public.progresso (usuario, dados, aparelho) values (eu, p_dados, p_aparelho);
    return jsonb_build_object('ok', true, 'versao', 1);
  end if;
  -- só grava quem leu a última versão; o aparelho lê, junta e tenta de novo
  if tem.versao <> p_base then return jsonb_build_object('ok', false, 'versao', tem.versao); end if;

  if p_copiar or not exists (select 1 from public.progresso_copias c where c.usuario = eu and c.criado_em > now() - interval '20 hours') then
    insert into public.progresso_copias (usuario, dados, versao) values (eu, tem.dados, tem.versao);
    delete from public.progresso_copias c where c.usuario = eu
      and c.id not in (select k.id from public.progresso_copias k where k.usuario = eu order by k.id desc limit 5);
  end if;

  nova := tem.versao + 1;
  update public.progresso set dados = p_dados, versao = nova, aparelho = p_aparelho, atualizado_em = now() where usuario = eu;
  return jsonb_build_object('ok', true, 'versao', nova);
end $$;

revoke all on function public.guardar_progresso(jsonb, integer, text, boolean) from public, anon;
grant execute on function public.guardar_progresso(jsonb, integer, text, boolean) to authenticated;
