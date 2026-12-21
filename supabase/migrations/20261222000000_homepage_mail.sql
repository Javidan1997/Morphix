-- Project owner setup: enable pg_net, pg_cron and Vault in Supabase.
-- Keep mail credentials in Vault. The browser can only insert an inquiry.
create extension if not exists pg_net;
create extension if not exists pg_cron;
create schema if not exists studio_mail;
revoke all on schema studio_mail from public, anon, authenticated;
create table if not exists studio_mail.outbox (
  inquiry_id uuid primary key references public.configuro_inquiries(id) on delete cascade,
  created_at timestamptz not null default now(),
  next_try timestamptz not null default now(),
  attempts int not null default 0,
  request_id bigint,
  last_status int,
  accepted_at timestamptz
);
revoke all on studio_mail.outbox from public, anon, authenticated;
create index if not exists studio_mail_pending on studio_mail.outbox(next_try)
  where accepted_at is null and attempts < 6;
create index if not exists studio_mail_recent on studio_mail.outbox(created_at);

create or replace function studio_mail.enqueue() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email !~ '^[^@[:space:]<>,;]+@[^@[:space:]<>,;]+[.][^@[:space:]<>,;]+$'
    or length(new.email)>254 or new.email ~ '[[:cntrl:]]'
    or length(btrim(new.full_name)) not between 1 and 100
    or new.full_name ~ '[[:cntrl:]]'
    or length(btrim(new.brief)) not between 10 and 4000
    or pg_column_size(new.metadata)>16384 then
      raise exception 'Invalid project brief' using errcode='22023';
  end if;
  -- Serialize the short admission check. Do not trust visitor-supplied timestamps.
  perform pg_advisory_xact_lock(92831720);
  if (select count(*) from studio_mail.outbox q
      join public.configuro_inquiries i on i.id=q.inquiry_id
      where q.created_at>now()-interval '10 minutes'
        and lower(i.email)=lower(new.email))>=4 then
    raise exception 'Please wait before submitting again' using errcode='P0001';
  end if;
  insert into studio_mail.outbox(inquiry_id) values(new.id);
  return new;
end;
$$;
revoke all on function studio_mail.enqueue() from public, anon, authenticated;
drop trigger if exists studio_home_lead on public.configuro_inquiries;
create trigger studio_home_lead after insert on public.configuro_inquiries
for each row when (new.source='home-form') execute function studio_mail.enqueue();

create or replace function studio_mail.dispatch() returns void
language plpgsql security invoker set search_path = '' as $$
declare
  api_key text;
  item record;
  req bigint;
begin
  if not pg_try_advisory_xact_lock(92831721) then return; end if;
  -- Only a provider response confirms acceptance. A pg_net request ID alone does not.
  update studio_mail.outbox q set
    accepted_at=case when r.status_code between 200 and 299 then now() end,
    request_id=null,last_status=coalesce(r.status_code,0)
    from net._http_response r
    where q.request_id=r.id and q.accepted_at is null;
  select decrypted_secret into api_key from vault.decrypted_secrets
    where name='configuro_resend_key';
  if nullif(btrim(api_key),'') is null then
    if exists(select from studio_mail.outbox where accepted_at is null) then
      raise warning 'Homepage notifications pending. Configure configuro_resend_key in Vault.';
    end if;
    return;
  end if;
  for item in
    select q.inquiry_id,q.attempts,i.email,i.full_name,i.brief,i.metadata
      from studio_mail.outbox q join public.configuro_inquiries i on i.id=q.inquiry_id
      where q.accepted_at is null and q.attempts<6 and q.next_try<=now()
      order by q.next_try limit 2 for update of q skip locked
  loop
    select net.http_post(
      url:='https://api.resend.com/emails',
      headers:=jsonb_build_object(
        'Authorization','Bearer '||api_key,
        'Content-Type','application/json',
        'Idempotency-Key','home/'||item.inquiry_id),
      body:=jsonb_build_object(
        'from','Configuro Studio <leads@configuro.studio>',
        'to',jsonb_build_array('hello@configuro.studio'),
        'reply_to',item.email,
        'subject','[Configuro lead] Website brief #'||left(item.inquiry_id::text,8),
        'text',concat_ws(chr(10),
           'Reference: '||item.inquiry_id,
           'Name: '||item.full_name,'Email: '||item.email,
           'Service: '||left(coalesce(item.metadata->>'projectType',''),100),
           'Language: '||left(coalesce(item.metadata->>'language',''),8),
           'Campaign: '||left(coalesce(item.metadata->>'attribution','{}'),1000),
           '',item.brief)
      ),timeout_milliseconds:=10000
    ) into req;
    update studio_mail.outbox set request_id=req,attempts=attempts+1,
      next_try=now()+interval '2 minutes' * power(2,item.attempts)
      where inquiry_id=item.inquiry_id;
  end loop;
end;
$$;
revoke all on function studio_mail.dispatch() from public,anon,authenticated;
select cron.schedule('configuro-homepage-mail','* * * * *','select studio_mail.dispatch()');
