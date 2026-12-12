-- Admin data opens only to a sign-in that passed 2-step verification (Supabase "aal2").
-- Apply ONLY after the 2-step login is live on thewrkshop.com and Steven has set up his
-- authenticator app; until then the live admin pages would stop showing data.
-- Undo: run the "rollback" block at the bottom.

create or replace function public.is_admin_2fa()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((auth.jwt() ->> 'aal') = 'aal2', false)
     and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

revoke execute on function public.is_admin_2fa() from public, anon;
grant execute on function public.is_admin_2fa() to authenticated;

alter policy "Admins can insert admin prompts"     on public.admin_prompts     with check (public.is_admin_2fa());
alter policy "Admins can read admin prompts"       on public.admin_prompts     using (public.is_admin_2fa());
alter policy "Admins can update admin prompts"     on public.admin_prompts     using (public.is_admin_2fa()) with check (public.is_admin_2fa());
alter policy "admins can read belief plans"        on public.belief_plans      using (public.is_admin_2fa());
alter policy "admins can read contact messages"    on public.contact_messages  using (public.is_admin_2fa());
alter policy "admins can update contact messages"  on public.contact_messages  using (public.is_admin_2fa()) with check (public.is_admin_2fa());
alter policy "admins can delete contacts"          on public.contacts          using (public.is_admin_2fa());
alter policy "admins can insert contacts"          on public.contacts          with check (public.is_admin_2fa());
alter policy "admins can read contacts"            on public.contacts          using (public.is_admin_2fa());
alter policy "admins can update contacts"          on public.contacts          using (public.is_admin_2fa()) with check (public.is_admin_2fa());
alter policy "admins can read daily email sends"   on public.daily_email_sends using (public.is_admin_2fa());
alter policy "admins can read daily subscribers"   on public.daily_subscribers using (public.is_admin_2fa());
alter policy "admins can read group intakes"       on public.group_intakes     using (public.is_admin_2fa());
alter policy "admins can update group intakes"     on public.group_intakes     using (public.is_admin_2fa()) with check (public.is_admin_2fa());
alter policy "admins can read pattern plans"       on public.pattern_plans     using (public.is_admin_2fa());
alter policy "admins can read reflection plans"    on public.reflection_plans  using (public.is_admin_2fa());
alter policy "admins can read surviving plans"     on public.surviving_plans   using (public.is_admin_2fa());

-- rollback (back to "admin role only", no 2-step requirement):
-- do $$ declare r record; begin
--   for r in select tablename, policyname, cmd from pg_policies where schemaname='public'
--            and (qual like '%is_admin_2fa%' or with_check like '%is_admin_2fa%') loop
--     if r.cmd = 'INSERT' then
--       execute format('alter policy %I on public.%I with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = ''admin''))', r.policyname, r.tablename);
--     elsif r.cmd = 'UPDATE' then
--       execute format('alter policy %I on public.%I using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = ''admin'')) with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = ''admin''))', r.policyname, r.tablename);
--     else
--       execute format('alter policy %I on public.%I using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = ''admin''))', r.policyname, r.tablename);
--     end if;
--   end loop; end $$;
