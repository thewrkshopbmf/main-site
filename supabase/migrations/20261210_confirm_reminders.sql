-- Track the "you haven't confirmed yet" reminders (at most two per sign-up).
-- Additive only: existing code ignores these columns.
alter table public.daily_subscribers   add column if not exists reminder_count smallint not null default 0,
                                       add column if not exists last_reminder_at timestamptz;
alter table public.weekend_subscribers add column if not exists reminder_count smallint not null default 0,
                                       add column if not exists last_reminder_at timestamptz;
alter table public.join_signups        add column if not exists reminder_count smallint not null default 0,
                                       add column if not exists last_reminder_at timestamptz;
