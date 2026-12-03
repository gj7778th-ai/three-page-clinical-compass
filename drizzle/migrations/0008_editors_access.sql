create or replace function public.is_editor(_uid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _uid and role in ('admin','moderator')) $$;
revoke execute on function public.is_editor(uuid) from public, anon;
grant execute on function public.is_editor(uuid) to authenticated, service_role;

drop policy "Owner inserts overrides" on public.content_overrides;
drop policy "Owner updates overrides" on public.content_overrides;
drop policy "Users read published overrides, owner reads all" on public.content_overrides;
create policy "Editors insert overrides" on public.content_overrides for insert to authenticated with check ((select public.is_editor((select auth.uid()))));
create policy "Editors update overrides" on public.content_overrides for update to authenticated using ((select public.is_editor((select auth.uid())))) with check ((select public.is_editor((select auth.uid()))));
create policy "Users read published overrides, editors read all" on public.content_overrides for select to authenticated using ((status = 'reviewed') or deleted or (body is not null) or (select public.is_editor((select auth.uid()))));

create or replace function public.guard_override_delete() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (tg_op = 'INSERT' and new.deleted) or (tg_op = 'UPDATE' and new.deleted is distinct from old.deleted) then
    if auth.uid() is not null and not public.has_role(auth.uid(), 'admin') then
      raise exception 'Only the owner can delete or restore sheets';
    end if;
  end if;
  return new;
end; $$;
create trigger guard_override_delete before insert or update on public.content_overrides for each row execute function public.guard_override_delete();

alter table public.presentation_review_log add column author_id uuid default auth.uid();
drop policy "Owner adds review log" on public.presentation_review_log;
drop policy "Owner edits review log" on public.presentation_review_log;
drop policy "Owner reads review log" on public.presentation_review_log;
create policy "Editors add review log" on public.presentation_review_log for insert to authenticated with check ((select public.is_editor((select auth.uid()))));
create policy "Editors edit review log" on public.presentation_review_log for update to authenticated using ((select public.is_editor((select auth.uid())))) with check ((select public.is_editor((select auth.uid()))));
create policy "Editors read review log" on public.presentation_review_log for select to authenticated using ((select public.is_editor((select auth.uid()))));

create or replace function public.list_editors() returns table(user_id uuid, email text) language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Owner only'; end if;
  return query select r.user_id, u.email::text from public.user_roles r join auth.users u on u.id = r.user_id where r.role = 'moderator' order by u.email;
end; $$;
create or replace function public.add_editor(_email text) returns void language plpgsql security definer set search_path = public as $$
declare _id uuid;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Owner only'; end if;
  select id into _id from auth.users where lower(email) = lower(trim(_email));
  if _id is null then raise exception 'No account with that email — ask them to create an account first'; end if;
  insert into public.user_roles (user_id, role) values (_id, 'moderator') on conflict do nothing;
end; $$;
create or replace function public.remove_editor(_uid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Owner only'; end if;
  delete from public.user_roles where user_id = _uid and role = 'moderator';
end; $$;
revoke execute on function public.list_editors(), public.add_editor(text), public.remove_editor(uuid) from public, anon;
grant execute on function public.list_editors(), public.add_editor(text), public.remove_editor(uuid) to authenticated;