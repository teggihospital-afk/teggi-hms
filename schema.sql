-- =====================================================================
-- Teggi Hospital HMS — database setup for Supabase
-- Paste this whole file into Supabase > SQL Editor > New query > Run.
-- Safe to run again: it only creates what is missing and refreshes rules.
-- =====================================================================

-- ---------- Staff profiles and roles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text,
  role text not null default 'pending' check (role in ('admin','receptionist','nurse','labtech','pharmacist','pending')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Which features the receptionist role may use. Administrators always have everything.
create table if not exists public.role_perms (
  role text not null,
  feature text not null,
  allowed boolean not null default false,
  primary key (role, feature)
);

insert into public.role_perms(role, feature, allowed) values
  ('receptionist','opd',true),
  ('receptionist','consult',false),
  ('receptionist','ipd',true),
  ('receptionist','clinical',false),
  ('receptionist','lab',true),
  ('receptionist','vaccines',true),
  ('receptionist','pharmacy',true),
  ('receptionist','billing',true),
  ('receptionist','bill_cancel',false),
  ('receptionist','reports',false),
  ('receptionist','frontdesk',true),
  ('receptionist','referrals',true),
  ('receptionist','nursing',false),
  ('nurse','opd',false),('nurse','consult',false),('nurse','ipd',true),('nurse','clinical',false),('nurse','nursing',true),
  ('nurse','lab',true),('nurse','vaccines',true),('nurse','pharmacy',false),('nurse','billing',false),('nurse','bill_cancel',false),
  ('nurse','reports',false),('nurse','frontdesk',false),('nurse','referrals',false)
on conflict (role, feature) do nothing;

-- ---------- Helper functions (run with owner rights, read-only) ----------
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select case when p.active then p.role else 'pending' end from public.profiles p where p.id = auth.uid()
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() = 'admin', false)
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('admin','receptionist','nurse','labtech','pharmacist'), false)
$$;

create or replace function public.has_perm(f text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.role_perms rp
    where rp.role = public.my_role() and rp.feature = f and rp.allowed
  )
$$;

-- New sign-ups: the very first account becomes administrator, everyone after waits for approval.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, email, name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
          case when exists (select 1 from public.profiles) then 'pending' else 'admin' end)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Hospital records ----------
-- Every record table has the same shape: a text id, the record as JSON, and who/when.
do $$
declare t text;
begin
  foreach t in array array['patients','visits','admissions','labs','bills','stock','fu','calls','refs','referrals','replies','vax','svcs','settings']
  loop
    execute format('create table if not exists public.%I (
      id text primary key,
      doc jsonb not null default ''{}''::jsonb,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now(),
      updated_by uuid default auth.uid()
    )', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create index if not exists %I on public.%I ((doc->>''upd''))', t||'_upd_idx', t);
    execute format('create index if not exists %I on public.%I ((doc->>''pid''))', t||'_pid_idx', t);
  end loop;
end $$;

-- Stamp who changed what
create or replace function public.stamp() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;

-- Activity log (administrator can read it)
create table if not exists public.audit (
  id bigserial primary key,
  at timestamptz not null default now(),
  user_id uuid,
  tbl text,
  row_id text,
  action text,
  summary text
);
alter table public.audit enable row level security;

create or replace function public.log_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit(user_id, tbl, row_id, action, summary)
  values (auth.uid(), tg_table_name, coalesce(new.id, old.id), lower(tg_op),
          left(coalesce((case when tg_op='DELETE' then old.doc else new.doc end)->>'name',
                        (case when tg_op='DELETE' then old.doc else new.doc end)->>'no',
                        (case when tg_op='DELETE' then old.doc else new.doc end)->>'test',
                        (case when tg_op='DELETE' then old.doc else new.doc end)->>'type',''), 80));
  return coalesce(new, old);
end $$;

