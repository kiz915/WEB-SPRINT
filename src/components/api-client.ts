// Contract types (mirrors docs/CONTRACT.md exactly; backend owns src/lib/types.ts).
export type Skill = { id: number; name: string; category: string };
export type SkillRef = { id: number; name: string };
export type SwapStatus = "pending" | "accepted" | "declined" | "completed";

export type MyProfile = {
  id: string;
  full_name: string;
  department: string;
  bio: string;
  teach: SkillRef[];
  learn: SkillRef[];
};

export type Match = {
  user_id: string;
  full_name: string;
  department: string;
  bio: string;
  they_teach: SkillRef[];
  they_want: SkillRef[];
  is_mutual: boolean;
  endorsement_count: number;
  /** 0-100, see src/lib/match-score.ts */
  score: number;
};

export type Swap = {
  id: string;
  direction: "sent" | "received";
  status: SwapStatus;
  message: string;
  other: { id: string; full_name: string; department: string };
  i_teach: SkillRef | null;
  i_learn: SkillRef | null;
  other_contact: string | null;
  endorsed_by_me: boolean;
  created_at: string;
};

export type Stats = {
  members: number;
  skills_offered: number;
  my_matches: number;
  my_active_swaps: number;
  my_completed_swaps: number;
  my_endorsements: number;
  top_skills: { name: string; count: number }[];
  skill_demand: { name: string; wanted: number; taught: number }[];
};

export type PostKind = "teach" | "learn" | "update";
export type Post = {
  id: string;
  kind: PostKind;
  body: string;
  skill: SkillRef | null;
  author: { id: string; full_name: string; department: string };
  likes: number;
  liked_by_me: boolean;
  mine: boolean;
  created_at: string;
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "Network error. Check your connection and try again.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data && typeof data === "object" && typeof data.error === "string"
        ? data.error
        : response.status === 401
          ? "Your session expired. Please log in again."
          : response.status === 404
            ? "This feature or record is not available yet."
            : "Something went wrong. Please try again.";
    throw new ApiError(response.status, message);
  }
  return data as T;
}

export function getSkills() {
  return request<Skill[]>("/api/skills");
}

export function getMyProfile() {
  return request<MyProfile>("/api/profile");
}

export function saveMyProfile(payload: {
  full_name: string;
  department: string;
  bio: string;
  teach: number[];
  learn: number[];
}) {
  return request<MyProfile>("/api/profile", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function getMatches() {
  return request<Match[]>("/api/matches");
}

export function getSwaps() {
  return request<Swap[]>("/api/swaps");
}

export function createSwap(payload: {
  receiver_id: string;
  teach_skill_id: number | null;
  learn_skill_id: number | null;
  message: string;
  contact: string;
}) {
  return request<Swap>("/api/swaps", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateSwap(
  id: string,
  payload:
    | { status: "accepted"; contact: string }
    | { status: "declined" | "completed" },
) {
  return request<Swap>(`/api/swaps/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function getStats() {
  return request<Stats>("/api/stats");
}

export function createEndorsement(payload: { swap_id: string; comment: string }) {
  return request<{ ok: true }>("/api/endorsements", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return "Something went wrong. Please try again.";
}

export function getPosts() {
  return request<Post[]>("/api/posts");
}

export function createPost(payload: { kind: PostKind; body: string; skill_id: number | null }) {
  return request<Post>("/api/posts", { method: "POST", body: JSON.stringify(payload) });
}

export function deletePost(id: string) {
  return request<{ ok: true }>(`/api/posts/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function setPostLike(id: string, liked: boolean) {
  return request<{ ok: true }>(`/api/posts/${encodeURIComponent(id)}/like`, {
    method: liked ? "PUT" : "DELETE",
  });
}

export function requestCampusPilot(payload: {
  college: string;
  contact_name: string;
  email: string;
  students: number | null;
}) {
  return request<{ ok: true }>("/api/campus-leads", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
