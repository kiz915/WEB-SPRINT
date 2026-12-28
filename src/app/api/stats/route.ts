import { NextResponse } from "next/server";
import { dbFail, fail } from "@/lib/api";
import { getSession } from "@/lib/supabase/server";
import type { Stats } from "@/lib/types";

export async function GET() {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const [members, taught, matches, swaps, endorsements] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("user_skills").select("kind, skill:skills(name)"),
    supabase.rpc("get_matches"),
    supabase.from("swaps").select("status"),
    supabase.from("endorsements").select("id", { count: "exact", head: true }).eq("to_user", userId),
  ]);
  const error =
    members.error ?? taught.error ?? matches.error ?? swaps.error ?? endorsements.error;
  if (error) return dbFail(error);

  const counts = new Map<string, number>();
  const wanted = new Map<string, number>();
  for (const { kind, skill } of taught.data as unknown as { kind: string; skill: { name: string } }[]) {
    const target = kind === "teach" ? counts : wanted;
    target.set(skill.name, (target.get(skill.name) ?? 0) + 1);
  }
  const statuses = (swaps.data ?? []).map((s) => s.status);
  const stats: Stats = {
    members: members.count ?? 0,
    skills_offered: counts.size,
    my_matches: matches.data.length,
    my_active_swaps: statuses.filter((s) => s === "pending" || s === "accepted").length,
    my_completed_swaps: statuses.filter((s) => s === "completed").length,
    my_endorsements: endorsements.count ?? 0,
    top_skills: [...counts]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, 5),
    // Skills with more learners than teachers, biggest gap first.
    skill_demand: [...wanted]
      .map(([name, count]) => ({ name, wanted: count, taught: counts.get(name) ?? 0 }))
      .filter((s) => s.wanted > s.taught)
      .sort((a, b) => b.wanted - b.taught - (a.wanted - a.taught) || a.name.localeCompare(b.name))
      .slice(0, 5),
  };
  return NextResponse.json(stats);
}