-- Field-level guards the screen alone cannot enforce
create or replace function public.guard_fields() returns trigger
language plpgsql security definer set search_path = public as $$
declare k text; o jsonb := case when tg_op='UPDATE' then old.doc else '{}'::jsonb end;
begin
  if public.is_admin() then return new; end if;
  if tg_op = 'INSERT' and tg_table_name <> 'bills' then return new; end if;
  if tg_table_name = 'visits' and not public.has_perm('consult') then
    foreach k in array array['exam','dx','dx2','rx','advice','adviceKn','advsel','review','outc','tests'] loop
      if (new.doc->k) is distinct from (o->k) then
        raise exception 'Your role cannot write consultation notes.';
      end if;
    end loop;
  end if;
  if tg_table_name = 'admissions' and not public.has_perm('clinical') then
    foreach k in array array['fdx','fdx2','course','cond','rx','advice','adviceKn','advsel','dwt','orders','consent','sum','notes','meds','pres','inv','refnote','out','outc','procs','tx','proc','fuwith','otime','fdx2','assess','fplan'] loop
      if (new.doc->k) is distinct from (o->k) then
        raise exception 'Only doctors can write notes, medicine orders or discharge summaries.';
      end if;
    end loop;
    if not public.has_perm('nursing') then
      foreach k in array array['chart','given','nnotes'] loop
        if (new.doc->k) is distinct from (o->k) then
          raise exception 'Your role cannot write ward charts.';
        end if;
      end loop;
    end if;
  end if;
  if tg_table_name = 'bills' and not public.has_perm('bill_cancel') then
    if coalesce(nullif(new.doc->>'disc','')::numeric,0) > 0 and (new.doc->'disc') is distinct from (o->'disc') then
      raise exception 'Your role cannot give discounts.';
    end if;
    if coalesce(new.doc->>'void','') <> '' and (new.doc->'void') is distinct from (o->'void') then
      raise exception 'Your role cannot cancel bills.';
    end if;
  end if;
  if tg_table_name = 'labs' and not public.has_perm('lab_verify')
     and coalesce((select (doc->>'labVerify')::boolean from public.settings where id='main'), true) then
    if coalesce(new.doc->>'st','') = 'reported'
       and (coalesce(o->>'st','') <> 'reported' or (new.doc->'res') is distinct from (o->'res')) then
      raise exception 'A doctor must verify this lab report.';
    end if;
  end if;
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['patients','visits','admissions','labs','bills','stock','fu','calls','refs','referrals','replies','vax','svcs','settings']
  loop
    execute format('drop trigger if exists stamp_%1$s on public.%1$I', t);
    execute format('create trigger stamp_%1$s before insert or update on public.%1$I for each row execute function public.stamp()', t);
    execute format('drop trigger if exists audit_%1$s on public.%1$I', t);
    execute format('create trigger audit_%1$s after insert or update or delete on public.%1$I for each row execute function public.log_change()', t);
  end loop;
  foreach t in array array['visits','admissions','bills'] loop
    execute format('drop trigger if exists guard_%1$s on public.%1$I', t);
    execute format('create trigger guard_%1$s before insert or update on public.%1$I for each row execute function public.guard_fields()', t);
  end loop;
end $$;

-- ---------- Row level security: who can see and change what ----------
-- Feature that controls each table ('' = any approved staff member)
do $$
declare r record;
begin
  for r in select * from (values
    ('patients',''),('visits','opd'),('admissions','ipd'),('labs','lab'),('bills','billing'),
    ('stock','pharmacy'),('fu','frontdesk'),('calls','frontdesk'),('refs','referrals'),('referrals','referrals'),
    ('vax','vaccines'),('svcs','billing')) as x(t, f)
  loop
    execute format('drop policy if exists sel on public.%I', r.t);
    execute format('drop policy if exists ins on public.%I', r.t);
    execute format('drop policy if exists upd on public.%I', r.t);
    execute format('drop policy if exists del on public.%I', r.t);
    if r.f = '' then
      execute format('create policy sel on public.%I for select to authenticated using (public.is_staff())', r.t);
      execute format('create policy ins on public.%I for insert to authenticated with check (public.is_staff())', r.t);
      execute format('create policy upd on public.%I for update to authenticated using (public.is_staff()) with check (public.is_staff())', r.t);
    else
      -- Read: anyone with the feature. Dashboards read a few other tables too, so reading is also allowed
      -- for approved staff on front-desk tables; writing always needs the feature.
      execute format('create policy sel on public.%I for select to authenticated using (public.is_staff())', r.t);
      execute format('create policy ins on public.%I for insert to authenticated with check (public.has_perm(%L))', r.t, r.f);
      execute format('create policy upd on public.%I for update to authenticated using (public.has_perm(%L)) with check (public.has_perm(%L))', r.t, r.f, r.f);
    end if;
    execute format('create policy del on public.%I for delete to authenticated using (public.is_admin())', r.t);
  end loop;
