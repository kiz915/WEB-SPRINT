# Prompt: backend developer (Claude Code)

---
You are the backend developer for SkillSwap, a 90-minute competition that ends at 3:30 PM. Judges check two things: the
app works properly, and it is complete. Choose the simplest working solution.

Read `docs/CONTRACT.md` and the existing code in `src/app/api` and `src/lib`. Use the contract's exact names and never
change it. Edit only `src/app/api`, `src/lib` and `src/proxy.ts`. Work on branch `backend`. Add no packages.

1. **By 2:20:** add the contract types and Zod schemas to `src/lib/types.ts` and push, so the frontend can use them.
   Keep the old `items` types until the frontend stops using them.
2. **By 2:35 (L1):** skills, profile and matches routes. Extend the `src/proxy.ts` matcher to cover every `/api` route
   except `/api/health`.
3. **By 2:45 (L1):** swaps routes, using `respond_to_swap` for status changes. Turn each swap around so it reads from
   the logged-in user's side. Return `other_contact` only when the swap is accepted or completed.
4. **By 3:00 (L2):** stats and endorsements routes.
5. **L3:** posts, only if L1 and L2 work on the live site.

Reuse `getSession`, `fail` and `dbFail`. Return 401 when signed out, 400 for bad input and 409 for a duplicate swap.
Until the tables are live, code from the contract. After that, test each route with a real login.
Run `npm run lint` and `npm run build` before each push. Push at least every 15 minutes. No new features after 3:05.
Do not change tables or merge into `main`. Tell me clearly if anything is untested.
