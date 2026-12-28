"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createSwap,
  getErrorMessage,
  getMatches,
  type Match,
} from "./api-client";
import { SkillChip } from "./badges";
import {
  IconAlertCircle,
  IconArrowRight,
  IconCheckCircle,
  IconClose,
  IconSearch,
  IconSpinner,
  IconUsers,
} from "./icons";

export function MatchesView() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [mutualOnly, setMutualOnly] = useState(false);

  // Swap request modal state
  const [target, setTarget] = useState<Match | null>(null);
  const [teachSkillId, setTeachSkillId] = useState<number | "">("");
  const [learnSkillId, setLearnSkillId] = useState<number | "">("");
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [sentNotice, setSentNotice] = useState("");

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getMatches();
      setMatches(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const data = await getMatches();
        if (active) setMatches(data);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!target) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !sending) setTarget(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [target, sending]);

  function openRequest(match: Match) {
    setTarget(match);
    setTeachSkillId(match.they_want[0]?.id ?? "");
    setLearnSkillId(match.they_teach[0]?.id ?? "");
    setMessage("");
    setContact("");
    setSendError("");
    setSentNotice("");
  }

  async function submitSwap(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!target) return;

    const teachId = teachSkillId === "" ? null : Number(teachSkillId);
    const learnId = learnSkillId === "" ? null : Number(learnSkillId);
    if (teachId === null && learnId === null) {
      setSendError("Select at least one skill to teach or learn.");
      return;
    }
    if (contact.trim().length < 3) {
      setSendError("Add a contact detail (at least 3 characters) so they can reach you after accepting.");
      return;
    }

    setSending(true);
    setSendError("");
    try {
      await createSwap({
        receiver_id: target.user_id,
        teach_skill_id: teachId,
        learn_skill_id: learnId,
        message: message.trim(),
        contact: contact.trim(),
      });
      const partnerName = target.full_name;
      setTarget(null);
      setSentNotice(`Swap request sent to ${partnerName}.`);
    } catch (err) {
      setSendError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  const mutualCount = useMemo(
    () => matches.filter((m) => m.is_mutual).length,
    [matches],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return matches.filter((m) => {
      if (mutualOnly && !m.is_mutual) return false;
      if (!query) return true;
      const skillNames = [...m.they_teach, ...m.they_want].map((s) => s.name).join(" ");
      return `${m.full_name} ${m.department} ${m.bio} ${skillNames}`
        .toLowerCase()
        .includes(query);
    });
  }, [matches, search, mutualOnly]);

  if (loading) {
    return (
      <div className="space-y-5" role="status" aria-label="Loading matches">
        <div className="h-9 w-48 animate-pulse rounded-lg bg-slate-200" />
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card h-52 animate-pulse bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="card mx-auto my-6 max-w-lg border-red-300 bg-red-50 p-6 text-center">
        <IconAlertCircle className="mx-auto h-8 w-8 text-red-700" />
        <h1 className="mt-3 text-lg font-bold text-slate-900">Couldn&apos;t load matches</h1>
        <p className="mt-1 text-sm text-red-900">{error}</p>
        <button type="button" onClick={loadMatches} className="btn mt-5">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Matches</h1>
          <p className="mt-1 text-sm text-slate-600">
            Real students who teach what you want or want what you teach. Two-way matches come first.
          </p>
        </div>
        <Link href="/dashboard/profile" className="btn-outline self-start sm:self-auto">
          Update my skills
        </Link>
      </div>

      {sentNotice && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
        >
          <span className="inline-flex items-center gap-2">
            <IconCheckCircle className="h-4 w-4 shrink-0" />
            {sentNotice}
          </span>
          <Link href="/dashboard/swaps" className="inline-flex items-center gap-1 underline underline-offset-4">
            View swaps
            <IconArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {matches.length > 0 && (
        <div className="card flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student, department, or skill..."
              aria-label="Search matches"
              className="input pl-9"
            />
          </div>
          <button
            type="button"
            aria-pressed={mutualOnly}
            onClick={() => setMutualOnly((prev) => !prev)}
            className={mutualOnly ? "btn shrink-0" : "btn-outline shrink-0"}
          >
            Two-way only ({mutualCount})
          </button>
        </div>
      )}

      {matches.length === 0 ? (
        <div className="card flex flex-col items-center justify-center px-6 py-14 text-center">
          <IconUsers className="h-10 w-10 text-slate-400" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">No matches yet</h2>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            Make sure you&apos;ve picked skills to teach and learn in your profile. As more students
            join, matches will appear here automatically.
          </p>
          <Link href="/dashboard/profile" className="btn mt-5">
            Edit my profile &amp; skills
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card px-6 py-12 text-center">
          <h2 className="text-base font-bold text-slate-900">No matching students found</h2>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing your search or turning off the two-way filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setMutualOnly(false);
            }}
            className="btn-outline mt-4"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((match) => (
            <article
              key={match.user_id}
              className={`card flex flex-col justify-between gap-4 ${
                match.is_mutual ? "border-brand bg-white" : ""
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="break-words text-lg font-bold text-slate-900">
                      {match.full_name}
                    </h2>
                    {match.department && (
                      <p className="text-sm font-medium text-slate-600">{match.department}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {match.is_mutual && (
                      <span className="rounded-full border border-brand-muted bg-brand-soft px-2.5 py-0.5 text-xs font-bold text-brand-dark">
                        Two-way match
                      </span>
                    )}
                    {match.endorsement_count > 0 && (
                      <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                        {match.endorsement_count}{" "}
                        {match.endorsement_count === 1 ? "endorsement" : "endorsements"}
                      </span>
                    )}
                  </div>
                </div>

                {match.bio && (
                  <p className="break-words text-sm leading-relaxed text-slate-700">{match.bio}</p>
                )}

                {match.they_teach.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                      Teaches (you want)
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {match.they_teach.map((s) => (
                        <SkillChip key={s.id} name={s.name} variant="teach" />
                      ))}
                    </div>
                  </div>
                )}

                {match.they_want.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                      Wants (you teach)
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {match.they_want.map((s) => (
                        <SkillChip key={s.id} name={s.name} variant="learn" />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => openRequest(match)}
                className="btn w-full sm:w-auto sm:self-start"
              >
                Request swap
              </button>
            </article>
          ))}
        </div>
      )}

      {/* Request swap modal */}
      {target && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Request swap with ${target.full_name}`}
        >
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => {
              if (!sending) setTarget(null);
            }}
          />
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border-2 border-slate-200 bg-white p-6">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Request swap with {target.full_name}
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  Your contact detail stays hidden until they accept.
                </p>
              </div>
              <button
                type="button"
                disabled={sending}
                onClick={() => setTarget(null)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={submitSwap} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="swap-teach" className="block text-sm font-semibold text-slate-800">
                    Skill I&apos;ll teach
                  </label>
                  <select
                    id="swap-teach"
                    value={teachSkillId}
                    onChange={(e) =>
                      setTeachSkillId(e.target.value === "" ? "" : Number(e.target.value))
                    }
                    className="input"
                  >
                    <option value="">None</option>
                    {target.they_want.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="swap-learn" className="block text-sm font-semibold text-slate-800">
                    Skill I want to learn
                  </label>
                  <select
                    id="swap-learn"
                    value={learnSkillId}
                    onChange={(e) =>
                      setLearnSkillId(e.target.value === "" ? "" : Number(e.target.value))
                    }
                    className="input"
                  >
                    <option value="">None</option>
                    {target.they_teach.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="swap-message" className="block text-sm font-semibold text-slate-800">
                    Message
                  </label>
                  <span className="text-xs font-medium tabular-nums text-slate-500">
                    {message.length}/500
                  </span>
                </div>
                <textarea
                  id="swap-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                  maxLength={500}
                  required
                  placeholder="Hi! When are you free to meet on campus and swap?"
                  className="input resize-y"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="swap-contact" className="block text-sm font-semibold text-slate-800">
                  Your contact detail <span className="text-red-700">*</span>
                </label>
                <input
                  id="swap-contact"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  required
                  minLength={3}
                  maxLength={120}
                  placeholder="Phone, WhatsApp, email, or Instagram handle"
                  className="input"
                />
              </div>

              {sendError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border-2 border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-900"
                >
                  <IconAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{sendError}</span>
                </div>
              )}

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => setTarget(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" disabled={sending} className="btn">
                  {sending && <IconSpinner className="h-4 w-4" />}
                  {sending ? "Sending..." : "Send request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
