-- =====================================================================
-- Automatic WhatsApp reminders through the Meta WhatsApp Cloud API.
--  * Follow-ups due tomorrow and vaccines due in 3 days: every day at 10:00 IST
--  * Referring doctor: admitted / discharged notices, sent the moment the admission or discharge is saved
--    (between 10 PM and 8 AM they are held and sent at 8 AM)
-- Only patients whose parent agreed (Registration: WhatsApp reminders = Yes,
-- Share with referring doctor = Yes) get messages.
-- The access token and phone number ID are kept in Supabase Vault as
-- 'wa_token' and 'wa_phone_id' (added by the administrator, never in the app).
-- Nothing is sent until the administrator switches "Automatic sending" on.
-- Safe to run again.
-- =====================================================================
create extension if not exists pg_net;
create extension if not exists pg_cron;

create table if not exists public.wa_log (
  id bigserial primary key,
  key text unique not null,            -- stops the same reminder going twice
  kind text not null,                  -- followup | vaccine | ref_adm | ref_dis | test
  pid text, ref_id text,
  to_phone text not null,
  template text not null,
  params jsonb not null default '[]',
  status text not null default 'queued', -- queued | not connected | sending | sent | failed | skipped
  req_id bigint, msg_id text, error text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists wa_log_created_idx on public.wa_log (created_at desc);
alter table public.wa_log enable row level security;
drop policy if exists sel on public.wa_log;
create policy sel on public.wa_log for select to authenticated using (public.is_admin());
grant select on public.wa_log to authenticated;

create or replace function public.wa_phone(t text) returns text
language sql immutable as $$
  select case
    when length(regexp_replace(coalesce(t,''),'\D','','g')) = 10 then '91' || regexp_replace(t,'\D','','g')
    when length(regexp_replace(coalesce(t,''),'\D','','g')) = 12 and regexp_replace(t,'\D','','g') like '91%' then regexp_replace(t,'\D','','g')
  end
$$;

create or replace function public.wa_today() returns date
language sql stable as $$ select (now() at time zone 'Asia/Kolkata')::date $$;

create or replace function public.wa_fdate(d date) returns text
language sql immutable as $$ select trim(to_char(d, 'Dy, FMDD Mon')) $$;

create or replace function public.wa_cfg(k text, dflt text) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select doc->>k from public.settings where id = 'main'), dflt)
$$;

