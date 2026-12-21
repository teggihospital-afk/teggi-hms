-- Lab and pharmacy staff roles, report verification
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('admin','receptionist','nurse','labtech','pharmacist','pending'));
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('admin','receptionist','nurse','labtech','pharmacist'), false)
$$;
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
drop trigger if exists guard_labs on public.labs;
create trigger guard_labs before insert or update on public.labs for each row execute function public.guard_fields();
