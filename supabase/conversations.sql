-- Run once after inbox.sql.
begin;
alter table public.visitor_messages
  add column followups jsonb not null default '[]',
  add column activity_at timestamptz;
update public.visitor_messages set activity_at = created_at where activity_at is null;
alter table public.visitor_messages alter column activity_at set default now();
create index visitor_activity on public.visitor_messages(activity_at desc nulls last, created_at desc);

create function public.inbox_thread(ticket text, operation text default 'read', body text default null, expected integer default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  m public.visitor_messages;
  staff boolean := left(ticket, 6) = 'admin:';
  revision integer;
begin
  if staff then
    if not exists (select 1 from public.profiles where id = auth.uid() and role = 'producer') then
      return null;
    end if;
    select * into m from public.visitor_messages where id = substr(ticket,7)::uuid for update;
  elsif length(ticket) = 36 then
    select * into m from public.visitor_messages where id = ticket::uuid and reply_code is null for update;
  else
    select * into m from public.visitor_messages where reply_code = upper(translate(ticket,' -','')) for update;
  end if;
  if m.id is null then return null; end if;
  revision := jsonb_array_length(m.followups) + (m.reply is not null)::integer;
  if operation <> 'read' then
    if operation = 'reply' and not staff and m.reply is null then return null; end if;
    if expected is distinct from revision then return jsonb_build_object('conflict',true); end if;
    if operation = 'delete' then
      delete from public.visitor_messages where id = m.id;
      return jsonb_build_object('deleted',true);
    elsif operation = 'reply' and length(body) between 1 and 1500 and body ~ '[^[:space:]]' then
      update public.visitor_messages set
        reply = coalesce(m.reply,body),
        followups = case when m.reply is null then m.followups else
          m.followups || jsonb_build_array(jsonb_build_object('staff',staff,'body',body)) end,
        activity_at = now()
      where id = m.id returning * into m;
    else
      return null;
    end if;
  end if;
  return jsonb_build_object('message',m.message,'reply',m.reply,'followups',m.followups);
end;
$$;
revoke all on function public.inbox_thread(text,text,text,integer) from public;
grant execute on function public.inbox_thread(text,text,text,integer) to anon, authenticated;
notify pgrst, 'reload schema';
commit;
