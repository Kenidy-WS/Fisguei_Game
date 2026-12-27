-- Torneio da semana com jogadores reais (docs/NUVEM.md, §13). Um torneio por semana e por mapa, no relógio do servidor (Brasília).
-- O peso vem do aparelho: o servidor confere espécie, mapa, limites e frequência. Isso reduz a trapaça, não elimina.

-- Cópia de web/src/peixes.js. Espécie nova ou peso novo pede migração nova (supabase/testes/especies.mjs acusa a diferença).
create table public.especies (id text primary key, regioes text[] not null, min numeric not null, max numeric not null);
insert into public.especies (id, regioes, min, max) values
  ('lambari', '{lago}', 0.01, 0.06), ('tilapia', '{lago}', 0.3, 3), ('piau', '{lago}', 0.15, 1.5), ('cara', '{lago}', 0.1, 0.8),
  ('carpa', '{lago}', 1, 15), ('traira', '{lago}', 0.5, 4), ('bagre', '{lago}', 0.3, 3), ('curimbata', '{lago}', 0.5, 5),
  ('blackbass', '{lago}', 0.4, 5), ('pacu', '{lago,jauru,pantanal}', 1, 9), ('tambacu', '{lago}', 3, 30), ('koi', '{lago}', 1, 12),
  ('saua', '{pantanal}', 0.03, 0.2), ('piranha', '{pantanal}', 0.2, 1.5), ('piavucu', '{pantanal}', 0.8, 6), ('armau', '{pantanal}', 0.5, 6),
  ('curvina', '{pantanal}', 0.5, 8), ('barbado', '{pantanal}', 1, 12), ('piraputanga', '{pantanal,jauru}', 0.5, 4), ('palmito', '{pantanal}', 0.5, 5),
  ('jurupensem', '{pantanal}', 0.5, 4), ('pintado', '{pantanal,jauru}', 3, 42), ('dourado', '{pantanal,jauru}', 2, 22), ('jau', '{pantanal}', 8, 90),
  ('jaraqui', '{amazonia}', 0.1, 0.6), ('pacuborracha', '{amazonia}', 0.2, 1.2), ('matrinxa', '{amazonia}', 0.8, 5), ('aruana', '{amazonia}', 1, 6),
  ('acari', '{amazonia}', 0.2, 1.5), ('tucunare', '{amazonia}', 1, 13), ('tambaqui', '{amazonia}', 3, 30), ('bicuda', '{amazonia}', 0.5, 6),
  ('surubim', '{amazonia}', 3, 35), ('pirarara', '{amazonia}', 5, 55), ('piraiba', '{amazonia}', 20, 180), ('pirarucu', '{amazonia}', 20, 160),
  ('sardinha', '{litoral}', 0.02, 0.15), ('tainha', '{litoral}', 0.5, 6), ('baiacu', '{litoral}', 0.1, 1.5), ('carapeba', '{litoral}', 0.2, 1.5),
  ('robalo', '{litoral}', 0.5, 15), ('anchova', '{litoral}', 0.5, 10), ('linguado', '{litoral}', 0.3, 8), ('pampo', '{litoral}', 0.3, 3),
  ('corvinamar', '{litoral}', 1, 20), ('xareu', '{litoral}', 2, 30), ('garoupa', '{litoral}', 3, 40), ('mero', '{litoral}', 30, 250),
  ('saicanga', '{jauru}', 0.03, 0.25), ('sairu', '{jauru}', 0.05, 0.35), ('mandi', '{jauru}', 0.06, 0.8), ('ximbure', '{jauru}', 0.2, 1.2),
  ('pacupeva', '{jauru}', 0.1, 0.8), ('jeju', '{jauru}', 0.1, 1), ('carazao', '{jauru}', 0.3, 1.4), ('tuvira', '{jauru}', 0.03, 0.3),
  ('piapara', '{jauru}', 0.5, 3), ('cachorra', '{jauru}', 0.5, 4), ('jurupoca', '{jauru}', 1, 6), ('cachara', '{jauru,pantanal}', 4, 28),
  ('jundia', '{lago}', 0.3, 4), ('piracanjuba', '{lago}', 0.8, 6), ('pirapitinga', '{lago}', 2, 20), ('tucunareazul', '{lago}', 0.8, 6),
  ('papuda', '{jauru}', 0.03, 0.3), ('mucum', '{jauru}', 0.1, 1.2), ('arraia', '{jauru}', 1, 15), ('joaninha', '{pantanal}', 0.05, 0.4),
  ('viola', '{pantanal}', 0.1, 0.8), ('pirambeba', '{pantanal}', 0.1, 1), ('tamoata', '{amazonia}', 0.05, 0.4), ('borboleta', '{amazonia}', 0.5, 4),
  ('piranhapreta', '{amazonia}', 0.4, 4), ('apapa', '{amazonia}', 0.8, 7), ('cachorralarga', '{amazonia}', 2, 17), ('trairao', '{amazonia}', 3, 15),
  ('douradabagre', '{amazonia}', 4, 30), ('poraque', '{amazonia}', 2, 20), ('pargo', '{litoral}', 0.3, 5), ('espada', '{litoral}', 0.4, 4),
  ('cavala', '{litoral}', 1, 25), ('douradomar', '{litoral}', 2, 30), ('bijupira', '{litoral}', 4, 60), ('camurupim', '{litoral}', 8, 100),
  ('olhodeboi', '{litoral}', 5, 60), ('atum', '{litoral}', 10, 120), ('marlim', '{litoral}', 60, 400);