end $$;

-- Bills: the money reports feature controls reading the full bill book; billing staff read bills
-- they need through the app. Admission and lab rows also need writes from billing (marking items billed).
drop policy if exists upd_billing on public.labs;
create policy upd_billing on public.labs for update to authenticated using (public.has_perm('billing')) with check (public.has_perm('billing'));
drop policy if exists upd_billing on public.vax;
create policy upd_billing on public.vax for update to authenticated using (public.has_perm('billing')) with check (public.has_perm('billing'));
drop policy if exists upd_pharm on public.stock;
create policy upd_pharm on public.stock for update to authenticated using (public.has_perm('pharmacy') or public.has_perm('billing')) with check (public.has_perm('pharmacy') or public.has_perm('billing'));
drop policy if exists del_svcs on public.svcs;
create policy del_svcs on public.svcs for delete to authenticated using (public.has_perm('billing'));
-- Follow-ups are also created from OPD, admissions and vaccines
drop policy if exists ins_fu_clin on public.fu;
create policy ins_fu_clin on public.fu for insert to authenticated with check (public.has_perm('opd') or public.has_perm('ipd') or public.has_perm('vaccines'));
drop policy if exists upd_fu_clin on public.fu;
create policy upd_fu_clin on public.fu for update to authenticated using (public.has_perm('opd') or public.has_perm('vaccines')) with check (public.has_perm('opd') or public.has_perm('vaccines'));
-- Referrals are created from OPD tokens and admissions
drop policy if exists ins_ref_clin on public.referrals;
create policy ins_ref_clin on public.referrals for insert to authenticated with check (public.has_perm('opd') or public.has_perm('ipd'));
drop policy if exists ins_refs_clin on public.refs;
create policy ins_refs_clin on public.refs for insert to authenticated with check (public.has_perm('opd') or public.has_perm('ipd'));

-- Approved replies and settings: everyone reads, only the administrator changes
drop policy if exists sel on public.replies; drop policy if exists wr on public.replies;
create policy sel on public.replies for select to authenticated using (public.is_staff());
create policy wr on public.replies for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists sel on public.settings; drop policy if exists wr on public.settings;
create policy sel on public.settings for select to authenticated using (public.is_staff());
create policy wr on public.settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Profiles: you read your own; the administrator reads and changes everyone (not their own role)
alter table public.profiles enable row level security;
drop policy if exists sel on public.profiles; drop policy if exists upd on public.profiles;
create policy sel on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy upd on public.profiles for update to authenticated using (public.is_admin() and id <> auth.uid()) with check (public.is_admin());

alter table public.role_perms enable row level security;
drop policy if exists sel on public.role_perms; drop policy if exists wr on public.role_perms;
create policy sel on public.role_perms for select to authenticated using (true);
create policy wr on public.role_perms for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists sel on public.audit;
create policy sel on public.audit for select to authenticated using (public.is_admin());

-- ---------- Live updates between devices ----------
do $$
declare t text;
begin
  foreach t in array array['patients','visits','admissions','labs','bills','stock','fu','calls','refs','referrals','replies','vax','svcs','settings','role_perms']
  loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

