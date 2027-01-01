-- 1. Review log: review dates cannot be in the future (one day of tolerance for time zones ahead of UTC).
create or replace function public.guard_review_log_dates() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.reviewed_on > (now() at time zone 'utc')::date + 1 then
    raise exception 'A review date cannot be in the future';
  end if;
  if new.follow_up_due is not null and new.follow_up_due < new.reviewed_on then
    raise exception 'A follow-up date cannot be earlier than the review date';
  end if;
  return new;
end $$;
revoke execute on function public.guard_review_log_dates() from public, anon, authenticated;
drop trigger if exists guard_review_log_dates on public.presentation_review_log;
create trigger guard_review_log_dates before insert or update on public.presentation_review_log
  for each row execute function public.guard_review_log_dates();

-- 2. Saved page changes: a last-reviewed time is never later than the moment it is written.
create or replace function public.guard_override_review_time() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.reviewed_at is not null and new.reviewed_at > now() then
    new.reviewed_at := now();
  end if;
  return new;
end $$;
revoke execute on function public.guard_override_review_time() from public, anon, authenticated;
drop trigger if exists guard_override_review_time on public.content_overrides;
create trigger guard_override_review_time before insert or update on public.content_overrides
  for each row execute function public.guard_override_review_time();

-- 3. Picture requests and added signs: creator and creation time are fixed once the row exists.
create or replace function public.pin_creation_fields() returns trigger
language plpgsql set search_path = public as $$
begin
  new.created_by := old.created_by;
  new.created_at := old.created_at;
  return new;
end $$;
revoke execute on function public.pin_creation_fields() from public, anon, authenticated;
drop trigger if exists pin_creation_fields on public.picture_edit_requests;
create trigger pin_creation_fields before update on public.picture_edit_requests
  for each row execute function public.pin_creation_fields();
drop trigger if exists pin_creation_fields on public.sign_additions;
create trigger pin_creation_fields before update on public.sign_additions
  for each row execute function public.pin_creation_fields();

-- 4. Removed pages: readers learn only that a page is removed, never its saved text or review note.
create or replace function public.withdrawn_overrides(_kind text default null)
returns table(kind text, key text)
language sql stable security definer set search_path = public as $$
  select o.kind, o.key from public.content_overrides o
  where o.deleted and (_kind is null or o.kind = _kind)
$$;
revoke execute on function public.withdrawn_overrides(text) from public;
grant execute on function public.withdrawn_overrides(text) to anon, authenticated, service_role;

alter policy "Visitors read published overrides" on public.content_overrides
  using (not deleted and (status = 'reviewed' or body is not null));
alter policy "Users read published overrides, editors read all" on public.content_overrides
  using ((not deleted and (status = 'reviewed' or body is not null)) or (select public.is_editor((select auth.uid()))));

-- 5. Teaching picture files: only a current editor can open the files they uploaded.
alter policy "Readers view guide teaching files" on storage.objects
  using (bucket_id = 'guide-pictures' and owner_id = (select auth.uid()::text) and (select public.is_editor((select auth.uid()))));