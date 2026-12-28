import type { Post, PostKind, SkillRef } from "./types";

export const POST_SELECT = `
  id, kind, body, user_id, created_at,
  author:profiles!posts_user_id_fkey(id, full_name, department),
  skill:skills(id, name),
  post_likes(user_id)
`;

export type PostRow = {
  id: string;
  kind: PostKind;
  body: string;
  user_id: string;
  created_at: string;
  author: Post["author"];
  skill: SkillRef | null;
  post_likes: { user_id: string }[];
};

export function toPost(row: PostRow, userId: string): Post {
  return {
    id: row.id,
    kind: row.kind,
    body: row.body,
    skill: row.skill,
    author: row.author,
    likes: row.post_likes.length,
    liked_by_me: row.post_likes.some((l) => l.user_id === userId),
    mine: row.user_id === userId,
    created_at: row.created_at,
  };
}
