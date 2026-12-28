"use client";

import { useState } from "react";
import { getErrorMessage, requestCampusPilot } from "./api-client";
import { IconAlertCircle, IconCheckCircle, IconSpinner } from "./icons";

export function CampusForm() {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    setSending(true);
    setError("");
    try {
      await requestCampusPilot({
        college: text("college"),
        contact_name: text("contact_name"),
        email: text("email"),
        students: text("students") ? Number(text("students")) : null,
      });
      setSent(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div role="status" className="rounded-3xl bg-white p-8 text-slate-900">
        <IconCheckCircle className="h-8 w-8 text-brand" />
        <p className="mt-4 font-display text-2xl font-bold">Request saved</p>
        <p className="mt-2 text-slate-600">We&apos;ll use the email you gave us to follow up.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl bg-white p-6 text-slate-900 sm:p-8">
      <label className="block text-sm font-semibold">
        College
        <input name="college" required minLength={2} maxLength={120} className="input mt-1.5" />
      </label>
      <label className="block text-sm font-semibold">
        Your name
        <input name="contact_name" required maxLength={80} autoComplete="name" className="input mt-1.5" />
      </label>
      <label className="block text-sm font-semibold">
        Work email
        <input name="email" type="email" required maxLength={160} autoComplete="email" className="input mt-1.5" />
      </label>
      <label className="block text-sm font-semibold">
        Number of students (optional)
        <input name="students" type="number" min={1} max={1000000} className="input mt-1.5" />
      </label>
      {error && (
        <p role="alert" className="flex items-start gap-2 text-sm font-medium text-red-800">
          <IconAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      )}
      <button type="submit" disabled={sending} className="btn w-full py-3">
        {sending && <IconSpinner className="h-4 w-4 animate-spin" />}
        {sending ? "Saving" : "Request a pilot"}
      </button>
    </form>
  );
}
