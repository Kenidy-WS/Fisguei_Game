-- Amigos: contrato na seção 10 de docs/NUVEM.md. O app só chama as sete funções do fim; nenhuma tabela é lida nem gravada direto.
-- O progresso é escrito pelo aparelho, então nada dele é confiável: tudo o que vai para outra pessoa passa pelas funções de limpeza.

-- O que os outros conhecem de cada jogador: um código para dar a quem quiser e um id público. O id da conta nunca sai do banco.
create table public.jogadores (
  usuario uuid primary key references auth.users (id) on delete cascade,
  publico uuid not null unique default gen_random_uuid(),
  codigo text not null unique check (codigo ~ '^[A-HJKMNP-Z2-9]{8}$'),
  criado_em timestamptz not null default now()
);

-- Uma linha por dupla: "de" pediu, "para" responde.
create table public.amizades (
  de uuid not null references auth.users (id) on delete cascade,
  para uuid not null references auth.users (id) on delete cascade,
  aceita boolean not null default false,
  criado_em timestamptz not null default now(),
  primary key (de, para),
  check (de <> para)
);
create unique index amizades_dupla on public.amizades (least(de, para), greatest(de, para));
create index amizades_para on public.amizades (para);

create table public.bloqueios (
  quem uuid not null references auth.users (id) on delete cascade,
  alvo uuid not null references auth.users (id) on delete cascade,
  criado_em timestamptz not null default now(),
  primary key (quem, alvo)
);
create index bloqueios_alvo on public.bloqueios (alvo);

-- Para ler no painel. "nome" é como estava no dia, sem troca.
create table public.denuncias (
  id bigint generated always as identity primary key,
  quem uuid not null references auth.users (id) on delete cascade,
  alvo uuid not null references auth.users (id) on delete cascade,
  motivo text not null check (motivo in ('nome', 'passar', 'outro')),
  nome text not null default '',
  resolvida boolean not null default false,
  criado_em timestamptz not null default now(),
  unique (quem, alvo, motivo)
);
create index denuncias_alvo on public.denuncias (alvo);

-- Códigos de amigo errados: vinte por hora em cada conta.
create table public.amigos_errados (
  id bigint generated always as identity primary key,
  usuario uuid not null references auth.users (id) on delete cascade,
  quando timestamptz not null default now()
);
create index amigos_errados_usuario on public.amigos_errados (usuario, quando);

-- Nomes que viram "Pescador" para os outros. Editável no painel, vale na hora. Minúsculas, sem acento.
-- solta = true: só quando é a palavra inteira ("puta" não pode pegar Araputanga). false: em qualquer parte do nome.
create table public.palavras_vetadas (
  palavra text primary key check (palavra ~ '^[a-z]{2,30}$'),
  solta boolean not null default true
);
insert into public.palavras_vetadas (palavra, solta) values
  ('cu', true), ('cus', true), ('puta', true), ('putas', true), ('puto', true), ('putos', true), ('putinha', true), ('putaria', true), ('porra', true), ('bosta', true), ('merda', true),
  ('pica', true), ('fdp', true), ('pqp', true), ('vsf', true), ('vtnc', true), ('tnc', true), ('krl', true), ('penis', true), ('vagina', true), ('rapist', true), ('cunt', true), ('whore', true), ('shit', true),
  ('caralh', false), ('buceta', false), ('boceta', false), ('bucetuda', false), ('cuzao', false), ('cuzinho', false), ('arrombad', false), ('foder', false), ('fodase', false), ('fodid', false), ('punhet', false),
  ('siririca', false), ('xoxota', false), ('xereca', false), ('piroca', false), ('viado', false), ('boiola', false), ('sapatao', false), ('vagabund', false), ('retardad', false), ('filhadaputa', false), ('filhodaputa', false),
  ('vaisefoder', false), ('tomarnocu', false), ('estupr', false), ('pedofil', false), ('nazis', false), ('hitler', false), ('fuck', false), ('bitch', false), ('nigger', false), ('faggot', false);

alter table public.jogadores enable row level security;
alter table public.amizades enable row level security;
alter table public.bloqueios enable row level security;
alter table public.denuncias enable row level security;
alter table public.amigos_errados enable row level security;
alter table public.palavras_vetadas enable row level security;
revoke all on public.jogadores, public.amizades, public.bloqueios, public.denuncias, public.amigos_errados, public.palavras_vetadas from public, anon, authenticated;

-- ----- limpeza do que vem do progresso de outra pessoa -----

