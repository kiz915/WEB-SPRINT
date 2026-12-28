# Prompt: database + integration engineer

Paste everything below into Antigravity.

---
You are the database and integration engineer for SkillSwap, a 90-minute competition that ends at 3:30 PM.
Judges check two things: the app works properly, and it is complete. Choose the simplest working solution.

Read `docs/CONTRACT.md` and `supabase/migrations/0001_init.sql` first. Use the contract's exact names and never
change it. Edit only the `supabase` folder. Work on branch `database`. No long explanations.

**Task 1, live by 2:25.** Write `supabase/migrations/0002_skillswap.sql` with the L1 and L2 tables, indexes on
foreign keys, access rules and the three functions.
- Turn on Row Level Security for every new table and grant only what the contract allows to `authenticated`.
  Grant nothing to `anon`.
- `profiles` currently allows reading only your own row. Change that to any signed-in user, and allow updates to
  only `full_name`, `department` and `bio`.
- For `swaps`, do not grant update. Grant insert only on `receiver_id, teach_skill_id, learn_skill_id, message,
  sender_contact`, so nobody can set the status or sender themselves.
- `respond_to_swap` is `security definer` with `set search_path = ''`. It must check `auth.uid()` and the current
  status itself. `get_matches` and `set_my_skills` are `security invoker`.
- Revoke execute on all three from `public` and `anon`, then grant it to `authenticated`.
- Do not drop `items`. The current app still uses it.

Run it on the Supabase project, using the Supabase connection or by giving me SQL to paste into the SQL Editor.

**Task 2, by 2:30.** Write and run `supabase/seed.sql`:
- About 24 skills in 5 categories: Programming, Design, Music, Languages, Communication.
- 8 demo students, added to `auth.users` with emails like `demo1@example.invalid`, no password, and `full_name` in
  `raw_user_meta_data`. A trigger creates their profiles. Then set department, bio and skills so that most common
  choices produce a match, including React, Python, Guitar, UI Design and Public Speaking.

**Task 3.** Test as two different users that: a stranger can't see a swap, a sender can't accept their own request,
and signed-out visitors can read nothing. Fix any failure before continuing.

Push, open a pull request, then tell the team "tables are live". From 2:35, switch to `docs/prompt-integration.md`.
