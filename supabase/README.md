# SkillSwap Database

Supabase (PostgreSQL) schema for project `xmitilezyrfneftwcyzb`.

## Migrations
1. `migrations/20261227142640_init.sql` — starter `profiles`, `items`, `handle_new_user()`, `ping()`.
2. `migrations/20261228084650_skillswap.sql` — SkillSwap L1 + L2 tables, RLS, grants, indexes, and RPC functions. Keeps `public.items` intact until the starter Items pages are removed.
3. `migrations/20261228090525_get_swap_contacts.sql` — batched `get_swap_contacts(uuid[])` RPC so contact columns don't need direct `SELECT` access.
4. `migrations/20261228091703_revoke_raw_swap_contacts.sql` — revokes table-level `SELECT` on `swaps`, grants non-contact columns only, and nulls both contact fields in `respond_to_swap()`'s returned row without altering stored data.
5. `seed.sql` — 25 real skills across 5 categories (no fake students).

## Tables
- `profiles`: `id`, `full_name`, `role` (always `'user'` on signup), `department`, `bio`, `created_at`
- `skills`: `id`, `name` (unique, case-insensitive), `category`
- `user_skills`: `user_id`, `skill_id`, `kind` (`'teach' | 'learn'`)
- `swaps`: `id`, `sender_id`, `receiver_id`, `teach_skill_id`, `learn_skill_id`, `message`, `sender_contact`, `receiver_contact`, `status` (`'pending' | 'accepted' | 'declined' | 'completed'`), `created_at`
  - Only one `pending` or `accepted` swap per pair, in either direction.
- `endorsements`: `id`, `swap_id`, `from_user`, `to_user`, `skill_id`, `comment`, `created_at`
  - Only participants of a `completed` swap, endorsing the other person with `coalesce(other_person_taught, other_person_learned)`.

## RPCs (`authenticated` only)
- `supabase.rpc('set_my_skills', { teach: number[], learn: number[] })`
- `supabase.rpc('get_matches')`
- `supabase.rpc('respond_to_swap', { swap_id: string, new_status: 'accepted' | 'declined' | 'completed', contact?: string })`

## Example Queries
```ts
// Skills
const { data: skills } = await supabase.from('skills').select('id, name, category').order('category').order('name');

// My profile + skills (no N+1)
const { data: profile } = await supabase.from('profiles').select('id, full_name, department, bio').eq('id', userId).single();
const { data: mySkills } = await supabase.from('user_skills').select('kind, skills(id, name)').eq('user_id', userId);

// Swaps with related names & skills (no N+1)
const { data: swaps } = await supabase
  .from('swaps')
  .select(`
    id, status, message, sender_contact, receiver_contact, created_at, sender_id, receiver_id,
    sender:profiles!swaps_sender_id_fkey(id, full_name, department),
    receiver:profiles!swaps_receiver_id_fkey(id, full_name, department),
    teach_skill:skills!swaps_teach_skill_id_fkey(id, name),
    learn_skill:skills!swaps_learn_skill_id_fkey(id, name),
    endorsements(from_user)
  `)
  .order('created_at', { ascending: false });
```
