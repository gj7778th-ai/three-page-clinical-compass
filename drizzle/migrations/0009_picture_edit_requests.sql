create table public.picture_edit_requests (
  id uuid primary key default gen_random_uuid(),
  picture_url text not null,
  page_path text not null,
  aspects text[] not null default '{}',
  instruction text not null check (char_length(instruction) between 3 and 4000),
  status text not null default 'open' check (status in ('open','done')),
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.picture_edit_requests to authenticated;
grant all on public.picture_edit_requests to service_role;
alter table public.picture_edit_requests enable row level security;
create index picture_edit_requests_url_idx on public.picture_edit_requests (picture_url);
create policy "Editors read picture requests" on public.picture_edit_requests for select to authenticated using ((select public.is_editor((select auth.uid()))));
create policy "Editors add picture requests" on public.picture_edit_requests for insert to authenticated with check ((select public.is_editor((select auth.uid()))) and created_by = (select auth.uid()));
create policy "Editors update picture requests" on public.picture_edit_requests for update to authenticated using ((select public.is_editor((select auth.uid())))) with check ((select public.is_editor((select auth.uid()))));
create policy "Requester or owner deletes picture requests" on public.picture_edit_requests for delete to authenticated using (created_by = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));