create function public.numero_limpo(p jsonb, p_teto numeric) returns numeric language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p) = 'number' then least(greatest(p::numeric, 0), p_teto) else 0 end
$$;

create function public.nome_vetado(p text) returns boolean language sql stable set search_path = '' as $$
  -- minúsculas, sem acento, e os disfarces comuns de volta em letra: p0rr4, @, $
  with s as (select translate(lower(p), 'áàâãäéèêëíìîïóòôõöúùûüçñ013457@$!', 'aaaaaeeeeiiiiooooouuuucnoieastasi') t),
  palavras as (select unnest(regexp_split_to_array(t, '[^a-z]+') || regexp_replace(t, '[^a-z]', '', 'g')) q from s), -- cada palavra, e o nome todo junto ("p u t a")
  formas as (select regexp_replace(q, '(.)\1{2,}', '\1\1', 'g') q from palavras union select regexp_replace(q, '(.)\1+', '\1', 'g') from palavras) -- letras esticadas
  select exists (select 1 from formas f join public.palavras_vetadas v on case when v.solta then f.q = v.palavra else strpos(f.q, v.palavra) > 0 end)
$$;

create function public.nome_limpo(p jsonb) returns text language plpgsql stable set search_path = '' as $$
declare n text := case when jsonb_typeof(p) = 'string' then p #>> '{}' else '' end;
begin
  -- fora: controles e caracteres invisíveis ou que invertem o texto
  n := regexp_replace(left(n, 200), '[\u0001-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]', '', 'g');
  n := btrim(left(btrim(regexp_replace(n, '\s+', ' ', 'g')), 16));
  return case when n = '' or public.nome_vetado(n) then 'Pescador' else n end;
end $$;

create function public.palavra_limpa(p jsonb) returns text language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p) = 'string' and p #>> '{}' ~ '^[A-Za-z0-9_-]{1,40}$' then p #>> '{}' else '' end
$$;

