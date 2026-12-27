import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("ping");
  const ok = !error && data === true;
  return NextResponse.json(
    { status: ok ? "ok" : "error", database: ok ? "connected" : "unreachable" },
    { status: ok ? 200 : 503 },
  );
}
