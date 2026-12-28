import type { SupabaseClient } from "@supabase/supabase-js";
import type { SkillRef, Swap, SwapStatus } from "./types";

export const SWAP_SELECT = `
  id, sender_id, receiver_id, message, status, created_at,
  sender:profiles!sender_id(id, full_name, department),
  receiver:profiles!receiver_id(id, full_name, department),
  teach:skills!teach_skill_id(id, name),
  learn:skills!learn_skill_id(id, name),
  endorsements(from_user)
`;

type Person = Swap["other"];
export type SwapRow = {
  id: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  status: SwapStatus;
  created_at: string;
  sender: Person;
  receiver: Person;
  teach: SkillRef | null;
  learn: SkillRef | null;
  endorsements: { from_user: string }[];
};

/** Turns a database row around so it reads from the logged-in user's side. */
export function toSwap(row: SwapRow, userId: string, otherContact: string | null = null): Swap {
  const sent = row.sender_id === userId;
  const shared = row.status === "accepted" || row.status === "completed";
  return {
    id: row.id,
    direction: sent ? "sent" : "received",
    status: row.status,
    message: row.message,
    other: sent ? row.receiver : row.sender,
    i_teach: sent ? row.teach : row.learn,
    i_learn: sent ? row.learn : row.teach,
    other_contact: shared ? otherContact : null,
    endorsed_by_me: row.endorsements.some((e) => e.from_user === userId),
    created_at: row.created_at,
  };
}

/** Loads other_contact in one batched RPC call so raw contact columns aren't read directly. */
export async function toSwapsWithContacts(
  supabase: SupabaseClient,
  rows: SwapRow[],
  userId: string,
): Promise<{ data: Swap[]; error: null } | { data: null; error: { message: string; code?: string } }> {
  const activeIds = rows
    .filter((r) => r.status === "accepted" || r.status === "completed")
    .map((r) => r.id);
  const contacts = new Map<string, string | null>();
  if (activeIds.length > 0) {
    const res = await supabase.rpc("get_swap_contacts", { swap_ids: activeIds });
    if (res.error) return { data: null, error: res.error };
    for (const row of (res.data ?? []) as { swap_id: string; other_contact: string | null }[]) {
      contacts.set(row.swap_id, row.other_contact);
    }
  }
  return {
    data: rows.map((row) => toSwap(row, userId, contacts.get(row.id) ?? null)),
    error: null,
  };
}
