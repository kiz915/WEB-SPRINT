import { NextResponse } from "next/server";
import { z } from "zod";
import { dbFail, fail } from "@/lib/api";
import { getSession } from "@/lib/supabase/server";
import { updateItemSchema } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const { id } = await params;
  if (!z.guid().safeParse(id).success) return fail(404, "Not found");
  const parsed = updateItemSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, parsed.error.issues[0].message);
  const { data, error } = await supabase
    .from("items")
    .update(parsed.data)
    .eq("id", id)
    .select()
    .maybeSingle();
  if (error) return dbFail(error);
  return data ? NextResponse.json(data) : fail(404, "Not found, or you can't edit this");
}

export async function DELETE(_request: Request, { params }: Context) {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const { id } = await params;
  if (!z.guid().safeParse(id).success) return fail(404, "Not found");
  const { data, error } = await supabase.from("items").delete().eq("id", id).select("id");
  if (error) return dbFail(error);
  return data.length ? NextResponse.json({ ok: true }) : fail(404, "Not found, or you can't delete this");
}
