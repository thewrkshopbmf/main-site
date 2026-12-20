-- Applied to Supabase project dtgkcjuhrwjpvhycydfq on 2026-12-19.
-- Site searches that came up empty, for Steven's weekly report. Written only by
-- netlify/functions/search-miss.mjs. Words and day only: nothing about who searched.
create table if not exists public.search_misses (
  id bigint generated always as identity primary key,
  site text not null default 'live' check (site in ('live', 'staging')),
  searched_on date not null default ((now() at time zone 'America/Chicago')::date),
  q text not null check (char_length(q) between 1 and 120),
  kind text not null check (kind in ('nothing-found', 'only-related-results', 'not-what-i-needed'))
);
create index if not exists search_misses_site_day_idx on public.search_misses(site, searched_on);
comment on table public.search_misses is 'Site searches that found nothing, or not what the person needed: the words and the day only. No names, emails, notes or devices. Kept 12 months. Written by netlify/functions/search-miss.mjs.';
alter table public.search_misses enable row level security;
revoke all on public.search_misses from anon, authenticated;
