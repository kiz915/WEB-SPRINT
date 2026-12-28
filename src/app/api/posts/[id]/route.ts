import { NextResponse } from "next/server";
import { z } from "zod";
import { dbFail, fail } from "@/lib/api";
import { getSession } from "@/lib/supabase/server";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const { id } = await params;
  if (!z.guid().safeParse(id).success) return fail(404, "Post not found");
  const { data, error } = await supabase.from("posts").delete().eq("id", id).select("id");
  if (error) return dbFail(error);
  return data.length ? NextResponse.json({ ok: true }) : fail(404, "Post not found");
}
