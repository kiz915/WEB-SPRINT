"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  createPost,
  deletePost,
  getErrorMessage,
  getPosts,
  getSkills,
  setPostLike,
  type Post,
  type PostKind,
  type Skill,
} from "./api-client";
import { SkillChip } from "./badges";
import { IconAlertCircle, IconSpinner, IconTrash } from "./icons";

const KINDS: { value: PostKind; label: string; prompt: string }[] = [
  { value: "update", label: "Share an update", prompt: "What did you learn or build?" },
  { value: "teach", label: "Offer to teach", prompt: "What can you help someone with?" },
  { value: "learn", label: "Ask to learn", prompt: "What do you want to be able to do?" },
];

const KIND_LINE: Record<PostKind, string> = {
  update: "shared an update",
  teach: "is offering to teach",
  learn: "wants to learn",
};

function timeAgo(iso: string) {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function FeedView() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [kind, setKind] = useState<PostKind>("update");
  const [body, setBody] = useState("");
  const [skillId, setSkillId] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [confirmId, setConfirmId] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    try {
      const [nextPosts, nextSkills] = await Promise.all([getPosts(), getSkills()]);
      setPosts(nextPosts);
      setSkills(nextSkills);
      setLoadError("");
    } catch (err) {
      setLoadError(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the fetch
    void load();
  }, [load]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPosting(true);
    setError("");
    try {
      const post = await createPost({ kind, body, skill_id: skillId ? Number(skillId) : null });
      setPosts((current) => [post, ...(current ?? [])]);
      setBody("");
      setSkillId("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPosting(false);
    }
  }

  async function run(id: string, action: () => Promise<unknown>, apply: (list: Post[]) => Post[]) {
    setBusyId(id);
    setError("");
    try {
      await action();
      setPosts((current) => current && apply(current));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId("");
    }
  }

  const toggleLike = (post: Post) =>
    run(
      post.id,
      () => setPostLike(post.id, !post.liked_by_me),
      (list) =>
        list.map((p) =>
          p.id === post.id
            ? { ...p, liked_by_me: !post.liked_by_me, likes: p.likes + (post.liked_by_me ? -1 : 1) }
            : p,
        ),
    );

  const remove = (post: Post) =>
    run(
      post.id,
      () => deletePost(post.id),
      (list) => list.filter((p) => p.id !== post.id),
    );

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:items-start">
      <div className="rounded-3xl bg-white p-7 lg:sticky lg:top-10 lg:order-2">
        <h1 className="text-5xl font-medium tracking-tight">Feed</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <fieldset className="flex flex-wrap gap-2">
            <legend className="sr-only">Post type</legend>
            {KINDS.map((k) => (
              <button
                key={k.value}
                type="button"
                aria-pressed={kind === k.value}
                onClick={() => setKind(k.value)}
                className={kind === k.value ? "btn btn-sm" : "btn-outline btn-sm"}
              >
                {k.label}
              </button>
            ))}
          </fieldset>
          <div>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              maxLength={500}
              rows={5}
              aria-label="Post text"
              placeholder={KINDS.find((k) => k.value === kind)?.prompt}
              className="input"
            />
            <p className="text-right text-xs tabular-nums text-slate-500">{body.length}/500</p>
          </div>
          <label className="block text-sm font-semibold">
            Skill{kind === "update" ? " (optional)" : ""}
            <select
              value={skillId}
              onChange={(e) => setSkillId(e.target.value)}
              required={kind !== "update"}
              className="input mt-1.5"
            >
              <option value="">Choose a skill</option>
              {skills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          {error && (
            <p role="alert" className="flex items-start gap-2 text-sm font-medium text-red-800">
              <IconAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}
          <button type="submit" disabled={posting || !body.trim()} className="btn w-full">
            {posting && <IconSpinner className="h-4 w-4 animate-spin" />}
            {posting ? "Posting" : "Post"}
          </button>
        </form>
      </div>

      <section aria-label="Posts">
        {loadError ? (
          <div role="alert" className="card">
            <p className="font-semibold text-red-800">{loadError}</p>
            <button type="button" onClick={load} className="btn mt-4">
              Try again
            </button>
          </div>
        ) : !posts ? (
          <div role="status" aria-label="Loading posts" className="space-y-4">
            <div className="card h-36 animate-pulse" />
            <div className="card h-36 animate-pulse" />
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-3xl bg-accent-soft p-8 sm:p-12">
            <h2 className="text-3xl font-medium tracking-tight">Nobody has posted yet</h2>
            <p className="mt-2 text-slate-600">Offer a skill or ask for one, and start things off.</p>
          </div>
        ) : (
          <ul className="stagger space-y-5">
            {posts.map((post) => (
              <li key={post.id} className="card rounded-3xl sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <p className="min-w-0 text-slate-600">
                    <span className="break-words font-bold text-slate-900">{post.author.full_name}</span>{" "}
                    {KIND_LINE[post.kind]}
                    <span className="block text-sm text-slate-500">
                      {post.author.department && `${post.author.department}, `}
                      {timeAgo(post.created_at)}
                    </span>
                  </p>
                  {post.skill && (
                    <SkillChip
                      name={post.skill.name}
                      variant={post.kind === "update" ? "neutral" : post.kind}
                    />
                  )}
                </div>
                <p className="mt-4 whitespace-pre-wrap break-words text-lg leading-relaxed">{post.body}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={post.liked_by_me}
                    disabled={busyId === post.id}
                    onClick={() => toggleLike(post)}
                    className={`btn-outline btn-sm ${post.liked_by_me ? "border-learn-muted bg-accent-soft text-learn" : ""}`}
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill={post.liked_by_me ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M12 20.5S3.5 15.5 3.5 9.3A4.8 4.8 0 0 1 12 6.300a4.800 4.800 0 0 1 8.500 3c0 6.200-8.500 11.200-8.500 11.200Z" />
                    </svg>
                    {post.liked_by_me ? "Liked" : "Like"}
                    {post.likes > 0 && <span className="tabular-nums">{post.likes}</span>}
                  </button>
                  {!post.mine && post.kind !== "update" && (
                    <Link href="/dashboard/matches" className="btn-outline btn-sm">
                      See my matches
                    </Link>
                  )}
                  {post.mine &&
                    (confirmId === post.id ? (
                      <>
                        <button type="button" disabled={busyId === post.id} onClick={() => remove(post)} className="btn-danger btn-sm">
                          Delete post
                        </button>
                        <button type="button" onClick={() => setConfirmId("")} className="btn-outline btn-sm">
                          Keep it
                        </button>
                      </>
                    ) : (
                      <button type="button" onClick={() => setConfirmId(post.id)} className="btn-outline btn-sm">
                        <IconTrash className="h-4 w-4" />
                        Delete
                      </button>
                    ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
