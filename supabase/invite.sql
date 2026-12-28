-- Temporary producer invite. Run this once in Supabase SQL Editor.
-- To disable it later, replace the code with a value nobody knows.
create or replace function public.claim_producer_invite(invite_code text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if invite_code is null or invite_code <> 'Ted123' or auth.uid() is null then
    return false;
  end if;

  update public.profiles
  set role = 'producer'
  where id = auth.uid();

  return found;
end;
$$;

revoke all on function public.claim_producer_invite(text) from public;
grant execute on function public.claim_producer_invite(text) to anon, authenticated;
