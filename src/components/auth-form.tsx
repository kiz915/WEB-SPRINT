"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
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

type PasswordRule = {
  id: string;
  label: string;
  met: boolean;
};

function getPasswordChecks(password: string): PasswordRule[] {
  return [
    { id: "length", label: "At least 8 characters", met: password.length >= 8 },
    { id: "upper", label: "One uppercase letter (A–Z)", met: /[A-Z]/.test(password) },
    { id: "lower", label: "One lowercase letter (a–z)", met: /[a-z]/.test(password) },
    { id: "number", label: "One number (0–9)", met: /\d/.test(password) },
    { id: "symbol", label: "One special character (!@#$...)", met: /[^A-Za-z0-9]/.test(password) },
  ];
}

function getStrengthMeta(score: number) {
  if (score <= 1) return { label: "Weak", color: "bg-red-600", text: "text-red-800", bars: 1 };
  if (score === 2) return { label: "Fair", color: "bg-amber-500", text: "text-amber-800", bars: 2 };
  if (score <= 4) return { label: "Good", color: "bg-blue-600", text: "text-blue-800", bars: 3 };
  return { label: "Strong", color: "bg-emerald-600", text: "text-emerald-800", bars: 4 };
}

export function AuthForm({ initialMode }: { initialMode: "login" | "signup" }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  const checks = useMemo(() => getPasswordChecks(password), [password]);
  const passedCount = useMemo(() => checks.filter((c) => c.met).length, [checks]);
  const isStrong = passedCount === checks.length;
  const strength = getStrengthMeta(passedCount);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const fullName = String(form.get("full_name") ?? "").trim();

    if (signup) {
      if (!fullName) {
        setFeedback({ type: "error", text: "Please enter your full name." });
        return;
      }
      if (!isStrong) {
        setFeedback({
          type: "error",
          text: "Please create a stronger password that meets all requirements below.",
        });
        return;
      }
      if (password !== confirmPassword) {
        setFeedback({ type: "error", text: "Passwords do not match." });
        return;
      }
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
    setPassword("");
    setConfirmPassword("");
    setFeedback(null);
    setShowPassword(false);
    setShowConfirm(false);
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={signup ? 8 : 6}
              autoComplete={signup ? "new-password" : "current-password"}
              placeholder={signup ? "Create a strong password" : "Enter your password"}
              aria-describedby={signup ? "password-requirements" : undefined}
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

          {signup && (
            <div id="password-requirements" className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-700">Password strength</span>
                <span className={password.length === 0 ? "text-slate-500" : strength.text}>
                  {password.length === 0 ? "Enter password" : strength.label}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((segment) => (
                  <span
                    key={segment}
                    className={`h-1.5 rounded-full transition-colors ${
                      password.length > 0 && segment <= strength.bars
                        ? strength.color
                        : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
              <ul className="space-y-1 text-xs">
                {checks.map((rule) => (
                  <li
                    key={rule.id}
                    className={`flex items-center gap-2 font-medium ${
                      rule.met ? "text-emerald-800" : "text-slate-600"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-block h-2 w-2 shrink-0 rounded-full ${
                        rule.met ? "bg-emerald-600" : "bg-slate-300"
                      }`}
                    />
                    <span>{rule.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {signup && (
          <div className="space-y-1.5">
            <label
              htmlFor="auth-confirm-password"
              className="block text-sm font-semibold text-slate-800"
            >
              Confirm password
            </label>
            <div className="relative">
              <input
                id="auth-confirm-password"
                name="confirm_password"
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
                placeholder="Re-enter your password"
                aria-invalid={passwordsMismatch}
                className="input pr-11"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-slate-500 hover:text-slate-900"
              >
                {showConfirm ? <IconEyeOff className="h-4 w-4" /> : <IconEye className="h-4 w-4" />}
              </button>
            </div>
            {passwordsMatch && (
              <p className="text-xs font-semibold text-emerald-800">Passwords match.</p>
            )}
            {passwordsMismatch && (
              <p className="text-xs font-semibold text-red-800">Passwords do not match.</p>
            )}
          </div>
        )}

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

        <button
          type="submit"
          disabled={busy || (signup && (!isStrong || !passwordsMatch))}
          className="btn w-full py-3 text-base"
        >
          {busy && <IconSpinner className="h-4 w-4" />}
          {busy ? "Please wait..." : signup ? "Create account" : "Log in"}
        </button>
      </form>
    </div>
  );
}
