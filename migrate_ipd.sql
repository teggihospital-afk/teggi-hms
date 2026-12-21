-- Module 4 (IPD): nurse role, nursing permission, ward field guards
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('admin','receptionist','nurse','pending'));

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('admin','receptionist','nurse'), false)
$$;

insert into public.role_perms(role, feature, allowed) values
  ('receptionist','nursing',false),
  ('nurse','opd',false),('nurse','consult',false),('nurse','ipd',true),('nurse','clinical',false),('nurse','nursing',true),
  ('nurse','lab',true),('nurse','vaccines',true),('nurse','pharmacy',false),('nurse','billing',false),('nurse','bill_cancel',false),
  ('nurse','reports',false),('nurse','frontdesk',false),('nurse','referrals',false)
on conflict (role, feature) do nothing;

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
  return new;
end $$;
