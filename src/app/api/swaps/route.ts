import { NextResponse } from "next/server";
import { dbFail, fail, readBody } from "@/lib/api";
import { getSession } from "@/lib/supabase/server";
import { SWAP_SELECT, toSwap, toSwapsWithContacts, type SwapRow } from "@/lib/swaps";
import { createSwapSchema } from "@/lib/types";

export async function GET() {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  // Row level security returns only swaps this user is part of.
  const { data, error } = await supabase
    .from("swaps")
    .select(SWAP_SELECT)
    .order("created_at", { ascending: false });
  if (error) return dbFail(error);
  const swaps = await toSwapsWithContacts(supabase, data as unknown as SwapRow[], userId);
  return swaps.error ? dbFail(swaps.error) : NextResponse.json(swaps.data);
}

export async function POST(request: Request) {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const { data: input, response } = await readBody(request, createSwapSchema);
  if (response) return response;
  const { contact, ...swap } = input;
  if (swap.receiver_id.toLowerCase() === userId) return fail(400, "You can't swap with yourself");

  // Each skill must really be taught by the person offering it.
  const taught = await supabase
    .from("user_skills")
    .select("user_id, skill_id")
    .eq("kind", "teach")
    .in("user_id", [userId, swap.receiver_id]);
  if (taught.error) return dbFail(taught.error);
  const teaches = (id: string, skill: number | null) =>
    skill === null ||
    taught.data.some((t) => t.user_id === id.toLowerCase() && t.skill_id === skill);
  if (!teaches(userId, swap.teach_skill_id)) return fail(400, "You don't teach that skill");
  if (!teaches(swap.receiver_id, swap.learn_skill_id)) return fail(400, "They don't teach that skill");

  const { data, error } = await supabase
    .from("swaps")
    .insert({ ...swap, sender_contact: contact })
    .select(SWAP_SELECT)
    .single();
  if (error?.code === "23505") return fail(409, "You already have an active swap with this person");
  if (error?.code === "23503") return fail(404, "Student not found");
  if (error) return dbFail(error);
  return NextResponse.json(toSwap(data as unknown as SwapRow, userId), { status: 201 });
}
