-- Guest guide database
-- Run this in the Supabase SQL editor.

create type public.account_role as enum ('producer', 'viewer');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role public.account_role not null default 'viewer',
  created_at timestamptz not null default now()
);

create table public.guides (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.qa_entries (
  id uuid primary key default gen_random_uuid(),
  guide_id uuid not null references public.guides(id) on delete cascade,
  question text not null check (char_length(trim(question)) > 0),
  answer text not null check (char_length(trim(answer)) > 0),
  sort_order integer not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index qa_entries_guide_sort_idx on public.qa_entries(guide_id, sort_order, created_at);

-- Allow public pages to receive new/updated answers immediately.
do $$
begin
  if not exists (
    select 1 from pg_publication p
    join pg_publication_rel r on r.prpubid = p.oid
    join pg_class c on c.oid = r.prrelid
    join pg_namespace n on n.oid = c.relnamespace
    where p.pubname = 'supabase_realtime'
      and n.nspname = 'public'
      and c.relname = 'qa_entries'
  ) then
    alter publication supabase_realtime add table public.qa_entries;
  end if;
end $$;

-- Create a profile automatically whenever a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Keep updated_at accurate whenever an entry changes.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_qa_entries_updated_at
  before update on public.qa_entries
  for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.guides enable row level security;
alter table public.qa_entries enable row level security;

-- Any producer can manage the shared guide.
create or replace function public.is_guide_producer(requested_guide uuid)
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1
    from public.guides g
    join public.profiles p on p.id = auth.uid()
    where g.id = requested_guide
      and p.role = 'producer'
  );
$$;

create policy "users can view their own profile"
  on public.profiles for select
  using (id = auth.uid());

create policy "guides are publicly readable"
  on public.guides for select
  using (true);

create policy "producers can create guides"
  on public.guides for insert to authenticated
  with check (owner_id = auth.uid() and exists (
    select 1 from public.profiles where id = auth.uid() and role = 'producer'
  ));

create policy "producers can update their guides"
  on public.guides for update to authenticated
  using (owner_id = auth.uid() and exists (
    select 1 from public.profiles where id = auth.uid() and role = 'producer'
  ))
  with check (owner_id = auth.uid());

create policy "producers can delete their guides"
  on public.guides for delete to authenticated
  using (owner_id = auth.uid() and exists (
    select 1 from public.profiles where id = auth.uid() and role = 'producer'
  ));

create policy "qa entries are publicly readable"
  on public.qa_entries for select
  using (true);

create policy "producers can add qa entries"
  on public.qa_entries for insert to authenticated
  with check (public.is_guide_producer(guide_id) and created_by = auth.uid());

create policy "producers can update qa entries"
  on public.qa_entries for update to authenticated
  using (public.is_guide_producer(guide_id))
  with check (public.is_guide_producer(guide_id));

create policy "producers can delete qa entries"
  on public.qa_entries for delete to authenticated
  using (public.is_guide_producer(guide_id));
