import { NextResponse } from "next/server";
import { dbFail, fail, readBody } from "@/lib/api";
import { POST_SELECT, toPost, type PostRow } from "@/lib/posts";
import { getSession } from "@/lib/supabase/server";
import { createPostSchema } from "@/lib/types";

export async function GET() {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const { data, error } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) return dbFail(error);
  return NextResponse.json((data as unknown as PostRow[]).map((row) => toPost(row, userId)));
}

export async function POST(request: Request) {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const { data: input, response } = await readBody(request, createPostSchema);
  if (response) return response;
  const { data, error } = await supabase.from("posts").insert(input).select(POST_SELECT).single();
  if (error?.code === "23503") return fail(400, "Unknown skill");
  if (error) return dbFail(error);
  return NextResponse.json(toPost(data as unknown as PostRow, userId), { status: 201 });
}
