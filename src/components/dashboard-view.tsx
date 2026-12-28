"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getErrorMessage, getStats, type Stats } from "./api-client";
import {
  IconAlertCircle,
  IconArrowRight,
} from "./icons";

export function DashboardView() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getStats();
      setStats(data);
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
        const data = await getStats();
        if (active) setStats(data);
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

  if (error || !stats) {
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
    <div className="space-y-14">
      <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col justify-between gap-10 rounded-[2rem] bg-brand p-7 text-white sm:p-10">
          <h1 className="max-w-xl text-4xl font-extrabold leading-none tracking-tighter text-balance sm:text-6xl">
            {stats.my_matches === 0
              ? "No matches yet. More skills, more chances."
              : `${stats.my_matches} ${stats.my_matches === 1 ? "student fits" : "students fit"} your skills`}
          </h1>
          <div className="flex flex-wrap gap-3">
            <Link
              href={stats.my_matches === 0 ? "/dashboard/profile" : "/dashboard/matches"}
              className="btn bg-accent px-6 py-3 text-base text-slate-900 hover:bg-white"
            >
              {stats.my_matches === 0 ? "Edit my skills" : "See my matches"}
              <IconArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
        <Link
          href="/dashboard/swaps"
          className="flex flex-col justify-center divide-y divide-slate-200 rounded-[2rem] border border-slate-200 bg-white px-7 py-3 transition-colors hover:border-brand"
        >
          {mine.map(({ label, value }) => (
            <span key={label} className="flex items-baseline justify-between gap-4 py-4">
              <span className="font-semibold text-slate-600">{label}</span>
              <span className="font-display text-4xl font-bold tabular-nums">{value}</span>
            </span>
          ))}
        </Link>
      </section>

      <div className="grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="text-3xl font-bold tracking-tight">Teachers wanted</h2>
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
          <h2 className="text-3xl font-bold tracking-tight">Most taught</h2>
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
            barClass="bg-brand"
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
          <div className={`mt-2 h-2.5 rounded-full ${barClass}`} style={{ width: `${(row.share / max) * 100}%` }} />
        </li>
      ))}
    </ul>
  );
}
