-- Nome único, troca paga e avisos do jogo (versão mínima e manutenção). Contrato na seção 14 de docs/NUVEM.md.
-- Nada aqui muda o progresso de quem já existe: os nomes atuais só são registrados.

create table public.nomes (
  usuario uuid primary key references auth.users (id) on delete cascade,
  nome text not null,
  chave text not null,
  dono boolean not null default true, -- false = nome que já era repetido: fica com quem tem, até trocar
  criado_em timestamptz not null default now()
);
create unique index nomes_chave on public.nomes (chave) where dono;

-- Uma linha só. Editável no painel, vale na hora.
create table public.ajustes_do_jogo (
  unico boolean primary key default true check (unico),
  versao_minima text check (versao_minima ~ '^\d{1,4}\.\d{1,4}\.\d{1,4}$'),
  manutencao_em timestamptz,
  custo_nome integer not null default 3000 check (custo_nome >= 0)
);
insert into public.ajustes_do_jogo default values;

alter table public.nomes enable row level security;
alter table public.ajustes_do_jogo enable row level security;
revoke all on public.nomes, public.ajustes_do_jogo from public, anon, authenticated;

-- Filtro de nomes: grafias e palavras que passavam (pedido do Kenidy, 28/12), e número no fim não disfarça.
insert into public.palavras_vetadas (palavra, solta) values
  ('karalh', false), ('kuzao', false), ('xvideos', false), ('vtmnc', false), ('pornhub', false),
  ('caraio', true), ('poha', true), ('fuder', true), ('babaca', true), ('otario', true), ('corno', true), ('porn', true), ('porno', true)
on conflict do nothing;

create or replace function public.nome_vetado(p text) returns boolean language sql stable set search_path = '' as $$
  -- minúsculas, sem acento, e os disfarces comuns de volta em letra: p0rr4, @, $. A segunda leitura tira o número do fim: puta123
  with s as (select translate(x, 'áàâãäéèêëíìîïóòôõöúùûüçñ013457@$!', 'aaaaaeeeeiiiiooooouuuucnoieastasi') t
    from (values (lower(p)), (regexp_replace(lower(p), '[0-9]+($|[[:space:]])', '\1', 'g'))) v(x)),
  palavras as (select unnest(regexp_split_to_array(t, '[^a-z]+') || regexp_replace(t, '[^a-z]', '', 'g')) q from s), -- cada palavra, e o nome todo junto ("p u t a")
  formas as (select regexp_replace(q, '(.)\1{2,}', '\1\1', 'g') q from palavras union select regexp_replace(q, '(.)\1+', '\1', 'g') from palavras) -- letras esticadas
  select exists (select 1 from formas f join public.palavras_vetadas v on case when v.solta then f.q = v.palavra else strpos(f.q, v.palavra) > 0 end)
$$;

-- Como o nome é guardado: sem invisíveis, um espaço só, até 16.
create function public.nome_arrumado(p text) returns text language sql immutable set search_path = '' as $$
  select btrim(left(btrim(regexp_replace(regexp_replace(left(coalesce(p, ''), 200), '[\u0001-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]', '', 'g'), '\s+', ' ', 'g')), 16))
$$;
-- O que torna dois nomes iguais: sem maiúsculas, acentos e espaços.
create function public.chave_nome(p text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(lower(normalize(public.nome_arrumado(p), nfkd)), '[\u0300-\u036f\s]', '', 'g')
$$;
create function public.nome_aceito(p text) returns boolean language sql stable set search_path = '' as $$
  select public.chave_nome(p) not in ('', 'pescador') and not public.nome_vetado(public.nome_arrumado(p))
$$;

-- Primeiro nome, grátis: reserva se a conta ainda não tem e ninguém é dono. Vale também para o app antigo.
create function public.reservar_nome(p_usuario uuid, p_nome jsonb) returns void language plpgsql set search_path = '' as $$
declare n text := case when jsonb_typeof(p_nome) = 'string' then p_nome #>> '{}' else '' end;
begin
  if public.nome_aceito(n) then
    insert into public.nomes (usuario, nome, chave) values (p_usuario, public.nome_arrumado(n), public.chave_nome(n)) on conflict do nothing;
  end if;
end $$;
create function public.ao_gravar_progresso() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.nomes where usuario = new.usuario) then perform public.reservar_nome(new.usuario, new.dados -> 'nome'); end if;
  return null;
end $$;
create trigger reservar_nome after insert or update of dados on public.progresso for each row execute function public.ao_gravar_progresso();

