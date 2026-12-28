import { NextResponse } from "next/server";
import { dbFail, fail, readBody } from "@/lib/api";
import { loadProfile } from "@/lib/profile";
import { getSession } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/types";

export async function GET() {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const { profile, error } = await loadProfile(supabase, userId);
  if (error) return dbFail(error);
  return profile ? NextResponse.json(profile) : fail(404, "Profile not found");
}

export async function PUT(request: Request) {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const { data: input, response } = await readBody(request, profileSchema);
  if (response) return response;

  const { teach, learn, ...details } = input;
  // Skills go first: they are the part that can be rejected.
  const skills = await supabase.rpc("set_my_skills", { teach, learn });
  if (skills.error) {
    return skills.error.code === "23503" ? fail(400, "Unknown skill") : dbFail(skills.error);
  }
  const updated = await supabase.from("profiles").update(details).eq("id", userId);
  if (updated.error) return dbFail(updated.error);

  const { profile, error } = await loadProfile(supabase, userId);
  if (error) return dbFail(error);
  return profile ? NextResponse.json(profile) : fail(404, "Profile not found");
}
