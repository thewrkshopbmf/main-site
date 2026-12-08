-- Applied to Supabase project dtgkcjuhrwjpvhycydfq on 2026-12-08.
-- The /join page: one sign-up for everything (netlify/shared/join-list.js).
-- A man picks what he wants; one confirmation email turns on each email list he picked
-- (The Daily -> daily_subscribers, Weekend 4-3-2-1 -> weekend_subscribers).
-- wants_updates = the "What's New" list (new tools, studies, resources, news), kept here.
-- wants_text / wants_group are handed to Steven by email to follow up personally.
create table if not exists public.join_signups (
  id bigint generated always as identity primary key,
  email text not null unique check (email = lower(email)),
  first_name text,
  status text not null default 'pending' check (status in ('pending','active')),
  wants_daily boolean not null default false,
  wants_weekend boolean not null default false,
  wants_updates boolean not null default false,
  wants_text boolean not null default false,
  phone text,
  text_consent_at timestamptz,
  wants_group boolean not null default false,
  confirm_token text not null unique,
  unsub_token text not null unique,
  source text,
  referred_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  confirm_sent_at timestamptz,
  confirmed_at timestamptz,
  updates_unsubscribed_at timestamptz
);
comment on table public.join_signups is 'Sign-ups from thewrkshop.com/join. status: pending (awaiting email confirmation), active. wants_updates: the What''s New list. wants_text/wants_group: emailed to Steven for personal follow-up.';
alter table public.join_signups enable row level security;
revoke all on public.join_signups from anon, authenticated;