-- default vaccine schedule (same as the app's), used when Settings has none
create or replace function public.wa_schedule() returns table(n text, d int)
language sql stable security definer set search_path = public as $$
  with s as (select doc->'vaccines' v from public.settings where id = 'main')
  select x->>'n', (x->>'d')::int from s, jsonb_array_elements(s.v) x
  where jsonb_typeof(s.v) = 'array' and jsonb_array_length(s.v) > 0
  union all
  select v.n, v.d from (values
   ('BCG',0),('OPV-0',0),('Hep B-1',0),
   ('DTP-1',42),('IPV-1',42),('Hib-1',42),('Hep B-2',42),('Rotavirus-1',42),('PCV-1',42),
   ('DTP-2',70),('IPV-2',70),('Hib-2',70),('Hep B-3',70),('Rotavirus-2',70),('PCV-2',70),
   ('DTP-3',98),('IPV-3',98),('Hib-3',98),('Hep B-4',98),('Rotavirus-3',98),('PCV-3',98),
   ('Influenza-1',183),('Influenza-2',213),('Typhoid conjugate',274),('MMR-1',274),
   ('Hep A-1',365),('MMR-2',456),('Varicella-1',456),('PCV booster',456),
   ('DTP booster-1',487),('IPV booster',487),('Hib booster',487),
   ('Hep A-2',548),('Varicella-2',548),('DTP booster-2',1461),('MMR-3',1461),('Tdap',3652),('HPV-1',3287)
  ) v(n,d)
  where not exists (select 1 from s where jsonb_typeof(s.v) = 'array' and jsonb_array_length(s.v) > 0)
$$;

-- ---------- build the day's messages ----------
create or replace function public.wa_build(p_daily boolean) returns int
language plpgsql security definer set search_path = public as $$
declare t date := public.wa_today(); n int := 0; c int;
begin
  if p_daily then
    -- follow-up visits due tomorrow
    insert into public.wa_log(key, kind, pid, to_phone, template, params)
    select 'fu:' || f.id || ':' || (f.doc->>'due'), 'followup', p.id, public.wa_phone(p.doc->>'phone'),
           public.wa_cfg('waTplFu','followup_reminder'),
           jsonb_build_array(coalesce(nullif(p.doc->>'name',''),'your child'), public.wa_fdate((f.doc->>'due')::date))
    from public.fu f join public.patients p on p.id = f.doc->>'pid'
    where f.doc->>'due' = (t + 1)::text
      and coalesce(f.doc->>'st','') not in ('Came','Cancelled')
      and coalesce(f.doc->>'type','') <> 'Vaccine'
      and coalesce(p.doc->>'cWA','') = 'Yes'
      and public.wa_phone(p.doc->>'phone') is not null
    on conflict (key) do nothing;
    get diagnostics c = row_count; n := n + c;

    -- vaccines due in 3 days (one message per child, all vaccines of that day)
    insert into public.wa_log(key, kind, pid, to_phone, template, params)
    select 'vax:' || p.id || ':' || (t + 3), 'vaccine', p.id, public.wa_phone(p.doc->>'phone'),
           public.wa_cfg('waTplVax','vaccine_reminder'),
           jsonb_build_array(coalesce(nullif(p.doc->>'name',''),'your child'), public.wa_fdate(t + 3), string_agg(s.n, ', ' order by s.n))
    from public.patients p cross join public.wa_schedule() s
    where coalesce(p.doc->>'dob','') ~ '^\d{4}-\d{2}-\d{2}$'
      and (p.doc->>'dob')::date + s.d = t + 3
      and coalesce(p.doc->>'cWA','') = 'Yes'
      and public.wa_phone(p.doc->>'phone') is not null
      and not exists (select 1 from public.vax v where v.doc->>'pid' = p.id and v.doc->>'n' = s.n)
    group by p.id, p.doc
    on conflict (key) do nothing;
    get diagnostics c = row_count; n := n + c;
  end if;

  -- referring doctor: admitted
  insert into public.wa_log(key, kind, pid, ref_id, to_phone, template, params)
  select 'refadm:' || r.id, 'ref_adm', p.id, r.id, public.wa_phone(d.doc->>'phone'),
         public.wa_cfg('waTplRefAdm','referral_admitted'),
         jsonb_build_array(regexp_replace(coalesce(d.doc->>'name',''),'^(dr\.?\s*)','','i'), coalesce(nullif(p.doc->>'name',''),'your patient'), public.wa_fdate((a.doc->>'date')::date))
  from public.referrals r
  join public.patients p on p.id = r.doc->>'pid'
  join public.refs d on d.id = r.doc->>'ref'
  join lateral (
    select x.* from public.admissions x
    where (nullif(r.doc->>'aid','') is not null and x.id = r.doc->>'aid')
       or (nullif(r.doc->>'aid','') is null and x.doc->>'pid' = r.doc->>'pid'
           and x.doc->>'date' between r.doc->>'date' and ((r.doc->>'date')::date + 30)::text)
    order by x.doc->>'date' limit 1) a on true
  where coalesce(r.doc->>'adm','') <> 'sent'
    and coalesce(p.doc->>'cRef','') = 'Yes'
    and public.wa_phone(d.doc->>'phone') is not null
    and (a.doc->>'date')::date >= t - 2
  on conflict (key) do nothing;
  get diagnostics c = row_count; n := n + c;

  -- referring doctor: discharged
  insert into public.wa_log(key, kind, pid, ref_id, to_phone, template, params)
  select 'refdis:' || r.id, 'ref_dis', p.id, r.id, public.wa_phone(d.doc->>'phone'),
         public.wa_cfg('waTplRefDis','referral_discharged'),
         jsonb_build_array(regexp_replace(coalesce(d.doc->>'name',''),'^(dr\.?\s*)','','i'), coalesce(nullif(p.doc->>'name',''),'your patient'), public.wa_fdate((a.doc->>'out')::date))
  from public.referrals r
  join public.patients p on p.id = r.doc->>'pid'
  join public.refs d on d.id = r.doc->>'ref'
  join lateral (
    select x.* from public.admissions x
    where (nullif(r.doc->>'aid','') is not null and x.id = r.doc->>'aid')
       or (nullif(r.doc->>'aid','') is null and x.doc->>'pid' = r.doc->>'pid'
           and x.doc->>'date' between r.doc->>'date' and ((r.doc->>'date')::date + 30)::text)
    order by x.doc->>'date' limit 1) a on true
  where coalesce(r.doc->>'dis','') <> 'sent'
    and coalesce(a.doc->>'out','') ~ '^\d{4}-\d{2}-\d{2}$'
    and (a.doc->>'out')::date >= t - 2
    and coalesce(p.doc->>'cRef','') = 'Yes'
    and public.wa_phone(d.doc->>'phone') is not null
  on conflict (key) do nothing;
  get diagnostics c = row_count; n := n + c;
  return n;
end $$;

-- ---------- send through the Cloud API ----------
create or replace function public.wa_send() returns int
language plpgsql security definer set search_path = public as $$
declare tok text; phid text; ver text := public.wa_cfg('waApi','v26.0'); lang text := public.wa_cfg('waLang','en');
  r record; rid bigint; n int := 0; body jsonb;
  quiet boolean := (now() at time zone 'Asia/Kolkata')::time >= time '22:00' or (now() at time zone 'Asia/Kolkata')::time < time '08:00';
begin
  select decrypted_secret into tok from vault.decrypted_secrets where name = 'wa_token';
  select decrypted_secret into phid from vault.decrypted_secrets where name = 'wa_phone_id';
  -- stale reminders are never sent late
  update public.wa_log set status = 'skipped', error = 'Too old to send'
   where status in ('queued','not connected','held')
     and ((kind in ('followup','vaccine') and (created_at at time zone 'Asia/Kolkata')::date < public.wa_today())
          or created_at < now() - interval '2 days');
  if tok is null or phid is null or public.wa_cfg('waAuto','false') <> 'true' then
    update public.wa_log set status = 'not connected' where status in ('queued','held');
    return 0;
  end if;
  -- referring doctors are not messaged between 10 PM and 8 AM: held, then sent at 8 AM
  if quiet then
    update public.wa_log set status = 'held', error = 'Night: goes at 8 AM' where status in ('queued','not connected') and kind like 'ref%';
  end if;
  for r in select * from public.wa_log where status in ('queued','not connected','held') and not (quiet and kind like 'ref%') order by id limit 200 loop
    body := jsonb_build_object('messaging_product','whatsapp','to',r.to_phone,'type','template',
      'template', jsonb_build_object('name', r.template,
        'language', jsonb_build_object('code', case when r.kind like 'ref%' then 'en' else lang end),
        'components', jsonb_build_array(jsonb_build_object('type','body','parameters',
           (select coalesce(jsonb_agg(jsonb_build_object('type','text','text',v)),'[]'::jsonb) from jsonb_array_elements_text(r.params) v)))));
    if r.kind = 'test' then
      body := jsonb_build_object('messaging_product','whatsapp','to',r.to_phone,'type','template',
        'template', jsonb_build_object('name', r.template, 'language', jsonb_build_object('code','en_US')));
    end if;
    select net.http_post(
      url := 'https://graph.facebook.com/' || ver || '/' || phid || '/messages',
      headers := jsonb_build_object('Authorization','Bearer ' || tok, 'Content-Type','application/json'),
      body := body) into rid;
    update public.wa_log set status = 'sending', req_id = rid, error = null where id = r.id;
    n := n + 1;
  end loop;
  return n;
end $$;

-- ---------- read Meta's answers ----------
create or replace function public.wa_check() returns int
language plpgsql security definer set search_path = public as $$
declare r record; resp record; n int := 0;
begin
  for r in select * from public.wa_log where status = 'sending' and req_id is not null loop
    select status_code, content, error_msg into resp from net._http_response where id = r.req_id;
    if not found then
      if r.created_at < now() - interval '6 hours' then
        update public.wa_log set status = 'failed', error = 'No answer from WhatsApp' where id = r.id;
      end if;
      continue;
    end if;
    if resp.status_code between 200 and 299 then
      update public.wa_log set status = 'sent', sent_at = now(),
        msg_id = (resp.content::jsonb)->'messages'->0->>'id' where id = r.id;
      if r.kind = 'ref_adm' then update public.referrals set doc = doc || '{"adm":"sent","admBy":"auto"}'::jsonb where id = r.ref_id; end if;
      if r.kind = 'ref_dis' then update public.referrals set doc = doc || '{"dis":"sent","disBy":"auto"}'::jsonb where id = r.ref_id; end if;
    else
      update public.wa_log set status = 'failed',
        error = left(coalesce((resp.content::jsonb)->'error'->>'message', resp.error_msg, 'HTTP ' || resp.status_code), 300)
      where id = r.id;
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;

-- ---------- for the administrator's page ----------
create or replace function public.wa_status() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Only the administrator can see this.'; end if;
  return jsonb_build_object(
    'token', exists(select 1 from vault.decrypted_secrets where name = 'wa_token' and coalesce(decrypted_secret,'') <> ''),
    'phone', exists(select 1 from vault.decrypted_secrets where name = 'wa_phone_id' and coalesce(decrypted_secret,'') <> ''),
    'auto', public.wa_cfg('waAuto','false') = 'true',
    'lang', public.wa_cfg('waLang','en'),
    'jobs', (select count(*) from cron.job where jobname like 'wa-%'));
end $$;

create or replace function public.wa_run_now() returns jsonb
language plpgsql security definer set search_path = public as $$
declare b int; s int;
begin
  if not public.is_admin() then raise exception 'Only the administrator can do this.'; end if;
  b := public.wa_build(true); s := public.wa_send();
  return jsonb_build_object('queued', b, 'sending', s);
end $$;

create or replace function public.wa_test(p_phone text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare ph text := public.wa_phone(p_phone);
begin
  if not public.is_admin() then raise exception 'Only the administrator can do this.'; end if;
  if ph is null then raise exception 'Enter a 10-digit mobile number.'; end if;
  insert into public.wa_log(key, kind, to_phone, template, params)
  values ('test:' || ph || ':' || extract(epoch from now())::bigint, 'test', ph, 'hello_world', '[]');
  return jsonb_build_object('sending', public.wa_send());
end $$;

revoke all on function public.wa_status() from public, anon;
revoke all on function public.wa_run_now() from public, anon;
revoke all on function public.wa_test(text) from public, anon;
revoke all on function public.wa_build(boolean) from public, anon, authenticated;
revoke all on function public.wa_send() from public, anon, authenticated;
revoke all on function public.wa_check() from public, anon, authenticated;
grant execute on function public.wa_status() to authenticated;
grant execute on function public.wa_run_now() to authenticated;
grant execute on function public.wa_test(text) to authenticated;

-- ---------- schedule (times are UTC; IST = UTC + 5:30) ----------
do $$ begin perform cron.unschedule(jobname) from cron.job where jobname in ('wa-daily','wa-ref','wa-check','wa-morning'); end $$;
select cron.schedule('wa-morning', '30 2 * * *',     $$select public.wa_build(false); select public.wa_send();$$);  -- 8:00 AM IST: sends the night's held doctor messages

select cron.schedule('wa-daily', '30 4 * * *',       $$select public.wa_build(true); select public.wa_send();$$);   -- 10:00 AM IST
select cron.schedule('wa-ref',   '*/30 * * * *',     $$select public.wa_build(false); select public.wa_send();$$);  -- back-up check every 30 min
select cron.schedule('wa-check', '*/5 * * * *',      $$select public.wa_check();$$);

-- ---------- referring doctor: send at once when an admission, discharge or referral is saved ----------
create or replace function public.wa_kick() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    if public.wa_build(false) > 0 then perform public.wa_send(); end if;
  exception when others then
    null;  -- never block saving an admission because of WhatsApp
  end;
  return null;
end $$;
revoke all on function public.wa_kick() from public, anon, authenticated;
drop trigger if exists wa_kick on public.admissions;
create trigger wa_kick after insert or update on public.admissions for each statement execute function public.wa_kick();
drop trigger if exists wa_kick on public.referrals;
create trigger wa_kick after insert on public.referrals for each statement execute function public.wa_kick();
