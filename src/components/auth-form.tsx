"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function AuthForm({ initialMode }: { initialMode: "login" | "signup" }) {
  const router = useRouter();
  const [mode, setMode] = useState(initialMode);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setBusy(true);
    setMessage("");

    const { auth } = createClient();
    const { data, error } = signup
      ? await auth.signUp({
          email,
          password,
          options: { data: { full_name: String(form.get("full_name")), role: String(form.get("role")) } },
        })
      : await auth.signInWithPassword({ email, password });

    if (!error && data.session) {
      router.push("/dashboard");
      router.refresh();
      return;
    }
    setBusy(false);
    setMessage(error ? error.message : "Check your email to confirm your account, then log in.");
  }

  return (
    <form onSubmit={submit} className="card space-y-4">
      <h1 className="text-xl font-semibold">{signup ? "Create your account" : "Log in"}</h1>
      {signup && (
        <>
          <label className="block space-y-1">
            <span>Full name</span>
            <input name="full_name" required maxLength={80} autoComplete="name" className="input" />
          </label>
          <label className="block space-y-1">
            <span>I am a</span>
            <select name="role" className="input">
              <option value="user">User</option>
              <option value="provider">Provider</option>
            </select>
          </label>
        </>
      )}
      <label className="block space-y-1">
        <span>Email</span>
        <input name="email" type="email" required autoComplete="email" className="input" />
      </label>
      <label className="block space-y-1">
        <span>Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete={signup ? "new-password" : "current-password"}
          className="input"
        />
      </label>
      {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
      <button disabled={busy} className="btn w-full">
        {busy ? "Please wait..." : signup ? "Sign up" : "Log in"}
      </button>
      <button
        type="button"
        className="w-full cursor-pointer text-sm text-brand underline"
        onClick={() => {
          setMode(signup ? "login" : "signup");
          setMessage("");
        }}
      >
        {signup ? "Already have an account? Log in" : "New here? Create an account"}
      </button>
    </form>
  );
}
