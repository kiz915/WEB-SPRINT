-- Community feed, likes and campus pilot requests. Adds new tables only.
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kind text not null default 'update' check (kind in ('teach', 'learn', 'update')),
  body text not null check (char_length(body) between 1 and 500),
  skill_id int references public.skills (id),
  created_at timestamptz not null default now()
);
create index posts_created_at_idx on public.posts (created_at desc);
create index posts_user_id_idx on public.posts (user_id);
create index posts_skill_id_idx on public.posts (skill_id);

create table public.post_likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index post_likes_user_id_idx on public.post_likes (user_id);

create table public.campus_leads (
  id uuid primary key default gen_random_uuid(),
  college text not null check (char_length(college) between 2 and 120),
  contact_name text not null check (char_length(contact_name) between 1 and 80),
  email text not null check (char_length(email) between 5 and 160),
  students int check (students between 1 and 1000000),
  created_at timestamptz not null default now()
);
create unique index campus_leads_email_idx on public.campus_leads (lower(email));

alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.campus_leads enable row level security;
revoke all on public.posts, public.post_likes, public.campus_leads from anon, authenticated;

grant select, delete, insert (kind, body, skill_id) on public.posts to authenticated;
grant select, delete, insert (post_id) on public.post_likes to authenticated;
-- Visitors may send a request, but nobody can read requests through the API.
grant insert (college, contact_name, email, students) on public.campus_leads to anon, authenticated;

create policy "posts: signed-in read" on public.posts for select to authenticated using (true);
create policy "posts: insert own" on public.posts for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "posts: delete own" on public.posts for delete to authenticated
  using (user_id = (select auth.uid()));
create policy "likes: signed-in read" on public.post_likes for select to authenticated using (true);
create policy "likes: insert own" on public.post_likes for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "likes: delete own" on public.post_likes for delete to authenticated
  using (user_id = (select auth.uid()));
create policy "leads: anyone can request" on public.campus_leads for insert to anon, authenticated
  with check (true);
