-- Uso: depois de regras.sql, no mesmo banco. Para no primeiro erro.
create function conta(k int) returns uuid language sql immutable as $$ select ('00000000-0000-0000-0000-0000000d' || lpad(k::text, 4, '0'))::uuid $$;
create function sou(k int) returns void language sql as $$ select set_config('request.jwt.claim.sub', conta(k)::text, false) $$;
create function cod(k int) returns text language sql security definer as $$ select codigo from public.jogadores where usuario = conta(k) $$;
create function pub(k int) returns uuid language sql security definer as $$ select publico from public.jogadores where usuario = conta(k) $$;
create function nomes(p jsonb) returns text language sql immutable as $$ select coalesce(string_agg(x ->> 'nome', ',' order by x ->> 'nome'), '') from jsonb_array_elements(p) x $$;
insert into auth.users select conta(k) from generate_series(1, 99) k;
insert into public.progresso (usuario, aparelho, dados) values
  (conta(1), 'aparelho-a', '{"nome":"Ana","nivel":9,"total":40,"titulo":"lago","moldura":"ouro","moedas":999,"conta":{"desde":"2026"},"roupa":{"chapeu":"palha","acessorios":["cachimbo"],"polarizado":true},"album":{"lambari":{"qtd":3,"recorde":0.05,"dourado":true,"top":[{"kg":0.05,"dia":"2026-12-25"}]},"pintado":{"qtd":1,"recorde":12.5,"dourado":false,"trofeu":true}}}'),
  (conta(2), 'aparelho-b', '{"nome":"Beto","nivel":4,"total":7,"album":{"tilapia":{"qtd":7,"recorde":2,"dourado":false}}}');

