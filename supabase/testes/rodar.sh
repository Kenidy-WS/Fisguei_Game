#!/usr/bin/env bash
# Testes do servidor e da conta, do zero. Cria um Postgres só para isto em /tmp/pg-fisguei e um banco novo a cada vez; nunca toca no Supabase.
# Uso: supabase/testes/rodar.sh banco | juntos | 1 | 2 | 3
#   banco: regras, presentes e amigos em SQL (segundos). juntos: pedidos de amizade no mesmo instante (segundos).
#   1 progresso, 2 hora/formas/presentes, 3 amigos: o jogo de verdade em aparelhos simulados (5 a 12 minutos cada). UMA DE CADA VEZ: juntas dão falha falsa.
# Precisa de: postgresql 16; pip install psycopg2-binary playwright; Chrome do playwright; em web/, npm ci.
set -eu
T=$(cd "$(dirname "$0")" && pwd); D=/tmp/pg-fisguei; B=$(ls -d /usr/lib/postgresql/*/bin | tail -1)
como() { if [ "$(id -u)" = 0 ]; then su postgres -c "$1"; else sh -c "$1"; fi; }
export PGHOST=$D PGPORT=5498 PGUSER=postgres
if [ ! -d $D/d ]; then mkdir -p $D; [ "$(id -u)" != 0 ] || chown postgres $D; como "$B/initdb -D $D/d -U postgres -A trust -E UTF8 --locale=C.UTF-8" >/dev/null; fi
pg_isready -q || como "$B/pg_ctl -D $D/d -o '-p $PGPORT -k $D' -l $D/log -w start" >/dev/null
export PGDATABASE=t$RANDOM$RANDOM; psql -qd postgres -c "create database $PGDATABASE"
trap 'psql -qd postgres -c "drop database if exists $PGDATABASE with (force)"' EXIT
# os papéis valem para o servidor inteiro: na segunda vez já existem
if psql -qtAc "select 1 from pg_roles where rolname = 'authenticated'" | grep -q 1; then sed 's/^create role.*//' "$T/base.sql"; else cat "$T/base.sql"; fi | psql -q -v ON_ERROR_STOP=1
for m in "$T"/../migrations/*.sql; do psql -q -v ON_ERROR_STOP=1 -f "$m"; done
case "${1:-banco}" in
  banco) psql -qtA -v ON_ERROR_STOP=1 -f "$T/regras.sql" -f "$T/presentes.sql" -f "$T/amigos.sql" -f "$T/torneio.sql" -f "$T/nomes.sql" 2>&1 | grep -E '^ok|ERROR|FALHOU' | tee $D/saida; if grep -qE 'ERROR|FALHOU' $D/saida; then echo "FALHOU"; exit 1; fi; echo "tudo certo: $(grep -c ^ok $D/saida)"; node "$T/especies.mjs";;
  juntos) python3 "$T/amigos_ao_mesmo_tempo.py";;
  1|2|3) PARTE=$1 python3 -u "$T/ponta_a_ponta.py" ${2:-};;
  *) echo "uso: rodar.sh banco | juntos | 1 | 2 | 3"; exit 2;;
esac