create table public.marcas (
  semana integer not null,
  regiao text not null,
  usuario uuid not null references auth.users (id) on delete cascade,
  peixe text not null references public.especies (id),
  kg numeric(7,3) not null,
  quando timestamptz not null default now(),
  primary key (semana, regiao, usuario)
);
create index marcas_ordem on public.marcas (semana, regiao, kg desc, quando);
create index marcas_usuario on public.marcas (usuario);
-- envios por hora em cada conta
create table public.marcas_ritmo (usuario uuid primary key references auth.users (id) on delete cascade, desde timestamptz not null default now(), envios integer not null default 0);
-- semanas com o prêmio já registrado
create table public.torneios_fechados (semana integer primary key, quando timestamptz not null default now());

alter table public.especies enable row level security;
alter table public.marcas enable row level security;
alter table public.marcas_ritmo enable row level security;
alter table public.torneios_fechados enable row level security;
revoke all on public.especies, public.marcas, public.marcas_ritmo, public.torneios_fechados from public, anon, authenticated;

-- O mesmo número de numeroDaSemana() no jogo: semanas de segunda a domingo desde 1970.
create function public.semana_de(p timestamptz) returns integer language sql stable set search_path = '' as $$
  select (((p at time zone 'America/Sao_Paulo')::date - date '1970-01-01') + 3) / 7
$$;
-- Segunda-feira 00:00 (Brasília) depois da semana p, em milissegundos.
create function public.fim_da_semana(p integer) returns bigint language sql stable set search_path = '' as $$
  select (extract(epoch from ((date '1970-01-01' + ((p + 1) * 7 - 3))::timestamp at time zone 'America/Sao_Paulo')) * 1000)::bigint
$$;

