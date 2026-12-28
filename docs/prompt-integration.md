# Prompt: integration (repeat from 2:35)

---
Act as integration engineer for SkillSwap. The time is [TIME] and we finish at 3:30 PM. Fetch all branches and review
open pull requests against `docs/CONTRACT.md`. List mismatches first. Merge passing ones into `main` one at a time,
in this order: database, backend, frontend. Run `npm run lint` and `npm run build` after each. Fix only what blocks the
current level, with the smallest change. Never force-push.

After each merge, wait for Vercel, then test https://web-sprint-sigma.vercel.app with two accounts:
sign up -> choose skills -> see a match -> send a request -> accept -> both see contact -> complete -> endorse.
Report what is broken and who should fix it. No new features after 3:05. Last planned merge is 3:15.
If the live site breaks, use Instant Rollback in Vercel first, then fix the problem.
