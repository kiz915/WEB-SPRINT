import { NextResponse } from "next/server";
import { dbFail, fail } from "@/lib/api";
import { getSession } from "@/lib/supabase/server";

export async function GET() {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const { data, error } = await supabase
    .from("skills")
    .select("id, name, category")
    .order("category")
    .order("name");
  return error ? dbFail(error) : NextResponse.json(data);
}
