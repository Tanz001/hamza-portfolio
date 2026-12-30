-- =============================================================================
-- Hamza Qaiser Mathematics — complete Supabase setup
-- Run this whole file once in: Supabase Dashboard → SQL Editor → New query → Run
--
-- What this creates:
--   tables, indexes, triggers, helper functions, RLS policies,
--   storage bucket + policies, and starter classroom data.
--
-- Demo logins after this script (change these passwords after first sign-in):
--   Teacher:  admin@hamza.local     / Admin123!
--   Student:  student@demo.hamza    / demo123
--   Student:  omar@demo.hamza       / omar123
--   Student:  emily@demo.hamza      / emily123
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- Helpers
-- -----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('teacher', 'student')),
  student_id text,
  full_name text not null default '',
  email text not null default '',
  phone text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'teacher'
      and active = true
  );
$$;

create or replace function public.current_student_id()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select student_id
  from public.profiles
  where id = auth.uid()
    and role = 'student'
    and active = true
  limit 1;
$$;

create or replace function public.is_assigned(target_student_ids text[])
returns boolean
language sql
stable
as $$
  select
    public.is_teacher()
    or coalesce(array_length(target_student_ids, 1), 0) = 0
    or public.current_student_id() = any (target_student_ids);
$$;

-- -----------------------------------------------------------------------------
-- Core tables
-- -----------------------------------------------------------------------------

