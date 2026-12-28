import { NextResponse } from "next/server";
import type { z } from "zod";

export const fail = (status: number, error: string) => NextResponse.json({ error }, { status });

/** Logs the real error on the server and returns a safe message to the browser. */
export function dbFail(error: { message: string; code?: string }) {
  console.error("Database error:", error.code, error.message);
  return fail(500, "Something went wrong. Please try again.");
}

/** Reads and checks a JSON body. Returns either the data or a ready 400 response. */
export async function readBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<{ data: z.output<T>; response?: never } | { data?: never; response: NextResponse }> {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  return parsed.success
    ? { data: parsed.data }
    : { response: fail(400, parsed.error.issues[0].message) };
}
