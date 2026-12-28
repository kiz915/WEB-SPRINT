import { NextResponse } from "next/server";
import { z } from "zod";
import { dbFail, fail, readBody } from "@/lib/api";
import { getSession } from "@/lib/supabase/server";
import { SWAP_SELECT, toSwapsWithContacts, type SwapRow } from "@/lib/swaps";
import { respondSwapSchema } from "@/lib/types";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const { id } = await params;
  if (!z.guid().safeParse(id).success) return fail(404, "Swap not found");
  const { data: input, response } = await readBody(request, respondSwapSchema);
  if (response) return response;

  const load = () => supabase.from("swaps").select(SWAP_SELECT).eq("id", id).maybeSingle();
  const before = await load();
  if (before.error) return dbFail(before.error);
  if (!before.data) return fail(404, "Swap not found");
  const row = before.data as unknown as SwapRow;
  const allowed =
    input.status === "completed"
      ? row.status === "accepted"
      : row.status === "pending" && row.receiver_id === userId;
  if (!allowed) return fail(409, "This request can't be changed that way");

  // The database function checks the same rules again, so they can't be bypassed.
  const { error } = await supabase.rpc("respond_to_swap", {
    swap_id: id,
    new_status: input.status,
    contact: input.status === "accepted" ? input.contact : null,
  });
  if (error) return dbFail(error);

  const after = await load();
  if (after.error) return dbFail(after.error);
  const swaps = await toSwapsWithContacts(supabase, [after.data as unknown as SwapRow], userId);
  return swaps.error ? dbFail(swaps.error) : NextResponse.json(swaps.data[0]);
}
