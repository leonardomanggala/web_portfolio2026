-- ============================================================================
-- Leonardo Portfolio & Dynamic CMS — Supabase Schema, RLS & Storage (Idempotent)
-- ============================================================================

-- 1. Projects table
create table if not exists public.projects (
  id text primary key,
  index text not null default '01',
  category text not null check (category in ('uiux', 'brand')),
  category_label text not null default '',
  title text not null,
  subtitle text not null default '',
  role text not null default '',
  timeline text not null default '',
  grid_span text not null default 'wide' check (grid_span in ('full', 'wide', 'narrow', 'third')),
  accent_color text not null default '#0338C0',
  published boolean not null default true,
  is_mylab boolean not null default false,
  tags jsonb not null default '[]'::jsonb,
  overview text not null default '',
  challenges jsonb not null default '[]'::jsonb,
  workflow jsonb not null default '[]'::jsonb,
  colors jsonb not null default '[]'::jsonb,
  gallery jsonb not null default '[]'::jsonb,
  updated_at bigint not null default (extract(epoch from now()) * 1000)::bigint
);

create index if not exists projects_index_idx on public.projects (index);

-- 2. Site Settings table (singleton row id = 'global')
create table if not exists public.site_settings (
  id text primary key default 'global',
  availability_badge text not null,
  hero_headline text not null,
  hero_subtitle text not null,
  contact_email text not null,
  experience_years text not null,
  updated_at bigint not null default (extract(epoch from now()) * 1000)::bigint
);

-- 3. Enable Row Level Security (RLS)
alter table public.projects enable row level security;
alter table public.site_settings enable row level security;

-- Projects RLS policies (idempotent)
drop policy if exists "Public can view projects" on public.projects;
create policy "Public can view projects"
  on public.projects for select to anon, authenticated using (true);

drop policy if exists "Authenticated admin can insert projects" on public.projects;
create policy "Authenticated admin can insert projects"
  on public.projects for insert to authenticated with check (true);

drop policy if exists "Authenticated admin can update projects" on public.projects;
create policy "Authenticated admin can update projects"
  on public.projects for update to authenticated using (true) with check (true);

drop policy if exists "Authenticated admin can delete projects" on public.projects;
create policy "Authenticated admin can delete projects"
  on public.projects for delete to authenticated using (true);

-- Site Settings RLS policies (idempotent)
drop policy if exists "Public can view site settings" on public.site_settings;
create policy "Public can view site settings"
  on public.site_settings for select to anon, authenticated using (true);

drop policy if exists "Authenticated admin can insert site settings" on public.site_settings;
create policy "Authenticated admin can insert site settings"
  on public.site_settings for insert to authenticated with check (true);

drop policy if exists "Authenticated admin can update site settings" on public.site_settings;
create policy "Authenticated admin can update site settings"
  on public.site_settings for update to authenticated using (true) with check (true);

-- 4. Enable Realtime safely (ignore if already added)
do $$
begin
  alter publication supabase_realtime add table public.projects;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.site_settings;
exception when duplicate_object then null;
end $$;

-- 5. Storage bucket for portfolio images (1 GB free tier)
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do nothing;

drop policy if exists "Public can view portfolio images" on storage.objects;
create policy "Public can view portfolio images"
  on storage.objects for select to anon, authenticated using (bucket_id = 'portfolio');

drop policy if exists "Authenticated admin can upload portfolio images" on storage.objects;
create policy "Authenticated admin can upload portfolio images"
  on storage.objects for insert to authenticated with check (bucket_id = 'portfolio');

drop policy if exists "Authenticated admin can update portfolio images" on storage.objects;
create policy "Authenticated admin can update portfolio images"
  on storage.objects for update to authenticated using (bucket_id = 'portfolio') with check (bucket_id = 'portfolio');

drop policy if exists "Authenticated admin can delete portfolio images" on storage.objects;
create policy "Authenticated admin can delete portfolio images"
  on storage.objects for delete to authenticated using (bucket_id = 'portfolio');
