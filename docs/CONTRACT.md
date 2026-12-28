# SkillSwap contract

Use these exact names. Database and JSON fields are `snake_case`. Levels: L1 core, L2 winning, L3 extra.

## Rules
- There is one kind of user. Everyone can teach and learn, so remove the User/Provider choice from signup.
- A user lists each skill once, as either `teach` or `learn`. Skills come from a fixed list so matching works.
- Swap status: `pending` -> `accepted` or `declined` (receiver only). `accepted` -> `completed` (either person).
- Contact details are stored on the swap, so only its two participants can ever see them.
- The browser never sends its own user id. The server and database use the logged-in user.

## Tables
**profiles** (exists; add the last two columns) L1
`id uuid PK`, `full_name text`, `role`, `created_at`, `department text default ''`, `bio text default ''` (max 300)

**skills** L1: `id int identity PK`, `name text unique`, `category text`

**user_skills** L1: `user_id uuid -> profiles`, `skill_id int -> skills`, `kind enum skill_kind (teach, learn)`,
PK `(user_id, skill_id)`

**swaps** L1: `id uuid PK`, `sender_id uuid default auth.uid() -> profiles`, `receiver_id uuid -> profiles`,
`teach_skill_id int -> skills` (sender teaches this, nullable), `learn_skill_id int -> skills` (sender wants this, nullable),
`message text` (max 500), `sender_contact text`, `receiver_contact text null`,
`status enum swap_status (pending, accepted, declined, completed) default pending`, `created_at`.
Sender and receiver must differ. At least one skill is set. Only one pending or accepted swap per pair, in either direction.

**endorsements** L2: `id uuid PK`, `swap_id uuid -> swaps`, `from_user uuid default auth.uid()`, `to_user uuid`,
`skill_id int`, `comment text` (max 300), `created_at`, unique `(swap_id, from_user)`

**posts** L3: `id uuid PK`, `user_id uuid default auth.uid()`, `body text` (max 500), `created_at`

## Access rules (Row Level Security on every table; no access when signed out)
| Table | Read | Write |
|---|---|---|
| profiles | any signed-in user | own row; only `full_name`, `department`, `bio` |
| skills | any signed-in user | nobody |
| user_skills | any signed-in user | own rows |
| swaps | the two participants | sender inserts as `pending`; status changes only through `respond_to_swap` |
| endorsements | any signed-in user | participant of a `completed` swap, for the other person |
| posts | any signed-in user | insert and delete own |

## Database functions (signed-in users only)
- `set_my_skills(teach int[], learn int[])` L1: replaces my skills in one transaction.
- `get_matches()` L1: every other user who teaches something I want or wants something I teach.
  Returns `user_id, full_name, department, bio, they_teach jsonb, they_want jsonb, is_mutual bool, endorsement_count int`.
  `they_teach` is only skills I want; `they_want` is only skills I teach. Both are arrays of `{id, name}`.
  `is_mutual` is true when both are non-empty. Order: mutual first, then most matching skills.
- `respond_to_swap(swap_id uuid, new_status swap_status, contact text default null)` L1: enforces the status
  rules above. Accepting requires `contact` and saves it as `receiver_contact`. Returns the swap row.

## Types (`src/lib/types.ts`, owned by backend)
```ts
export type Skill = { id: number; name: string; category: string };
export type SkillRef = { id: number; name: string };
export type SwapStatus = "pending" | "accepted" | "declined" | "completed";
export type MyProfile = {
  id: string; full_name: string; department: string; bio: string;
  teach: SkillRef[]; learn: SkillRef[];
};
export type Match = {
  user_id: string; full_name: string; department: string; bio: string;
  they_teach: SkillRef[]; they_want: SkillRef[]; is_mutual: boolean; endorsement_count: number;
};
export type Swap = {
  id: string; direction: "sent" | "received"; status: SwapStatus; message: string;
  other: { id: string; full_name: string; department: string };
  i_teach: SkillRef | null; i_learn: SkillRef | null; // from the logged-in user's point of view
  other_contact: string | null; // null until accepted
  endorsed_by_me: boolean; created_at: string;
};
export type Stats = {
  members: number; skills_offered: number; my_matches: number;
  my_active_swaps: number; my_completed_swaps: number; my_endorsements: number;
  top_skills: { name: string; count: number }[]; // 5 most taught
};
```

## API
Errors are always `{ "error": "message" }` with 400, 401, 404, 409 or 500.

| Route | Level | Body | Success |
|---|---|---|---|
| `GET /api/skills` | L1 | | `Skill[]` |
| `GET /api/profile` | L1 | | `MyProfile` |
| `PUT /api/profile` | L1 | `{full_name, department, bio, teach: number[], learn: number[]}` | `MyProfile` |
| `GET /api/matches` | L1 | | `Match[]` |
| `GET /api/swaps` | L1 | | `Swap[]`, newest first |
| `POST /api/swaps` | L1 | `{receiver_id, teach_skill_id or null, learn_skill_id or null, message, contact}` | 201 `Swap` |
| `PATCH /api/swaps/:id` | L1 | `{status: "accepted", contact}` or `{status: "declined" or "completed"}` | `Swap` |
| `GET /api/stats` | L2 | | `Stats` |
| `POST /api/endorsements` | L2 | `{swap_id, comment}` | 201 `{ok: true}` |
| `GET, POST /api/posts` | L3 | `{body}` | posts with author name |

At least one of `teach_skill_id` and `learn_skill_id` is required. A duplicate active swap returns 409.
The endorsed skill is the one the other person taught, or the one they learned if they taught none.

## Screens
| Page | Level | Shows |
|---|---|---|
| `/` | L1 | Problem, how it works, sign-up button |
| `/login` | L1 | Signup and login. New users go to `/dashboard/profile` |
| `/dashboard/profile` | L1 | Name, department, bio, choose teach and learn skills |
| `/dashboard/matches` | L1 | Match cards, two-way badge, request form with message and contact |
| `/dashboard/swaps` | L1 | Received and sent requests, accept, decline, contact, complete, endorse (L2) |
| `/dashboard` | L2 | Numbers from `Stats`, top skills chart |

Every screen needs loading, empty and error states.

## Added in v2

| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| GET | `/api/posts` | | latest 50 `Post[]` |
| POST | `/api/posts` | `{ kind: teach\|learn\|update, body, skill_id \| null }` (skill required for teach and learn) | 201 `Post` |
| DELETE | `/api/posts/:id` | | `{ ok }` (own posts only) |
| PUT / DELETE | `/api/posts/:id/like` | | `{ ok }` |
| POST | `/api/campus-leads` | `{ college, contact_name, email, students \| null }` | 201 `{ ok }` (public, write only) |

`GET /api/matches` also returns `score` (0-100, formula in `src/lib/match-score.ts`).
`GET /api/stats` also returns `skill_demand` (`{ name, wanted, taught }[]`).
