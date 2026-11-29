-- ASTERIA cloud profile snapshot table
-- Run once in the Supabase SQL Editor for your own project.
create table if not exists public.asteria_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.asteria_profiles enable row level security;

revoke all on table public.asteria_profiles from anon;
grant select, insert, update on table public.asteria_profiles to authenticated;

drop policy if exists "Users can read their own ASTERIA profile" on public.asteria_profiles;
create policy "Users can read their own ASTERIA profile"
  on public.asteria_profiles for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own ASTERIA profile" on public.asteria_profiles;
create policy "Users can create their own ASTERIA profile"
  on public.asteria_profiles for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own ASTERIA profile" on public.asteria_profiles;
create policy "Users can update their own ASTERIA profile"
  on public.asteria_profiles for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
