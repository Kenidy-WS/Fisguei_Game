-- Presentes e códigos de resgate. Criados à mão no painel do Supabase (docs/PRESENTES.md); o app só chama as três funções do fim.
-- O servidor guarda quem recebeu o quê, uma vez por conta. Quem soma o prêmio ao progresso é o jogo (web/src/nuvem-presentes.js).

-- O prêmio usa o formato do jogo: {"moedas": 300}, {"isca": "especial", "qtd": 5}, {"item": ["chapeu", "gorro"]} ou uma mistura dos três.
create function public.premio_valido(p jsonb) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(jsonb_typeof(p) = 'object' and p <> '{}'::jsonb and p - array['moedas', 'isca', 'qtd', 'item'] = '{}'::jsonb
    and (not p ? 'moedas' or (jsonb_typeof(p -> 'moedas') = 'number' and (p ->> 'moedas') ~ '^[1-9][0-9]{0,4}$'))
    and (p ? 'isca') = (p ? 'qtd')
    and (not p ? 'isca' or (jsonb_typeof(p -> 'isca') = 'string' and (p ->> 'isca') ~ '^[a-z]{2,20}$' and jsonb_typeof(p -> 'qtd') = 'number' and (p ->> 'qtd') ~ '^[1-9][0-9]{0,2}$'))
    and (not p ? 'item' or case when jsonb_typeof(p -> 'item') = 'array' then jsonb_array_length(p -> 'item') = 2 and jsonb_typeof(p -> 'item' -> 0) = 'string' and jsonb_typeof(p -> 'item' -> 1) = 'string' else false end), false)
$$;

create table public.presentes (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (length(titulo) between 1 and 40),
  mensagem text not null default '' check (length(mensagem) <= 160),
  premio jsonb not null constraint premio_no_formato_do_jogo check (public.premio_valido(premio)),
  -- para_todos: aparece na caixa de todas as contas. usuario: só na caixa daquela conta. Nenhum dos dois: só sai por código.
  para_todos boolean not null default false,
  usuario uuid references auth.users (id) on delete cascade,
  inicio timestamptz not null default now(),
  fim timestamptz,
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  check (fim is null or fim > inicio),
  check (not (para_todos and usuario is not null))
);

-- Vários códigos podem dar o mesmo presente (um por canal, por exemplo). Cada conta recebe o presente uma vez, seja qual for o código.
create table public.codigos (
  codigo text primary key check (codigo ~ '^[A-Z0-9]{4,20}$'),
  presente uuid not null references public.presentes (id),
  limite integer check (limite > 0),
  usos integer not null default 0,
  fim timestamptz,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);
create index codigos_presente on public.codigos (presente);

create table public.resgates (
  usuario uuid not null references auth.users (id) on delete cascade,
  presente uuid not null references public.presentes (id) deferrable initially deferred, -- ao apagar a conta, presente e resgate dela saem juntos
  codigo text references public.codigos (codigo),
  titulo text not null,
  premio jsonb not null, -- como era no dia: mudar o presente depois não muda o que já foi dado
  criado_em timestamptz not null default now(),
  primary key (usuario, presente)
);
create index resgates_presente on public.resgates (presente);
create index resgates_codigo on public.resgates (codigo);
create index presentes_usuario on public.presentes (usuario);

-- Códigos errados, para ninguém ficar adivinhando: dez por hora em cada conta.
create table public.codigos_errados (
  id bigint generated always as identity primary key,
  usuario uuid not null references auth.users (id) on delete cascade,
  quando timestamptz not null default now()
);
create index codigos_errados_usuario on public.codigos_errados (usuario, quando);

alter table public.presentes enable row level security;
alter table public.codigos enable row level security;
alter table public.resgates enable row level security;
alter table public.codigos_errados enable row level security;
-- Sem nenhuma política: pelo app, nenhuma destas tabelas é lida nem gravada direto.
revoke all on public.presentes, public.codigos, public.resgates, public.codigos_errados from public, anon, authenticated;

-- "natal-2026" e "NATAL 2026" são o mesmo código, no painel e no jogo.
create function public.codigo_limpo(p text) returns text language sql immutable set search_path = '' as $$
  select upper(regexp_replace(coalesce(p, ''), '[^A-Za-z0-9]', '', 'g'))
$$;
create function public.limpar_codigo() returns trigger language plpgsql set search_path = '' as $$
begin new.codigo := public.codigo_limpo(new.codigo); return new; end $$;
create trigger limpar_codigo before insert or update of codigo on public.codigos for each row execute function public.limpar_codigo();

