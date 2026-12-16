create table public.access_codes (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  months integer not null default 12,
  note text not null default '',
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  cancelled_at timestamptz,
  redeemed_by uuid references auth.users(id) on delete set null,
  redeemed_at timestamptz
);
create index idx_access_codes_redeemed_by on public.access_codes(redeemed_by);
alter table public.access_codes enable row level security;
create policy "Owner reads access codes" on public.access_codes for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'::app_role)));

create table public.free_access (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  code_id uuid references public.access_codes(id) on delete set null,
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null
);
create index idx_free_access_user on public.free_access(user_id, ends_at desc);
create index idx_free_access_code on public.free_access(code_id);
alter table public.free_access enable row level security;
create policy "Users read own free access, owner all" on public.free_access for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin'::app_role)));

create or replace function public.create_access_code(_months integer, _note text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare
  alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  raw bytea; part text := ''; i int; code text;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Only the owner can create codes'; end if;
  if _months not in (1, 6, 12) then raise exception 'Choose 1, 6 or 12 months'; end if;
  raw := gen_random_bytes(8);
  for i in 0..7 loop part := part || substr(alphabet, (get_byte(raw, i) % 32) + 1, 1); end loop;
  code := 'VITA-' || substr(part, 1, 4) || '-' || substr(part, 5, 4);
  insert into public.access_codes(code_hash, months, note, created_by)
    values (encode(digest(code, 'sha256'), 'hex'), _months, coalesce(left(_note, 200), ''), auth.uid());
  return code;
end $$;

create or replace function public.cancel_access_code(_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Only the owner can cancel codes'; end if;
  update public.access_codes set cancelled_at = now() where id = _id and redeemed_by is null and cancelled_at is null;
end $$;

create or replace function public.redeem_access_code(_code text)
returns timestamptz language plpgsql security definer set search_path = public, extensions as $$
declare c public.access_codes; ends timestamptz;
begin
  if auth.uid() is null then raise exception 'Please sign in first'; end if;
  if exists (select 1 from public.subscriptions where user_id = auth.uid() and status in ('active','trialing','past_due') and (current_period_end is null or current_period_end > now())) then
    raise exception 'You already have a subscription, so you do not need a code';
  end if;
  update public.access_codes set redeemed_by = auth.uid(), redeemed_at = now()
    where code_hash = encode(digest(upper(trim(_code)), 'sha256'), 'hex') and redeemed_by is null and cancelled_at is null
    returning * into c;
  if c.id is null then raise exception 'This code is not valid or has already been used'; end if;
  ends := now() + make_interval(months => c.months);
  insert into public.free_access(user_id, code_id, ends_at) values (auth.uid(), c.id, ends);
  return ends;
end $$;

revoke execute on function public.create_access_code(integer, text) from public, anon;
revoke execute on function public.cancel_access_code(uuid) from public, anon;
revoke execute on function public.redeem_access_code(text) from public, anon;
grant execute on function public.create_access_code(integer, text) to authenticated;
grant execute on function public.cancel_access_code(uuid) to authenticated;
grant execute on function public.redeem_access_code(text) to authenticated;
grant select on public.access_codes, public.free_access to authenticated;