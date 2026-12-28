import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { site } from "@/lib/site";
import { getSession } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { supabase, userId } = await getSession();
  if (!userId) redirect("/login");
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", userId)
    .maybeSingle();

  return (
    <DashboardShell siteName={site.name} userName={profile?.full_name ?? ""}>
      {children}
    </DashboardShell>
  );
}