-- Registra o prêmio das semanas que já acabaram, uma vez. Cada jogador ganha um prêmio por semana: o da melhor colocação.
-- Vira um presente da conta, entregue pelo caminho que já existe (0004).
create function public.fechar_torneios() returns void language plpgsql set search_path = '' as $$
declare s integer; agora integer := public.semana_de(now());
begin
  if not exists (select 1 from public.marcas m where m.semana < agora and not exists (select 1 from public.torneios_fechados f where f.semana = m.semana)) then return; end if;
  perform pg_advisory_xact_lock(hashtextextended('torneio', 0));
  for s in select distinct m.semana from public.marcas m where m.semana < agora and not exists (select 1 from public.torneios_fechados f where f.semana = m.semana) order by 1 loop
    insert into public.presentes (titulo, mensagem, premio, usuario)
    select 'Torneio: ' || case when q.lugar <= 3 then q.lugar || 'º lugar' else 'participação' end,
      q.lugar || 'º lugar em ' || case q.regiao when 'lago' then 'Lago da Fazenda' when 'jauru' then 'Rio Jauru' when 'pantanal' then 'Pantanal' when 'amazonia' then 'Amazônia' when 'litoral' then 'Litoral' else q.regiao end
        || ', entre ' || q.n || case when q.n = 1 then ' participante.' else ' participantes.' end,
      jsonb_build_object('moedas', case q.lugar when 1 then 500 when 2 then 300 when 3 then 180 else 40 end), q.usuario
    from (select distinct on (r.usuario) r.* from (
        select m.usuario, m.regiao, row_number() over (partition by m.regiao order by m.kg desc, m.quando, m.usuario) lugar, count(*) over (partition by m.regiao) n
        from public.marcas m where m.semana = s) r
      order by r.usuario, r.lugar, r.n desc, r.regiao) q;
    insert into public.torneios_fechados (semana) values (s);
  end loop;
end $$;

create function public.lugar_da_marca(p_semana integer, p_regiao text, p_usuario uuid) returns bigint language sql stable set search_path = '' as $$
  select q.lugar from (select m.usuario, row_number() over (order by m.kg desc, m.quando, m.usuario) lugar from public.marcas m where m.semana = p_semana and m.regiao = p_regiao) q where q.usuario = p_usuario
$$;

-- p_semana é a semana em que o peixe foi pescado: pescaria sem internet não entra na semana seguinte.
create function public.enviar_marca(p_regiao text, p_peixe text, p_kg numeric, p_semana integer) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(false); agora integer := public.semana_de(now()); e public.especies%rowtype; n integer; kg_ numeric(7,3);
begin
  perform public.fechar_torneios();
  insert into public.marcas_ritmo as r (usuario, envios) values (eu, 1)
    on conflict (usuario) do update set envios = case when r.desde < now() - interval '1 hour' then 1 else r.envios + 1 end,
      desde = case when r.desde < now() - interval '1 hour' then now() else r.desde end
    returning envios into n;
  if n > 30 then return jsonb_build_object('ok', false, 'erro', 'espera'); end if;
  if p_semana is distinct from agora then return jsonb_build_object('ok', false, 'erro', 'semana'); end if;
  select * into e from public.especies q where q.id = p_peixe;
  if not found or p_regiao is null or not (p_regiao = any (e.regioes)) then return jsonb_build_object('ok', false, 'erro', 'peixe'); end if;
  if p_kg is null or not (p_kg >= e.min and p_kg <= e.max) then return jsonb_build_object('ok', false, 'erro', 'peso'); end if;
  kg_ := p_kg;
  insert into public.marcas as m (semana, regiao, usuario, peixe, kg) values (agora, p_regiao, eu, p_peixe, kg_)
    on conflict (semana, regiao, usuario) do update set peixe = excluded.peixe, kg = excluded.kg, quando = now() where excluded.kg > m.kg;
  return jsonb_build_object('ok', true, 'kg', (select m.kg from public.marcas m where m.semana = agora and m.regiao = p_regiao and m.usuario = eu), 'lugar', public.lugar_da_marca(agora, p_regiao, eu));
end $$;

