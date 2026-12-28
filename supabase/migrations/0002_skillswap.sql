-- SkillSwap L1 + L2 schema migration
-- Keeps public.items intact until frontend/backend remove the starter Items pages.

-- 1. Enums
create type public.skill_kind as enum ('teach', 'learn');
create type public.swap_status as enum ('pending', 'accepted', 'declined', 'completed');

-- 2. Extend public.profiles and lock down roles
alter table public.profiles
  add column department text not null default '' check (char_length(department) <= 100),
  add column bio text not null default '' check (char_length(bio) <= 300);

update public.profiles set role = 'user' where role = 'provider';

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, department, bio) on public.profiles to authenticated;

drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: signed-in users read" on public.profiles
  for select to authenticated
  using (true);

-- Always assign 'user' on signup; ignore any role sent in raw_user_meta_data.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    left(coalesce(trim(new.raw_user_meta_data ->> 'full_name'), ''), 120),
    'user'::public.user_role
  );
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 3. Skills catalog (L1)
create table public.skills (
  id int generated always as identity primary key,
  name text not null unique check (char_length(trim(name)) between 1 and 60),
  category text not null check (char_length(trim(category)) between 1 and 40)
);
create unique index skills_name_lower_idx on public.skills (lower(name));
create index skills_category_idx on public.skills (category);

alter table public.skills enable row level security;
revoke all on public.skills from anon, authenticated;
grant select on public.skills to authenticated;

create policy "skills: signed-in users read" on public.skills
  for select to authenticated
  using (true);

-- 4. User skills (L1)
create table public.user_skills (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  skill_id int not null references public.skills (id) on delete cascade,
  kind public.skill_kind not null,
  primary key (user_id, skill_id)
);
create index user_skills_skill_id_kind_idx on public.user_skills (skill_id, kind);
create index user_skills_user_id_kind_idx on public.user_skills (user_id, kind);

alter table public.user_skills enable row level security;
revoke all on public.user_skills from anon, authenticated;
grant select, delete on public.user_skills to authenticated;
grant insert (skill_id, kind), update (kind) on public.user_skills to authenticated;

create policy "user_skills: signed-in users read" on public.user_skills
  for select to authenticated
  using (true);
create policy "user_skills: insert own" on public.user_skills
  for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "user_skills: update own" on public.user_skills
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "user_skills: delete own" on public.user_skills
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- 5. Swaps (L1)
create table public.swaps (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  receiver_id uuid not null references public.profiles (id) on delete cascade,
  teach_skill_id int references public.skills (id) on delete restrict,
  learn_skill_id int references public.skills (id) on delete restrict,
  message text not null default '' check (char_length(message) <= 500),
  sender_contact text not null check (char_length(trim(sender_contact)) between 1 and 200),
  receiver_contact text check (receiver_contact is null or char_length(trim(receiver_contact)) between 1 and 200),
  status public.swap_status not null default 'pending',
  created_at timestamptz not null default now(),
  constraint swaps_different_users check (sender_id <> receiver_id),
  constraint swaps_at_least_one_skill check (teach_skill_id is not null or learn_skill_id is not null),
  constraint swaps_distinct_skills check (
    teach_skill_id is null or learn_skill_id is null or teach_skill_id <> learn_skill_id
  ),
  constraint swaps_accepted_has_contact check (
    status not in ('accepted', 'completed') or receiver_contact is not null
  )
);

-- Only one pending or accepted swap per pair, in either direction.
create unique index swaps_one_active_per_pair_idx
  on public.swaps (least(sender_id, receiver_id), greatest(sender_id, receiver_id))
  where status in ('pending', 'accepted');

create index swaps_sender_id_created_at_idx on public.swaps (sender_id, created_at desc);
create index swaps_receiver_id_created_at_idx on public.swaps (receiver_id, created_at desc);
create index swaps_teach_skill_id_idx on public.swaps (teach_skill_id) where teach_skill_id is not null;
create index swaps_learn_skill_id_idx on public.swaps (learn_skill_id) where learn_skill_id is not null;
create index swaps_status_idx on public.swaps (status);