-- Só campos simples e curtos: o jogo de quem vê confere se cada peça existe.
create function public.roupa_limpa(p jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(q.key, case when jsonb_typeof(q.value) = 'array' then
      (select coalesce(jsonb_agg(i.value), '[]'::jsonb) from (select e.value from jsonb_array_elements(q.value) with ordinality e(value, n) where e.n <= 8 and jsonb_typeof(e.value) = 'string' and length(e.value #>> '{}') <= 60) i) else q.value end), '{}'::jsonb)
  from (select r.key, r.value from jsonb_each(case when jsonb_typeof(p) = 'object' then p else '{}'::jsonb end) r
    where r.key ~ '^[A-Za-z]{1,20}$' and (jsonb_typeof(r.value) in ('boolean', 'array') or (jsonb_typeof(r.value) = 'string' and length(r.value #>> '{}') <= 60)) order by r.key limit 40) q
$$;

create function public.album_limpo(p jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(q.key, jsonb_build_object('qtd', floor(public.numero_limpo(q.value -> 'qtd', 1000000)), 'recorde', public.numero_limpo(q.value -> 'recorde', 2000),
      'dourado', coalesce(q.value -> 'dourado' = 'true'::jsonb, false), 'trofeu', coalesce(q.value -> 'trofeu' = 'true'::jsonb, false))), '{}'::jsonb)
  from (select a.key, a.value from jsonb_each(case when jsonb_typeof(p) = 'object' then p else '{}'::jsonb end) a where a.key ~ '^[A-Za-z0-9_-]{1,40}$' and jsonb_typeof(a.value) = 'object' order by a.key limit 400) q
$$;

-- ----- peças internas -----

-- Quem ainda não é amigo só mostra o que o pedido precisa: nome, nível, moldura e roupa.
create function public.pessoa(p_usuario uuid, p_amigo boolean) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', j.publico, 'nome', public.nome_limpo(d.dados -> 'nome'), 'nivel', greatest(1, floor(public.numero_limpo(d.dados -> 'nivel', 999))),
    'moldura', public.palavra_limpa(d.dados -> 'moldura'), 'roupa', public.roupa_limpa(d.dados -> 'roupa'),
    'titulo', case when p_amigo then public.palavra_limpa(d.dados -> 'titulo') else '' end,
    'especies', case when p_amigo and jsonb_typeof(d.dados -> 'album') = 'object' then (select count(*) from jsonb_object_keys(d.dados -> 'album')) else 0 end,
    'total', case when p_amigo then floor(public.numero_limpo(d.dados -> 'total', 1000000000)) else 0 end)
  from public.jogadores j left join public.progresso d on d.usuario = j.usuario where j.usuario = p_usuario
$$;

-- Quem chama, já com código. Todas as mudanças de amizade esperam a vez numa fila só: pedidos cruzados e limites nunca se atropelam.
create function public.eu_jogador(p_muda boolean) returns uuid language plpgsql set search_path = '' as $$
declare eu uuid := auth.uid(); letras constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea; c text;
begin
  if eu is null then raise exception 'sem conta' using errcode = '42501'; end if;
  if p_muda then perform pg_advisory_xact_lock(hashtextextended('amigos', 0)); end if;
  while not exists (select 1 from public.jogadores where usuario = eu) loop
    b := uuid_send(gen_random_uuid()) || uuid_send(gen_random_uuid()); -- os bytes 0 a 5 e 16 a 21 são todos sorteados
    c := ''; for i in 0..7 loop c := c || substr(letras, 1 + get_byte(b, case when i < 4 then i else i + 12 end) % 31, 1); end loop;
    insert into public.jogadores (usuario, codigo) values (eu, c) on conflict do nothing; -- código repetido: sorteia outro
  end loop;
  return eu;
end $$;

create function public.lista_de_amigos(eu uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('codigo', (select j.codigo from public.jogadores j where j.usuario = eu),
    'amigos', (select coalesce(jsonb_agg(public.pessoa(case when a.de = eu then a.para else a.de end, true) order by a.criado_em), '[]'::jsonb) from public.amizades a where a.aceita and eu in (a.de, a.para)),
    'pedidos', (select coalesce(jsonb_agg(public.pessoa(a.de, false) order by a.criado_em), '[]'::jsonb) from public.amizades a where not a.aceita and a.para = eu),
    'enviados', (select coalesce(jsonb_agg(public.pessoa(a.para, false) order by a.criado_em), '[]'::jsonb) from public.amizades a where not a.aceita and a.de = eu))
$$;
create function public.amigos_certo(eu uuid) returns jsonb language sql stable set search_path = '' as $$ select jsonb_build_object('ok', true, 'lista', public.lista_de_amigos(eu)) $$;
create function public.amigos_erro(p text) returns jsonb language sql immutable set search_path = '' as $$ select jsonb_build_object('ok', false, 'erro', p) $$;
create function public.quantos_amigos(p uuid) returns bigint language sql stable set search_path = '' as $$ select count(*) from public.amizades a where a.aceita and p in (a.de, a.para) $$;

-- ----- o que o app chama -----

create function public.meus_amigos() returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(false); -- antes e separado: a consulta da lista precisa já enxergar o código criado
begin return public.lista_de_amigos(eu); end $$;

create function public.pedir_amizade(p_codigo text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(true); outro uuid; a public.amizades%rowtype;
begin
  if (select count(*) from public.amigos_errados e where e.usuario = eu and e.quando > now() - interval '1 hour') >= 20 then return public.amigos_erro('espera'); end if;
  select j.usuario into outro from public.jogadores j where j.codigo = upper(regexp_replace(left(coalesce(p_codigo, ''), 40), '[^A-Za-z0-9]', '', 'g'));
  if outro = eu then return public.amigos_erro('voce'); end if;
  -- bloqueado e inexistente respondem igual, e contam igual
  if outro is null or exists (select 1 from public.bloqueios b where (b.quem = eu and b.alvo = outro) or (b.quem = outro and b.alvo = eu)) then
    delete from public.amigos_errados e where e.usuario = eu and e.quando < now() - interval '1 day';
    insert into public.amigos_errados (usuario) values (eu);
    return public.amigos_erro('codigo');
  end if;
  select * into a from public.amizades q where (q.de = eu and q.para = outro) or (q.de = outro and q.para = eu);
  if a.aceita or a.de = eu then return public.amigos_erro('ja'); end if;
  if public.quantos_amigos(eu) >= 50 or public.quantos_amigos(outro) >= 50 then return public.amigos_erro('cheio'); end if;
  if a.de = outro then
    update public.amizades set aceita = true, criado_em = now() where de = outro and para = eu; -- os dois pediram: já são amigos
  else
    if (select count(*) from public.amizades q where not q.aceita and q.de = eu) >= 30 or (select count(*) from public.amizades q where not q.aceita and q.para = outro) >= 30 then return public.amigos_erro('cheio'); end if;
    insert into public.amizades (de, para) values (eu, outro);
  end if;
  return public.amigos_certo(eu);
end $$;

create function public.responder_amizade(p_id uuid, p_aceita boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(true); outro uuid := (select j.usuario from public.jogadores j where j.publico = p_id); a public.amizades%rowtype;
begin
  select * into a from public.amizades q where q.de = outro and q.para = eu;
  if p_aceita is not true then delete from public.amizades q where q.de = outro and q.para = eu and not q.aceita; return public.amigos_certo(eu); end if;
  if a.de is null then return public.amigos_erro('recusou'); end if; -- cancelado antes da resposta
  if not a.aceita then
    if public.quantos_amigos(eu) >= 50 or public.quantos_amigos(outro) >= 50 then return public.amigos_erro('cheio'); end if;
    update public.amizades set aceita = true, criado_em = now() where de = outro and para = eu;
  end if;
  return public.amigos_certo(eu); -- aceitar de novo (resposta perdida) também dá certo
end $$;

create function public.remover_amigo(p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(true); outro uuid := (select j.usuario from public.jogadores j where j.publico = p_id);
begin
  delete from public.amizades a where (a.de = eu and a.para = outro) or (a.de = outro and a.para = eu and a.aceita);
  return public.amigos_certo(eu);
end $$;

-- Só dá para bloquear e denunciar quem tem ou teve ligação: amigo, pedido, ou alguém já bloqueado.
create function public.bloquear_jogador(p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(true); outro uuid := (select j.usuario from public.jogadores j where j.publico = p_id);
begin
  if exists (select 1 from public.amizades a where (a.de = eu and a.para = outro) or (a.de = outro and a.para = eu)) then
    insert into public.bloqueios (quem, alvo) values (eu, outro) on conflict do nothing;
    delete from public.amizades a where (a.de = eu and a.para = outro) or (a.de = outro and a.para = eu);
  elsif not exists (select 1 from public.bloqueios b where b.quem = eu and b.alvo = outro) then return public.amigos_erro('recusou'); end if;
  return public.amigos_certo(eu);
end $$;

create function public.denunciar_jogador(p_id uuid, p_motivo text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(true); outro uuid := (select j.usuario from public.jogadores j where j.publico = p_id);
begin
  if p_motivo is null or p_motivo not in ('nome', 'passar', 'outro') or not exists (
    select 1 from public.amizades a where (a.de = eu and a.para = outro) or (a.de = outro and a.para = eu) union all select 1 from public.bloqueios b where b.quem = eu and b.alvo = outro) then
    return public.amigos_erro('recusou');
  end if;
  insert into public.denuncias (quem, alvo, motivo, nome) values (eu, outro, p_motivo, coalesce((select left(d.dados ->> 'nome', 60) from public.progresso d where d.usuario = outro), '')) on conflict do nothing;
  return '{"ok": true}'::jsonb;
end $$;

create function public.perfil_do_amigo(p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(false); outro uuid := (select j.usuario from public.jogadores j where j.publico = p_id);
begin
  if not exists (select 1 from public.amizades a where a.aceita and ((a.de = eu and a.para = outro) or (a.de = outro and a.para = eu))) then return public.amigos_erro('recusou'); end if;
  return jsonb_build_object('ok', true, 'perfil', public.pessoa(outro, true) || jsonb_build_object('album', public.album_limpo((select d.dados -> 'album' from public.progresso d where d.usuario = outro))));
end $$;

revoke all on function public.numero_limpo(jsonb, numeric), public.nome_vetado(text), public.nome_limpo(jsonb), public.palavra_limpa(jsonb), public.roupa_limpa(jsonb), public.album_limpo(jsonb), public.pessoa(uuid, boolean),
  public.eu_jogador(boolean), public.lista_de_amigos(uuid), public.amigos_certo(uuid), public.amigos_erro(text), public.quantos_amigos(uuid),
  public.meus_amigos(), public.pedir_amizade(text), public.responder_amizade(uuid, boolean), public.remover_amigo(uuid), public.bloquear_jogador(uuid), public.denunciar_jogador(uuid, text), public.perfil_do_amigo(uuid) from public, anon, authenticated;
grant execute on function public.meus_amigos(), public.pedir_amizade(text), public.responder_amizade(uuid, boolean), public.remover_amigo(uuid), public.bloquear_jogador(uuid), public.denunciar_jogador(uuid, text), public.perfil_do_amigo(uuid) to authenticated;
