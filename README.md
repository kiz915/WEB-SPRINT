# WebSprint starter

Next.js (frontend and API), Supabase (database and login), Vercel (hosting).

## Run it
```
git clone https://github.com/kiz915/WEB-SPRINT.git
cd WEB-SPRINT
npm install
cp .env.example .env.local
npm run dev
```
On Windows, clone outside OneDrive (for example `C:\dev`) to avoid file-lock errors.

Open http://localhost:3000. Check `/api/health` to confirm the database connection.

## Where things are
| Area | Folder |
|---|---|
| Frontend | `src/app` (except `api`), `src/components` |
| Backend | `src/app/api`, `src/lib` |
| Database | `supabase` |
| App name and headline | `src/lib/site.ts` |
| Colors | `src/app/globals.css` |

## API
| Route | Purpose |
|---|---|
| `GET /api/health` | Database check, no login needed |
| `GET, POST /api/items` | List or create items |
| `PATCH, DELETE /api/items/:id` | Update or delete an item |
| `GET /api/stats` | Dashboard numbers |

## Workflow
1. `git switch -c your-branch`, commit, then `git push -u origin your-branch`.
2. Open a pull request. GitHub Actions runs lint and build, and Vercel builds a preview.
3. Merge into `main`. Vercel deploys the live site automatically.

SQL files in `supabase/` are **not** applied automatically. Run them in the Supabase SQL Editor.
Never commit `.env.local` or a Supabase secret key.
