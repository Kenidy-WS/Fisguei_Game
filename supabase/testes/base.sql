-- Imita o mínimo do Supabase num Postgres comum, só para teste.
create role anon nologin; create role authenticated nologin;
create schema auth; create table auth.users (id uuid primary key, created_at timestamptz not null default now());
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
-- o Supabase libera tabelas novas por padrão: a migração precisa fechar
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;
