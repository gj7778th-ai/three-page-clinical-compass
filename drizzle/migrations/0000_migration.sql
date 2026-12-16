create type public.app_role as enum ('admin', 'moderator', 'user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.grant_owner_role()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if new.email_confirmed_at is not null and lower(new.email) = 'docpkgj777@gmail.com' then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end; $$;
create trigger on_auth_user_created_grant_owner after insert on auth.users for each row execute function public.grant_owner_role();
create trigger on_auth_user_confirmed_grant_owner after update of email_confirmed_at on auth.users for each row
  when (old.email_confirmed_at is null and new.email_confirmed_at is not null) execute function public.grant_owner_role();

create table public.content_overrides (
  kind text not null,
  key text not null,
  status text not null default 'unreviewed',
  review_note text,
  body text,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (kind, key)
);
grant select on public.content_overrides to anon, authenticated;
grant insert, update, delete on public.content_overrides to authenticated;
grant all on public.content_overrides to service_role;
alter table public.content_overrides enable row level security;
create policy "Anyone reads overrides" on public.content_overrides for select to anon, authenticated using (true);
create policy "Owner inserts overrides" on public.content_overrides for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Owner updates overrides" on public.content_overrides for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Owner deletes overrides" on public.content_overrides for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));