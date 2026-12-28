-- Uso: depois de regras.sql, presentes.sql, amigos.sql e torneio.sql, no mesmo banco.
insert into auth.users select conta(k) from generate_series(301, 306) k;
create function p(k int, nome text, moedas int) returns void language sql as $$
  insert into public.progresso (usuario, aparelho, dados) values (conta(k), 'aparelho-n' || k, jsonb_build_object('nome', nome, 'nivel', 2, 'album', '{}'::jsonb, 'moedas', moedas)) $$;
create function moedas(k int) returns numeric language sql security definer as $$ select (dados ->> 'moedas')::numeric from public.progresso where usuario = conta(k) $$;
create function visto(k int) returns text language sql security definer as $$ select public.nome_publico(conta(k)) $$;
select p(301, 'João  Zé', 7000), p(302, 'joaoze', 100), p(303, 'Pescador', 50);
select vale(visto(301) = 'João Zé' and visto(302) = 'Pescador', 'o primeiro é o dono; sem maiúscula, acento e espaço é o mesmo nome');
select vale(visto(303) = 'Pescador' and not exists (select 1 from public.nomes where usuario = conta(303)), 'Pescador não se registra');
update public.progresso set dados = dados || '{"nome":"Outro Nome"}' where usuario = conta(301);
select vale(visto(301) = 'João Zé', 'gravar outro nome no progresso não troca o nome registrado');

set role anon;
select falha($$select public.meu_nome()$$, '42501'), falha($$select public.definir_nome('x')$$, '42501'), falha('select * from public.ajustes_do_jogo', '42501');
select vale(public.situacao_do_jogo() ->> 'versao_minima' is null and public.situacao_do_jogo() ->> 'manutencao_em' is null and (public.situacao_do_jogo() ->> 'agora')::bigint > 0, 'sem aviso, sem conta');
reset role; set role authenticated;
select falha('select * from public.nomes', '42501'), falha('update public.ajustes_do_jogo set custo_nome = 0', '42501'), falha($$select public.reservar_nome(auth.uid(), '"x"')$$, '42501'), falha('select public.nome_publico(auth.uid())', '42501');
select sou(302);
select vale(public.meu_nome() = '{"ok":true,"nome":null,"custo":3000,"escolher":"emUso"}', 'nome em uso ao vincular: escolher outro');
select vale(public.definir_nome('JOÃO ZÉ') ->> 'erro' = 'emUso' and public.definir_nome('   ') ->> 'erro' = 'invalido' and public.definir_nome('p0rr4') ->> 'erro' = 'vetado' and public.definir_nome('PESCADOR') ->> 'erro' = 'vetado', 'em uso, vazio e vetado');
select vale(public.definir_nome('Beira Rio') @> '{"ok":true,"cobrado":0}' and moedas(302) = 100 and visto(302) = 'Beira Rio', 'primeiro nome é grátis');
select vale(public.definir_nome('Beira Rio') @> '{"ok":true,"cobrado":0}', 'repetir o mesmo não cobra');
select vale(public.definir_nome('Remanso') = '{"ok":false,"erro":"moedas","custo":3000}' and visto(302) = 'Beira Rio' and moedas(302) = 100, 'sem moedas não troca');
select sou(301);
select vale(public.definir_nome('Cacique') @> '{"ok":true,"cobrado":3000,"versao":3}' or public.meu_nome() ->> 'nome' = 'Cacique', 'troca paga');
select vale(moedas(301) = 4000 and visto(301) = 'Cacique', 'descontou 3.000 e trocou');
select vale(public.guardar_progresso('{"nivel":2,"album":{},"moedas":9}', 1, 'aparelho-n301') @> '{"ok":false}', 'aparelho atrasado não desfaz a cobrança');
select sou(302); select vale(public.definir_mostrar_online(true) ->> 'ok' = 'true', 'entra em jogadores');
reset role;
-- o nome antigo fica livre depois da troca
select p(304, 'joao ze', 0);
select vale(visto(304) = 'joao ze', 'nome liberado pode ser de outro');
delete from auth.users where id = conta(304);
select vale(not exists (select 1 from public.nomes where usuario = conta(304)), 'apagar a conta libera o nome');
-- repetido antigo: fica com o nome, mas não é dono
select p(305, '', 0);
insert into public.nomes (usuario, nome, chave, dono) values (conta(305), 'cacique', 'cacique', false);
select vale(visto(305) = 'cacique' and visto(301) = 'Cacique', 'repetido antigo continua aparecendo');
update public.ajustes_do_jogo set versao_minima = '0.28.0', manutencao_em = now() + interval '15 minutes';
select vale(public.situacao_do_jogo() ->> 'versao_minima' = '0.28.0' and (public.situacao_do_jogo() ->> 'manutencao_em')::bigint - (public.situacao_do_jogo() ->> 'agora')::bigint between 895000 and 900000, 'aviso ligado pelo painel');
update public.ajustes_do_jogo set versao_minima = null, manutencao_em = null;
select vale(bool_and(public.nome_vetado(n)), 'grafias novas e número no fim') from unnest(array['karalho', 'caraio', 'poha', 'kuzao', 'fuder', 'vtmnc', 'babaca', 'otario', 'corno', 'porn', 'xvideos', 'puta123', 'Zé Puta7', 'p0rr4']) n;
select vale(not bool_or(public.nome_vetado(n)), 'nomes normais continuam') from unnest(array['Araputanga', 'Deputado', 'Traíra 7', 'Carvalho', 'Piranha', 'Ana 2000', 'Otávio', 'Porto Seguro', 'Cornélio', 'Kenidy 13']) n;
