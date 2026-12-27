"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ITEM_STATUSES, STATUS_LABELS, type Item } from "@/lib/types";

type Props = { items: Item[]; userId: string; isProvider: boolean };

export function ItemManager({ items, userId, isProvider }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const busy = saving || refreshing;

  async function send(method: string, url: string, body?: unknown) {
    setError("");
    setSaving(true);
    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setError(result?.error ?? "Something went wrong. Please try again.");
        return false;
      }
      startRefresh(() => router.refresh());
      return true;
    } catch {
      setError("You seem to be offline. Please try again.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (await send("POST", "/api/items", Object.fromEntries(new FormData(form)))) form.reset();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Items</h1>
      <form onSubmit={add} className="card grid gap-3 sm:grid-cols-2">
        <label className="space-y-1">
          <span>Title</span>
          <input name="title" required maxLength={120} className="input" />
        </label>
        <label className="space-y-1">
          <span>Category</span>
          <input name="category" required maxLength={40} defaultValue="General" className="input" />
        </label>
        <label className="space-y-1 sm:col-span-2">
          <span>Description</span>
          <textarea name="description" rows={2} maxLength={2000} className="input" />
        </label>
        <button disabled={busy} className="btn sm:justify-self-start">Add item</button>
      </form>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {items.length === 0 && <p className="text-slate-600">No items yet. Add the first one above.</p>}
      <ul className="space-y-3">
        {items.map((item) => {
          const mine = item.owner_id === userId;
          return (
            <li key={item.id} className="card flex flex-wrap items-center gap-4">
              <div className="min-w-0 flex-1 basis-60">
                <h2 className="font-semibold break-words">{item.title}</h2>
                <p className="break-words text-slate-600">{item.description}</p>
                <p className="mt-1 text-sm text-slate-500">{item.category}</p>
              </div>
              {mine || isProvider ? (
                <select
                  aria-label={`Status of ${item.title}`}
                  value={item.status}
                  disabled={busy}
                  className="input w-auto"
                  onChange={(e) => send("PATCH", `/api/items/${item.id}`, { status: e.target.value })}
                >
                  {ITEM_STATUSES.map((s) => (
                    <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                  ))}
                </select>
              ) : (
                <span className="text-sm">{STATUS_LABELS[item.status]}</span>
              )}
              {mine && (
                <button
                  disabled={busy}
                  className="btn-outline"
                  onClick={() => send("DELETE", `/api/items/${item.id}`)}
                >
                  Delete
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
