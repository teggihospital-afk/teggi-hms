-- =====================================================================
-- Duty roster: staff can use the system only during their duty.
-- Day 9 am - 8 pm, Night 8 pm - 9 am, with 30 minutes' grace each side.
-- Also: every change keeps the record as it was before and after.
-- Safe to run again.
-- =====================================================================
alter table public.profiles add column if not exists duty_mode text not null default 'free';
alter table public.profiles add column if not exists duty_until timestamptz;
do $$ begin
  alter table public.profiles add constraint profiles_duty_mode_chk check (duty_mode in ('free','day','roster'));
exception when duplicate_object then null; end $$;

create table if not exists public.duty (
  user_id uuid not null references public.profiles(id) on delete cascade,
  d date not null,
  shift text not null check (shift in ('day','night','off')),
  primary key (user_id, d)
);
alter table public.duty enable row level security;
drop policy if exists sel on public.duty; drop policy if exists ins on public.duty; drop policy if exists upd on public.duty; drop policy if exists del on public.duty;
create policy sel on public.duty for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy ins on public.duty for insert to authenticated with check (public.is_admin());
create policy upd on public.duty for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy del on public.duty for delete to authenticated using (public.is_admin());
grant select, insert, update, delete on public.duty to authenticated;

-- The shift on a date: that day's roster entry, or the last one before it (the roster carries on if not renewed).
create or replace function public.shift_for(p_uid uuid, p_d date) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select shift from public.duty where user_id = p_uid and d <= p_d order by d desc limit 1), 'none')
$$;

create or replace function public.duty_ok(p_uid uuid) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare m text; u timestamptz; t timestamp := now() at time zone 'Asia/Kolkata'; tm time := (now() at time zone 'Asia/Kolkata')::time;
  s0 text; s1 text;
begin
  select duty_mode, duty_until into m, u from public.profiles where id = p_uid;
  if m is null or m = 'free' then return true; end if;
  if u is not null and now() < u then return true; end if;               -- extra duty allowed by the administrator
  if m = 'day' then return tm between time '08:30' and time '20:30'; end if;
  s0 := public.shift_for(p_uid, t::date);
  s1 := public.shift_for(p_uid, t::date - 1);
  if s0 = 'none' then return true; end if;                                 -- not put on the roster yet
  if s0 = 'day' and tm between time '08:30' and time '20:30' then return true; end if;
  if s0 = 'night' and tm >= time '19:30' then return true; end if;
  if s1 = 'night' and tm <= time '09:30' then return true; end if;
  return false;
end $$;

-- Off duty = no access at all (the database treats them like an unapproved account). Administrators are never limited.
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select case when p.active and (p.role = 'admin' or public.duty_ok(p.id)) then p.role else 'pending' end
  from public.profiles p where p.id = auth.uid()
$$;

create or replace function public.my_duty() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'ok', p.role = 'admin' or public.duty_ok(p.id),
    'mode', p.duty_mode,
    'until', p.duty_until,
    'today', public.shift_for(p.id, (now() at time zone 'Asia/Kolkata')::date),
    'yday', public.shift_for(p.id, (now() at time zone 'Asia/Kolkata')::date - 1),
    'now', to_char(now() at time zone 'Asia/Kolkata', 'YYYY-MM-DD"T"HH24:MI'))
  from public.profiles p where p.id = auth.uid()
$$;
revoke all on function public.my_duty() from public, anon;
grant execute on function public.my_duty() to authenticated;

-- ---------- Before-and-after history on every change ----------
alter table public.audit add column if not exists old_doc jsonb;
alter table public.audit add column if not exists new_doc jsonb;

create or replace function public.log_change() returns trigger
language plpgsql security definer set search_path = public as $$
declare o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old)->'doc' end;
        n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new)->'doc' end;
begin
  if tg_op = 'UPDATE' and o is not distinct from n then return new; end if;
  insert into public.audit(user_id, tbl, row_id, action, summary, old_doc, new_doc)
  values (auth.uid(), tg_table_name, coalesce(to_jsonb(new)->>'id', to_jsonb(old)->>'id'), lower(tg_op),
          left(coalesce(coalesce(n,o)->>'name', coalesce(n,o)->>'no', coalesce(n,o)->>'test', coalesce(n,o)->>'type', coalesce(n,o)->>'dname', ''), 80),
          o, n);
  return coalesce(new, old);
end $$;
create index if not exists audit_at_idx on public.audit (at desc);
create index if not exists audit_row_idx on public.audit (tbl, row_id);
