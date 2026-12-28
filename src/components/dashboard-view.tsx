"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  getErrorMessage,
  getMatches,
  getMyProfile,
  getStats,
  type Match,
  type MyProfile,
  type Stats,
} from "./api-client";
import {
  IconAlertCircle,
  IconArrowRight,
} from "./icons";

export function DashboardView() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [data, me, found] = await Promise.all([getStats(), getMyProfile(), getMatches()]);
      setStats(data);
      setProfile(me);
      setMatches(found);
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
        const [data, me, found] = await Promise.all([getStats(), getMyProfile(), getMatches()]);
        if (!active) return;
        setStats(data);
        setProfile(me);
        setMatches(found);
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

  if (loading) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading dashboard">
        <div className="h-9 w-44 animate-pulse rounded-lg bg-slate-200" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="card h-28 animate-pulse bg-slate-100" />
          ))}
        </div>
        <div className="card h-56 animate-pulse bg-slate-100" />
      </div>
    );
  }

  if (error || !stats || !profile) {
    return (
      <div role="alert" className="card mx-auto my-6 max-w-lg border-red-300 bg-red-50 p-6 text-center">
        <IconAlertCircle className="mx-auto h-8 w-8 text-red-700" />
        <h1 className="mt-3 text-lg font-bold text-slate-900">Couldn&apos;t load dashboard</h1>
        <p className="mt-1 text-sm text-red-900">{error || "Stats are unavailable right now."}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <button type="button" onClick={loadStats} className="btn">
            Try again
          </button>
          <Link href="/dashboard/profile" className="btn-outline">
            Open profile
          </Link>
        </div>
      </div>
    );
  }

  const mine = [
    { label: "Active swaps", value: stats.my_active_swaps },
    { label: "Completed swaps", value: stats.my_completed_swaps },
    { label: "Endorsements", value: stats.my_endorsements },
  ];

  return (
    <div className="space-y-16">
      <section className="grid lg:grid-cols-2">
        <h1 className="sr-only">Home</h1>
        <SkillPanel title="You teach" skills={profile.teach} className="bg-accent" />
        <SkillPanel title="You want to learn" skills={profile.learn} className="bg-brand text-white" />
        <dl className="grid grid-cols-3 bg-slate-900 text-white lg:col-span-2">
          {mine.map(({ label, value }) => (
            <div key={label} className="flex items-baseline justify-between gap-4 px-8 py-6">
              <dt className="font-semibold text-slate-300">{label}</dt>
              <dd className="font-display text-4xl font-extrabold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <div className="flex items-end justify-between gap-6">
          <h2 className="text-5xl font-extrabold tracking-tighter">Your best matches</h2>
          <Link href="/dashboard/matches" className="btn">
            See all {stats.my_matches}
            <IconArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {matches.length === 0 ? (
          <p className="mt-8 border-t-2 border-slate-900 pt-6 text-lg text-slate-600">
            Nobody fits yet. Adding more skills to your profile gives you more chances.
          </p>
        ) : (
          <ul className="mt-8 border-t-2 border-slate-900">
            {matches.slice(0, 3).map((m) => (
              <li key={m.user_id}>
                <Link
                  href="/dashboard/matches"
                  className="grid grid-cols-[8rem_1fr_1.4fr] items-center gap-6 border-b border-slate-300 py-5 transition-colors hover:bg-accent-soft"
                >
                  <span className="font-display text-5xl font-extrabold tabular-nums tracking-tighter">{m.score}%</span>
                  <span className="min-w-0 truncate text-2xl font-bold tracking-tight">{m.full_name}</span>
                  <span className="text-slate-600">
                    {[
                      m.they_teach.length > 0 && `Teaches you ${m.they_teach.map((s) => s.name).join(", ")}.`,
                      m.they_want.length > 0 && `Wants your ${m.they_want.map((s) => s.name).join(", ")}.`,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-20 lg:grid-cols-2">
        <section>
          <h2 className="text-4xl font-extrabold tracking-tighter">Teachers wanted</h2>
          <p className="mt-1 text-slate-600">Skills with more learners than teachers right now.</p>
          <SkillRows
            empty="Every skill people want has enough teachers."
            rows={stats.skill_demand.map((s) => ({
              name: s.name,
              detail: `${s.wanted} want it, ${s.taught} ${s.taught === 1 ? "teaches" : "teach"} it`,
              share: s.wanted,
            }))}
            barClass="bg-accent"
          />
          <Link href="/dashboard/profile" className="mt-5 inline-block font-semibold underline underline-offset-4">
            I can teach one of these
          </Link>
        </section>
        <section>
          <h2 className="text-4xl font-extrabold tracking-tighter">Most taught</h2>
          <p className="mt-1 text-slate-600">
            {stats.members} {stats.members === 1 ? "member" : "members"}, {stats.skills_offered}{" "}
            {stats.skills_offered === 1 ? "skill" : "skills"} on offer.
          </p>
          <SkillRows
            empty="Nobody has listed a skill to teach yet."
            rows={stats.top_skills.map((s) => ({
              name: s.name,
              detail: `${s.count} ${s.count === 1 ? "teacher" : "teachers"}`,
              share: s.count,
            }))}
            barClass="bg-slate-900"
          />
        </section>
      </div>
    </div>
  );
}

function SkillRows({
  rows,
  empty,
  barClass,
}: {
  rows: { name: string; detail: string; share: number }[];
  empty: string;
  barClass: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.share));
  if (rows.length === 0) {
    return <p className="mt-6 border-t border-slate-300 pt-5 text-slate-600">{empty}</p>;
  }
  return (
    <ul className="mt-6 space-y-5 border-t border-slate-300 pt-5">
      {rows.map((row) => (
        <li key={row.name}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="min-w-0 truncate text-lg font-bold">{row.name}</span>
            <span className="shrink-0 text-sm tabular-nums text-slate-600">{row.detail}</span>
          </div>
          <div className={`mt-2 h-4 ${barClass}`} style={{ width: `${(row.share / max) * 100}%` }} />
        </li>
      ))}
    </ul>
  );
}

function SkillPanel({
  title,
  skills,
  className,
}: {
  title: string;
  skills: { id: number; name: string }[];
  className: string;
}) {
  return (
    <div className={`flex min-h-72 flex-col justify-between gap-8 p-8 ${className}`}>
      <div className="flex items-baseline justify-between gap-4 text-lg font-semibold">
        <h2 className="font-sans">{title}</h2>
        <Link href="/dashboard/profile" className="underline underline-offset-4">
          Edit
        </Link>
      </div>
      <p className="break-words font-display text-5xl font-extrabold leading-none tracking-tighter xl:text-6xl">
        {skills.length === 0
          ? "Nothing yet"
          : skills.slice(0, 4).map((s) => s.name).join(", ") +
            (skills.length > 4 ? ` +${skills.length - 4}` : "")}
      </p>
    </div>
  );
}
