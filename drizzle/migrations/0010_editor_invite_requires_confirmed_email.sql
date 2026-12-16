CREATE OR REPLACE FUNCTION public.add_editor(_email text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare _id uuid;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Owner only'; end if;
  select id into _id from auth.users where lower(email) = lower(trim(_email)) and email_confirmed_at is not null;
  if _id is null then raise exception 'No confirmed account with that email — ask them to create an account and confirm their email first'; end if;
  insert into public.user_roles (user_id, role) values (_id, 'moderator') on conflict do nothing;
end; $function$;