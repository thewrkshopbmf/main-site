-- Applied to Supabase project dtgkcjuhrwjpvhycydfq on 2026-12-16.
-- Prayer Wall (/prayer/wall/). Written only by Netlify functions (netlify/shared/prayer-wall.js).
-- Nothing is readable by the public API: the wall list comes from a function that returns only
-- approved, unexpired requests, without emails or tokens.
create table if not exists public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  site text not null default 'live' check (site in ('live', 'staging')),
  kind text not null check (kind in ('request', 'praise')),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'private', 'declined', 'answered', 'expired', 'removed')),
  email text not null check (email = lower(email)),
  first_name text,
  cats text[] not null default '{}',
  body text not null,
  was text,                         -- praise: what they were praying for
  linked_request_id uuid references public.prayer_requests(id) on delete set null,
  verses jsonb not null default '[]',
  crisis_flags text[] not null default '{}',
  wants_reach boolean not null default false,
  owner_key text not null unique,   -- the requester's private link (renew, update, mark answered)
  review_key text not null unique,  -- Steven's review link
  stand_count integer not null default 0,   -- never shown publicly
  thanks_count integer not null default 0,  -- never shown publicly
  answered_text text,
  answered_at timestamptz,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  expires_at timestamptz,
  last_stand_email_at timestamptz,
  expiry_email_at timestamptz
);
create index if not exists prayer_requests_wall_idx on public.prayer_requests(site, status, approved_at desc);
create index if not exists prayer_requests_email_idx on public.prayer_requests(email);
comment on table public.prayer_requests is 'Prayer Wall requests and praise reports. status: pending (waiting for Steven), approved (on the wall; for kind=praise, on God moved), private (just for Steven), declined, answered (moved to God moved), expired (past 30 days), removed (taken down by the requester). Email and keys are never shown publicly. Counts are never shown publicly.';
alter table public.prayer_requests enable row level security;
revoke all on public.prayer_requests from anon, authenticated;

create table if not exists public.prayer_words (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.prayer_requests(id) on delete cascade,
  site text not null default 'live' check (site in ('live', 'staging')),
  body text not null,
  from_name text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  review_key text not null unique,
  created_at timestamptz not null default now(),
  approved_at timestamptz
);
create index if not exists prayer_words_request_idx on public.prayer_words(request_id, status);
comment on table public.prayer_words is 'Words of encouragement sent to a Prayer Wall request. Read by Steven before they are delivered or shown.';
alter table public.prayer_words enable row level security;
revoke all on public.prayer_words from anon, authenticated;

-- Atomic counters, callable only with the service role.
create or replace function public.prayer_stand(p_id uuid)
returns setof public.prayer_requests language sql security definer set search_path = public as $$
  update public.prayer_requests set stand_count = stand_count + 1
  where id = p_id and kind = 'request' and status = 'approved' returning *;
$$;
create or replace function public.prayer_thanks(p_id uuid)
returns void language sql security definer set search_path = public as $$
  update public.prayer_requests set thanks_count = thanks_count + 1 where id = p_id and kind = 'praise' and status = 'approved';
$$;
revoke all on function public.prayer_stand(uuid) from public, anon, authenticated;
revoke all on function public.prayer_thanks(uuid) from public, anon, authenticated;
grant execute on function public.prayer_stand(uuid) to service_role;
grant execute on function public.prayer_thanks(uuid) to service_role;
