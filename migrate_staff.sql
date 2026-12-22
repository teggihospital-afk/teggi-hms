-- =====================================================================
-- Staff accounts by username. The administrator adds each staff member;
-- the username is first.last name and the password is their phone number.
-- Safe to run again.
-- =====================================================================
alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists phone text;
create unique index if not exists profiles_username_key on public.profiles (lower(username));

create or replace function public.admin_create_staff(p_name text, p_username text, p_phone text, p_role text)
returns uuid
language plpgsql security definer set search_path = public, auth, extensions as $$
declare uid uuid := gen_random_uuid(); em text; un text := lower(trim(p_username)); ph text := regexp_replace(coalesce(p_phone,''), '\D', '', 'g');
begin
  if not public.is_admin() then raise exception 'Only the administrator can add staff.'; end if;
  if un !~ '^[a-z][a-z0-9]*(\.[a-z0-9]+)*$' then raise exception 'Username can only have letters, numbers and dots, like ravi.patil'; end if;
  if length(ph) <> 10 then raise exception 'Phone number must be 10 digits.'; end if;
  if p_role not in ('admin','receptionist','nurse','labtech','pharmacist') then raise exception 'Choose a role.'; end if;
  if exists (select 1 from public.profiles where lower(username) = un) then raise exception 'Username % is already taken. Add a middle initial or number.', un; end if;
  em := un || '@staff.sihospitalhms.in';
  if exists (select 1 from auth.users where email = em) then raise exception 'Username % is already taken.', un; end if;

  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current, reauthentication_token)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', em,
    crypt(ph, gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('name', trim(p_name)), now(), now(),
    '', '', '', '', '', '');

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text,
    jsonb_build_object('sub', uid::text, 'email', em, 'email_verified', true), 'email', now(), now(), now());

  -- the sign-up trigger made a waiting profile; fill it in
  update public.profiles set name = trim(p_name), username = un, phone = ph, role = p_role, active = true where id = uid;
  return uid;
end $$;

-- Change a staff member's phone number, which is also their password.
create or replace function public.admin_set_staff_phone(p_id uuid, p_phone text)
returns void
language plpgsql security definer set search_path = public, auth, extensions as $$
declare ph text := regexp_replace(coalesce(p_phone,''), '\D', '', 'g');
begin
  if not public.is_admin() then raise exception 'Only the administrator can change this.'; end if;
  if p_id = auth.uid() then raise exception 'Change your own password from your own account.'; end if;
  if length(ph) <> 10 then raise exception 'Phone number must be 10 digits.'; end if;
  if not exists (select 1 from public.profiles where id = p_id and username is not null) then raise exception 'Only username accounts use the phone number as password.'; end if;
  update auth.users set encrypted_password = crypt(ph, gen_salt('bf')), updated_at = now() where id = p_id;
  update public.profiles set phone = ph where id = p_id;
end $$;

revoke all on function public.admin_create_staff(text,text,text,text) from public, anon;
revoke all on function public.admin_set_staff_phone(uuid,text) from public, anon;
grant execute on function public.admin_create_staff(text,text,text,text) to authenticated;
grant execute on function public.admin_set_staff_phone(uuid,text) to authenticated;
