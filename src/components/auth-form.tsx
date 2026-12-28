"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  IconAlertCircle,
  IconCheckCircle,
  IconEye,
  IconEyeOff,
  IconSpinner,
} from "./icons";

function friendlyError(error: { code?: string; message: string }) {
  switch (error.code) {
    case "invalid_credentials":
      return "Wrong email or password.";
    case "email_not_confirmed":
      return "Please open the confirmation link in your email first, then log in.";
    case "user_already_exists":
    case "email_exists":
      return "This email already has an account. Log in instead.";
    case "over_email_send_rate_limit":
      return "Too many sign-ups right now. Please try again in a few minutes.";
    default:
      return error.message;
  }
}

type Feedback = { type: "error" | "success"; text: string } | null;

export function AuthForm({ initialMode }: { initialMode: "login" | "signup" }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const fullName = String(form.get("full_name") ?? "").trim();

    if (signup && !fullName) {
      setFeedback({ type: "error", text: "Please enter your full name." });
      return;
    }

    setBusy(true);
    setFeedback(null);

    try {
      const { auth } = createClient();
      const { data, error } = signup
        ? await auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName } },
          })
        : await auth.signInWithPassword({ email, password });

      if (!error && data.session) {
        // New students go straight to /dashboard/profile to pick their skills.
        router.push(signup ? "/dashboard/profile" : "/dashboard");
        router.refresh();
        return;
      }

      if (error) {
        setFeedback({ type: "error", text: friendlyError(error) });
      } else if (signup && data.user?.identities?.length === 0) {
        // Supabase returns no identities when the email is already registered.
        setFeedback({ type: "error", text: "This email already has an account. Log in instead." });
      } else {
        setFeedback({
          type: "success",
          text: "Account created. Check your email to confirm your account, then log in.",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Unable to reach the login service. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  function switchMode(nextMode: "login" | "signup") {
    setMode(nextMode);
    setFeedback(null);
    setShowPassword(false);
  }

  return (
    <div className="card p-6 sm:p-8">
      <div
        role="tablist"
        aria-label="Account mode"
        className="mb-6 grid grid-cols-2 rounded-lg border-2 border-slate-200 bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!signup}
          onClick={() => switchMode("login")}
          className={`cursor-pointer rounded-md py-2 text-sm font-bold ${
            !signup ? "bg-white text-slate-900" : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Log in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={signup}
          onClick={() => switchMode("signup")}
          className={`cursor-pointer rounded-md py-2 text-sm font-bold ${
            signup ? "bg-white text-slate-900" : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Sign up
        </button>
      </div>

      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        {signup ? "Join SkillSwap" : "Welcome back"}
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        {signup
          ? "Create your student account. Next, pick the skills you teach and want to learn."
          : "Log in to see your matches, swaps, and dashboard."}
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        {signup && (
          <div className="space-y-1.5">
            <label htmlFor="auth-full-name" className="block text-sm font-semibold text-slate-800">
              Full name
            </label>
            <input
              id="auth-full-name"
              name="full_name"
              required
              maxLength={80}
              autoComplete="name"
              placeholder="Your name"
              className="input"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="auth-email" className="block text-sm font-semibold text-slate-800">
            Email address
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@college.edu"
            className="input"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="auth-password" className="block text-sm font-semibold text-slate-800">
            Password
          </label>
          <div className="relative">
            <input
              id="auth-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete={signup ? "new-password" : "current-password"}
              placeholder={signup ? "At least 6 characters" : "Enter your password"}
              className="input pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-slate-500 hover:text-slate-900"
            >
              {showPassword ? <IconEyeOff className="h-4 w-4" /> : <IconEye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`flex items-start gap-2.5 rounded-lg border-2 px-3.5 py-2.5 text-sm font-medium ${
              feedback.type === "error"
                ? "border-red-300 bg-red-50 text-red-900"
                : "border-emerald-300 bg-emerald-50 text-emerald-900"
            }`}
          >
            {feedback.type === "error" ? (
              <IconAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <IconCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span className="leading-snug">{feedback.text}</span>
          </div>
        )}

        <button type="submit" disabled={busy} className="btn w-full py-3 text-base">
          {busy && <IconSpinner className="h-4 w-4" />}
          {busy ? "Please wait..." : signup ? "Create account" : "Log in"}
        </button>
      </form>
    </div>
  );
}
