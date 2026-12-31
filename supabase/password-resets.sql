-- Run this once in Supabase → SQL Editor if portal-logins.sql was already applied.
-- It lets a signed-in student keep the admin copy of their password in sync
-- after they change it from the student portal.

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
