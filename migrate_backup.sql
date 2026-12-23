-- Automatic daily backup: a full copy of every table, kept inside the database. Safe to run again.
create table if not exists public.backups (
  id bigserial primary key,
  day date not null unique,
  created_at timestamptz not null default now(),
  size_bytes bigint, nrows int, kind text default 'auto',
  data jsonb not null
);
alter table public.backups enable row level security;
drop policy if exists sel on public.backups;
revoke all on public.backups from anon, authenticated;

create or replace function public.backup_run(p_kind text default 'auto') returns jsonb
language plpgsql security definer set search_path = public as $$
declare t text; d jsonb := '{}'::jsonb; part jsonb; n int := 0; c int;
  tl text[] := array['patients','visits','admissions','labs','bills','stock','fu','calls','refs','referrals','replies','vax','svcs','settings',
                     'indents','dists','purchases','disp','bedst','claims','role_perms','profiles','duty','wa_log'];
  dy date := (now() at time zone 'Asia/Kolkata')::date;
begin
  foreach t in array tl loop
    if to_regclass('public.'||t) is null then continue; end if;
    execute format('select coalesce(jsonb_agg(to_jsonb(x)), ''[]''::jsonb), count(*) from public.%I x', t) into part, c;
    d := d || jsonb_build_object(t, part); n := n + c;
  end loop;
  d := jsonb_build_object('app','Teggi HMS','made', now(), 'tables', d);
  insert into public.backups(day, size_bytes, nrows, kind, data) values (dy, octet_length(d::text), n, p_kind, d)
  on conflict (day) do update set created_at = now(), size_bytes = excluded.size_bytes, nrows = excluded.nrows, kind = excluded.kind, data = excluded.data;
  -- keep the last 30 days, and the 1st of each month for a year
  delete from public.backups where day < dy - 30 and not (extract(day from day) = 1 and day >= dy - 366);
  return jsonb_build_object('day', dy, 'rows', n, 'bytes', octet_length(d::text));
end $$;

create or replace function public.backup_list() returns table(day date, created_at timestamptz, size_bytes bigint, nrows int, kind text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Only the administrator can see backups.'; end if;
  return query select b.day, b.created_at, b.size_bytes, b.nrows, b.kind from public.backups b order by b.day desc;
end $$;

create or replace function public.backup_get(p_day date) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Only the administrator can download backups.'; end if;
  return (select data from public.backups where day = p_day);
end $$;

create or replace function public.backup_now() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Only the administrator can do this.'; end if;
  return public.backup_run('manual');
end $$;

revoke all on function public.backup_run(text) from public, anon, authenticated;
revoke all on function public.backup_list() from public, anon;
revoke all on function public.backup_get(date) from public, anon;
revoke all on function public.backup_now() from public, anon;
grant execute on function public.backup_list() to authenticated;
grant execute on function public.backup_get(date) to authenticated;
grant execute on function public.backup_now() to authenticated;

do $$ begin perform cron.unschedule(jobname) from cron.job where jobname = 'hms-backup'; end $$;
select cron.schedule('hms-backup', '0 21 * * *', $$select public.backup_run('auto');$$);  -- 2:30 AM IST every night
select public.backup_run('auto') as first_backup;
