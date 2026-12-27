import { redirect } from "next/navigation";
import { ItemManager } from "@/components/item-manager";
import { getSession } from "@/lib/supabase/server";
import type { Item } from "@/lib/types";

export default async function ItemsPage() {
  const { supabase, userId } = await getSession();
  if (!userId) redirect("/login");
  const [items, profile] = await Promise.all([
    supabase.from("items").select("*").order("created_at", { ascending: false }).limit(100),
    supabase.from("profiles").select("role").eq("id", userId).maybeSingle(),
  ]);
  if (items.error) throw new Error(items.error.message);

  return (
    <ItemManager
      items={items.data as Item[]}
      userId={userId}
      isProvider={profile.data?.role === "provider"}
    />
  );
}