-- Os 20 primeiros e a posição de quem chama. A posição é a geral (a que vale o prêmio); quem está bloqueado só não é mostrado.
create function public.classificacao(p_regiao text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(false); agora integer := public.semana_de(now());
begin
  perform public.fechar_torneios();
  return (
    with t as (select m.usuario, m.peixe, m.kg, row_number() over (order by m.kg desc, m.quando, m.usuario) lugar from public.marcas m where m.semana = agora and m.regiao = p_regiao)
    select jsonb_build_object('ok', true, 'semana', agora, 'regiao', p_regiao, 'termina_em', public.fim_da_semana(agora), 'participantes', (select count(*) from t),
      'primeiros', (select coalesce(jsonb_agg(public.pessoa(q.usuario, false) - 'roupa' - 'titulo' - 'especies' - 'total' || jsonb_build_object('lugar', q.lugar, 'peixe', q.peixe, 'kg', q.kg, 'eu', q.usuario = eu) order by q.lugar), '[]'::jsonb)
        from (select * from t where not exists (select 1 from public.bloqueios b where (b.quem = eu and b.alvo = t.usuario) or (b.quem = t.usuario and b.alvo = eu)) order by t.lugar limit 20) q),
      'eu', (select jsonb_build_object('lugar', t.lugar, 'peixe', t.peixe, 'kg', t.kg) from t where t.usuario = eu)));
end $$;

-- Os presentes agora fecham o torneio antes de responder (por isso deixa de ser "stable").
create or replace function public.meus_presentes() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare eu uuid := auth.uid();
begin
  if eu is null then raise exception 'sem conta' using errcode = '42501'; end if;
  perform public.fechar_torneios();
  return jsonb_build_object(
    'abertos', (select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'titulo', q.titulo, 'mensagem', q.mensagem, 'premio', q.premio, 'fim', q.fim) order by q.inicio), '[]'::jsonb)
      from (select p.* from public.presentes p where p.ativo and (p.para_todos or p.usuario = eu) and p.inicio <= now() and (p.fim is null or p.fim > now())
        and not exists (select 1 from public.resgates r where r.usuario = eu and r.presente = p.id) order by p.inicio limit 20) q),
    'recebidos', (select coalesce(jsonb_agg(jsonb_build_object('id', r.presente, 'titulo', r.titulo, 'premio', r.premio)), '[]'::jsonb) from public.resgates r where r.usuario = eu));
end $$;

-- Nome de quem aparece na classificação pode ser denunciado e bloqueado, mesmo sem ser amigo.
create function public.na_classificacao(p uuid) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.marcas m where m.usuario = p and m.semana >= public.semana_de(now()) - 1)
$$;
create or replace function public.bloquear_jogador(p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(true); outro uuid := (select j.usuario from public.jogadores j where j.publico = p_id);
begin
  if exists (select 1 from public.amizades a where (a.de = eu and a.para = outro) or (a.de = outro and a.para = eu)) then
    insert into public.bloqueios (quem, alvo) values (eu, outro) on conflict do nothing;
    delete from public.amizades a where (a.de = eu and a.para = outro) or (a.de = outro and a.para = eu);
  elsif outro <> eu and public.na_classificacao(outro) then
    insert into public.bloqueios (quem, alvo) values (eu, outro) on conflict do nothing;
  elsif not exists (select 1 from public.bloqueios b where b.quem = eu and b.alvo = outro) then return public.amigos_erro('recusou'); end if;
  return public.amigos_certo(eu);
end $$;
create or replace function public.denunciar_jogador(p_id uuid, p_motivo text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(true); outro uuid := (select j.usuario from public.jogadores j where j.publico = p_id);
begin
  if p_motivo is null or p_motivo not in ('nome', 'passar', 'outro') or not exists (
    select 1 from public.amizades a where (a.de = eu and a.para = outro) or (a.de = outro and a.para = eu) union all select 1 from public.bloqueios b where b.quem = eu and b.alvo = outro
    union all select 1 where outro <> eu and public.na_classificacao(outro)) then
    return public.amigos_erro('recusou');
  end if;
  insert into public.denuncias (quem, alvo, motivo, nome) values (eu, outro, p_motivo, coalesce((select left(d.dados ->> 'nome', 60) from public.progresso d where d.usuario = outro), '')) on conflict do nothing;
  return '{"ok": true}'::jsonb;
end $$;

revoke all on function public.semana_de(timestamptz), public.fim_da_semana(integer), public.fechar_torneios(), public.lugar_da_marca(integer, text, uuid), public.na_classificacao(uuid), public.enviar_marca(text, text, numeric, integer), public.classificacao(text) from public, anon, authenticated;
grant execute on function public.enviar_marca(text, text, numeric, integer), public.classificacao(text) to authenticated;
