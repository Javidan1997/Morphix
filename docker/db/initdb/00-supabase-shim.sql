-- Minimal stand-in for the parts of Supabase that supabase/migrations use.
-- This is NOT Supabase. It exists so the migrations can be applied to a plain
-- Postgres and their RLS policies exercised by supabase/tests/*.sql.
--
-- Mirrors Supabase's behaviour for:
--   * the anon / authenticated / service_role API roles
--   * auth.users (id only) and auth.uid(), which reads the JWT `sub` claim
--     from request.jwt.claim.sub or request.jwt.claims, as PostgREST sets it
--   * default table privileges in `public` for the API roles, so RLS (not
--     missing grants) is what the tests actually exercise

create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;

create schema if not exists auth;
create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text
);

create or replace function auth.uid()
returns uuid
language sql
stable
as $$
  select coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
  )::uuid
$$;

grant usage on schema auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;

alter default privileges in schema public
  grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public
  grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public
  grant all on sequences to anon, authenticated, service_role;
