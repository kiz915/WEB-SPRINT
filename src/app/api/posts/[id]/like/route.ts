import { NextResponse } from "next/server";
import { z } from "zod";
import { dbFail, fail } from "@/lib/api";
import { getSession } from "@/lib/supabase/server";

type Context = { params: Promise<{ id: string }> };

export async function PUT(_request: Request, { params }: Context) {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const { id } = await params;
  if (!z.guid().safeParse(id).success) return fail(404, "Post not found");
  const { error } = await supabase.from("post_likes").insert({ post_id: id });
  if (error?.code === "23503") return fail(404, "Post not found");
  // 23505 means it is already liked, which is the result the user wanted.
  return error && error.code !== "23505" ? dbFail(error) : NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: Context) {
  const { supabase, userId } = await getSession();
  if (!userId) return fail(401, "Please log in");
  const { id } = await params;
  if (!z.guid().safeParse(id).success) return fail(404, "Post not found");
  const { error } = await supabase
    .from("post_likes")
    .delete()
    .eq("post_id", id)
    .eq("user_id", userId);
  return error ? dbFail(error) : NextResponse.json({ ok: true });
}