create table if not exists public.students (
  id text primary key,
  user_id uuid unique references auth.users (id) on delete set null,
  name text not null,
  email text not null unique,
  phone text not null default '',
  course text not null default '',
  year text not null default '',
  active boolean not null default true,
  pace text not null default '',
  parent_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  drop constraint if exists profiles_student_id_fkey;
alter table public.profiles
  add constraint profiles_student_id_fkey
  foreign key (student_id) references public.students (id) on delete set null;

create table if not exists public.student_access (
  student_id text primary key references public.students (id) on delete cascade,
  access_code text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.portal_settings (
  id smallint primary key default 1 check (id = 1),
  announcement text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.modules (
  id text primary key,
  title text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id text primary key,
  module_id text not null references public.modules (id) on delete cascade,
  title text not null,
  sort_order integer not null default 0
);

create table if not exists public.module_pdfs (
  id uuid primary key default gen_random_uuid(),
  module_id text not null references public.modules (id) on delete cascade,
  title text not null,
  detail text not null default '',
  file text not null,
  sort_order integer not null default 0
);

create table if not exists public.lesson_progress (
  student_id text not null references public.students (id) on delete cascade,
  lesson_id text not null references public.lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (student_id, lesson_id)
);

create table if not exists public.weekly_classes (
  id text primary key,
  day smallint not null check (day between 0 and 6),
  time text not null,
  minutes integer not null default 60,
  title text not null,
  short text not null default '',
  link text not null default '',
  student_ids text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.library_groups (
  id text primary key,
  kind text not null check (kind in ('tests', 'notes')),
  title text not null,
  intro text not null default '',
  sort_order integer not null default 0
);

create table if not exists public.library_items (
  id uuid primary key default gen_random_uuid(),
  group_id text not null references public.library_groups (id) on delete cascade,
  title text not null,
  detail text not null default '',
  file text not null,
  sort_order integer not null default 0
);

create table if not exists public.homework (
  id text primary key,
  title text not null,
  due date,
  instructions text not null default '',
  out_of integer not null default 20,
  worksheet text,
  student_ids text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.homework_states (
  student_id text not null references public.students (id) on delete cascade,
  homework_id text not null references public.homework (id) on delete cascade,
  status text not null default 'due' check (status in ('due', 'submitted', 'marked')),
  note text not null default '',
  feedback text not null default '',
  score numeric,
  submitted_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (student_id, homework_id)
);

create table if not exists public.quiz_questions (
  id text primary key,
  prompt text not null,
  options text[] not null,
  answer integer not null,
  hint text not null default '',
  sort_order integer not null default 0
);

create table if not exists public.quiz_attempts (
  student_id text primary key references public.students (id) on delete cascade,
  score integer not null,
  total integer not null,
  answers jsonb not null default '{}'::jsonb,
  taken_at timestamptz not null default now()
);

create table if not exists public.recordings (
  id text primary key,
  title text not null,
  topic text not null default '',
  length text not null default '',
  link text not null default '',
  sort_order integer not null default 0
);

create table if not exists public.attendance (
  id text primary key,
  student_id text not null references public.students (id) on delete cascade,
  class_date date not null,
  topic text not null,
  status text not null check (status in ('Present', 'Late', 'Absent'))
);

create table if not exists public.test_scores (
  id text primary key,
  student_id text not null references public.students (id) on delete cascade,
  label text not null,
  score numeric not null,
  out_of numeric not null default 20
);

create table if not exists public.messages (
  id text primary key,
  student_id text not null references public.students (id) on delete cascade,
  sender text not null check (sender in ('student', 'teacher')),
  body text not null,
  sent_at timestamptz not null default now(),
  read boolean not null default false
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  curriculum text not null,
  preferred_day text not null,
  preferred_slot text not null,
  time_zone text not null,
  notes text not null default '',
  plan text not null default '',
  status text not null default 'new' check (status in ('new', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.site_content (
  id smallint primary key default 1 check (id = 1),
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.portal_files (
  id uuid primary key default gen_random_uuid(),
  group_key text not null,
  title text not null,
  note text not null default '',
  original_name text not null,
  storage_path text not null unique,
  mime text not null default '',
  size_bytes integer not null default 0,
  uploaded_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Indexes and updated_at triggers
-- -----------------------------------------------------------------------------

create index if not exists lessons_module_id_idx on public.lessons (module_id);
create index if not exists module_pdfs_module_id_idx on public.module_pdfs (module_id);
create index if not exists homework_states_homework_id_idx on public.homework_states (homework_id);
create index if not exists attendance_student_id_idx on public.attendance (student_id);
create index if not exists test_scores_student_id_idx on public.test_scores (student_id);
create index if not exists messages_student_id_idx on public.messages (student_id, sent_at);
create index if not exists bookings_created_at_idx on public.bookings (created_at desc);
create index if not exists portal_files_group_key_idx on public.portal_files (group_key);
create index if not exists weekly_classes_student_ids_idx on public.weekly_classes using gin (student_ids);
create index if not exists homework_student_ids_idx on public.homework using gin (student_ids);

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
for each row execute procedure public.set_updated_at();

drop trigger if exists students_updated_at on public.students;
create trigger students_updated_at before update on public.students
for each row execute procedure public.set_updated_at();

drop trigger if exists modules_updated_at on public.modules;
create trigger modules_updated_at before update on public.modules
for each row execute procedure public.set_updated_at();

drop trigger if exists weekly_classes_updated_at on public.weekly_classes;
create trigger weekly_classes_updated_at before update on public.weekly_classes
for each row execute procedure public.set_updated_at();

drop trigger if exists homework_updated_at on public.homework;
create trigger homework_updated_at before update on public.homework
for each row execute procedure public.set_updated_at();

drop trigger if exists homework_states_updated_at on public.homework_states;
create trigger homework_states_updated_at before update on public.homework_states
for each row execute procedure public.set_updated_at();

drop trigger if exists portal_settings_updated_at on public.portal_settings;
create trigger portal_settings_updated_at before update on public.portal_settings
for each row execute procedure public.set_updated_at();

drop trigger if exists site_content_updated_at on public.site_content;
create trigger site_content_updated_at before update on public.site_content
for each row execute procedure public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Auth profile trigger
-- -----------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  next_role text := coalesce(new.raw_user_meta_data ->> 'role', 'student');
  next_student_id text := new.raw_user_meta_data ->> 'student_id';
begin
  insert into public.profiles (id, role, student_id, full_name, email, phone, active)
  values (
    new.id,
    case when next_role = 'teacher' then 'teacher' else 'student' end,
    next_student_id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    true
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = excluded.full_name,
        role = excluded.role,
        student_id = excluded.student_id;

  if next_student_id is not null then
    update public.students
      set user_id = new.id,
          email = coalesce(new.email, email)
      where id = next_student_id;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.student_access enable row level security;
alter table public.portal_settings enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.module_pdfs enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.weekly_classes enable row level security;
alter table public.library_groups enable row level security;
alter table public.library_items enable row level security;
alter table public.homework enable row level security;
alter table public.homework_states enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.recordings enable row level security;
alter table public.attendance enable row level security;
alter table public.test_scores enable row level security;
alter table public.messages enable row level security;
alter table public.bookings enable row level security;
alter table public.site_content enable row level security;
alter table public.portal_files enable row level security;

-- profiles
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
for select to authenticated
using (id = auth.uid() or public.is_teacher());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
for update to authenticated
using (id = auth.uid() or public.is_teacher())
with check (id = auth.uid() or public.is_teacher());

drop policy if exists profiles_teacher_write on public.profiles;
create policy profiles_teacher_write on public.profiles
for insert to authenticated
with check (public.is_teacher());

drop policy if exists profiles_teacher_delete on public.profiles;
create policy profiles_teacher_delete on public.profiles
for delete to authenticated
using (public.is_teacher());

-- students
drop policy if exists students_select on public.students;
create policy students_select on public.students
for select to authenticated
using (public.is_teacher() or id = public.current_student_id());

drop policy if exists students_teacher_write on public.students;
create policy students_teacher_write on public.students
for all to authenticated
using (public.is_teacher())
with check (public.is_teacher());

-- access codes: teacher only
drop policy if exists student_access_teacher on public.student_access;
create policy student_access_teacher on public.student_access
for all to authenticated
using (public.is_teacher())
with check (public.is_teacher());

-- classroom content students may read
drop policy if exists portal_settings_read on public.portal_settings;
create policy portal_settings_read on public.portal_settings
for select to authenticated
using (true);

drop policy if exists portal_settings_teacher on public.portal_settings;
create policy portal_settings_teacher on public.portal_settings
for all to authenticated
using (public.is_teacher())
with check (public.is_teacher());

drop policy if exists modules_read on public.modules;
create policy modules_read on public.modules
for select to authenticated using (true);
drop policy if exists modules_teacher on public.modules;
create policy modules_teacher on public.modules
for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists lessons_read on public.lessons;
create policy lessons_read on public.lessons
for select to authenticated using (true);
drop policy if exists lessons_teacher on public.lessons;
create policy lessons_teacher on public.lessons
for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists module_pdfs_read on public.module_pdfs;
create policy module_pdfs_read on public.module_pdfs
for select to authenticated using (true);
drop policy if exists module_pdfs_teacher on public.module_pdfs;
create policy module_pdfs_teacher on public.module_pdfs
for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists library_groups_read on public.library_groups;
create policy library_groups_read on public.library_groups
for select to authenticated using (true);
drop policy if exists library_groups_teacher on public.library_groups;
create policy library_groups_teacher on public.library_groups
for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists library_items_read on public.library_items;
create policy library_items_read on public.library_items
for select to authenticated using (true);
drop policy if exists library_items_teacher on public.library_items;
create policy library_items_teacher on public.library_items
for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists quiz_questions_read on public.quiz_questions;
create policy quiz_questions_read on public.quiz_questions
for select to authenticated using (true);
drop policy if exists quiz_questions_teacher on public.quiz_questions;
create policy quiz_questions_teacher on public.quiz_questions
for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists recordings_read on public.recordings;
create policy recordings_read on public.recordings
for select to authenticated using (true);
drop policy if exists recordings_teacher on public.recordings;
create policy recordings_teacher on public.recordings
for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

-- assigned classes and homework
drop policy if exists weekly_classes_read on public.weekly_classes;
create policy weekly_classes_read on public.weekly_classes
for select to authenticated
using (public.is_assigned(student_ids));
drop policy if exists weekly_classes_teacher on public.weekly_classes;
create policy weekly_classes_teacher on public.weekly_classes
for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists homework_read on public.homework;
create policy homework_read on public.homework
for select to authenticated
using (public.is_assigned(student_ids));
drop policy if exists homework_teacher on public.homework;
create policy homework_teacher on public.homework
for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

-- student-owned progress
drop policy if exists lesson_progress_select on public.lesson_progress;
create policy lesson_progress_select on public.lesson_progress
for select to authenticated
using (public.is_teacher() or student_id = public.current_student_id());
drop policy if exists lesson_progress_student_write on public.lesson_progress;
create policy lesson_progress_student_write on public.lesson_progress
for insert to authenticated
with check (student_id = public.current_student_id() or public.is_teacher());
drop policy if exists lesson_progress_student_delete on public.lesson_progress;
create policy lesson_progress_student_delete on public.lesson_progress
for delete to authenticated
using (student_id = public.current_student_id() or public.is_teacher());
drop policy if exists lesson_progress_teacher on public.lesson_progress;
create policy lesson_progress_teacher on public.lesson_progress
for update to authenticated
using (public.is_teacher())
with check (public.is_teacher());

drop policy if exists homework_states_select on public.homework_states;
create policy homework_states_select on public.homework_states
for select to authenticated
using (public.is_teacher() or student_id = public.current_student_id());
drop policy if exists homework_states_student_insert on public.homework_states;
create policy homework_states_student_insert on public.homework_states
for insert to authenticated
with check (
  public.is_teacher()
  or (
    student_id = public.current_student_id()
    and status in ('due', 'submitted')
  )
);
drop policy if exists homework_states_student_update on public.homework_states;
create policy homework_states_student_update on public.homework_states
for update to authenticated
using (public.is_teacher() or student_id = public.current_student_id())
with check (
  public.is_teacher()
  or (
    student_id = public.current_student_id()
    and status in ('due', 'submitted')
  )
);
drop policy if exists homework_states_teacher_delete on public.homework_states;
create policy homework_states_teacher_delete on public.homework_states
for delete to authenticated
using (public.is_teacher());

drop policy if exists quiz_attempts_select on public.quiz_attempts;
create policy quiz_attempts_select on public.quiz_attempts
for select to authenticated
using (public.is_teacher() or student_id = public.current_student_id());
drop policy if exists quiz_attempts_student_insert on public.quiz_attempts;
create policy quiz_attempts_student_insert on public.quiz_attempts
for insert to authenticated
with check (student_id = public.current_student_id() or public.is_teacher());
drop policy if exists quiz_attempts_teacher_write on public.quiz_attempts;
create policy quiz_attempts_teacher_write on public.quiz_attempts
for update to authenticated
using (public.is_teacher())
with check (public.is_teacher());
drop policy if exists quiz_attempts_teacher_delete on public.quiz_attempts;
create policy quiz_attempts_teacher_delete on public.quiz_attempts
for delete to authenticated
using (public.is_teacher());

drop policy if exists attendance_select on public.attendance;
create policy attendance_select on public.attendance
for select to authenticated
using (public.is_teacher() or student_id = public.current_student_id());
drop policy if exists attendance_teacher on public.attendance;
create policy attendance_teacher on public.attendance
for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists test_scores_select on public.test_scores;
create policy test_scores_select on public.test_scores
for select to authenticated
using (public.is_teacher() or student_id = public.current_student_id());
drop policy if exists test_scores_teacher on public.test_scores;
create policy test_scores_teacher on public.test_scores
for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists messages_select on public.messages;
create policy messages_select on public.messages
for select to authenticated
using (public.is_teacher() or student_id = public.current_student_id());
drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages
for insert to authenticated
with check (
  public.is_teacher()
  or (student_id = public.current_student_id() and sender = 'student')
);
drop policy if exists messages_update on public.messages;
create policy messages_update on public.messages
for update to authenticated
using (public.is_teacher() or student_id = public.current_student_id())
with check (public.is_teacher() or student_id = public.current_student_id());
drop policy if exists messages_teacher_delete on public.messages;
create policy messages_teacher_delete on public.messages
for delete to authenticated
using (public.is_teacher());

-- public website + bookings
drop policy if exists site_content_public_read on public.site_content;
create policy site_content_public_read on public.site_content
for select to anon, authenticated
using (true);
drop policy if exists site_content_teacher_write on public.site_content;
create policy site_content_teacher_write on public.site_content
for all to authenticated
using (public.is_teacher())
with check (public.is_teacher());

drop policy if exists bookings_public_insert on public.bookings;
create policy bookings_public_insert on public.bookings
for insert to anon, authenticated
with check (
  length(trim(name)) > 0
  and email like '%@%'
  and length(trim(curriculum)) > 0
);
drop policy if exists bookings_teacher_read on public.bookings;
create policy bookings_teacher_read on public.bookings
for select to authenticated
using (public.is_teacher());
drop policy if exists bookings_teacher_update on public.bookings;
create policy bookings_teacher_update on public.bookings
for update to authenticated
using (public.is_teacher())
with check (public.is_teacher());
drop policy if exists bookings_teacher_delete on public.bookings;
create policy bookings_teacher_delete on public.bookings
for delete to authenticated
using (public.is_teacher());

-- uploaded files
drop policy if exists portal_files_select on public.portal_files;
create policy portal_files_select on public.portal_files
for select to authenticated
using (
  public.is_teacher()
  or group_key like 'tests:%'
  or group_key like 'notes:%'
  or group_key like 'homework:%'
  or group_key like ('submission:' || public.current_student_id() || ':%')
  or group_key like ('marked:' || public.current_student_id() || ':%')
);
drop policy if exists portal_files_insert on public.portal_files;
create policy portal_files_insert on public.portal_files
for insert to authenticated
with check (
  public.is_teacher()
  or group_key like ('submission:' || public.current_student_id() || ':%')
);
drop policy if exists portal_files_update on public.portal_files;
create policy portal_files_update on public.portal_files
for update to authenticated
using (public.is_teacher())
with check (public.is_teacher());
drop policy if exists portal_files_delete on public.portal_files;
create policy portal_files_delete on public.portal_files
for delete to authenticated
using (
  public.is_teacher()
  or uploaded_by = auth.uid()
);

-- -----------------------------------------------------------------------------
-- Storage
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portal-files',
  'portal-files',
  false,
  20971520,
  array[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/heic',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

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
    or name like ('submission/' || public.current_student_id() || '/%')
    or name like ('marked/' || public.current_student_id() || '/%')
  )
);

drop policy if exists portal_storage_insert on storage.objects;
create policy portal_storage_insert on storage.objects
for insert to authenticated
with check (
  bucket_id = 'portal-files'
  and (
    public.is_teacher()
    or name like ('submission/' || public.current_student_id() || '/%')
  )
);

drop policy if exists portal_storage_update on storage.objects;
create policy portal_storage_update on storage.objects
for update to authenticated
using (bucket_id = 'portal-files' and public.is_teacher())
with check (bucket_id = 'portal-files' and public.is_teacher());

drop policy if exists portal_storage_delete on storage.objects;
create policy portal_storage_delete on storage.objects
for delete to authenticated
using (
  bucket_id = 'portal-files'
  and (
    public.is_teacher()
    or owner_id = auth.uid()::text
    or owner = auth.uid()
  )
);

-- -----------------------------------------------------------------------------
-- Grants
-- -----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert on public.bookings to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.is_teacher() to authenticated, anon;
grant execute on function public.current_student_id() to authenticated;
grant execute on function public.is_assigned(text[]) to authenticated;

-- -----------------------------------------------------------------------------
-- Starter classroom data
-- -----------------------------------------------------------------------------

insert into public.portal_settings (id, announcement)
values (1, '')
on conflict (id) do nothing;

insert into public.site_content (id, payload)
values (1, '{}'::jsonb)
on conflict (id) do nothing;

insert into public.modules (id, title, sort_order) values
  ('quad', 'Quadratics & Discriminant', 1),
  ('coord', 'Coordinate Geometry & Circles', 2),
  ('diff', 'Differentiation & Tangents', 3)
on conflict (id) do nothing;

insert into public.lessons (id, module_id, title, sort_order) values
  ('quad-1', 'quad', 'Completing the square', 1),
  ('quad-2', 'quad', 'Discriminant conditions', 2),
  ('quad-3', 'quad', 'Quadratic inequalities', 3),
  ('coord-1', 'coord', 'Equation of a circle', 1),
  ('coord-2', 'coord', 'Tangents and normals', 2),
  ('coord-3', 'coord', 'Intersection of line and circle', 3),
  ('diff-1', 'diff', 'First principles reminder', 1),
  ('diff-2', 'diff', 'Stationary points', 2),
  ('diff-3', 'diff', 'Optimisation problems', 3),
  ('diff-4', 'diff', 'Second derivative test', 4)
on conflict (id) do nothing;

insert into public.module_pdfs (module_id, title, detail, file, sort_order)
select * from (values
  ('quad', 'Smart notes', 'One-page summary', 'smart-notes-quadratics.pdf', 1),
  ('quad', 'Worked solutions', 'Annotated line by line', 'worked-solutions-quadratics.pdf', 2),
  ('quad', 'Topic test', '20 marks, 25 minutes', 'weekly-test-1-quadratics.pdf', 3),
  ('coord', 'Smart notes', 'One-page summary', 'smart-notes-coordinate-geometry.pdf', 1),
  ('coord', 'Worked solutions', 'Annotated line by line', 'worked-solutions-circles.pdf', 2),
  ('coord', 'Topic test', '20 marks, 25 minutes', 'weekly-test-2-circles.pdf', 3),
  ('diff', 'Smart notes', 'One-page summary', 'smart-notes-differentiation.pdf', 1),
  ('diff', 'Worked solutions', 'Annotated line by line', 'worked-solutions-differentiation.pdf', 2),
  ('diff', 'Topic test', '20 marks, 25 minutes', 'weekly-test-3-differentiation.pdf', 3)
) as seed(module_id, title, detail, file, sort_order)
where not exists (select 1 from public.module_pdfs);

insert into public.weekly_classes (id, day, time, minutes, title, short, link, student_ids) values
  ('tue', 2, '18:00', 60, 'Pure 1: new topic and guided examples', 'New topic', '', '{}'),
  ('thu', 4, '18:00', 60, 'Stationary Points & Second Derivative Test', 'Problem solving', '', '{}'),
  ('sat', 6, '16:30', 60, 'Circle Equations Past-Paper Clinic', 'Past papers', '', '{}')
on conflict (id) do nothing;

insert into public.library_groups (id, kind, title, intro, sort_order) values
  ('diagnostic', 'tests', 'Diagnostic tests', 'Start here. Pick the paper for your level, work without help and show every step. The result shows which topics to rebuild first, and your study plan is written from it.', 1),
  ('weekly', 'tests', 'Weekly tests', 'One short timed test at the end of each week. Each is marked out of 20, with marks for method as well as for the answer.', 2),
  ('worked', 'notes', 'Annotated worked solutions', 'The working an examiner wants to see on the left, and the reason for each line on the right. Common student traps are highlighted.', 1),
  ('smart', 'notes', 'Smart notes', 'A whole topic on one page: the formulas, what they mean and a checklist before you hand your work in.', 2)
on conflict (id) do nothing;

insert into public.library_items (group_id, title, detail, file, sort_order)
select * from (values
  ('diagnostic', 'Grades 4 to 6', 'Number, fractions and measures. 30 minutes', 'diagnostic-grades-4-6.pdf', 1),
  ('diagnostic', 'Grades 7 and 8', 'Ratio, percentages and first algebra. 35 minutes', 'diagnostic-grades-7-8.pdf', 2),
  ('diagnostic', 'GCSE and O-Level', 'Algebra, graphs, trigonometry, circles. 45 minutes', 'diagnostic-gcse-olevel.pdf', 3),
  ('diagnostic', 'AS Pure 1 and Digital SAT', 'Functions, quadratics, first calculus. 45 minutes', 'diagnostic-as-sat.pdf', 4),
  ('weekly', 'Weekly test 1: Quadratics', 'Factorising, completing the square, discriminant', 'weekly-test-1-quadratics.pdf', 1),
  ('weekly', 'Weekly test 2: Circles', 'Lines, distances, circles and tangents', 'weekly-test-2-circles.pdf', 2),
  ('weekly', 'Weekly test 3: Differentiation', 'Gradients, tangents and stationary points', 'weekly-test-3-differentiation.pdf', 3),
  ('weekly', 'Weekly test 4: Trigonometry', 'Exact values, identities and equations', 'weekly-test-4-trigonometry.pdf', 4),
  ('worked', 'Quadratics', 'Roots, turning points and equal roots', 'worked-solutions-quadratics.pdf', 1),
  ('worked', 'Circles', 'Centre and radius, tangents, intersections', 'worked-solutions-circles.pdf', 2),
  ('worked', 'Differentiation', 'Tangents, stationary points, optimisation', 'worked-solutions-differentiation.pdf', 3),
  ('worked', 'Trigonometric equations', 'Every solution in the interval', 'worked-solutions-trigonometry.pdf', 4),
  ('smart', 'Quadratics', 'Three methods and the discriminant', 'smart-notes-quadratics.pdf', 1),
  ('smart', 'Coordinate geometry', 'Lines and circles', 'smart-notes-coordinate-geometry.pdf', 2),
  ('smart', 'Differentiation', 'Rules, tangents and stationary points', 'smart-notes-differentiation.pdf', 3),
  ('smart', 'Trigonometry', 'Exact values, identities and CAST', 'smart-notes-trigonometry.pdf', 4)
) as seed(group_id, title, detail, file, sort_order)
where not exists (select 1 from public.library_items);

insert into public.homework (id, title, due, instructions, out_of, worksheet, student_ids) values
  ('hw-1', 'P1 Worksheet: Tangents to y = x² − 4x + 1', current_date + 4, 'Show the gradient before you write the line.', 20, 'homework-tangents.pdf', '{}'),
  ('hw-2', 'Annotated circle theorem set', current_date - 6, '', 10, null, array['aisha', 'omar'])
on conflict (id) do nothing;

insert into public.quiz_questions (id, prompt, options, answer, hint, sort_order) values
  ('q1', 'The discriminant of 2x² − 7x + 3 = 0 is', array['1', '25', '49', '−25'], 1, 'b² − 4ac = 49 − 24.', 1),
  ('q2', 'If y = x² − 6x + 11, the minimum point is', array['(3, 11)', '(3, 2)', '(−3, 2)', '(6, 11)'], 1, 'Complete the square: (x − 3)² + 2.', 2),
  ('q3', 'A method mark M1 is awarded for', array['The final answer only', 'A correct method step, even if later arithmetic slips', 'Neat handwriting', 'Using a calculator'], 1, 'M1 credits the method, A1 credits accuracy.', 3),
  ('q4', 'The gradient of the normal is', array['The same as the tangent', 'The negative reciprocal of the tangent gradient', 'Always 1', 'The reciprocal only'], 1, 'Normal gradient = −1 / tangent gradient.', 4),
  ('q5', 'For Digital SAT Module 2, Desmos is most useful when', array['You skip reading the question', 'A graph or intersection can confirm a solution quickly', 'The question asks for a proof', 'You want to avoid checking units'], 1, 'Use the graph as a check, then write the algebra if the item needs it.', 5)
on conflict (id) do nothing;

insert into public.recordings (id, title, topic, length, link, sort_order) values
  ('r1', 'Chain Rule Workshop', 'Pure 1', '52 min', '', 1),
  ('r2', 'M1 / A1 Method Marks on Quadratics', 'Exam technique', '41 min', '', 2),
  ('r3', 'Desmos Check for Circle Questions', 'Graphing', '28 min', '', 3)
on conflict (id) do nothing;

insert into public.students (id, name, email, phone, course, year, active, pace, parent_note) values
  ('aisha', 'Aisha Rahman', 'student@demo.hamza', '', 'Cambridge A-Level Mathematics 9709', 'AS, Pure 1', true, 'On track', 'Quadratics are secure. Circle equations are nearly complete. Differentiation still needs timed practice on stationary points before the next mock.'),
  ('omar', 'Omar Farooq', 'omar@demo.hamza', '', 'GCSE Mathematics Higher', 'Year 11', true, 'Needs support', ''),
  ('emily', 'Emily Carter', 'emily@demo.hamza', '', 'Digital SAT Math', 'Grade 11', true, 'Ahead', '')
on conflict (id) do nothing;

insert into public.student_access (student_id, access_code) values
  ('aisha', 'demo123'),
  ('omar', 'omar123'),
  ('emily', 'emily123')
on conflict (student_id) do nothing;

insert into public.lesson_progress (student_id, lesson_id)
select * from (values
  ('aisha', 'quad-1'), ('aisha', 'quad-2'), ('aisha', 'quad-3'), ('aisha', 'coord-1'), ('aisha', 'coord-2'), ('aisha', 'diff-1'), ('aisha', 'diff-2'),
  ('omar', 'quad-1'), ('omar', 'quad-2'), ('omar', 'coord-1'),
  ('emily', 'quad-1'), ('emily', 'quad-2'), ('emily', 'quad-3'), ('emily', 'coord-1'), ('emily', 'coord-2'), ('emily', 'coord-3'), ('emily', 'diff-1'), ('emily', 'diff-2'), ('emily', 'diff-3')
) as seed(student_id, lesson_id)
on conflict do nothing;

insert into public.attendance (id, student_id, class_date, topic, status) values
  ('aisha-a0', 'aisha', current_date - 18, 'Quadratics recap', 'Present'),
  ('aisha-a1', 'aisha', current_date - 14, 'Discriminant clinic', 'Present'),
  ('aisha-a2', 'aisha', current_date - 10, 'Circle equations', 'Present'),
  ('aisha-a3', 'aisha', current_date - 6, 'Tangents introduction', 'Present'),
  ('aisha-a4', 'aisha', current_date - 2, 'Differentiation basics', 'Present'),
  ('omar-a0', 'omar', current_date - 18, 'Quadratics recap', 'Present'),
  ('omar-a1', 'omar', current_date - 14, 'Discriminant clinic', 'Absent'),
  ('omar-a2', 'omar', current_date - 10, 'Circle equations', 'Present'),
  ('omar-a3', 'omar', current_date - 6, 'Tangents introduction', 'Late'),
  ('omar-a4', 'omar', current_date - 2, 'Differentiation basics', 'Absent'),
  ('emily-a0', 'emily', current_date - 10, 'Circle equations', 'Present'),
  ('emily-a1', 'emily', current_date - 6, 'Tangents introduction', 'Present'),
  ('emily-a2', 'emily', current_date - 2, 'Differentiation basics', 'Present')
on conflict (id) do nothing;

insert into public.test_scores (id, student_id, label, score, out_of) values
  ('aisha-t1', 'aisha', 'Week 1', 12, 20), ('aisha-t2', 'aisha', 'Week 2', 14, 20), ('aisha-t3', 'aisha', 'Week 3', 13, 20), ('aisha-t4', 'aisha', 'Week 4', 17, 20),
  ('omar-t1', 'omar', 'Week 1', 9, 20), ('omar-t2', 'omar', 'Week 2', 11, 20), ('omar-t3', 'omar', 'Week 3', 10, 20), ('omar-t4', 'omar', 'Week 4', 9, 20),
  ('emily-t1', 'emily', 'Week 1', 15, 20), ('emily-t2', 'emily', 'Week 2', 16, 20), ('emily-t3', 'emily', 'Week 3', 18, 20), ('emily-t4', 'emily', 'Week 4', 19, 20)
on conflict (id) do nothing;

insert into public.homework_states (student_id, homework_id, status, note, feedback, score, submitted_at) values
  ('aisha', 'hw-2', 'marked', '', 'Clear method on the circle equation. Recheck the constant term.', 8, now() - interval '5 days'),
  ('omar', 'hw-2', 'submitted', 'I was not sure about question 4.', '', null, now() - interval '20 hours')
on conflict (student_id, homework_id) do nothing;

insert into public.quiz_attempts (student_id, score, total, answers, taken_at) values
  ('omar', 2, 5, '{"q1":1,"q2":0,"q3":1,"q4":0,"q5":0}'::jsonb, now() - interval '70 hours'),
  ('emily', 5, 5, '{"q1":1,"q2":1,"q3":1,"q4":1,"q5":1}'::jsonb, now() - interval '50 hours')
on conflict (student_id) do nothing;

insert into public.messages (id, student_id, sender, body, sent_at, read) values
  ('aisha-m1', 'aisha', 'teacher', 'Welcome to the portal. Your class times are under Live Classes. Please attempt the tangent worksheet before our next lesson.', now() - interval '26 hours', true),
  ('omar-m1', 'omar', 'student', 'Sir, can we go over question 4 of the circle set in the next class?', now() - interval '19 hours', false)
on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- Demo Auth users
-- Safe to re-run: existing emails are left alone.
-- -----------------------------------------------------------------------------

create or replace function public.seed_auth_user(
  user_id uuid,
  user_email text,
  user_password text,
  user_role text,
  user_name text,
  linked_student_id text
)
returns void
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
begin
  if exists (select 1 from auth.users where email = user_email) then
    return;
  end if;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  ) values (
    '00000000-0000-0000-0000-000000000000',
    user_id,
    'authenticated',
    'authenticated',
    user_email,
    crypt(user_password, gen_salt('bf')),
    now(),
    jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email')),
    jsonb_build_object('role', user_role, 'full_name', user_name, 'student_id', linked_student_id),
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
    user_id,
    user_id,
    jsonb_build_object('sub', user_id::text, 'email', user_email),
    'email',
    user_id::text,
    now(),
    now(),
    now()
  );
end;
$$;

select public.seed_auth_user('11111111-1111-1111-1111-111111111111', 'admin@hamza.local', 'Admin123!', 'teacher', 'Hamza Qaiser', null);
select public.seed_auth_user('22222222-2222-2222-2222-222222222222', 'student@demo.hamza', 'demo123', 'student', 'Aisha Rahman', 'aisha');
select public.seed_auth_user('33333333-3333-3333-3333-333333333333', 'omar@demo.hamza', 'omar123', 'student', 'Omar Farooq', 'omar');
select public.seed_auth_user('44444444-4444-4444-4444-444444444444', 'emily@demo.hamza', 'emily123', 'student', 'Emily Carter', 'emily');

drop function if exists public.seed_auth_user(uuid, text, text, text, text, text);

-- After this file, also run supabase/portal-logins.sql once.
-- That lets the teacher create student logins and change access codes.
