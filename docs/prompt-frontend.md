# Prompt: frontend developer

Paste everything below into Antigravity.

---
You are the frontend developer for SkillSwap, a 90-minute competition that ends at 3:30 PM. Judges check two things: the
app works properly, and it is complete. Choose the simplest working solution.

Read `docs/CONTRACT.md`, `README.md` and the existing code in `src/app` and `src/components`. Use the contract's exact
names and never change it. Edit only `src/components` and `src/app`, except `src/app/api`. You may also edit
`src/lib/site.ts`. Work on branch `frontend`. Add no packages.

**Design:** clean, friendly and readable on a projector. White cards, one strong brand color, large text. Reuse `.btn`,
`.btn-outline`, `.input` and `.card`, and set the brand color in `src/app/globals.css`. No neumorphism, glassmorphism,
fake testimonials or made-up numbers. Everything must work on a phone.

1. **By 2:20:** SkillSwap name and headline in `site.ts`, landing page, and signup without the User/Provider choice. New
   users go to `/dashboard/profile`.
2. **By 2:35 (L1):** profile page with teach and learn skill pickers, and the matches page. A skill can't be in both
   lists. Two-way matches get a clear badge and appear first. The request form asks for a message and contact detail.
3. **By 2:45 (L1):** swaps page with received and sent requests. Accepting asks for a contact detail. Show the other
   person's contact once accepted.
4. **By 3:00 (L2):** dashboard numbers, top skills bars, a complete button, and an endorse form on completed swaps.
5. Replace the Items link and pages with Matches, Swaps and Profile.

Until the API works, use mock data in `src/components/mock-data.ts` that matches the contract types. Put every API call
in `src/components/api-client.ts`, so switching to the real API is one small change. **Remove all mock data by 2:45.**
Show loading, empty and error states, and disable buttons while saving.
Run `npm run lint` and `npm run build` before each push. Push at least every 15 minutes and open a pull request. No new
features after 3:05. Do not merge into `main`.
