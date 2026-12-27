import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";
import { site } from "@/lib/site";
import { getSession } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { supabase, userId } = await getSession();
  if (!userId) redirect("/login");
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", userId)
    .maybeSingle();

  return (
    <div className="mx-auto max-w-5xl px-4 pb-12">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3 py-5">
        <Link href="/dashboard" className="text-lg font-bold">{site.name}</Link>
        <nav className="flex gap-4 text-slate-700">
          <Link href="/dashboard" className="hover:underline">Dashboard</Link>
          <Link href="/dashboard/items" className="hover:underline">Items</Link>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {profile && (
            <span className="text-sm text-slate-600">
              {profile.full_name} ({profile.role})
            </span>
          )}
          <SignOutButton />
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