-- Nomes que já existem: a conta mais antiga é a dona; as repetidas ficam registradas sem ser donas.
insert into public.nomes (usuario, nome, chave, dono)
select q.usuario, q.nome, q.chave, row_number() over (partition by q.chave order by q.criado, q.usuario) = 1
from (select p.usuario, public.nome_arrumado(p.dados ->> 'nome') nome, public.chave_nome(p.dados ->> 'nome') chave, u.created_at criado
      from public.progresso p join auth.users u on u.id = p.usuario
      where jsonb_typeof(p.dados -> 'nome') = 'string' and public.nome_aceito(p.dados ->> 'nome')) q;

-- O nome que os outros veem: o registrado. Sem registro, o do progresso, desde que não seja de outra pessoa.
create function public.nome_publico(p_usuario uuid) returns text language sql stable set search_path = '' as $$
  select coalesce(
    (select case when public.nome_vetado(n.nome) then 'Pescador' else n.nome end from public.nomes n where n.usuario = p_usuario),
    (select case when exists (select 1 from public.nomes o where o.dono and o.chave = public.chave_nome(d.dados ->> 'nome')) then 'Pescador'
              else public.nome_limpo(d.dados -> 'nome') end from public.progresso d where d.usuario = p_usuario),
    'Pescador')
$$;

