create extension if not exists pgcrypto;
create table if not exists public.applications(
 id uuid primary key default gen_random_uuid(),
 application_id text not null unique,
 category text not null,
 subcategory text,
 project_title text,
 full_name text not null,
 age integer not null check(age between 1 and 110),
 location text not null,
 phone text not null,
 email text,
 form_data jsonb not null default '{}'::jsonb,
 photo_count integer not null default 1 check(photo_count between 1 and 15),
 status text not null default 'received' check(status in('received','processing','waiting','shortlisted','online_audition','live_audition','selected','rejected','on_hold')),
 status_published boolean not null default false,
 public_note text,
 created_at timestamptz not null default now()
);
create index if not exists applications_created_idx on public.applications(created_at desc);
alter table public.applications enable row level security;
create policy "public_submit_application" on public.applications for insert to anon,authenticated with check(length(full_name) between 2 and 120 and age between 1 and 110 and length(location) between 2 and 160 and length(phone) between 7 and 25 and photo_count between 1 and 15);
create or replace function public.track_application(p_name text,p_age integer,p_location text,p_application_id text)
returns table(status text,public_note text) language sql security definer set search_path=public as $$
 select a.status,a.public_note from public.applications a
 where lower(trim(a.full_name))=lower(trim(p_name)) and a.age=p_age
 and lower(trim(a.location))=lower(trim(p_location)) and a.application_id=p_application_id
 and a.status_published=true limit 1;
$$;
revoke all on function public.track_application(text,integer,text,text) from public;
grant execute on function public.track_application(text,integer,text,text) to anon,authenticated;
-- Add authenticated admin policies only after configuring Supabase Auth and an admin role.
-- Never expose a Supabase Secret/service_role key in browser code.
