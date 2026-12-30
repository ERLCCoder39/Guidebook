-- Run once in the Guidebook project's SQL editor after schema.sql.
begin;
create table public.visitor_messages (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('question','answer','suggestion')),
  message text not null check (message ~ '[^[:space:]]' and length(message) <= 1500),
  reply text check (reply ~ '[^[:space:]]' and length(reply) <= 1500),
  created_at timestamptz not null default now()
);
create index visitor_messages_newest on public.visitor_messages(created_at desc);
alter table public.visitor_messages enable row level security;
revoke all on public.visitor_messages from public, anon, authenticated;
grant select, update(reply) on public.visitor_messages to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication p
    join pg_publication_rel r on r.prpubid = p.oid
    join pg_class c on c.oid = r.prrelid
    join pg_namespace n on n.oid = c.relnamespace
    where p.pubname = 'supabase_realtime'
      and n.nspname = 'public'
      and c.relname = 'visitor_messages'
  ) then
    alter publication supabase_realtime add table public.visitor_messages;
  end if;
end $$;

create policy inbox_read on public.visitor_messages for select to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'producer'));
create policy inbox_reply on public.visitor_messages for update to authenticated
  using (reply is null and exists (select 1 from public.profiles where id = auth.uid() and role = 'producer'))
  with check (reply is not null);

-- Only the server issues receipt codes. Visitors cannot list messages or set replies.
create function public.send_visitor_message(category text, body text)
returns uuid language sql security definer set search_path = '' as $$
  insert into public.visitor_messages(kind, message) values (category, btrim(body)) returning id;
$$;
create function public.check_visitor_reply(receipt uuid)
returns table (reply text) language sql stable security definer set search_path = '' as $$
  select m.reply from public.visitor_messages m where m.id = receipt;
$$;
revoke all on function public.send_visitor_message(text,text), public.check_visitor_reply(uuid) from public;
grant execute on function public.send_visitor_message(text,text), public.check_visitor_reply(uuid) to anon, authenticated;
commit;

-- SHORT CODES: If the inbox is already installed, run only from here down.
begin;
alter table public.visitor_messages add column if not exists reply_code text unique;

create or replace function public.send_short_message(category text, body text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  entropy bytea;
  code text;
begin
  loop
    entropy := uuid_send(gen_random_uuid());
    code := '';
    -- Each of the first eight UUID bytes has five random low bits.
    for i in 0..7 loop
      code := code || substr(alphabet, 1 + (get_byte(entropy, i) & 31), 1);
    end loop;
    insert into public.visitor_messages(kind, message, reply_code)
      values (category, btrim(body), code) on conflict (reply_code) do nothing;
    if found then return left(code, 4) || '-' || right(code, 4); end if;
  end loop;
end;
$$;

create or replace function public.check_short_reply(receipt text)
returns table (reply text) language sql stable security definer set search_path = '' as $$
  select m.reply from public.visitor_messages m
  where m.reply_code = upper(translate(receipt, '- ', ''));
$$;
revoke all on function public.send_short_message(text,text), public.check_short_reply(text) from public;
grant execute on function public.send_short_message(text,text), public.check_short_reply(text) to anon, authenticated;
commit;