alter table public.swaps enable row level security;
revoke all on public.swaps from anon, authenticated;
grant select on public.swaps to authenticated;
grant insert (receiver_id, teach_skill_id, learn_skill_id, message, sender_contact) on public.swaps to authenticated;

create policy "swaps: participants read" on public.swaps
  for select to authenticated
  using (sender_id = (select auth.uid()) or receiver_id = (select auth.uid()));

create policy "swaps: sender inserts pending" on public.swaps
  for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and receiver_id <> (select auth.uid())
    and status = 'pending'
    and receiver_contact is null
  );

-- 6. Endorsements (L2)
create table public.endorsements (
  id uuid primary key default gen_random_uuid(),
  swap_id uuid not null references public.swaps (id) on delete cascade,
  from_user uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  to_user uuid not null references public.profiles (id) on delete cascade,
  skill_id int not null references public.skills (id) on delete restrict,
  comment text not null default '' check (char_length(comment) <= 300),
  created_at timestamptz not null default now(),
  constraint endorsements_different_users check (from_user <> to_user),
  constraint endorsements_unique_per_swap_user unique (swap_id, from_user)
);

create index endorsements_to_user_idx on public.endorsements (to_user);
create index endorsements_from_user_idx on public.endorsements (from_user);
create index endorsements_skill_id_idx on public.endorsements (skill_id);

alter table public.endorsements enable row level security;
revoke all on public.endorsements from anon, authenticated;
grant select on public.endorsements to authenticated;
grant insert (swap_id, to_user, skill_id, comment) on public.endorsements to authenticated;

create policy "endorsements: signed-in users read" on public.endorsements
  for select to authenticated
  using (true);

create policy "endorsements: participant endorses completed swap" on public.endorsements
  for insert to authenticated
  with check (
    from_user = (select auth.uid())
    and exists (
      select 1
      from public.swaps s
      where s.id = swap_id
        and s.status = 'completed'
        and (
          (
            s.sender_id = (select auth.uid())
            and to_user = s.receiver_id
            and skill_id = coalesce(s.learn_skill_id, s.teach_skill_id)
          )
          or (
            s.receiver_id = (select auth.uid())
            and to_user = s.sender_id
            and skill_id = coalesce(s.teach_skill_id, s.learn_skill_id)
          )
        )
    )
  );

-- 7. Database functions (authenticated only)

-- 7a. Replace the logged-in user's skills atomically (security invoker).
create function public.set_my_skills(teach int[], learn int[]) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_teach int[] := coalesce(teach, '{}'::int[]);
  v_learn int[] := coalesce(learn, '{}'::int[]);
begin
  if v_uid is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;

  if exists (
    select 1
    from unnest(v_teach) as t(id)
    join unnest(v_learn) as l(id) on l.id = t.id
  ) then
    raise exception 'A skill cannot be in both teach and learn lists' using errcode = '22023';
  end if;

  delete from public.user_skills where user_id = v_uid;

  insert into public.user_skills (skill_id, kind)
  select distinct s.id, 'teach'::public.skill_kind
  from unnest(v_teach) as s(id);

  insert into public.user_skills (skill_id, kind)
  select distinct s.id, 'learn'::public.skill_kind
  from unnest(v_learn) as s(id);
end;
$$;
revoke execute on function public.set_my_skills(int[], int[]) from public, anon;
grant execute on function public.set_my_skills(int[], int[]) to authenticated;

