import { NextResponse } from "next/server";
import { dbFail, fail } from "@/lib/api";
import { scoreMatch } from "@/lib/match-score";
import { getSession } from "@/lib/supabase/server";
import type { Match } from "@/lib/types";

export async function GET() {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const [matches, skills] = await Promise.all([
    supabase.rpc("get_matches"),
    supabase.from("user_skills").select("kind").eq("user_id", userId),
  ]);
  const error = matches.error ?? skills.error;
  if (error) return dbFail(error);

  const count = (kind: string) => (skills.data ?? []).filter((s) => s.kind === kind).length;
  const mine = { teach: count("teach"), learn: count("learn") };
  const scored = (matches.data as Omit<Match, "score">[])
    .map((m) => ({ ...m, score: scoreMatch(m, mine) }))
    .sort((a, b) => Number(b.is_mutual) - Number(a.is_mutual) || b.score - a.score);
  return NextResponse.json(scored);
}
