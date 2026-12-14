-- RLS regression tests for configuro_inquiries / configuro_admins.
-- Run with `npm run test:db` (applies every migration to a fresh Postgres
-- first). Everything runs in one transaction that is rolled back.
--
-- Each check raises an exception on failure (psql runs with ON_ERROR_STOP),
-- and prints a NOTICE starting with PASS on success.

\set ON_ERROR_STOP 1
begin;

-- Fixtures (as the migration owner, which bypasses RLS) -----------------------
insert into auth.users (id, email) values
  ('11111111-1111-4111-8111-111111111111', 'admin@example.test'),
  ('22222222-2222-4222-8222-222222222222', 'member@example.test');
insert into public.configuro_admins (user_id) values ('11111111-1111-4111-8111-111111111111');
insert into public.configuro_inquiries (full_name, email, brief, source)
values ('Seed Lead', 'lead@example.test', 'seed', 'website');

-- Admin: can read and update leads; policies must not recurse (42P17) --------
set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
do $$
declare n int;
begin
  select count(*) into n from public.configuro_inquiries;
  if n < 1 then raise exception 'FAIL admin cannot read inquiries (saw % rows)', n; end if;

  select count(*) into n from public.configuro_admins;
  if n <> 1 then raise exception 'FAIL admin should see exactly their own admin row (saw %)', n; end if;

  update public.configuro_inquiries set status = 'reviewing' where email = 'lead@example.test';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'FAIL admin could not update the lead (updated %)', n; end if;

  raise notice 'PASS admin reads and updates leads without policy recursion';
exception
  when sqlstate '42P17' then
    raise exception 'FAIL infinite recursion in an RLS policy (42P17): %', sqlerrm;
end $$;
reset role;

-- Signed-in non-admin: sees nothing, changes nothing -------------------------
set local role authenticated;
select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', true);
do $$
declare n int;
begin
  select count(*) into n from public.configuro_inquiries;
  if n <> 0 then raise exception 'FAIL non-admin can read % inquiries', n; end if;

  select count(*) into n from public.configuro_admins;
  if n <> 0 then raise exception 'FAIL non-admin can see % admin rows', n; end if;

  update public.configuro_inquiries set status = 'archived';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FAIL non-admin updated % inquiries', n; end if;

  raise notice 'PASS non-admin cannot read admins or leads, or update leads';
end $$;
reset role;

-- Anonymous visitor: may submit a bounded 'new' lead, never read the list ----
set local role anon;
select set_config('request.jwt.claim.sub', '', true);
do $$
declare n int;
begin
  insert into public.configuro_inquiries (full_name, email, brief, source)
  values ('Visitor', 'visitor@example.test', 'hello', 'pergola-configurator');
  raise notice 'PASS anon can submit a new lead';

  begin
    insert into public.configuro_inquiries (status, full_name) values ('reviewing', 'Sneaky');
    raise exception 'FAIL anon inserted a lead with status reviewing';
  exception when insufficient_privilege then
    raise notice 'PASS anon cannot pre-set the status';
  end;

  begin
    insert into public.configuro_inquiries (full_name, brief) values ('Flood', repeat('x', 20001));
    raise exception 'FAIL anon inserted an over-long brief';
  exception when insufficient_privilege then
    raise notice 'PASS anon brief length is capped';
  end;

  begin
    select count(*) into n from public.configuro_inquiries;
    if n <> 0 then raise exception 'FAIL anon can read % inquiries', n; end if;
  exception when insufficient_privilege then
    null; -- no table privilege is an equally good outcome
  end;
  raise notice 'PASS anon cannot read the lead list';

  begin
    select count(*) into n from public.configuro_admins;
    if n <> 0 then raise exception 'FAIL anon can read % admin rows', n; end if;
  exception when insufficient_privilege then
    null;
  end;
  raise notice 'PASS anon cannot read the admin list';
end $$;
reset role;

-- Every table in public must have RLS enabled ---------------------------------
do $$
declare missing text;
begin
  select string_agg(c.relname, ', ') into missing
  from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
  where ns.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity;
  if missing is not null then raise exception 'FAIL RLS disabled on: %', missing; end if;
  raise notice 'PASS RLS enabled on every public table';
end $$;

rollback;
