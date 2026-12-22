-- Private owner audit trail. No PDF or full source-book text is stored here.
create table public.source_book_reviews (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  sheet_key text not null,
  owner_id uuid not null,
  source_metadata jsonb not null,
  approved_findings jsonb not null,
  before_override text,
  after_override text not null,
  applied_at timestamptz not null,
  rolled_back_at timestamptz
);
--> statement-breakpoint
alter table public.source_book_reviews enable row level security;
--> statement-breakpoint
revoke all on public.source_book_reviews from anon, public;
--> statement-breakpoint
grant select, insert, update on public.source_book_reviews to authenticated;
--> statement-breakpoint
create policy "Owner reads book reviews" on public.source_book_reviews for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));
--> statement-breakpoint
create policy "Owner adds book reviews" on public.source_book_reviews for insert to authenticated
  with check (public.has_role(auth.uid(), 'admin') and owner_id = auth.uid());
--> statement-breakpoint
create policy "Owner updates book reviews" on public.source_book_reviews for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
--> statement-breakpoint

create function public.apply_source_book_review(
  _kind text, _key text, _expected_updated_at timestamptz, _expected_body text,
  _new_body text, _metadata jsonb, _findings jsonb
) returns uuid language plpgsql security invoker set search_path = public as $$
declare
  old_row public.content_overrides%rowtype;
  row_exists boolean;
  now_at timestamptz := clock_timestamp();
  result_id uuid;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Owner only'; end if;
  if _kind not in ('presentation','condition','guide','reference','procedure','pathway','gp-aid','history')
    or length(_key) not between 1 and 150 or length(_new_body) not between 1 and 400000
    or jsonb_typeof(_findings) <> 'array' or jsonb_array_length(_findings) not between 1 and 24
    then raise exception 'Invalid book review'; end if;
  select * into old_row from public.content_overrides where kind = _kind and key = _key for update;
  row_exists := found;
  if (row_exists and (old_row.updated_at is distinct from _expected_updated_at or old_row.body is distinct from _expected_body))
    or (not row_exists and (_expected_updated_at is not null or _expected_body is not null))
    then raise exception 'This page changed since comparison. Reload and compare again.'; end if;
  if row_exists then
    if old_row.deleted then raise exception 'Restore hidden page before applying a correction.'; end if;
    update public.content_overrides
      set body = _new_body, status = 'needs-work', reviewed_at = null, updated_at = now_at
      where kind = _kind and key = _key;
  else
    insert into public.content_overrides(kind,key,body,status,updated_at)
      values (_kind,_key,_new_body,'needs-work',now_at);
  end if;
  insert into public.source_book_reviews(kind,sheet_key,owner_id,source_metadata,approved_findings,before_override,after_override,applied_at)
    values (_kind,_key,auth.uid(),_metadata,_findings,old_row.body,_new_body,now_at)
    returning id into result_id;
  return result_id;
end $$;
--> statement-breakpoint
revoke execute on function public.apply_source_book_review(text,text,timestamptz,text,text,jsonb,jsonb) from public, anon;
--> statement-breakpoint
grant execute on function public.apply_source_book_review(text,text,timestamptz,text,text,jsonb,jsonb) to authenticated;
--> statement-breakpoint

create function public.undo_source_book_review(_id uuid)
returns void language plpgsql security invoker set search_path = public as $$
declare
  run public.source_book_reviews%rowtype;
  old_row public.content_overrides%rowtype;
  now_at timestamptz := clock_timestamp();
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Owner only'; end if;
  select * into run from public.source_book_reviews where id = _id for update;
  if not found or run.rolled_back_at is not null then raise exception 'Review not available for rollback.'; end if;
  select * into old_row from public.content_overrides where kind = run.kind and key = run.sheet_key for update;
  if not found or old_row.updated_at is distinct from run.applied_at or old_row.body is distinct from run.after_override
    or old_row.deleted then raise exception 'Page has changed since this review; rollback would overwrite later edits.'; end if;
  update public.content_overrides set body = run.before_override, status = 'needs-work', reviewed_at = null, updated_at = now_at
    where kind = run.kind and key = run.sheet_key;
  update public.source_book_reviews set rolled_back_at = now_at where id = _id;
end $$;
--> statement-breakpoint
revoke execute on function public.undo_source_book_review(uuid) from public, anon;
--> statement-breakpoint
grant execute on function public.undo_source_book_review(uuid) to authenticated;
