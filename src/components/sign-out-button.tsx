"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      className="btn-outline"
      onClick={async () => {
        await createClient().auth.signOut({ scope: "local" });
        router.push("/");
        router.refresh();
      }}
    >
      Log out
    </button>
  );
}
