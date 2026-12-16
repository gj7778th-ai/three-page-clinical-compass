create table public.policy_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  policy text not null default 'refund',
  version text not null,
  accepted_at timestamptz not null default now()
);
create index idx_policy_consents_user on public.policy_consents (user_id, accepted_at desc);
alter table public.policy_consents enable row level security;
create policy "Users add own consent" on public.policy_consents for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users read own consent, owner reads all" on public.policy_consents for select to authenticated using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
grant select, insert on public.policy_consents to authenticated;