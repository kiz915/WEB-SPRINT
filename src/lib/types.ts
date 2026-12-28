import { z } from "zod";

export const ITEM_STATUSES = ["open", "in_progress", "done"] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const STATUS_LABELS: Record<ItemStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  done: "Done",
};

export type Item = {
  id: string;
  owner_id: string | null;
  title: string;
  description: string;
  category: string;
  status: ItemStatus;
  created_at: string;
};

export const createItemSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  description: z.string().trim().max(2000).default(""),
  category: z.string().trim().min(1, "Category is required").max(40),
});

// No defaults here: a partial update must not reset missing fields.
export const updateItemSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().max(2000),
    category: z.string().trim().min(1).max(40),
    status: z.enum(ITEM_STATUSES),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Nothing to update");

// ---------- SkillSwap (see docs/CONTRACT.md) ----------

export type Skill = { id: number; name: string; category: string };
export type SkillRef = { id: number; name: string };
export type SwapStatus = "pending" | "accepted" | "declined" | "completed";
export type MyProfile = {
  id: string;
  full_name: string;
  department: string;
  bio: string;
  teach: SkillRef[];
  learn: SkillRef[];
};
export type Match = {
  user_id: string;
  full_name: string;
  department: string;
  bio: string;
  they_teach: SkillRef[];
  they_want: SkillRef[];
  is_mutual: boolean;
  endorsement_count: number;
};
export type Swap = {
  id: string;
  direction: "sent" | "received";
  status: SwapStatus;
  message: string;
  other: { id: string; full_name: string; department: string };
  /** From the logged-in user's point of view. */
  i_teach: SkillRef | null;
  i_learn: SkillRef | null;
  /** Null until the swap is accepted. */
  other_contact: string | null;
  endorsed_by_me: boolean;
  created_at: string;
};
export type Stats = {
  members: number;
  skills_offered: number;
  my_matches: number;
  my_active_swaps: number;
  my_completed_swaps: number;
  my_endorsements: number;
  top_skills: { name: string; count: number }[];
};

const skillId = z.int().positive().max(2147483647);
const skillIds = z.array(skillId).max(30, "Choose up to 30 skills");
const contact = z.string().trim().min(3, "Add a contact detail").max(120);

export const profileSchema = z
  .object({
    full_name: z.string().trim().min(1, "Name is required").max(80),
    department: z.string().trim().max(80),
    bio: z.string().trim().max(300),
    teach: skillIds,
    learn: skillIds,
  })
  .refine((v) => !v.teach.some((id) => v.learn.includes(id)), "A skill can't be in both lists");

export const createSwapSchema = z
  .object({
    receiver_id: z.guid(),
    teach_skill_id: skillId.nullable(),
    learn_skill_id: skillId.nullable(),
    message: z.string().trim().min(1, "Write a short message").max(500),
    contact,
  })
  .refine((v) => v.teach_skill_id || v.learn_skill_id, "Choose at least one skill");

export const respondSwapSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("accepted"), contact }),
  z.object({ status: z.literal("declined") }),
  z.object({ status: z.literal("completed") }),
]);

export const endorsementSchema = z.object({
  swap_id: z.guid(),
  comment: z.string().trim().min(1, "Write a short comment").max(300),
});
