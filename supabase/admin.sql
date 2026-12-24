-- MAREX admin, part 2. Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to run again.

-- Team members: name, job title, email shown in the admin
alter table public.admins add column if not exists name  text;
alter table public.admins add column if not exists title text;
alter table public.admins add column if not exists email text;
alter table public.admins add column if not exists last_seen timestamptz;

-- More statuses, so crew applications can be shortlisted
alter table public.enquiries drop constraint if exists enquiries_status_check;
alter table public.enquiries add constraint enquiries_status_check
  check (status in ('new','in_progress','answered','closed','spam','shortlisted','contacted','not_suitable'));

-- Who did what in the admin
create table if not exists public.activity_log (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete set null,
  actor text,
  action text not null,
  target text,
  created_at timestamptz not null default now()
);
create index if not exists activity_log_created on public.activity_log (created_at desc);

-- Anonymous visit counts (no cookies, nothing personal)
create table if not exists public.page_views (
  id bigserial primary key,
  path text not null,
  referrer text,
  country text,
  device text,
  visitor text,
  created_at timestamptz not null default now()
);
create index if not exists page_views_created on public.page_views (created_at desc);

-- Fleet shown on the website
create table if not exists public.fleet (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text,
  summary text,
  uses text[] not null default '{}',
  image_url text,
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.activity_log enable row level security;
alter table public.page_views   enable row level security;
alter table public.fleet        enable row level security;

drop policy if exists "public reads fleet" on public.fleet;
create policy "public reads fleet" on public.fleet for select using (published);
do $$ declare t text; begin
  foreach t in array array['activity_log','page_views','fleet'] loop
    execute format('drop policy if exists "admins manage" on public.%I', t);
    execute format('create policy "admins manage" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Public bucket for photos the admin uploads (fleet, news)
insert into storage.buckets (id, name, public, file_size_limit)
values ('media', 'media', true, 8388608)
on conflict (id) do nothing;

-- Starting values for Site settings (only added if missing)
insert into public.site_settings (key, value) values
  ('phone', '+234 815 867 8204'),
  ('whatsapp', '2348158678204'),
  ('email', 'marexpershipping@gmail.com'),
  ('notify_email', 'marexpershipping@gmail.com'),
  ('instagram', 'https://www.instagram.com/marexshipping'),
  ('address', 'Km 10 Eleme-Akpajo Expressway, Port Harcourt, Rivers State, Nigeria')
on conflict (key) do nothing;

-- FIRST OWNER. 1) Supabase -> Authentication -> Users -> Add user -> Create new user
-- (email + password, tick "Auto Confirm User"). 2) Put that email below and run this line:
-- insert into public.admins (user_id, role, name, title, email)
--   select id, 'owner', 'Your Name', 'Managing Director', email from auth.users where email = 'PUT-EMAIL-HERE'
--   on conflict (user_id) do update set role = 'owner';

-- Let the website's server (secret key) read and write these tables.
-- Newer Supabase projects don't grant this automatically; without it the admin says
-- "permission denied for table admins".
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
