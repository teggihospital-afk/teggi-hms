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
