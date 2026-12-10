-- VELAN OTT dynamic CMS: initial schema
-- Development project only. All exposed tables use RLS.
create extension if not exists pgcrypto;

create table if not exists public.ott_media_assets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  asset_type text not null check (asset_type in ('video','image','subtitle','document')),
  storage_bucket text not null,
  storage_path text not null unique,
  original_filename text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  is_public boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ott_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ta text not null,
  name_en text not null,
  description_ta text,
  description_en text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ott_programs (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.ott_categories(id) on delete set null,
  slug text not null unique,
  title_ta text not null,
  title_en text not null,
  synopsis_ta text,
  synopsis_en text,
  content_type text not null default 'series' check (content_type in ('film','series','show','documentary','short')),
  content_rating text,
  poster_media_id uuid references public.ott_media_assets(id) on delete set null,
  banner_media_id uuid references public.ott_media_assets(id) on delete set null,
  trailer_media_id uuid references public.ott_media_assets(id) on delete set null,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ott_episodes (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.ott_programs(id) on delete cascade,
  season_number integer not null default 1 check (season_number > 0),
  episode_number integer not null check (episode_number > 0),
  title_ta text not null,
  title_en text not null,
  description_ta text,
  description_en text,
  media_id uuid references public.ott_media_assets(id) on delete set null,
  thumbnail_media_id uuid references public.ott_media_assets(id) on delete set null,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  sort_order integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (program_id, season_number, episode_number)
);

create table if not exists public.ott_home_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  title_ta text,
  title_en text,
  content jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ott_site_settings (
  setting_key text primary key,
  setting_value jsonb not null default '{}'::jsonb,
  is_public boolean not null default true,
  updated_at timestamptz not null default now()
);

create index if not exists ott_programs_category_status_idx on public.ott_programs(category_id, status, sort_order);
create index if not exists ott_episodes_program_status_idx on public.ott_episodes(program_id, status, season_number, episode_number);
create index if not exists ott_media_assets_type_created_idx on public.ott_media_assets(asset_type, created_at desc);
create index if not exists ott_home_sections_active_order_idx on public.ott_home_sections(is_active, sort_order);

alter table public.ott_media_assets enable row level security;
alter table public.ott_categories enable row level security;
alter table public.ott_programs enable row level security;
alter table public.ott_episodes enable row level security;
alter table public.ott_home_sections enable row level security;
alter table public.ott_site_settings enable row level security;

-- Admin authorization uses trusted app_metadata, never user-editable user_metadata.
create policy "ott_admin_manage_media" on public.ott_media_assets
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'ott_admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'ott_admin');

create policy "ott_public_read_categories" on public.ott_categories
  for select to anon, authenticated using (is_active);
create policy "ott_admin_manage_categories" on public.ott_categories
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'ott_admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'ott_admin');

create policy "ott_public_read_programs" on public.ott_programs
  for select to anon, authenticated using (status = 'published');
create policy "ott_admin_manage_programs" on public.ott_programs
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'ott_admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'ott_admin');

create policy "ott_public_read_episodes" on public.ott_episodes
  for select to anon, authenticated
  using (
    status = 'published'
    and exists (
      select 1 from public.ott_programs p
      where p.id = program_id and p.status = 'published'
    )
  );
create policy "ott_admin_manage_episodes" on public.ott_episodes
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'ott_admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'ott_admin');

create policy "ott_public_read_media" on public.ott_media_assets
  for select to anon, authenticated using (is_public);
-- Admin media policy above permits admin CRUD.

create policy "ott_public_read_home_sections" on public.ott_home_sections
  for select to anon, authenticated using (is_active);
create policy "ott_admin_manage_home_sections" on public.ott_home_sections
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'ott_admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'ott_admin');

create policy "ott_public_read_site_settings" on public.ott_site_settings
  for select to anon, authenticated using (is_public);
create policy "ott_admin_manage_site_settings" on public.ott_site_settings
  for all to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'ott_admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'ott_admin');

-- Table grants do not bypass RLS. Confirm public schema exposure in Supabase Data API settings.
grant select on public.ott_media_assets, public.ott_categories, public.ott_programs,
  public.ott_episodes, public.ott_home_sections, public.ott_site_settings to anon, authenticated;
grant insert, update, delete on public.ott_media_assets, public.ott_categories,
  public.ott_programs, public.ott_episodes, public.ott_home_sections,
  public.ott_site_settings to authenticated;
