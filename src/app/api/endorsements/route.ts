import { NextResponse } from "next/server";
import { dbFail, fail, readBody } from "@/lib/api";
import { getSession } from "@/lib/supabase/server";
import { SWAP_SELECT, toSwap, type SwapRow } from "@/lib/swaps";
import { endorsementSchema } from "@/lib/types";

export async function POST(request: Request) {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const { data: input, response } = await readBody(request, endorsementSchema);
  if (response) return response;

  const found = await supabase.from("swaps").select(SWAP_SELECT).eq("id", input.swap_id).maybeSingle();
  if (found.error) return dbFail(found.error);
  if (!found.data) return fail(404, "Swap not found");
  const swap = toSwap(found.data as unknown as SwapRow, userId);
  if (swap.status !== "completed") return fail(409, "Complete the swap before endorsing");

  // Endorse what they taught me, or what they learned if they taught nothing.
  const skill = swap.i_learn ?? swap.i_teach;
  const { error } = await supabase.from("endorsements").insert({
    swap_id: swap.id,
    to_user: swap.other.id,
    skill_id: skill?.id,
    comment: input.comment,
  });
  if (error?.code === "23505") return fail(409, "You already endorsed this swap");
  return error ? dbFail(error) : NextResponse.json({ ok: true }, { status: 201 });
}
