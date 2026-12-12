-- Applied to Supabase project dtgkcjuhrwjpvhycydfq on 2026-12-12.
-- Surviving, Not Living: Seven Mornings Out of the Cave (7-day email path).
-- Same shape as belief_plans. Stores only email, optional first name, the first thing he named, and send progress.
-- Additive only: a new, empty table. Nothing existing changes.
create table if not exists public.surviving_plans (
  id bigint generated always as identity primary key,
  email text not null,
  first_name text,
  focus_area text not null check (focus_area in ('general', 'worn', 'drift', 'disappointed', 'hiding', 'alone', 'busy', 'hurt', 'unknown')),
  status text not null default 'active' check (status in ('active', 'done', 'unsubscribed')),
  started_on date not null,
  last_day_sent smallint not null default 0,
  last_sent_date date,
  unsub_token text not null unique,
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);
create unique index if not exists surviving_plans_one_active_per_email on public.surviving_plans (email) where status = 'active';
create index if not exists surviving_plans_due on public.surviving_plans (status, last_sent_date);

alter table public.surviving_plans enable row level security;
revoke all on public.surviving_plans from anon;
revoke truncate, references, trigger on public.surviving_plans from authenticated;
drop policy if exists "admins can read surviving plans" on public.surviving_plans;
-- Same rule the other plan tables use today. 20261210_admin_requires_2fa.sql moves it to 2-step sign-ins.
create policy "admins can read surviving plans" on public.surviving_plans
  for select to authenticated using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
