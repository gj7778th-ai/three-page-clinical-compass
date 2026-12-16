create table public.site_status (
  id text primary key default 'site' check (id = 'site'),
  offline boolean not null default false,
  message text not null default '',
  updated_at timestamptz not null default now()
);
insert into public.site_status (id) values ('site');
alter table public.site_status enable row level security;
create policy "Anyone reads site status" on public.site_status for select to anon, authenticated using (id = 'site');
create policy "Owner updates site status" on public.site_status for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
grant select on public.site_status to anon, authenticated;
grant update on public.site_status to authenticated;