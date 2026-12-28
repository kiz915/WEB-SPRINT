"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createEndorsement,
  getErrorMessage,
  getSwaps,
  updateSwap,
  type Swap,
} from "./api-client";
import { SkillChip, SwapStatusBadge } from "./badges";
import {
  IconAlertCircle,
  IconCheckCircle,
  IconClose,
  IconLayers,
  IconSpinner,
} from "./icons";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(iso: string) {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? "" : dateFormatter.format(parsed);
}

export function SwapsView() {
  const [swaps, setSwaps] = useState<Swap[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"received" | "sent">("received");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Accept modal
  const [acceptTarget, setAcceptTarget] = useState<Swap | null>(null);
  const [acceptContact, setAcceptContact] = useState("");
  const [acceptError, setAcceptError] = useState("");

  // Endorse modal
  const [endorseTarget, setEndorseTarget] = useState<Swap | null>(null);
  const [endorseComment, setEndorseComment] = useState("");
  const [endorseError, setEndorseError] = useState("");

  const loadSwaps = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getSwaps();
      setSwaps(data);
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
        const data = await getSwaps();
        if (active) setSwaps(data);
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
    if (!acceptTarget && !endorseTarget) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape" || busyId) return;
      setAcceptTarget(null);
      setEndorseTarget(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [acceptTarget, endorseTarget, busyId]);

  const received = useMemo(
    () => swaps.filter((s) => s.direction === "received"),
    [swaps],
  );
  const sent = useMemo(
    () => swaps.filter((s) => s.direction === "sent"),
    [swaps],
  );
  const visible = tab === "received" ? received : sent;

  function replaceSwap(updated: Swap) {
    setSwaps((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  }

  async function handleAccept(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!acceptTarget) return;
    const contact = acceptContact.trim();
    if (contact.length < 3) {
      setAcceptError("Enter a contact detail (at least 3 characters) to share with your swap partner.");
      return;
    }
    setBusyId(acceptTarget.id);
    setAcceptError("");
    setNotice(null);
    try {
      const updated = await updateSwap(acceptTarget.id, { status: "accepted", contact });
      replaceSwap(updated);
      setNotice({
        type: "success",
        text: `Swap accepted! You can now see ${updated.other.full_name}'s contact details.`,
      });
      setAcceptTarget(null);
      setAcceptContact("");
    } catch (err) {
      setAcceptError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleStatusAction(swap: Swap, status: "declined" | "completed") {
    setBusyId(swap.id);
    setNotice(null);
    try {
      const updated = await updateSwap(swap.id, { status });
      replaceSwap(updated);
      setNotice({
        type: "success",
        text:
          status === "completed"
            ? `Swap with ${updated.other.full_name} marked complete. You can now endorse their skill!`
            : `Swap request from ${updated.other.full_name} declined.`,
      });
    } catch (err) {
      setNotice({ type: "error", text: getErrorMessage(err) });
    } finally {
      setBusyId(null);
    }
  }

  async function handleEndorse(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!endorseTarget) return;
    const comment = endorseComment.trim();
    if (!comment) {
      setEndorseError("Write a short comment to submit your endorsement.");
      return;
    }
    setBusyId(endorseTarget.id);
    setEndorseError("");
    setNotice(null);
    try {
      await createEndorsement({
        swap_id: endorseTarget.id,
        comment,
      });
      setSwaps((prev) =>
        prev.map((s) => (s.id === endorseTarget.id ? { ...s, endorsed_by_me: true } : s)),
      );
      setNotice({
        type: "success",
        text: `You endorsed ${endorseTarget.other.full_name}!`,
      });
      setEndorseTarget(null);
      setEndorseComment("");
    } catch (err) {
      setEndorseError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleCopyContact(swapId: string, contact: string) {
    try {
      await navigator.clipboard.writeText(contact);
      setCopiedId(swapId);
      window.setTimeout(() => setCopiedId((curr) => (curr === swapId ? null : curr)), 2000);
    } catch {
      setNotice({ type: "error", text: "Couldn't copy automatically—select and copy the contact manually." });
    }
  }

  if (loading) {
    return (
      <div className="space-y-5" role="status" aria-label="Loading swaps">
        <div className="h-9 w-40 animate-pulse rounded-xl bg-slate-200" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card h-40 animate-pulse bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="card mx-auto my-6 max-w-lg border-red-300 bg-red-50 p-6 text-center">
        <IconAlertCircle className="mx-auto h-8 w-8 text-red-700" />
        <h1 className="mt-3 text-lg font-bold text-slate-900">Couldn&apos;t load swaps</h1>
        <p className="mt-1 text-sm text-red-900">{error}</p>
        <button type="button" onClick={loadSwaps} className="btn mt-5">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-5xl font-medium tracking-tight text-slate-900">Swaps</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage incoming and outgoing requests. Contact details unlock once accepted.
          </p>
        </div>
        <Link href="/dashboard/matches" className="btn-outline self-start sm:self-auto">
          Find more matches
        </Link>
      </div>

      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${
            notice.type === "error"
              ? "border-red-300 bg-red-50 text-red-900"
              : "border-teach-muted bg-teach-soft text-teach"
          }`}
        >
          <span className="inline-flex items-start gap-2">
            {notice.type === "error" ? (
              <IconAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <IconCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            {notice.text}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss message"
            className="cursor-pointer rounded p-0.5 hover:bg-black/5"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Direction tabs */}
      <div
        role="tablist"
        aria-label="Swap direction"
        className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "received"}
          onClick={() => setTab("received")}
          className={`cursor-pointer rounded-md px-4 py-2 text-sm font-bold ${
            tab === "received"
              ? "bg-white text-slate-900"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Received ({received.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "sent"}
          onClick={() => setTab("sent")}
          className={`cursor-pointer rounded-md px-4 py-2 text-sm font-bold ${
            tab === "sent"
              ? "bg-white text-slate-900"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Sent ({sent.length})
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="card flex flex-col items-center justify-center px-6 py-14 text-center">
          <IconLayers className="h-10 w-10 text-slate-400" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            No {tab} swap requests yet
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            {tab === "received"
              ? "Requests sent to you by other students will show up here."
              : "Visit Matches to send a swap request to a classmate."}
          </p>
          <Link href="/dashboard/matches" className="btn mt-5">
            Browse matches
          </Link>
        </div>
      ) : (
        <ul className="stagger grid items-start gap-5 xl:grid-cols-2">
          {visible.map((swap) => {
            const isBusy = busyId === swap.id;
            return (
              <li key={swap.id} className="card space-y-5 rounded-3xl p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="break-words text-2xl font-medium tracking-tight text-slate-900">
                      {swap.other.full_name}
                    </h2>
                    <p className="text-sm text-slate-600">
                      {swap.other.department ? `${swap.other.department} • ` : ""}
                      {formatDate(swap.created_at)}
                    </p>
                  </div>
                  <SwapStatusBadge status={swap.status} />
                </div>

                {/* Exchange skills */}
                <div className="flex flex-wrap gap-4">
                  {swap.i_teach && (
                    <div className="space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-teach">
                        You teach
                      </p>
                      <SkillChip name={swap.i_teach.name} variant="teach" />
                    </div>
                  )}
                  {swap.i_learn && (
                    <div className="space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wider text-learn">
                        You learn
                      </p>
                      <SkillChip name={swap.i_learn.name} variant="learn" />
                    </div>
                  )}
                </div>

                {swap.message && (
                  <p className="break-words rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800">
                    {swap.message}
                  </p>
                )}

                {/* Unlocked contact detail (only after accepted/completed) */}
                {swap.other_contact ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teach-muted bg-teach-soft px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-teach">
                        {swap.other.full_name}&apos;s contact
                      </p>
                      <p className="mt-0.5 break-all text-base font-bold text-slate-900">
                        {swap.other_contact}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyContact(swap.id, swap.other_contact!)}
                      className="btn-outline btn-sm shrink-0"
                    >
                      {copiedId === swap.id ? "Copied" : "Copy contact"}
                    </button>
                  </div>
                ) : swap.status === "pending" ? (
                  <p className="text-xs font-medium text-slate-500">
                    Contact details are hidden until this swap is accepted.
                  </p>
                ) : null}

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {swap.direction === "received" && swap.status === "pending" && (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setAcceptTarget(swap);
                          setAcceptContact("");
                          setAcceptError("");
                        }}
                        className="btn-success"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusAction(swap, "declined")}
                        className="btn-outline"
                      >
                        {isBusy && <IconSpinner className="h-4 w-4" />}
                        Decline
                      </button>
                    </>
                  )}

                  {swap.status === "accepted" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusAction(swap, "completed")}
                      className="btn"
                    >
                      {isBusy && <IconSpinner className="h-4 w-4" />}
                      Mark complete
                    </button>
                  )}

                  {swap.status === "completed" && !swap.endorsed_by_me && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        setEndorseTarget(swap);
                        setEndorseComment("");
                        setEndorseError("");
                      }}
                      className="btn-success"
                    >
                      Endorse skill
                    </button>
                  )}

                  {swap.status === "completed" && swap.endorsed_by_me && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-teach-muted bg-teach-soft px-3 py-1 text-xs font-bold text-teach">
                      <IconCheckCircle className="h-3.5 w-3.5" />
                      Endorsed
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Accept modal (asks for contact detail) */}
      {acceptTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Accept swap request"
        >
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => {
              if (!busyId) setAcceptTarget(null);
            }}
          />
          <div className="relative w-full max-w-md rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold text-slate-900">
              Accept swap with {acceptTarget.other.full_name}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Enter your contact detail. Both of you will be able to see each other&apos;s contact
              info right after you accept.
            </p>
            <form onSubmit={handleAccept} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="accept-contact" className="block text-sm font-semibold text-slate-800">
                  Your contact detail <span className="text-red-700">*</span>
                </label>
                <input
                  id="accept-contact"
                  value={acceptContact}
                  onChange={(e) => setAcceptContact(e.target.value)}
                  required
                  minLength={3}
                  maxLength={120}
                  autoFocus
                  placeholder="Phone, WhatsApp, email, or Instagram handle"
                  className="input"
                />
              </div>

              {acceptError && (
                <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-900">
                  {acceptError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={Boolean(busyId)}
                  onClick={() => setAcceptTarget(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" disabled={Boolean(busyId)} className="btn-success">
                  {busyId === acceptTarget.id && <IconSpinner className="h-4 w-4" />}
                  {busyId === acceptTarget.id ? "Accepting..." : "Accept swap"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Endorse modal */}
      {endorseTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Endorse skill"
        >
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => {
              if (!busyId) setEndorseTarget(null);
            }}
          />
          <div className="relative w-full max-w-md rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold text-slate-900">
              Endorse {endorseTarget.other.full_name}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {endorseTarget.i_learn
                ? `Recognize their skill in ${endorseTarget.i_learn.name}.`
                : endorseTarget.i_teach
                  ? `Leave an endorsement for swapping ${endorseTarget.i_teach.name}.`
                  : "Add an optional note about your swap experience."}
            </p>
            <form onSubmit={handleEndorse} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="endorse-comment" className="block text-sm font-semibold text-slate-800">
                    Comment <span className="text-red-700">*</span>
                  </label>
                  <span className="text-xs font-medium tabular-nums text-slate-500">
                    {endorseComment.length}/300
                  </span>
                </div>
                <textarea
                  id="endorse-comment"
                  value={endorseComment}
                  onChange={(e) => setEndorseComment(e.target.value)}
                  rows={3}
                  required
                  maxLength={300}
                  autoFocus
                  placeholder="Patient teacher and great session!"
                  className="input resize-y"
                />
              </div>

              {endorseError && (
                <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-900">
                  {endorseError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={Boolean(busyId)}
                  onClick={() => setEndorseTarget(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" disabled={Boolean(busyId)} className="btn-success">
                  {busyId === endorseTarget.id && <IconSpinner className="h-4 w-4" />}
                  {busyId === endorseTarget.id ? "Saving..." : "Submit endorsement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
