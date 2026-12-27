import { NextResponse } from "next/server";

export const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

/** Logs the real error on the server and returns a safe message to the browser. */
export function dbFail(error: { message: string }) {
  console.error("Database error:", error.message);
  return fail(500, "Something went wrong. Please try again.");
}
