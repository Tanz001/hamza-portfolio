-- =============================================================================
-- Run this once in Supabase → SQL Editor after hamza-portfolio.sql.
-- It lets the teacher create student logins, set or reset passwords, and
-- lets students open PDFs the teacher uploads onto a module.
-- =============================================================================

create or replace function public.teacher_save_student_login(
  p_student_id text,
  p_email text,
  p_password text,
  p_name text,
  p_active boolean
)
returns void
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
declare
  existing_id uuid;
  next_email text := lower(trim(p_email));
begin
  if not public.is_teacher() then
    raise exception 'Only the teacher can change student logins';
  end if;
  if next_email is null or next_email = '' or position('@' in next_email) = 0 then
    raise exception 'Enter a valid student email';
  end if;

  select user_id into existing_id from public.students where id = p_student_id;
  if existing_id is null then
    select id into existing_id from auth.users where email = next_email;
  end if;

  if existing_id is null then
    if coalesce(trim(p_password), '') = '' then
      raise exception 'A new student needs a password';
    end if;
    existing_id := gen_random_uuid();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      existing_id,
      'authenticated',
      'authenticated',
      next_email,
      crypt(p_password, gen_salt('bf')),
      now(),
      jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email')),
      jsonb_build_object('role', 'student', 'full_name', coalesce(p_name, ''), 'student_id', p_student_id),
      now(),
      now(),
      '',
      '',
      '',
      ''
    );
    insert into auth.identities (
      id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
    ) values (
      existing_id,
      existing_id,
      jsonb_build_object('sub', existing_id::text, 'email', next_email),
      'email',
      existing_id::text,
      now(),
      now(),
      now()
    );
  else
    update auth.users
      set email = next_email,
          encrypted_password = case
            when coalesce(trim(p_password), '') = '' then encrypted_password
            else crypt(p_password, gen_salt('bf'))
          end,
          raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object(
            'role', 'student',
            'full_name', coalesce(p_name, ''),
            'student_id', p_student_id
          ),
          updated_at = now()
      where id = existing_id;

    update auth.identities
      set identity_data = coalesce(identity_data, '{}'::jsonb) || jsonb_build_object('email', next_email, 'sub', existing_id::text),
          updated_at = now()
      where user_id = existing_id and provider = 'email';
  end if;

  insert into public.profiles (id, role, student_id, full_name, email, active)
  values (existing_id, 'student', p_student_id, coalesce(p_name, ''), next_email, coalesce(p_active, true))
  on conflict (id) do update
    set role = 'student',
        student_id = excluded.student_id,
        full_name = excluded.full_name,
        email = excluded.email,
        active = excluded.active;

  update public.students
    set user_id = existing_id,
        email = next_email,
        name = coalesce(nullif(trim(p_name), ''), name),
        active = coalesce(p_active, active)
    where id = p_student_id;
end;
$$;

create or replace function public.teacher_remove_student_login(p_student_id text)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  existing_id uuid;
begin
  if not public.is_teacher() then
    raise exception 'Only the teacher can remove a student login';
  end if;
  select user_id into existing_id from public.students where id = p_student_id;
  if existing_id is not null then
    delete from auth.users where id = existing_id;
  end if;
end;
$$;

revoke all on function public.teacher_save_student_login(text, text, text, text, boolean) from public;
revoke all on function public.teacher_remove_student_login(text) from public;
grant execute on function public.teacher_save_student_login(text, text, text, text, boolean) to authenticated;
grant execute on function public.teacher_remove_student_login(text) to authenticated;

create or replace function public.student_save_own_access_code(p_code text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  sid text := public.current_student_id();
begin
  if sid is null then
    raise exception 'Only a signed-in student can save their own password';
  end if;
  if coalesce(trim(p_code), '') = '' then
    raise exception 'Enter a password';
  end if;
  insert into public.student_access (student_id, access_code, updated_at)
  values (sid, p_code, now())
  on conflict (student_id) do update
    set access_code = excluded.access_code,
        updated_at = now();
end;
$$;

revoke all on function public.student_save_own_access_code(text) from public;
grant execute on function public.student_save_own_access_code(text) to authenticated;

drop policy if exists portal_files_select on public.portal_files;
create policy portal_files_select on public.portal_files
for select to authenticated
using (
  public.is_teacher()
  or group_key like 'tests:%'
  or group_key like 'notes:%'
  or group_key like 'homework:%'
  or group_key like 'module:%'
  or group_key like ('submission:' || public.current_student_id() || ':%')
  or group_key like ('marked:' || public.current_student_id() || ':%')
);

drop policy if exists portal_storage_read on storage.objects;
create policy portal_storage_read on storage.objects
for select to authenticated
using (
  bucket_id = 'portal-files'
  and (
    public.is_teacher()
    or name like 'tests/%'
    or name like 'notes/%'
    or name like 'homework/%'
    or name like 'module/%'
    or name like ('submission/' || public.current_student_id() || '/%')
    or name like ('marked/' || public.current_student_id() || '/%')
  )
);