set role anon;
select falha('select public.meus_amigos()', '42501'), falha($$select public.pedir_amizade('X')$$, '42501'), falha('select public.perfil_do_amigo(gen_random_uuid())', '42501'), falha('select * from public.jogadores', '42501');
reset role; set role authenticated;
do $$ declare t text; begin foreach t in array array['jogadores', 'amizades', 'bloqueios', 'denuncias', 'amigos_errados', 'palavras_vetadas', 'progresso_copias'] loop perform falha('select * from public.' || t, '42501'); perform falha('delete from public.' || t, '42501'); end loop; end $$;
select falha('select public.pessoa(auth.uid(), true)', '42501'), falha('select public.lista_de_amigos(auth.uid())', '42501'), falha('select public.eu_jogador(true)', '42501'), falha($$select public.nome_vetado('x')$$, '42501');
select sou(98); select vale((public.meus_amigos() ->> 'codigo') = cod(98), 'a primeira chamada já traz o código');
select sou(1); select vale((public.meus_amigos() ->> 'codigo') ~ '^[A-HJKMNP-Z2-9]{8}$' and public.meus_amigos() ->> 'codigo' = cod(1), 'código criado uma vez, sem letras que se confundem');
select sou(2); select vale(public.meus_amigos() - 'codigo' = '{"amigos":[],"pedidos":[],"enviados":[],"bloqueados":[],"mostrar_online":true}', 'lista vazia');
select vale(public.perfil_do_amigo(pub(1)) = '{"ok":false,"erro":"recusou"}', 'estranho não vê o perfil');
select vale(public.pedir_amizade(cod(2)) ->> 'erro' = 'voce' and public.pedir_amizade('ZZZZZZZZ') ->> 'erro' = 'codigo' and public.pedir_amizade(null) ->> 'erro' = 'codigo', 'próprio código, código errado e nulo');
select vale((public.pedir_amizade(lower(left(cod(1), 4)) || '-' || right(cod(1), 4)) -> 'lista' -> 'enviados' -> 0) @> '{"nome":"Ana","nivel":9,"titulo":"","especies":0,"total":0}', 'pedido com traço e minúscula; ainda não amigo: sem título, espécies nem total');
select vale(public.pedir_amizade(cod(1)) ->> 'erro' = 'ja', 'pedir de novo: já');
select vale(not (public.meus_amigos() -> 'enviados' -> 0) ? 'codigo', 'pedido em aberto não mostra o código');
select vale(public.perfil_do_amigo(pub(1)) ->> 'erro' = 'recusou', 'pedido em aberto não dá acesso ao perfil, para quem pediu');
select vale(public.responder_amizade(pub(1), true) ->> 'erro' = 'recusou' and nomes(public.meus_amigos() -> 'amigos') = '', 'quem pediu não aceita o próprio pedido');
select sou(1); select vale(nomes(public.meus_amigos() -> 'pedidos') = 'Beto' and public.perfil_do_amigo(pub(2)) ->> 'erro' = 'recusou', 'quem recebeu vê o pedido, não o perfil');
select vale(nomes(public.responder_amizade(pub(2), true) -> 'lista' -> 'amigos') = 'Beto' and (public.responder_amizade(pub(2), true) ->> 'ok')::boolean, 'aceita; repetir não quebra');
select sou(2); select vale(public.meus_amigos() -> 'amigos' -> 0 = jsonb_build_object('id', pub(1), 'nome', 'Ana', 'nivel', 9, 'titulo', 'lago', 'moldura', 'ouro', 'roupa', '{"chapeu":"palha","acessorios":["cachimbo"],"polarizado":true}'::jsonb, 'especies', 2, 'total', 40, 'online', false, 'codigo', cod(1)), 'amigo: a ficha do contrato e nada além');
select vale(public.perfil_do_amigo(pub(1)) -> 'perfil' -> 'album' = '{"lambari":{"qtd":3,"recorde":0.05,"dourado":true,"trofeu":false},"pintado":{"qtd":1,"recorde":12.5,"dourado":false,"trofeu":true}}', 'álbum sem datas');
select vale((select string_agg(k, ',' order by k) from jsonb_object_keys(public.perfil_do_amigo(pub(1)) -> 'perfil') k) = 'album,codigo,especies,id,moldura,nivel,nome,roupa,titulo,total' and strpos(public.perfil_do_amigo(pub(1))::text || public.meus_amigos()::text, conta(1)::text) = 0, 'sem moedas, conta nem o id verdadeiro');
select sou(3); select public.meus_amigos(); select vale(public.perfil_do_amigo(pub(1)) ->> 'erro' = 'recusou' and public.remover_amigo(pub(1)) ->> 'ok' = 'true' and public.bloquear_jogador(pub(1)) ->> 'erro' = 'recusou' and public.denunciar_jogador(pub(1), 'nome') ->> 'erro' = 'recusou', 'terceiro, mesmo com o id público: nada');
select vale(public.perfil_do_amigo(null) ->> 'erro' = 'recusou' and public.perfil_do_amigo(gen_random_uuid()) ->> 'erro' = 'recusou' and public.responder_amizade(null, true) ->> 'erro' = 'recusou' and public.bloquear_jogador(null) ->> 'erro' = 'recusou', 'ids nulos e inventados');
select sou(1); select vale(nomes(public.meus_amigos() -> 'amigos') = 'Beto', 'a amizade dos outros não mudou');
-- status online
select sou(1); select public.marcar_presenca();
select sou(2); select vale((public.meus_amigos() -> 'amigos' -> 0 ->> 'online')::boolean, 'amigo com o jogo aberto aparece online');
select vale(strpos(public.meus_amigos()::text, 'visto') = 0 and strpos(public.perfil_do_amigo(pub(1))::text, 'visto') = 0, 'a hora em que foi visto não sai do banco');
reset role; update public.jogadores set visto_em = now() - interval '121 seconds' where usuario = conta(1); set role authenticated;
select vale(not (public.meus_amigos() -> 'amigos' -> 0 ->> 'online')::boolean, 'mais de 2 minutos sem sinal: offline');
select sou(1); select public.marcar_presenca(); select vale(public.definir_mostrar_online(false) -> 'lista' -> 'mostrar_online' = 'false', 'esconde o status');
select sou(2); select public.marcar_presenca(); select vale(not (public.meus_amigos() -> 'amigos' -> 0 ->> 'online')::boolean, 'escondido aparece offline');
select sou(1); select vale((public.meus_amigos() -> 'amigos' -> 0 ->> 'online')::boolean, 'quem esconde continua vendo os amigos');
select vale(public.definir_mostrar_online(null) -> 'lista' -> 'mostrar_online' = 'false', 'valor nulo não muda'); select vale((public.definir_mostrar_online(true) -> 'lista' ->> 'mostrar_online')::boolean, 'volta a mostrar');
select sou(3); select vale(public.meus_amigos() -> 'amigos' = '[]', 'quem não é amigo não recebe nada');
set role anon; select falha('select public.marcar_presenca()', '42501'), falha('select public.definir_mostrar_online(false)', '42501'); set role authenticated; select sou(1);
-- remover, cancelar, recusar, cruzados
select vale(nomes(public.remover_amigo(pub(2)) -> 'lista' -> 'amigos') = '' and public.perfil_do_amigo(pub(2)) ->> 'erro' = 'recusou', 'removeu: não vê mais');
select sou(2); select vale(public.perfil_do_amigo(pub(1)) ->> 'erro' = 'recusou' and nomes(public.meus_amigos() -> 'amigos') = '', 'nem o outro lado');
select public.pedir_amizade(cod(1)); select vale(nomes(public.remover_amigo(pub(1)) -> 'lista' -> 'enviados') = '', 'cancela o pedido enviado'); select public.pedir_amizade(cod(1));
select sou(1); select public.remover_amigo(pub(2)); select vale(nomes(public.meus_amigos() -> 'pedidos') = 'Beto', 'remover não apaga pedido recebido');
select vale(nomes(public.responder_amizade(pub(2), false) -> 'lista' -> 'pedidos') = '' and (public.responder_amizade(pub(2), false) ->> 'ok')::boolean, 'recusa; repetir não quebra'); select vale(public.responder_amizade(pub(2), true) ->> 'erro' = 'recusou', 'não aceita o que já recusou');
select public.pedir_amizade(cod(2)); select sou(2); select vale(nomes(public.pedir_amizade(cod(1)) -> 'lista' -> 'amigos') = 'Ana', 'pedidos cruzados viram amizade'); select vale(public.pedir_amizade(cod(1)) ->> 'erro' = 'ja', 'já são amigos');
-- denunciar e bloquear
select vale(public.denunciar_jogador(pub(1), 'nome') = '{"ok":true}' and public.denunciar_jogador(pub(1), 'nome') = '{"ok":true}' and public.denunciar_jogador(pub(1), 'outro') = '{"ok":true}' and public.denunciar_jogador(pub(1), 'x') ->> 'erro' = 'recusou' and public.denunciar_jogador(pub(1), null) ->> 'erro' = 'recusou', 'denuncia');
select vale(nomes(public.bloquear_jogador(pub(1)) -> 'lista' -> 'amigos') = '' and (public.bloquear_jogador(pub(1)) ->> 'ok')::boolean, 'bloqueia; repetir não quebra');
select vale(public.pedir_amizade(cod(1)) = '{"ok":false,"erro":"codigo"}' and public.perfil_do_amigo(pub(1)) ->> 'erro' = 'recusou', 'quem bloqueou também não pede'); select vale(public.denunciar_jogador(pub(1), 'passar') = '{"ok":true}', 'ainda pode denunciar quem bloqueou');
select sou(1); select vale(public.pedir_amizade(cod(2)) = public.pedir_amizade('ZZZZZZZZ') and nomes(public.meus_amigos() -> 'amigos') = '' and public.perfil_do_amigo(pub(2)) ->> 'erro' = 'recusou', 'bloqueado: igual a código inexistente');
reset role; select vale((select count(*) from public.denuncias) = 3 and (select count(*) from public.amigos_errados where usuario = conta(1)) = 2, 'uma denúncia por par e motivo; bloqueado conta como erro'); set role authenticated;
-- desbloquear: aqui o 2 bloqueou o 1
select sou(2); select vale(public.meus_amigos() -> 'bloqueados' = jsonb_build_array(jsonb_build_object('id', pub(1), 'nome', 'Ana')), 'quem bloqueou vê o bloqueado, só id e nome');
select sou(1); select vale(public.meus_amigos() -> 'bloqueados' = '[]', 'o bloqueado não vê nada na própria lista');
select vale((public.desbloquear_jogador(pub(2)) ->> 'ok')::boolean and public.pedir_amizade(cod(2)) ->> 'erro' = 'codigo', 'o bloqueado não desfaz o bloqueio');
select sou(3); select public.desbloquear_jogador(pub(1)); select sou(2); select vale(jsonb_array_length(public.meus_amigos() -> 'bloqueados') = 1, 'nem um terceiro');
select vale((public.desbloquear_jogador(null) ->> 'ok')::boolean and (public.desbloquear_jogador(gen_random_uuid()) ->> 'ok')::boolean and jsonb_array_length(public.meus_amigos() -> 'bloqueados') = 1, 'id nulo ou desconhecido responde certo e não mexe');
reset role; insert into public.bloqueios (quem, alvo) values (conta(1), conta(2)); set role authenticated; select sou(2);
select vale(public.desbloquear_jogador(pub(1)) -> 'lista' -> 'bloqueados' = '[]' and (public.desbloquear_jogador(pub(1)) ->> 'ok')::boolean and nomes(public.meus_amigos() -> 'amigos') = '', 'desbloqueia, repetir não quebra e a amizade não volta');
select vale(public.pedir_amizade(cod(1)) ->> 'erro' = 'codigo', 'o bloqueio do outro continua');
select sou(1); select public.desbloquear_jogador(pub(2));
select vale((public.pedir_amizade(cod(2)) ->> 'ok')::boolean, 'sem bloqueio, volta a poder pedir');
select public.remover_amigo(pub(2));
reset role; select vale((select count(*) from public.bloqueios) = 0, 'nenhum bloqueio sobrou'); set role authenticated;
select falha('select public.lista_de_amigos(auth.uid())', '42501');
set role anon; select falha('select public.desbloquear_jogador(gen_random_uuid())', '42501'); set role authenticated;
-- limites
select sou(4); do $$ begin for i in 1..20 loop perform public.pedir_amizade('ERRADO' || i); end loop; end $$; select vale(public.pedir_amizade(cod(3)) ->> 'erro' = 'espera', '20 códigos errados: espera');
do $$ begin for k in 5..99 loop perform sou(k); perform public.meus_amigos(); end loop; end $$;
do $$ begin for k in 10..39 loop perform sou(k); if public.pedir_amizade(cod(5)) ->> 'ok' <> 'true' then raise exception 'FALHOU: pedido %', k; end if; end loop; end $$;
select sou(40); select vale(public.pedir_amizade(cod(5)) ->> 'erro' = 'cheio', '30 pedidos recebidos em aberto');
select sou(6); do $$ begin for k in 10..39 loop perform public.pedir_amizade(cod(k)); end loop; end $$; select vale(public.pedir_amizade(cod(41)) ->> 'erro' = 'cheio' and jsonb_array_length(public.meus_amigos() -> 'enviados') = 30, '30 pedidos enviados em aberto');
reset role; insert into public.amizades (de, para, aceita) select conta(7), conta(k), true from generate_series(41, 90) k; set role authenticated;
select sou(7); select vale(jsonb_array_length(public.meus_amigos() -> 'amigos') = 50 and public.pedir_amizade(cod(91)) ->> 'erro' = 'cheio', '50 amigos: não pede mais'); select sou(91); select vale(public.pedir_amizade(cod(7)) ->> 'erro' = 'cheio', 'nem recebe');
reset role; insert into public.amizades (de, para) values (conta(92), conta(7)); set role authenticated; select sou(7); select vale(public.responder_amizade(pub(92), true) ->> 'erro' = 'cheio', 'nem aceita');
-- nomes e dados maliciosos
reset role;
select vale(bool_and(public.nome_limpo(to_jsonb(n)) = 'Pescador'), 'nomes trocados') from unnest(array['', '   ', 'PUTA', 'p u t a', 'P0rr4', 'porrrrra', 'Zé Caralho', 'xcaralhox', 'Cuzão', 'v14d0', 'fdp', E'pu\u200Bta', 'cu', 'F.D.P', 'bucetaaa', 'nigger']) n;
select vale(bool_and(public.nome_limpo(to_jsonb(n)) = n), 'nomes que ficam') from unnest(array['Araputanga', 'Deputado', 'Cuiabá', 'Marcus', 'Piranha', 'Pescador Zé', 'Ana Lopes', 'Nigéria', 'Traíra 7', 'Lucas', 'Pacu', 'Curimba', '<img src=x>', 'Bia 🎣', '山田', 'Picasso', 'Kenidy']) n;
select vale(public.nome_limpo('["x"]') = 'Pescador' and public.nome_limpo(null) = 'Pescador' and public.nome_limpo('7') = 'Pescador' and length(public.nome_limpo(to_jsonb(repeat('abc ', 90)))) <= 16 and public.nome_limpo(to_jsonb(E'A\u202Ena\n  B'::text)) = 'Ana B', 'nome de outro tipo, longo, invertido e com quebra');
update public.progresso set dados = jsonb_build_object('nome', 5, 'nivel', 'x', 'total', -4, 'titulo', '<b>', 'moldura', '[]'::jsonb, 'roupa', jsonb_build_object('chapeu', repeat('x', 5000), 'a b', 'x', 'camisa', '{"x":1}'::jsonb, 'pele', '#aabbcc', 'acessorios', '[1,"cachimbo",{"x":1}]'::jsonb), 'album', '{"lambari":7,"pacu":{"qtd":"9","recorde":1e300,"dourado":"sim","extra":"segredo"},"<x>":{"qtd":1}}'::jsonb) where usuario = conta(1);
delete from public.bloqueios; insert into public.amizades (de, para, aceita) values (conta(1), conta(2), true); set role authenticated; select sou(2);
select vale(public.perfil_do_amigo(pub(1)) -> 'perfil' = jsonb_build_object('id', pub(1), 'nome', 'Ana', 'nivel', 1, 'titulo', '', 'moldura', '', 'roupa', '{"pele":"#aabbcc","acessorios":["cachimbo"]}'::jsonb, 'especies', 3, 'total', 0, 'codigo', cod(1), 'album', '{"pacu":{"qtd":0,"recorde":2000,"dourado":false,"trofeu":false}}'::jsonb), 'progresso adulterado sai limpo e não derruba a lista');
reset role; update public.progresso set dados = '{"nivel":1,"album":[]}' where usuario = conta(1); set role authenticated; select vale(public.perfil_do_amigo(pub(1)) -> 'perfil' -> 'album' = '{}', 'álbum de outro tipo');
-- apagar a conta
select sou(1); select public.pedir_amizade(cod(3)); select public.apagar_conta(); reset role;
select vale((select count(*) from public.jogadores where usuario = conta(1)) + (select count(*) from public.amizades where conta(1) in (de, para)) + (select count(*) from public.denuncias where conta(1) in (quem, alvo)) + (select count(*) from public.amigos_errados where usuario = conta(1)) = 0, 'apagar a conta leva tudo');
set role authenticated; select sou(2); select vale(nomes(public.meus_amigos() -> 'amigos') = '', 'e some da lista dos amigos'); reset role;
