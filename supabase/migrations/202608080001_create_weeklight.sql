create extension if not exists pgcrypto;

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  color text not null check (color in ('lavender', 'blue', 'rose', 'peach', 'sage', 'lilac', 'aqua')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists courses_name_case_insensitive_idx
  on public.courses (lower(btrim(name)));

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 180),
  course_id uuid references public.courses(id) on delete set null,
  due_date date not null,
  due_time time,
  assignment_url text check (assignment_url is null or assignment_url ~ '^https?://'),
  notes text check (notes is null or char_length(notes) <= 4000),
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_completion_timestamp_check check (
    (completed and completed_at is not null) or (not completed and completed_at is null)
  )
);

create index if not exists tasks_due_date_idx on public.tasks (due_date, due_time, created_at);

create table if not exists public.preferences (
  id smallint primary key default 1 check (id = 1),
  show_completed boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.preferences (id, show_completed)
values (1, true)
on conflict (id) do nothing;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists courses_touch_updated_at on public.courses;
create trigger courses_touch_updated_at
before update on public.courses
for each row execute function public.touch_updated_at();

drop trigger if exists tasks_touch_updated_at on public.tasks;
create trigger tasks_touch_updated_at
before update on public.tasks
for each row execute function public.touch_updated_at();

drop trigger if exists preferences_touch_updated_at on public.preferences;
create trigger preferences_touch_updated_at
before update on public.preferences
for each row execute function public.touch_updated_at();

alter table public.courses enable row level security;
alter table public.tasks enable row level security;
alter table public.preferences enable row level security;

create or replace function public.replace_planner_backup(backup jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.tasks;
  delete from public.courses;

  insert into public.courses (id, name, color, created_at, updated_at)
  select
    (item->>'id')::uuid,
    item->>'name',
    item->>'color',
    (item->>'createdAt')::timestamptz,
    (item->>'updatedAt')::timestamptz
  from jsonb_array_elements(backup->'courses') as item;

  insert into public.tasks (
    id, title, course_id, due_date, due_time, assignment_url, notes,
    completed, completed_at, created_at, updated_at
  )
  select
    (item->>'id')::uuid,
    item->>'title',
    nullif(item->>'courseId', '')::uuid,
    (item->>'dueDate')::date,
    nullif(item->>'dueTime', '')::time,
    nullif(item->>'assignmentUrl', ''),
    nullif(item->>'notes', ''),
    (item->>'completed')::boolean,
    nullif(item->>'completedAt', '')::timestamptz,
    (item->>'createdAt')::timestamptz,
    (item->>'updatedAt')::timestamptz
  from jsonb_array_elements(backup->'tasks') as item;

  insert into public.preferences (id, show_completed)
  values (1, (backup->'preferences'->>'showCompleted')::boolean)
  on conflict (id) do update set show_completed = excluded.show_completed;
end;
$$;

revoke all on function public.replace_planner_backup(jsonb) from public, anon, authenticated;
grant execute on function public.replace_planner_backup(jsonb) to service_role;
