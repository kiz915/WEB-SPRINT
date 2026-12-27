create type public.user_role as enum ('user', 'provider');
create type public.item_status as enum ('open', 'in_progress', 'done');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role public.user_role not null default 'user',
  created_at timestamptz not null default now()
);

-- Generic main table: rename or replace it once the domains are announced.
create table public.items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  category text not null default 'General' check (char_length(category) between 1 and 40),
  status public.item_status not null default 'open',
  created_at timestamptz not null default now()
);
create index items_owner_id_idx on public.items (owner_id);
create index items_created_at_idx on public.items (created_at desc);

alter table public.profiles enable row level security;
alter table public.items enable row level security;

revoke all on public.profiles, public.items from anon, authenticated;
grant select on public.profiles, public.items to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant insert (title, description, category, status), update (title, description, category, status), delete
  on public.items to authenticated;

create policy "profiles: read own" on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "profiles: update own" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "items: signed-in users read" on public.items for select to authenticated
  using (true);
create policy "items: insert own" on public.items for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy "items: owner or provider updates" on public.items for update to authenticated
  using (owner_id = (select auth.uid()) or exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'provider'))
  with check (owner_id = (select auth.uid()) or exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'provider'));
create policy "items: owner deletes" on public.items for delete to authenticated
  using (owner_id = (select auth.uid()));

-- Creates a profile automatically whenever someone signs up.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when new.raw_user_meta_data ->> 'role' = 'provider'
      then 'provider'::public.user_role else 'user'::public.user_role end
  );
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Lets /api/health confirm that the database answers, without exposing data.
create function public.ping() returns boolean
language sql stable set search_path = '' as $$ select true $$;
revoke execute on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;
