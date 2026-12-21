-- MAREX website database
-- Run once in Supabase: SQL Editor -> New query -> paste all of this -> Run.
-- Safe to run again: it only creates what is missing.

-- ---------- Admins (people allowed into /admin) ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('owner','editor')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Enquiries: quotes, contact messages, crew applications ----------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  kind text not null check (kind in ('quote','contact','crew')),
  service text,                      -- agency | manning | logistics | general
  name text not null,
  email text not null,
  phone text,
  company text,
  message text,
  details jsonb not null default '{}'::jsonb,   -- service-specific answers
  files text[] not null default '{}',           -- private storage paths (CVs, certificates)
  user_id uuid references auth.users(id) on delete set null,  -- set if sender had an account
  status text not null default 'new' check (status in ('new','in_progress','answered','closed','spam')),
  admin_notes text,
  created_at timestamptz not null default now()
);
create index if not exists enquiries_kind_created on public.enquiries (kind, created_at desc);

-- ---------- Newsletter subscribers ----------
create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  status text not null default 'active' check (status in ('active','unsubscribed')),
  unsubscribe_token uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);

-- ---------- News / dispatches ----------
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  summary text,
  body text not null default '',
  cover_url text,
  published boolean not null default false,
  publish_at timestamptz not null default now(),
  display_days int check (display_days is null or display_days > 0),  -- null = show forever
  pinned boolean not null default false,
  notify_subscribers boolean not null default false,
  notified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- FAQs ----------
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  grp text not null default 'Owners & operators',
  question text not null,
  answer text not null,
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Site settings (phone, email, WhatsApp, where enquiries go) ----------
create table if not exists public.site_settings (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

-- ---------- Row level security ----------
-- The website's server writes enquiries and subscribers with the secret key,
-- so the public gets no direct insert rights at all.
alter table public.admins        enable row level security;
alter table public.enquiries     enable row level security;
alter table public.subscribers   enable row level security;
alter table public.news          enable row level security;
alter table public.faqs          enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "public reads live news" on public.news;
create policy "public reads live news" on public.news for select using (
  published and publish_at <= now()
  and (display_days is null or publish_at + make_interval(days => display_days) > now())
);
drop policy if exists "public reads faqs" on public.faqs;
create policy "public reads faqs" on public.faqs for select using (published);
drop policy if exists "public reads settings" on public.site_settings;
create policy "public reads settings" on public.site_settings for select using (true);
drop policy if exists "senders read own enquiries" on public.enquiries;
create policy "senders read own enquiries" on public.enquiries for select using (user_id = auth.uid());

do $$ declare t text; begin
  foreach t in array array['enquiries','subscribers','news','faqs','site_settings'] loop
    execute format('drop policy if exists "admins manage" on public.%I', t);
    execute format('create policy "admins manage" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;
drop policy if exists "admins see admins" on public.admins;
create policy "admins see admins" on public.admins for select using (public.is_admin());

-- ---------- Private storage for CVs and certificates ----------
insert into storage.buckets (id, name, public, file_size_limit)
values ('applications', 'applications', false, 10485760)
on conflict (id) do nothing;

drop policy if exists "admins read applications" on storage.objects;
create policy "admins read applications" on storage.objects for select
  using (bucket_id = 'applications' and public.is_admin());
