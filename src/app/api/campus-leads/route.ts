import { NextResponse } from "next/server";
import { dbFail, fail, readBody } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";
import { campusLeadSchema } from "@/lib/types";

// Public on purpose: colleges send this from the landing page without an account.
export async function POST(request: Request) {
  const { data: input, response } = await readBody(request, campusLeadSchema);
  if (response) return response;
  const supabase = await createClient();
  const { error } = await supabase.from("campus_leads").insert(input);
  if (error?.code === "23505") return fail(409, "We already have a request from this email");
  return error ? dbFail(error) : NextResponse.json({ ok: true }, { status: 201 });
}
