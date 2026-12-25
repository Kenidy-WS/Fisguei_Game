-- Uso: psql num banco vazio, com base.sql, as migrações e este arquivo. Para no primeiro erro.
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
create function falha(cmd text, codigo text) returns void language plpgsql as $$
begin
  begin execute cmd; exception when others then
    if sqlstate <> codigo then raise exception 'esperava %, veio % em: %', codigo, sqlstate, cmd; end if; return;
  end; raise exception 'deveria falhar: %', cmd;
end $$;
create function vale(ok boolean, nome text) returns text language plpgsql as $$ begin if ok is not true then raise exception 'FALHOU: %', nome; end if; return 'ok  ' || nome; end $$;

set role anon;
select falha('select * from public.progresso', '42501'), falha('select * from public.progresso_copias', '42501');
select falha($$select public.guardar_progresso('{"nivel":1,"album":{}}',0,'aparelho-1')$$, '42501'), falha('select public.apagar_conta()', '42501');
reset role; set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select vale(public.guardar_progresso('{"nivel":3,"album":{}}',0,'aparelho-1') = '{"ok":true,"versao":1}', 'primeira gravação');
select vale(public.guardar_progresso('{"nivel":4,"album":{}}',1,'aparelho-1') = '{"ok":true,"versao":2}', 'segunda gravação');
select vale(public.guardar_progresso('{"nivel":5,"album":{}}',1,'aparelho-1') = '{"ok":false,"versao":2}', 'versão velha não grava, nem do mesmo aparelho');
select vale(public.guardar_progresso('{"nivel":5,"album":{}}',2,'aparelho-1') = '{"ok":true,"versao":3}', 'terceira gravação');
select vale(public.guardar_progresso('{"nivel":1,"album":{}}',1,'aparelho-2') = '{"ok":false,"versao":3}', 'outro aparelho atrasado não sobrescreve');
select vale(public.guardar_progresso('{"nivel":1,"album":{}}',1,'aparelho-1') = '{"ok":false,"versao":3}', 'backup antigo do mesmo aparelho não sobrescreve');
select vale((select dados->>'nivel' from public.progresso) = '5', 'continua o progresso certo');
select vale(public.guardar_progresso('{"nivel":9,"album":{}}',3,'aparelho-2',true) = '{"ok":true,"versao":4}', 'junção com cópia');
select falha($$select public.guardar_progresso('[]',4,'aparelho-1')$$, '22023'), falha($$select public.guardar_progresso('{"nivel":"x","album":{}}',4,'aparelho-1')$$, '22023');
select falha($$select public.guardar_progresso(jsonb_build_object('nivel',1,'album','{}'::jsonb,'lixo',repeat('x',300000)),4,'aparelho-1')$$, '22023');
select falha($$insert into public.progresso values (auth.uid(),'{}',1,'x')$$, '42501'), falha('update public.progresso set versao = 1', '42501'), falha('delete from public.progresso', '42501');
select falha('select * from public.progresso_copias', '42501');
do $$ begin for i in 5..16 loop perform public.guardar_progresso(jsonb_build_object('nivel', i, 'album', '{}'::jsonb), i - 1, 'aparelho-1', true); end loop; end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select vale((select count(*) from public.progresso) = 0, 'B não vê o progresso de A');
select vale(public.guardar_progresso('{"nivel":2,"album":{}}',0,'aparelho-9') = '{"ok":true,"versao":1}', 'B grava o seu');
reset role;
select vale((select count(*) from public.progresso_copias) = 5, 'no máximo 5 cópias');
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a'; select public.apagar_conta(); reset role;
select vale((select count(*) from auth.users) = 1 and (select count(*) from public.progresso) = 1 and (select count(*) from public.progresso_copias) = 0, 'apagar leva tudo de A e nada de B');
