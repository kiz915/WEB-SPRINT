import type { SkillRef, Swap, SwapStatus } from "./types";

export const SWAP_SELECT = `
  id, sender_id, receiver_id, message, sender_contact, receiver_contact, status, created_at,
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
  sender_contact: string;
  receiver_contact: string | null;
  status: SwapStatus;
  created_at: string;
  sender: Person;
  receiver: Person;
  teach: SkillRef | null;
  learn: SkillRef | null;
  endorsements: { from_user: string }[];
};

/** Turns a database row around so it reads from the logged-in user's side. */
export function toSwap(row: SwapRow, userId: string): Swap {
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
    other_contact: shared ? (sent ? row.receiver_contact : row.sender_contact) : null,
    endorsed_by_me: row.endorsements.some((e) => e.from_user === userId),
    created_at: row.created_at,
  };
}
