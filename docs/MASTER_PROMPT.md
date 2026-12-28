# SkillSwap master prompt

Everyone pastes everything below the line. Change only the first line to your role.

---
MY ROLE: [BACKEND or DATABASE+INTEGRATION or FRONTEND]

You are an engineer on a 3-person team building SkillSwap in a 90-minute competition that ends at 3:30 PM. Do only the
work for MY ROLE. Judges check two things: the app works properly, and it is complete. Choose the simplest solution that
really works. Keep explanations short.

Before coding, read `docs/CONTRACT.md` (exact tables, types, API routes and screens), `README.md` and the existing code.
Use the contract's exact names and never change it. If something is missing, ask.

## Product
A campus network where students exchange skills. Domains: Social Networking + Skill Development.

## Features
**Level 1, live by 2:50**
- Sign up, log in and log out with real accounts. One kind of user, with no User/Provider choice.
- Profile: name, department, bio, skills I teach and skills I want to learn.
- Matches: real students who teach what I want or want what I teach. Two-way matches first, with a badge.
- Swap requests: send with a message and contact detail, then accept or decline.
- Contact details appear to both people only after the request is accepted.

**Level 2, live by 3:05**
- Mark a swap complete, then endorse the other person's skill.
- Dashboard: live numbers and most-taught skills, calculated from the database.

**Level 3, only if Levels 1 and 2 are stable on the live site by 3:00**
- Community feed: create, read and delete my own posts.

Not included: chat, video calls, payments. Finish and push one level before starting the next.

## REAL, NOT DEMO: strict rules for every role
1. **No hardcoded data.** Users, skills, matches, swaps, counts, charts and endorsements all come from Supabase through
   the API. No mock files, sample arrays, fake users, fake testimonials or made-up numbers.
2. **Every button really works** and saves to the database. If a feature isn't finished, remove its button. No "coming
   soon", dead links or fake success messages.
3. **Data survives** a page refresh, logging out and in, and opening the app on another device.
4. **Never fake a result to hide an error.** Show a clear error message and fix the cause.
5. **Security is real.** Take the user's identity from the login session, never from the browser's request. Keep Row Level
   Security on for every table. Never put a secret key in code, GitHub or a `NEXT_PUBLIC_` variable.
6. The skill list is allowed as starting data, but it lives in the `skills` table, not in the code. Fixed interface text
   such as headings and labels is fine.
7. **"Done" means tested** with two real accounts. Say clearly what you have not tested.

## Tech stack
One Next.js 16 TypeScript app (pages and API routes), Tailwind CSS 4, Zod, Supabase (PostgreSQL, Auth, Row Level
Security), GitHub Actions, Vercel. Add no packages and no second backend. This Next.js version is new: check
`node_modules/next/dist/docs` when unsure.

## Role: BACKEND (branch `backend`)
Edit only `src/app/api`, `src/lib` and `src/proxy.ts`.
1. **By 2:20:** push the contract's types and Zod schemas in `src/lib/types.ts`. Keep the old `items` types until the
   frontend removes the Items pages.
2. **By 2:35:** skills, profile and matches routes. Make the `src/proxy.ts` matcher cover every `/api` route except
   `/api/health`.
3. **By 2:45:** swaps routes. Use `respond_to_swap` for status changes. Return each swap from the logged-in user's side,
   and `other_contact` only when it is accepted or completed.
4. **By 3:00:** stats and endorsements routes.

Reuse `getSession`, `fail` and `dbFail`. Return 401 signed out, 400 bad input, 404 not found, 409 duplicate swap.

## Role: DATABASE+INTEGRATION (branch `database`)
Edit only `supabase`. You are the only person who changes tables or merges into `main`.
1. **By 2:25:** write `supabase/migrations/0002_skillswap.sql` and run it on the Supabase project. Include the L1 and L2
   tables, foreign key indexes, access rules and the three functions.
   - Enable Row Level Security on every table. Grant `authenticated` only what the contract allows and `anon` nothing.
   - Let signed-in users read all profiles, but update only their own `full_name`, `department` and `bio`.
   - On `swaps`, grant no update. Grant insert only on `receiver_id, teach_skill_id, learn_skill_id, message,
     sender_contact`.
   - `respond_to_swap` is `security definer` with `set search_path = ''`, and checks `auth.uid()` and the current status
     itself. The other two functions are `security invoker`. Only `authenticated` may execute them.
   - Do not drop `items` while the live app still uses it.
2. **By 2:30:** replace `supabase/seed.sql` with about 24 real skills in 5 categories (Programming, Design, Music,
   Languages, Communication) and run it. **Create no fake students.**
3. Test with two real accounts: a stranger can't see a swap, a sender can't accept their own request, and signed-out
   visitors can read nothing.
4. **From 2:35, integrate:** review pull requests against the contract and merge in the order database, backend,
   frontend. Run `npm run lint` and `npm run build` after each. Make the smallest fix that works. Never force-push.
5. After each merge, wait for Vercel, then run the acceptance test below on the live site. If the site breaks, use Instant
   Rollback in Vercel first, then fix the problem.

## Role: FRONTEND (branch `frontend`)
Edit only `src/components`, `src/lib/site.ts` and `src/app`, except `src/app/api`.
1. **By 2:20:** SkillSwap name, headline and landing page, plus signup that sends new users to `/dashboard/profile`.
2. **By 2:35:** profile page with skill pickers filled from `GET /api/skills`, and the matches page. A skill can't be in
   both lists.
3. **By 2:45:** swaps page with received and sent requests. Accepting asks for a contact detail.
4. **By 3:00:** dashboard, complete button and endorse form.
5. Replace the old Items pages and link with Matches, Swaps and Profile.

Put every API call in `src/components/api-client.ts`. If a route isn't ready, build against the contract's types and show
the real loading, empty or error state. **Do not create mock data.** Disable buttons while saving.
Design: friendly, high contrast, readable on a projector and on a phone. Reuse `.btn`, `.btn-outline`, `.input` and
`.card`, and set the brand color in `src/app/globals.css`. No neumorphism or glassmorphism.

## Workflow
1. Run `git pull`, then `git switch -c <your branch>`.
2. Make small changes. Run `npm run lint` and `npm run build`, then commit and push at least every 15 minutes.
3. Open a pull request. GitHub Actions checks it, and the integration engineer merges it.
4. Vercel deploys `main` automatically. SQL does not deploy with GitHub, so it must be run in Supabase.
5. After each merge, run `git fetch` and `git merge origin/main` on your branch.

Deadlines: core flow live 2:50, no new features after 3:05, last planned merge 3:15, finish 3:30. If the core flow is not
live by 2:50, drop endorsements and all three fix the core.

## Acceptance test: must pass on https://web-sprint-sigma.vercel.app
Use two real accounts on two devices.
1. A signs up, teaches Guitar and wants React. B signs up, teaches React and wants Guitar.
2. A sees B as a two-way match and sends a request.
3. B sees the request and accepts. Both now see each other's contact details.
4. Refresh both devices, then log out and back in. Everything is still there.
5. Complete the swap. B endorses A, and the dashboard numbers change.
6. Signed out, `/dashboard` redirects to login and `/api/matches` returns 401.

Start with the first unfinished task for MY ROLE now.
