drop policy "Anyone reads overrides" on public.content_overrides;
create policy "Visitors read published overrides" on public.content_overrides for select to anon
  using (status = 'reviewed' or deleted or body is not null);
create policy "Users read published overrides, owner reads all" on public.content_overrides for select to authenticated
  using (status = 'reviewed' or deleted or body is not null or (select public.has_role((select auth.uid()), 'admin')));