-- Como está o meu nome. "escolher" = o nome deste progresso não pode ser registrado: pedir outro, sem custo.
create function public.meu_nome() returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := auth.uid(); tem text; atual jsonb; custo integer;
begin
  if eu is null then raise exception 'sem conta' using errcode = '42501'; end if;
  select a.custo_nome into custo from public.ajustes_do_jogo a;
  select d.dados -> 'nome' into atual from public.progresso d where d.usuario = eu;
  if not exists (select 1 from public.nomes where usuario = eu) then perform public.reservar_nome(eu, atual); end if;
  select n.nome into tem from public.nomes n where n.usuario = eu;
  return jsonb_build_object('ok', true, 'nome', tem, 'custo', custo, 'escolher',
    case when tem is not null or public.chave_nome(atual #>> '{}') = '' then null
         when public.nome_aceito(atual #>> '{}') then 'emUso' else 'vetado' end);
end $$;

-- Escolhe ou troca o nome. A troca desconta as moedas do progresso no servidor e sobe a versão;
-- o aparelho junta isso como qualquer mudança vinda de outro aparelho.
create function public.definir_nome(p_nome text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  eu uuid := auth.uid(); novo text := public.nome_arrumado(p_nome); chave_ text := public.chave_nome(p_nome);
  tem public.progresso%rowtype; meu public.nomes%rowtype; custo integer := 0; moedas numeric; nova integer;
begin
  if eu is null then raise exception 'sem conta' using errcode = '42501'; end if;
  if chave_ = '' then return jsonb_build_object('ok', false, 'erro', 'invalido'); end if;
  if not public.nome_aceito(p_nome) then return jsonb_build_object('ok', false, 'erro', 'vetado'); end if;
  perform pg_advisory_xact_lock(hashtextextended(eu::text, 0)); -- a mesma fila de guardar_progresso
  select * into tem from public.progresso where usuario = eu;
  if not found then return jsonb_build_object('ok', false, 'erro', 'semProgresso'); end if;
  select * into meu from public.nomes where usuario = eu;
  -- pedir o nome que já é meu não cobra (a resposta anterior pode ter se perdido)
  if meu.usuario is not null and meu.nome = novo then return jsonb_build_object('ok', true, 'nome', novo, 'cobrado', 0, 'versao', tem.versao); end if;
  if exists (select 1 from public.nomes o where o.dono and o.chave = chave_ and o.usuario <> eu) then return jsonb_build_object('ok', false, 'erro', 'emUso'); end if;
  if meu.usuario is not null then select a.custo_nome into custo from public.ajustes_do_jogo a; end if;
  moedas := public.numero_limpo(tem.dados -> 'moedas', 1000000000000);
  if moedas < custo then return jsonb_build_object('ok', false, 'erro', 'moedas', 'custo', custo); end if;
  begin
    insert into public.nomes as n (usuario, nome, chave) values (eu, novo, chave_)
      on conflict (usuario) do update set nome = excluded.nome, chave = excluded.chave, dono = true;
  exception when unique_violation then return jsonb_build_object('ok', false, 'erro', 'emUso'); end;
  if custo > 0 then
    insert into public.progresso_copias (usuario, dados, versao) values (eu, tem.dados, tem.versao);
    delete from public.progresso_copias c where c.usuario = eu
      and c.id not in (select k.id from public.progresso_copias k where k.usuario = eu order by k.id desc limit 5);
  end if;
  nova := tem.versao + 1;
  update public.progresso set versao = nova, atualizado_em = now(),
    dados = tem.dados || jsonb_build_object('nome', novo) || case when custo > 0 then jsonb_build_object('moedas', moedas - custo) else '{}'::jsonb end
    where usuario = eu;
  return jsonb_build_object('ok', true, 'nome', novo, 'cobrado', custo, 'versao', nova);
end $$;

-- Versão mínima e manutenção. Aberta a todos, com ou sem conta: não mostra dado de ninguém.
create function public.situacao_do_jogo() returns jsonb language sql volatile security definer set search_path = '' as $$
  select jsonb_build_object('versao_minima', a.versao_minima, 'manutencao_em', (extract(epoch from a.manutencao_em) * 1000)::bigint, 'agora', (extract(epoch from clock_timestamp()) * 1000)::bigint)
  from public.ajustes_do_jogo a
$$;

-- ----- amigos, classificação e denúncias passam a mostrar o nome registrado -----
create or replace function public.pessoa(p_usuario uuid, p_amigo boolean) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', j.publico, 'nome', public.nome_publico(j.usuario), 'nivel', greatest(1, floor(public.numero_limpo(d.dados -> 'nivel', 999))),
    'moldura', public.palavra_limpa(d.dados -> 'moldura'), 'roupa', public.roupa_limpa(d.dados -> 'roupa'),
    'titulo', case when p_amigo then public.palavra_limpa(d.dados -> 'titulo') else '' end,
    'especies', case when p_amigo and jsonb_typeof(d.dados -> 'album') = 'object' then (select count(*) from jsonb_object_keys(d.dados -> 'album')) else 0 end,
    'total', case when p_amigo then floor(public.numero_limpo(d.dados -> 'total', 1000000000)) else 0 end)
  from public.jogadores j left join public.progresso d on d.usuario = j.usuario where j.usuario = p_usuario
$$;

create or replace function public.lista_de_amigos(eu uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('codigo', (select j.codigo from public.jogadores j where j.usuario = eu),
    'mostrar_online', (select j.mostrar_online from public.jogadores j where j.usuario = eu),
    'amigos', (select coalesce(jsonb_agg(public.pessoa(f.quem, true) || jsonb_build_object('online', coalesce(j.mostrar_online and j.visto_em > now() - interval '2 minutes', false)) order by f.criado_em), '[]'::jsonb)
      from (select case when a.de = eu then a.para else a.de end as quem, a.criado_em from public.amizades a where a.aceita and eu in (a.de, a.para)) f left join public.jogadores j on j.usuario = f.quem),
    'pedidos', (select coalesce(jsonb_agg(public.pessoa(a.de, false) order by a.criado_em), '[]'::jsonb) from public.amizades a where not a.aceita and a.para = eu),
    'enviados', (select coalesce(jsonb_agg(public.pessoa(a.para, false) order by a.criado_em), '[]'::jsonb) from public.amizades a where not a.aceita and a.de = eu),
    'bloqueados', (select coalesce(jsonb_agg(jsonb_build_object('id', j.publico, 'nome', public.nome_publico(b.alvo)) order by b.criado_em desc), '[]'::jsonb)
      from public.bloqueios b join public.jogadores j on j.usuario = b.alvo left join public.progresso d on d.usuario = b.alvo where b.quem = eu))
$$;

create or replace function public.denunciar_jogador(p_id uuid, p_motivo text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare eu uuid := public.eu_jogador(true); outro uuid := (select j.usuario from public.jogadores j where j.publico = p_id);
begin
  if p_motivo is null or p_motivo not in ('nome', 'passar', 'outro') or not exists (
    select 1 from public.amizades a where (a.de = eu and a.para = outro) or (a.de = outro and a.para = eu) union all select 1 from public.bloqueios b where b.quem = eu and b.alvo = outro
    union all select 1 where outro <> eu and public.na_classificacao(outro)) then
    return public.amigos_erro('recusou');
  end if;
  insert into public.denuncias (quem, alvo, motivo, nome) values (eu, outro, p_motivo, public.nome_publico(outro)) on conflict do nothing;
  return '{"ok": true}'::jsonb;
end $$;

revoke all on function public.nome_arrumado(text), public.chave_nome(text), public.nome_aceito(text), public.reservar_nome(uuid, jsonb), public.ao_gravar_progresso(),
  public.nome_publico(uuid), public.meu_nome(), public.definir_nome(text), public.situacao_do_jogo() from public, anon, authenticated;
grant execute on function public.meu_nome(), public.definir_nome(text) to authenticated;
grant execute on function public.situacao_do_jogo() to anon, authenticated;