-- O que espera por esta conta, e o que ela já resgatou (o jogo entrega o que faltar).
create function public.meus_presentes() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare eu uuid := auth.uid();
begin
  if eu is null then raise exception 'sem conta' using errcode = '42501'; end if;
  return jsonb_build_object(
    'abertos', (select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'titulo', q.titulo, 'mensagem', q.mensagem, 'premio', q.premio, 'fim', q.fim) order by q.inicio), '[]'::jsonb)
      from (select p.* from public.presentes p where p.ativo and (p.para_todos or p.usuario = eu) and p.inicio <= now() and (p.fim is null or p.fim > now())
        and not exists (select 1 from public.resgates r where r.usuario = eu and r.presente = p.id) order by p.inicio limit 20) q),
    'recebidos', (select coalesce(jsonb_agg(jsonb_build_object('id', r.presente, 'titulo', r.titulo, 'premio', r.premio)), '[]'::jsonb) from public.resgates r where r.usuario = eu));
end $$;

-- Pedir de novo o mesmo presente devolve o mesmo: a resposta pode ter se perdido no caminho.
create function public.receber_presente(p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); p public.presentes%rowtype; r public.resgates%rowtype;
begin
  if eu is null then raise exception 'sem conta' using errcode = '42501'; end if;
  select * into r from public.resgates where usuario = eu and presente = p_id;
  if not found then
    select * into p from public.presentes q where q.id = p_id and q.ativo and (q.para_todos or q.usuario = eu) and q.inicio <= now();
    if not found then return jsonb_build_object('ok', false, 'erro', 'recusou'); end if;
    if p.fim <= now() then return jsonb_build_object('ok', false, 'erro', 'vencido'); end if;
    insert into public.resgates (usuario, presente, titulo, premio) values (eu, p.id, p.titulo, p.premio) on conflict do nothing;
    select * into r from public.resgates where usuario = eu and presente = p_id;
  end if;
  return jsonb_build_object('ok', true, 'presente', jsonb_build_object('id', r.presente, 'titulo', r.titulo, 'premio', r.premio));
end $$;

create function public.resgatar_codigo(p_codigo text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); limpo text := public.codigo_limpo(left(p_codigo, 60)); c public.codigos%rowtype; p public.presentes%rowtype; r public.resgates%rowtype; ja boolean;
begin
  if eu is null then raise exception 'sem conta' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended('codigo:' || eu::text, 0)); -- um pedido de cada vez por conta
  if (select count(*) from public.codigos_errados e where e.usuario = eu and e.quando > now() - interval '1 hour') >= 10 then return jsonb_build_object('ok', false, 'erro', 'espera'); end if;
  select * into c from public.codigos q where q.codigo = limpo and q.ativo for update; -- trava o código: o limite vale mesmo com muita gente ao mesmo tempo
  if found then select * into p from public.presentes q where q.id = c.presente and q.ativo and q.inicio <= now() and (q.usuario is null or q.usuario = eu); end if;
  if c.codigo is null or p.id is null then
    delete from public.codigos_errados e where e.usuario = eu and e.quando < now() - interval '1 day';
    insert into public.codigos_errados (usuario) values (eu);
    return jsonb_build_object('ok', false, 'erro', 'codigo');
  end if;
  select * into r from public.resgates where usuario = eu and presente = p.id; ja := found;
  if not ja then
    if c.fim <= now() or p.fim <= now() then return jsonb_build_object('ok', false, 'erro', 'vencido'); end if;
    if c.usos >= c.limite then return jsonb_build_object('ok', false, 'erro', 'esgotado'); end if;
    insert into public.resgates (usuario, presente, codigo, titulo, premio) values (eu, p.id, c.codigo, p.titulo, p.premio) on conflict do nothing returning * into r;
    if r.presente is null then select * into r from public.resgates where usuario = eu and presente = p.id; ja := true;
    else update public.codigos set usos = usos + 1 where codigo = c.codigo; end if;
  end if;
  return jsonb_build_object('ok', not ja, 'presente', jsonb_build_object('id', r.presente, 'titulo', r.titulo, 'premio', r.premio)) || case when ja then '{"erro": "ja"}'::jsonb else '{}'::jsonb end;
end $$;

revoke all on function public.premio_valido(jsonb), public.codigo_limpo(text), public.limpar_codigo(), public.meus_presentes(), public.receber_presente(uuid), public.resgatar_codigo(text) from public, anon, authenticated;
grant execute on function public.meus_presentes(), public.receber_presente(uuid), public.resgatar_codigo(text) to authenticated;
