-- Uso: depois de regras.sql, no mesmo banco. Para no primeiro erro.
insert into auth.users values ('00000000-0000-0000-0000-0000000000c1'), ('00000000-0000-0000-0000-0000000000c2'), ('00000000-0000-0000-0000-0000000000c3');
insert into public.presentes (id, titulo, premio, para_todos, usuario, inicio, fim, ativo) values
  ('00000000-0000-0000-0001-000000000001', 'Natal', '{"moedas":300,"isca":"especial","qtd":5,"item":["chapeu","gorro"]}', true, null, now() - interval '1 day', null, true),
  ('00000000-0000-0000-0001-000000000002', 'Vencido', '{"moedas":1}', true, null, now() - interval '9 days', now() - interval '1 day', true),
  ('00000000-0000-0000-0001-000000000003', 'Futuro', '{"moedas":1}', true, null, now() + interval '1 day', null, true),
  ('00000000-0000-0000-0001-000000000004', 'Desligado', '{"moedas":1}', true, null, now() - interval '1 day', null, false),
  ('00000000-0000-0000-0001-000000000005', 'Só da C1', '{"moedas":7}', false, '00000000-0000-0000-0000-0000000000c1', now() - interval '1 hour', null, true),
  ('00000000-0000-0000-0001-000000000006', 'Do código', '{"moedas":50}', false, null, now() - interval '1 day', null, true);
insert into public.codigos (codigo, presente, limite, fim) values ('pesca-2026', '00000000-0000-0000-0001-000000000006', 1, null), ('CANAL', '00000000-0000-0000-0001-000000000006', null, null), ('VELHO', '00000000-0000-0000-0001-000000000006', null, now() - interval '1 day'), ('CEDO', '00000000-0000-0000-0001-000000000003', null, null);
select vale((select count(*) from public.codigos where codigo = 'PESCA2026') = 1, 'código do painel é limpo ao gravar');
do $$ declare ruim text; begin
  foreach ruim in array array['{}', '[]', '{"moedas":0}', '{"moedas":-5}', '{"moedas":"9"}', '{"moedas":1.5}', '{"moedas":999999}', '{"isca":"massa"}', '{"qtd":5}', '{"item":["chapeu"]}', '{"item":"chapeu"}', '{"xp":5}'] loop
    if public.premio_valido(ruim::jsonb) then raise exception 'FALHOU: aceitou %', ruim; end if; end loop; end $$;
select falha($$insert into public.presentes (titulo, premio) values ('x', '{"xp":1}')$$, '23514'), falha($$insert into public.codigos (codigo, presente) values ('ab', '00000000-0000-0000-0001-000000000006')$$, '23514');
set role anon;
select falha('select public.meus_presentes()', '42501'), falha($$select public.resgatar_codigo('CANAL')$$, '42501'), falha($$select public.receber_presente('00000000-0000-0000-0001-000000000001')$$, '42501'), falha('select * from public.presentes', '42501');
reset role; set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c1';
select falha('select * from public.presentes', '42501'), falha('select * from public.codigos', '42501'), falha('select * from public.resgates', '42501'), falha('select * from public.codigos_errados', '42501');
select falha($$insert into public.resgates values (auth.uid(), '00000000-0000-0000-0001-000000000001', null, 'x', '{}')$$, '42501'), falha('update public.codigos set usos = 0', '42501'), falha($$select public.premio_valido('{}')$$, '42501');
select vale((select array_agg(x->>'titulo') from jsonb_array_elements(public.meus_presentes()->'abertos') x) = array['Natal', 'Só da C1'], 'caixa: só os abertos, no prazo e meus');
select vale(public.receber_presente('00000000-0000-0000-0001-000000000001')->'presente'->'premio' = '{"moedas":300,"isca":"especial","qtd":5,"item":["chapeu","gorro"]}', 'recebe o prêmio');
select vale((public.receber_presente('00000000-0000-0000-0001-000000000001')->>'ok')::boolean and jsonb_array_length(public.meus_presentes()->'recebidos') = 1, 'pedir de novo devolve o mesmo, um resgate só');
select vale((public.receber_presente('00000000-0000-0000-0001-000000000005')->>'ok')::boolean, 'presente só meu');
select vale(public.receber_presente('00000000-0000-0000-0001-000000000002')->>'erro' = 'vencido' and public.receber_presente('00000000-0000-0000-0001-000000000003')->>'erro' = 'recusou' and public.receber_presente('00000000-0000-0000-0001-000000000004')->>'erro' = 'recusou' and public.receber_presente('00000000-0000-0000-0001-000000000006')->>'erro' = 'recusou', 'vencido, futuro, desligado e só-por-código são recusados');
select vale(public.resgatar_codigo(' Pesca 2026 ')->'presente'->>'titulo' = 'Do código', 'código com espaço e minúscula vale');
select vale(public.resgatar_codigo('PESCA2026')->>'erro' = 'ja' and public.resgatar_codigo('canal')->>'erro' = 'ja', 'outro código do mesmo presente não dá de novo');
select vale(public.resgatar_codigo('pesca2026')->'presente'->>'id' is not null, 'mas diz qual era, para entregar o que se perdeu');
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c2';
select vale(public.receber_presente('00000000-0000-0000-0001-000000000005')->>'erro' = 'recusou', 'presente de outra conta é recusado');
select vale(public.resgatar_codigo('PESCA2026')->>'erro' = 'esgotado', 'limite vale'); select vale(public.resgatar_codigo('VELHO')->>'erro' = 'vencido', 'validade do código vale');
select vale(public.resgatar_codigo('CEDO')->>'erro' = 'codigo', 'código de presente futuro não se revela'); select vale((public.resgatar_codigo('CANAL')->>'ok')::boolean, 'código sem limite');
do $$ begin for i in 1..9 loop perform public.resgatar_codigo('ERRADO' || i); end loop; end $$;
select vale(public.resgatar_codigo('CANAL')->>'erro' = 'espera', 'dez erros em uma hora: espera');
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c3'; select vale(public.resgatar_codigo('')->>'erro' = 'codigo' and public.resgatar_codigo(null)->>'erro' = 'codigo', 'vazio e nulo não quebram');
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c1'; select public.apagar_conta(); reset role;
select vale((select count(*) from public.resgates where usuario = '00000000-0000-0000-0000-0000000000c1') = 0 and (select count(*) from public.presentes where titulo = 'Só da C1') = 0 and (select usos from public.codigos where codigo = 'PESCA2026') = 1, 'apagar a conta leva os resgates, sem devolver o uso do código');