-- 7b. Match students against the logged-in user's skills (security invoker).
create function public.get_matches()
returns table (
  user_id uuid,
  full_name text,
  department text,
  bio text,
  they_teach jsonb,
  they_want jsonb,
  is_mutual boolean,
  endorsement_count int
)
language sql stable security invoker set search_path = '' as $$
  with my_skills as (
    select us.skill_id, us.kind
    from public.user_skills us
    where us.user_id = (select auth.uid())
  ),
  matched as (
    select
      us.user_id,
      coalesce(
        jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name) order by s.name)
          filter (where us.kind = 'teach' and exists (
            select 1 from my_skills ms where ms.kind = 'learn' and ms.skill_id = us.skill_id
          )),
        '[]'::jsonb
      ) as they_teach,
      coalesce(
        jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name) order by s.name)
          filter (where us.kind = 'learn' and exists (
            select 1 from my_skills ms where ms.kind = 'teach' and ms.skill_id = us.skill_id
          )),
        '[]'::jsonb
      ) as they_want,
      count(*) filter (where us.kind = 'teach' and exists (
        select 1 from my_skills ms where ms.kind = 'learn' and ms.skill_id = us.skill_id
      ))::int as teach_count,
      count(*) filter (where us.kind = 'learn' and exists (
        select 1 from my_skills ms where ms.kind = 'teach' and ms.skill_id = us.skill_id
      ))::int as want_count
    from public.user_skills us
    join public.skills s on s.id = us.skill_id
    where us.user_id <> (select auth.uid())
    group by us.user_id
  ),
  endorsement_counts as (
    select e.to_user, count(*)::int as cnt
    from public.endorsements e
    group by e.to_user
  )
  select
    p.id as user_id,
    p.full_name,
    p.department,
    p.bio,
    m.they_teach,
    m.they_want,
    (m.teach_count > 0 and m.want_count > 0) as is_mutual,
    coalesce(ec.cnt, 0) as endorsement_count
  from matched m
  join public.profiles p on p.id = m.user_id
  left join endorsement_counts ec on ec.to_user = p.id
  where (select auth.uid()) is not null
    and (m.teach_count > 0 or m.want_count > 0)
  order by (m.teach_count > 0 and m.want_count > 0) desc,
           (m.teach_count + m.want_count) desc,
           coalesce(ec.cnt, 0) desc,
           p.full_name asc;
$$;
revoke execute on function public.get_matches() from public, anon;
grant execute on function public.get_matches() to authenticated;

-- 7c. Transition swap status safely with row lock (security definer).
create function public.respond_to_swap(
  swap_id uuid,
  new_status public.swap_status,
  contact text default null
) returns public.swaps
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_swap public.swaps;
  v_contact text := nullif(trim(coalesce(contact, '')), '');
begin
  if v_uid is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;

  select * into v_swap
  from public.swaps s
  where s.id = respond_to_swap.swap_id
  for update;

  if not found or (v_swap.sender_id <> v_uid and v_swap.receiver_id <> v_uid) then
    raise exception 'Swap not found' using errcode = 'P0002';
  end if;

  if new_status = 'accepted' then
    if v_swap.status <> 'pending' then
      raise exception 'Only pending swaps can be accepted' using errcode = '22023';
    end if;
    if v_swap.receiver_id <> v_uid then
      raise exception 'Only the receiver can accept this swap' using errcode = '42501';
    end if;
    if v_contact is null or char_length(v_contact) > 200 then
      raise exception 'Contact detail (1-200 characters) is required to accept' using errcode = '22023';
    end if;

    update public.swaps s
    set status = 'accepted',
        receiver_contact = v_contact
    where s.id = v_swap.id
    returning * into v_swap;

  elsif new_status = 'declined' then
    if v_swap.status <> 'pending' then
      raise exception 'Only pending swaps can be declined' using errcode = '22023';
    end if;
    if v_swap.receiver_id <> v_uid then
      raise exception 'Only the receiver can decline this swap' using errcode = '42501';
    end if;

    update public.swaps s
    set status = 'declined'
    where s.id = v_swap.id
    returning * into v_swap;

  elsif new_status = 'completed' then
    if v_swap.status <> 'accepted' then
      raise exception 'Only accepted swaps can be completed' using errcode = '22023';
    end if;

    update public.swaps s
    set status = 'completed'
    where s.id = v_swap.id
    returning * into v_swap;

  else
    raise exception 'Invalid swap status transition' using errcode = '22023';
  end if;

  return v_swap;
end;
$$;
revoke execute on function public.respond_to_swap(uuid, public.swap_status, text) from public, anon;
grant execute on function public.respond_to_swap(uuid, public.swap_status, text) to authenticated;
