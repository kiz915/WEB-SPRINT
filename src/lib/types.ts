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
