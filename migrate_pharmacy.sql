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
