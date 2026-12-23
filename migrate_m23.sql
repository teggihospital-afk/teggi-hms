-- Bed board status (bedst) and TPA / scheme claims (claims). Safe to run again.
do $$
declare t text; f text;
begin
  for t, f in select * from (values ('bedst','ipd'),('claims','billing')) x(t,f) loop
    execute format('create table if not exists public.%I (id text primary key, doc jsonb not null default ''{}''::jsonb,
      created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid default auth.uid())', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create index if not exists %I on public.%I ((doc->>''upd''))', t||'_upd_idx', t);
    execute format('create index if not exists %I on public.%I ((doc->>''pid''))', t||'_pid_idx', t);
    execute format('drop trigger if exists stamp_%1$s on public.%1$I', t);
    execute format('create trigger stamp_%1$s before insert or update on public.%1$I for each row execute function public.stamp()', t);
    execute format('drop trigger if exists audit_%1$s on public.%1$I', t);
    execute format('create trigger audit_%1$s after insert or update or delete on public.%1$I for each row execute function public.log_change()', t);
    execute format('drop policy if exists sel on public.%I', t);
    execute format('drop policy if exists ins on public.%I', t);
    execute format('drop policy if exists upd on public.%I', t);
    execute format('drop policy if exists del on public.%I', t);
    execute format('create policy sel on public.%I for select to authenticated using (public.is_staff())', t);
    if t = 'bedst' then
      execute format('create policy ins on public.%I for insert to authenticated with check (public.has_perm(''ipd'') or public.has_perm(''nursing''))', t);
      execute format('create policy upd on public.%I for update to authenticated using (public.has_perm(''ipd'') or public.has_perm(''nursing'')) with check (public.has_perm(''ipd'') or public.has_perm(''nursing''))', t);
    else
      execute format('create policy ins on public.%I for insert to authenticated with check (public.has_perm(%L))', t, f);
      execute format('create policy upd on public.%I for update to authenticated using (public.has_perm(%L)) with check (public.has_perm(%L))', t, f, f);
    end if;
    execute format('create policy del on public.%I for delete to authenticated using (public.is_admin())', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    begin execute format('alter publication supabase_realtime add table public.%I', t); exception when others then null; end;
  end loop;
end $$;
select tablename, (select count(*) from pg_policies p where p.tablename = t.tablename) as rules from pg_tables t where schemaname='public' and tablename in ('bedst','claims');