-- ---------- Table access for signed-in staff (rules above decide what each person may do) ----------
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ---------- Sign-in and sign-out records for the activity log ----------
create or replace function public.log_event(kind text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or kind not in ('login','logout','timeout') then return; end if;
  insert into public.audit(user_id, tbl, row_id, action, summary) values (auth.uid(), 'auth', '', kind, '');
end $$;
revoke all on function public.log_event(text) from public, anon;
grant execute on function public.log_event(text) to authenticated;

-- ---------- Patient photos, insurance cards and ID images (private storage) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('patient-files', 'patient-files', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
drop policy if exists "pf read" on storage.objects;
drop policy if exists "pf add" on storage.objects;
drop policy if exists "pf change" on storage.objects;
drop policy if exists "pf delete" on storage.objects;
create policy "pf read" on storage.objects for select to authenticated using (bucket_id = 'patient-files' and public.is_staff());
create policy "pf add" on storage.objects for insert to authenticated with check (bucket_id = 'patient-files' and public.is_staff());
create policy "pf change" on storage.objects for update to authenticated using (bucket_id = 'patient-files' and public.is_staff());
create policy "pf delete" on storage.objects for delete to authenticated using (bucket_id = 'patient-files' and public.is_admin());
-- Ward orders: pharmacy indents, and services added by nurses
create table if not exists public.indents (
  id text primary key,
  doc jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
alter table public.indents enable row level security;
create index if not exists indents_upd_idx on public.indents ((doc->>'upd'));
create index if not exists indents_pid_idx on public.indents ((doc->>'pid'));
drop trigger if exists stamp_indents on public.indents;
create trigger stamp_indents before insert or update on public.indents for each row execute function public.stamp();
drop trigger if exists audit_indents on public.indents;
create trigger audit_indents after insert or update or delete on public.indents for each row execute function public.log_change();
drop policy if exists sel on public.indents;
create policy sel on public.indents for select to authenticated using (public.is_staff());
drop policy if exists ins on public.indents;
create policy ins on public.indents for insert to authenticated with check (public.has_perm('nursing') or public.has_perm('clinical') or public.has_perm('ipd'));
drop policy if exists upd on public.indents;
create policy upd on public.indents for update to authenticated using (public.has_perm('pharmacy') or public.has_perm('nursing') or public.has_perm('clinical')) with check (public.has_perm('pharmacy') or public.has_perm('nursing') or public.has_perm('clinical'));
drop policy if exists del on public.indents;
create policy del on public.indents for delete to authenticated using (public.is_admin());
grant select, insert, update, delete on public.indents to authenticated;
do $$ begin alter publication supabase_realtime add table public.indents; exception when others then null; end $$;
drop policy if exists ins_svcs_ward on public.svcs;
create policy ins_svcs_ward on public.svcs for insert to authenticated with check (public.has_perm('nursing') or public.has_perm('clinical') or public.has_perm('ipd'));
drop policy if exists ins_labs_ward on public.labs;
create policy ins_labs_ward on public.labs for insert to authenticated with check (public.has_perm('nursing') or public.has_perm('clinical'));

insert into public.role_perms(role, feature, allowed) values
  ('receptionist','lab_verify',false),('nurse','lab_verify',false),
  ('labtech','opd',false),('labtech','consult',false),('labtech','ipd',false),('labtech','clinical',false),('labtech','nursing',false),('labtech','lab',true),('labtech','lab_verify',false),
  ('labtech','vaccines',false),('labtech','pharmacy',false),('labtech','billing',false),('labtech','bill_cancel',false),('labtech','reports',false),('labtech','frontdesk',false),('labtech','referrals',false),
  ('pharmacist','opd',false),('pharmacist','consult',false),('pharmacist','ipd',false),('pharmacist','clinical',false),('pharmacist','nursing',false),('pharmacist','lab',false),('pharmacist','lab_verify',false),
  ('pharmacist','vaccines',false),('pharmacist','pharmacy',true),('pharmacist','billing',false),('pharmacist','bill_cancel',false),('pharmacist','reports',false),('pharmacist','frontdesk',false),('pharmacist','referrals',false)
on conflict (role, feature) do nothing;
-- pharmacy staff may write pharmacy bills only
drop policy if exists ins_bills_pharm on public.bills;
create policy ins_bills_pharm on public.bills for insert to authenticated with check (public.has_perm('pharmacy') and doc->>'kind' = 'pharmacy');
drop policy if exists upd_bills_pharm on public.bills;
create policy upd_bills_pharm on public.bills for update to authenticated using (public.has_perm('pharmacy') and doc->>'kind' = 'pharmacy') with check (public.has_perm('pharmacy') and doc->>'kind' = 'pharmacy');
drop trigger if exists guard_labs on public.labs;
create trigger guard_labs before insert or update on public.labs for each row execute function public.guard_fields();

-- Pharmacy: distributors, purchase invoices and returns, OPD prescriptions handled at the counter
create table if not exists public.dists (
  id text primary key,
  doc jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
alter table public.dists enable row level security;
create index if not exists dists_upd_idx on public.dists ((doc->>'upd'));

drop trigger if exists stamp_dists on public.dists;
create trigger stamp_dists before insert or update on public.dists for each row execute function public.stamp();
drop trigger if exists audit_dists on public.dists;
create trigger audit_dists after insert or update or delete on public.dists for each row execute function public.log_change();
drop policy if exists sel on public.dists;
create policy sel on public.dists for select to authenticated using (public.has_perm('pharmacy'));
drop policy if exists ins on public.dists;
create policy ins on public.dists for insert to authenticated with check (public.has_perm('pharmacy'));
drop policy if exists upd on public.dists;
create policy upd on public.dists for update to authenticated using (public.has_perm('pharmacy')) with check (public.has_perm('pharmacy'));
drop policy if exists del on public.dists;
create policy del on public.dists for delete to authenticated using (public.is_admin());
grant select, insert, update, delete on public.dists to authenticated;
do $$ begin alter publication supabase_realtime add table public.dists; exception when others then null; end $$;

create table if not exists public.purchases (
  id text primary key,
  doc jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
alter table public.purchases enable row level security;
create index if not exists purchases_upd_idx on public.purchases ((doc->>'upd'));
create index if not exists purchases_due_idx on public.purchases ((doc->>'due'));
drop trigger if exists stamp_purchases on public.purchases;
create trigger stamp_purchases before insert or update on public.purchases for each row execute function public.stamp();
drop trigger if exists audit_purchases on public.purchases;
create trigger audit_purchases after insert or update or delete on public.purchases for each row execute function public.log_change();
drop policy if exists sel on public.purchases;
create policy sel on public.purchases for select to authenticated using (public.has_perm('pharmacy'));
drop policy if exists ins on public.purchases;
create policy ins on public.purchases for insert to authenticated with check (public.has_perm('pharmacy'));
drop policy if exists upd on public.purchases;
create policy upd on public.purchases for update to authenticated using (public.has_perm('pharmacy')) with check (public.has_perm('pharmacy'));
drop policy if exists del on public.purchases;
create policy del on public.purchases for delete to authenticated using (public.is_admin());
grant select, insert, update, delete on public.purchases to authenticated;
do $$ begin alter publication supabase_realtime add table public.purchases; exception when others then null; end $$;

create table if not exists public.disp (
  id text primary key,
  doc jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
alter table public.disp enable row level security;
create index if not exists disp_upd_idx on public.disp ((doc->>'upd'));

drop trigger if exists stamp_disp on public.disp;
create trigger stamp_disp before insert or update on public.disp for each row execute function public.stamp();
drop trigger if exists audit_disp on public.disp;
create trigger audit_disp after insert or update or delete on public.disp for each row execute function public.log_change();
drop policy if exists sel on public.disp;
create policy sel on public.disp for select to authenticated using (public.is_staff());
drop policy if exists ins on public.disp;
create policy ins on public.disp for insert to authenticated with check (public.has_perm('pharmacy'));
drop policy if exists upd on public.disp;
create policy upd on public.disp for update to authenticated using (public.has_perm('pharmacy')) with check (public.has_perm('pharmacy'));
drop policy if exists del on public.disp;
create policy del on public.disp for delete to authenticated using (public.is_admin());
grant select, insert, update, delete on public.disp to authenticated;
do $$ begin alter publication supabase_realtime add table public.disp; exception when others then null; end $$;
