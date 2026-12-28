"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { IconLogout, IconSpinner } from "./icons";

export function SignOutButton({ fullWidth = false }: { fullWidth?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleSignOut() {
    setBusy(true);
    try {
      await createClient().auth.signOut({ scope: "local" });
      router.push("/");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleSignOut}
      className={`btn-outline btn-sm ${fullWidth ? "w-full justify-center" : ""}`}
    >
      {busy ? <IconSpinner className="h-3.5 w-3.5" /> : <IconLogout className="h-3.5 w-3.5" />}
      {busy ? "Signing out..." : "Log out"}
    </button>
  );
}
