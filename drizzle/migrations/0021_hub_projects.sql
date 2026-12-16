create table public.hub_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  url text not null default '',
  image_url text not null default '',
  coming_soon boolean not null default false,
  hidden boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.hub_projects enable row level security;
create policy "Visitors see visible projects" on public.hub_projects for select to anon using (not hidden);
create policy "Readers see visible projects, owner all" on public.hub_projects for select to authenticated using ((not hidden) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Owner adds projects" on public.hub_projects for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Owner edits projects" on public.hub_projects for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Owner removes projects" on public.hub_projects for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
grant select on public.hub_projects to anon;
grant select, insert, update, delete on public.hub_projects to authenticated;
insert into public.hub_projects (title, description, url, sort_order) values
('GP Atlas', 'Patient presentations, guides and exam practice for general practitioners.', '/atlas', 0);