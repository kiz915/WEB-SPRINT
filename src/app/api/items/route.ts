import { NextResponse } from "next/server";
import { dbFail, fail } from "@/lib/api";
import { getSession } from "@/lib/supabase/server";
import { createItemSchema } from "@/lib/types";

export async function GET() {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  return error ? dbFail(error) : NextResponse.json(data);
}

export async function POST(request: Request) {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const parsed = createItemSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, parsed.error.issues[0].message);
  // owner_id is filled in by the database from the logged-in user.
  const { data, error } = await supabase.from("items").insert(parsed.data).select().single();
  return error ? dbFail(error) : NextResponse.json(data, { status: 201 });
}
