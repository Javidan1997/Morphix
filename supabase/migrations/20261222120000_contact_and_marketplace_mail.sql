-- Emails the studio about contact form and marketplace page leads too.
-- Run after 20261222000000_homepage_mail.sql, as project owner. Safe to repeat.
-- These forms allow an empty brief, so nothing here may reject a lead: a row
-- that cannot be emailed is still saved and still shows in the admin.
begin;

do $$ begin
  if to_regclass('studio_mail.outbox') is null then
    raise exception 'Run 20261222000000_homepage_mail.sql first. Nothing was changed.';
  end if;
end $$;

create or replace function studio_mail.enqueue_optional() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Limit email, not leads: 4 per address and 30 in total every 10 minutes.
  if (select count(*) from studio_mail.outbox
      where created_at>now()-interval '10 minutes')<30
    and (select count(*) from studio_mail.outbox q
      join public.configuro_inquiries i on i.id=q.inquiry_id
      where q.created_at>now()-interval '10 minutes'
        and lower(i.email)=lower(new.email))<4 then
    insert into studio_mail.outbox(inquiry_id) values(new.id);
  end if;
  return new;
exception when others then
  raise warning 'Lead % saved without an email alert: %', new.id, sqlerrm;
  return new;
end;
$$;
revoke all on function studio_mail.enqueue_optional() from public, anon, authenticated;

drop trigger if exists studio_other_lead on public.configuro_inquiries;
create trigger studio_other_lead after insert on public.configuro_inquiries
for each row when (new.source in (
  'contact-wizard','upwork-landing-page','freelancer-landing-page',
  'fiverr-landing-page','toptal-landing-page','shopify-landing-page'))
execute function studio_mail.enqueue_optional();

-- Same worker as before. New: the form's name, and the extra contact details.
create or replace function studio_mail.dispatch() returns void
language plpgsql security invoker set search_path = '' as $$
declare
  api_key text;
  item record;
  form text;
  message jsonb;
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
      raise warning 'Lead notifications pending. Configure configuro_resend_key in Vault.';
    end if;
    return;
  end if;
  for item in
    select q.inquiry_id,q.attempts,i.source,i.email,i.full_name,i.company,i.website,
        i.product_name,i.budget,i.timeline,i.brief,coalesce(i.metadata,'{}'::jsonb) as metadata
      from studio_mail.outbox q join public.configuro_inquiries i on i.id=q.inquiry_id
      where q.accepted_at is null and q.attempts<6 and q.next_try<=now()
      order by q.next_try limit 2 for update of q skip locked
  loop
    form:=case item.source
      when 'home-form' then 'Website brief'
      when 'contact-wizard' then 'Contact form'
      else initcap(split_part(item.source,'-',1))||' page' end;
    message:=jsonb_build_object(
      'from','Configuro Studio <leads@configuro.studio>',
      'to',jsonb_build_array('hello@configuro.studio'),
      'subject','[Configuro lead] '||form||' #'||left(item.inquiry_id::text,8),
      'text',concat_ws(chr(10),
        'Reference: '||item.inquiry_id,
        'Form: '||form,
        'Name: '||item.full_name,
        'Email: '||item.email,
        'Company: '||nullif(item.company,''),
        'Website: '||nullif(item.website,''),
        'Product: '||nullif(item.product_name,''),
        'Budget: '||nullif(item.budget,''),
        'Timeline: '||nullif(item.timeline,''),
        'Service: '||nullif(left(item.metadata->>'projectType',100),''),
        'Stage: '||nullif(left(item.metadata->>'productStage',100),''),
        'Goals: '||nullif(left(item.metadata->>'goals',500),'[]'),
        'Deliverables: '||nullif(left(item.metadata->>'deliverables',500),'[]'),
        'Platforms: '||nullif(left(item.metadata->>'platforms',500),'[]'),
        'Language: '||left(coalesce(item.metadata->>'language',''),8),
        'Campaign: '||left(coalesce(item.metadata->>'attribution','{}'),1000),
        '',coalesce(nullif(btrim(left(item.brief,20000)),''),'(No message)')));
    -- Reply-To only when the address is safe to use as a header.
    if item.email ~ '^[^@[:space:]<>,;]+@[^@[:space:]<>,;]+[.][^@[:space:]<>,;]+$'
      and length(item.email)<=254 and item.email !~ '[[:cntrl:]]' then
      message:=message||jsonb_build_object('reply_to',item.email);
    end if;
    select net.http_post(
      url:='https://api.resend.com/emails',
      headers:=jsonb_build_object(
        'Authorization','Bearer '||api_key,
        'Content-Type','application/json',
        'Idempotency-Key','home/'||item.inquiry_id),
      body:=message,timeout_milliseconds:=10000
    ) into req;
    update studio_mail.outbox set request_id=req,attempts=attempts+1,
      next_try=now()+interval '2 minutes' * power(2,item.attempts)
      where inquiry_id=item.inquiry_id;
  end loop;
end;
$$;
revoke all on function studio_mail.dispatch() from public,anon,authenticated;

commit;
