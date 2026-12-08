-- Applied to Supabase project dtgkcjuhrwjpvhycydfq on 2026-12-08.
-- Every Room Check: "Ask the people who see you" (netlify/shared/every-room.js).
create table if not exists public.every_room_checks (
  id bigint generated always as identity primary key,
  owner_key text not null unique,
  invite_code text not null unique,
  first_name text not null,
  email text check (email is null or email = lower(email)),
  self_ratings jsonb not null,
  created_at timestamptz not null default now(),
  last_response_at timestamptz,
  response_count integer not null default 0
);
comment on table public.every_room_checks is 'Every Room Check "Ask the people who see you" invites. owner_key opens his answers page; invite_code is the link he sends. self_ratings: his 1-5 per room (never his hidden-room answer). email optional, only to tell him when someone answers.';
alter table public.every_room_checks enable row level security;
revoke all on public.every_room_checks from anon, authenticated;

create table if not exists public.every_room_responses (
  id bigint generated always as identity primary key,
  check_id bigint not null references public.every_room_checks(id) on delete cascade,
  relationship text not null,
  name text,
  ratings jsonb not null,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists every_room_responses_check_idx on public.every_room_responses(check_id);
comment on table public.every_room_responses is 'Answers from the people a man invited (wife, kids, friends). ratings: 1-5 per room or null for rooms they do not see. Shown only on his answers page.';
alter table public.every_room_responses enable row level security;
revoke all on public.every_room_responses from anon, authenticated;

-- Applied 2026-12-08 (later): "tap what's true" version stores the tapped statements.
alter table public.every_room_checks add column if not exists self_taps jsonb;
alter table public.every_room_responses add column if not exists taps jsonb;
