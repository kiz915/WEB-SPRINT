# SkillSwap

**Teach what you know. Learn what you don't.**

SkillSwap is a campus network where students exchange skills instead of paying for courses.
Domains: **Social Networking + Skill Development**.

Live site: https://skillswap-skcet.vercel.app

> Status: planned features are listed below. Built in 90 minutes for WebSprint 90.

## The problem
Priya wants to learn React but can't afford a course. Arun, in the next classroom, knows React and
wants to learn guitar, which Priya plays. They never find each other. SkillSwap connects them.

## How it works
1. Sign up and list the skills you can **teach** and want to **learn**.
2. See students who match, with **two-way matches** at the top.
3. Send a swap request with a message.
4. When it's accepted, both students see each other's contact details.
5. After the swap, mark it complete and endorse each other's skill.

## Features
| Level | Features | Live by |
|---|---|---|
| 1. Core | Signup, skill profile, matches, send, accept and decline requests | 2:50 |
| 2. Winning | Dashboard, two-way match badge, complete a swap, endorsements | 3:05 |
| 3. Extra | Community feed, only if Levels 1 and 2 are stable | 3:05 |

Not included: chat, video calls, payments.

## Architecture
```mermaid
flowchart LR
  U[Student's browser] --> F[Next.js pages]
  F --> A[Next.js API routes]
  F -->|login| S[Supabase Auth]
  A -->|checks login and input| D[(Supabase PostgreSQL<br/>Row Level Security)]
  G[GitHub main] -->|auto deploy| V[Vercel]
  V --- F
  V --- A
```

## Database
```mermaid
erDiagram
  profiles ||--o{ user_skills : lists
  skills ||--o{ user_skills : "is listed in"
  profiles ||--o{ swaps : "sends or receives"
  swaps ||--o{ endorsements : earns
```
Exact columns, API routes and rules are in [docs/CONTRACT.md](docs/CONTRACT.md).

## Tech stack
Next.js 16, React 19, TypeScript, Tailwind CSS 4, Zod, Supabase (PostgreSQL, Auth, Row Level
Security), GitHub Actions, Vercel.

## Run it
On Windows, clone outside OneDrive (for example `C:\dev`) to avoid file-lock errors.
```
git clone https://github.com/kiz915/WEB-SPRINT.git
cd WEB-SPRINT
npm install
cp .env.example .env.local
npm run dev
```
Open http://localhost:3000. `/api/health` confirms the database connection.

## Way of working
Everyone uses [docs/MASTER_PROMPT.md](docs/MASTER_PROMPT.md) and sets their role on its first line.

| Role | Owns |
|---|---|
| Backend | `src/app/api`, `src/lib`, `src/proxy.ts` |
| Database + integration | `supabase`, merging, live testing |
| Frontend | other files in `src/app`, `src/components` |

- **Real data only:** no hardcoded users, matches or numbers, no mock files, and no buttons that do nothing.
- Use your own branch, push small changes every 15 minutes and open a pull request.
- Only the integration engineer merges into `main` or changes tables.
- `docs/CONTRACT.md` is the single source of truth. Ask the team before changing it.
- SQL is not deployed by GitHub. Run it in Supabase, then save it in `supabase/migrations`.
- Never commit `.env.local` or a Supabase secret key.

## Timeline
| Time | Backend | Database + integration | Frontend |
|---|---|---|---|
| 2:10-2:20 | Push shared types | Tables and rules | Landing page, signup |
| 2:20-2:35 | Profile, skills, matches API | Tables live 2:25, skill list 2:30 | Profile and matches screens |
| 2:35-2:50 | Swaps API | Merge, **core flow live** | Swaps screen, real API |
| 2:50-3:05 | Stats, endorsements API | Merge and test | Dashboard, endorsements |
| 3:05-3:15 | Fix bugs | Final merges | Fix bugs, check mobile |
| 3:15-3:30 | Rehearse pitch | Test live site, record backup video | Rehearse pitch |

If the core flow isn't live by 2:50, drop endorsements and all three fix the core.

## Live walkthrough (60 seconds, real accounts)
1. Student A signs up, teaches Guitar and wants React.
2. Student B, already signed in on another device, teaches React and wants Guitar.
3. A sees the **two-way match** and sends a request.
4. B accepts, and both now see contact details.
5. They complete the swap, B endorses A, and the dashboard updates.
