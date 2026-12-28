import type { SupabaseClient } from "@supabase/supabase-js";
import type { MyProfile, SkillRef } from "./types";

export async function loadProfile(supabase: SupabaseClient, userId: string) {
  const [profile, skills] = await Promise.all([
    supabase.from("profiles").select("id, full_name, department, bio").eq("id", userId).maybeSingle(),
    supabase.from("user_skills").select("kind, skill:skills(id, name)").eq("user_id", userId),
  ]);
  const error = profile.error ?? skills.error;
  if (error) return { error, profile: null };
  if (!profile.data) return { error: null, profile: null };

  const rows = skills.data as unknown as { kind: "teach" | "learn"; skill: SkillRef }[];
  const pick = (kind: "teach" | "learn") =>
    rows
      .filter((r) => r.kind === kind)
      .map((r) => r.skill)
      .sort((a, b) => a.name.localeCompare(b.name));
  return {
    error: null,
    profile: { ...profile.data, teach: pick("teach"), learn: pick("learn") } as MyProfile,
  };
}
