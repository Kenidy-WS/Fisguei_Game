-- Fisguei: progresso do jogador na nuvem.
-- Regras: cada um só lê o que é seu; ninguém grava direto na tabela, só pela função guardar_progresso.
-- Isto NÃO impede trapaça (o progresso nasce no aparelho): não usar para ranking ou compras.

create table public.progresso (
  usuario uuid primary key references auth.users (id) on delete cascade,
  dados jsonb not null,
  versao integer not null default 1,
  aparelho text not null,
  atualizado_em timestamptz not null default now()
);

-- Cópias de segurança: até 5 por jogador, uma por dia e uma antes de cada troca escolhida por ele.
create table public.progresso_copias (
  id bigint generated always as identity primary key,
  usuario uuid not null references auth.users (id) on delete cascade,
  dados jsonb not null,
  versao integer not null,
  criado_em timestamptz not null default now()
);
create index progresso_copias_usuario on public.progresso_copias (usuario, id desc);

alter table public.progresso enable row level security;
alter table public.progresso_copias enable row level security;

revoke all on public.progresso, public.progresso_copias from public, anon, authenticated;
grant select on public.progresso to authenticated;
-- progresso_copias fica sem acesso pelo app: só pelo painel do Supabase.

create policy "le o proprio progresso" on public.progresso
  for select to authenticated using ((select auth.uid()) = usuario);

-- Grava o progresso. p_base é a versão que este aparelho conhecia: se outro aparelho gravou depois,
-- nada é sobrescrito e a resposta diz ok = false. p_trocar vale quando o jogador escolheu qual fica.
create function public.guardar_progresso(p_dados jsonb, p_base integer, p_aparelho text, p_trocar boolean default false)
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
  -- mesmo aparelho uma versão atrás: a resposta anterior se perdeu no caminho, não é conflito.
  -- Mais atrás que isso é aparelho restaurado de um backup antigo, e aí não sobrescreve.
  if tem.versao <> p_base and (p_trocar or tem.aparelho <> p_aparelho or tem.versao <> p_base + 1) then
    return jsonb_build_object('ok', false, 'versao', tem.versao);
  end if;

  if p_trocar or not exists (select 1 from public.progresso_copias c where c.usuario = eu and c.criado_em > now() - interval '20 hours') then
    insert into public.progresso_copias (usuario, dados, versao) values (eu, tem.dados, tem.versao);
    delete from public.progresso_copias c where c.usuario = eu
      and c.id not in (select k.id from public.progresso_copias k where k.usuario = eu order by k.id desc limit 5);
  end if;

  nova := tem.versao + 1;
  update public.progresso set dados = p_dados, versao = nova, aparelho = p_aparelho, atualizado_em = now() where usuario = eu;
  return jsonb_build_object('ok', true, 'versao', nova);
end $$;

-- Apaga a conta e, em cascata, o progresso e as cópias. Exigência da Apple para apps com cadastro.
create function public.apagar_conta() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sem conta' using errcode = '42501'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.guardar_progresso(jsonb, integer, text, boolean) from public, anon;
revoke all on function public.apagar_conta() from public, anon;
grant execute on function public.guardar_progresso(jsonb, integer, text, boolean) to authenticated;
grant execute on function public.apagar_conta() to authenticated;
