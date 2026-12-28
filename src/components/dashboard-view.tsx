"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getErrorMessage, getStats, type Stats } from "./api-client";
import {
  IconAlertCircle,
  IconArrowRight,
  IconCheckCircle,
  IconLayers,
  IconUsers,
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

  const maxSkillCount = Math.max(1, ...stats.top_skills.map((s) => s.count));

  const cards = [
    { label: "Members", value: stats.members, href: "/dashboard/matches", icon: IconUsers },
    { label: "Skills offered", value: stats.skills_offered, href: "/dashboard/profile", icon: IconLayers },
    { label: "My matches", value: stats.my_matches, href: "/dashboard/matches", icon: IconUsers },
    { label: "Active swaps", value: stats.my_active_swaps, href: "/dashboard/swaps", icon: IconLayers },
    { label: "Completed swaps", value: stats.my_completed_swaps, href: "/dashboard/swaps", icon: IconCheckCircle },
    { label: "My endorsements", value: stats.my_endorsements, href: "/dashboard/swaps", icon: IconCheckCircle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Live numbers from SkillSwap calculated directly from the database.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/matches" className="btn">
            Find matches
            <IconArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/dashboard/profile" className="btn-outline">
            Edit profile
          </Link>
        </div>
      </div>

      {/* Stats grid */}
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {cards.map(({ label, value, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="card flex flex-col justify-between transition-colors hover:border-brand"
          >
            <div className="flex items-center justify-between gap-2">
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-600">{label}</dt>
              <Icon className="h-4 w-4 shrink-0 text-brand" />
            </div>
            <dd className="mt-3 text-4xl font-bold tabular-nums text-slate-900">{value}</dd>
          </Link>
        ))}
      </dl>

      {/* Top taught skills */}
      <section className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Most-taught skills</h2>
            <p className="text-sm text-slate-600">Top skills offered by students on campus</p>
          </div>
          <Link href="/dashboard/profile" className="text-sm font-semibold text-brand underline underline-offset-4">
            Add yours
          </Link>
        </div>

        {stats.top_skills.length === 0 ? (
          <p className="rounded-lg border-2 border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
            No skills have been offered yet. Add skills you teach in your profile!
          </p>
        ) : (
          <ul className="space-y-3.5">
            {stats.top_skills.map(({ name, count }) => (
              <li key={name} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-sm font-semibold">
                  <span className="truncate text-slate-900">{name}</span>
                  <span className="shrink-0 tabular-nums text-slate-700">
                    {count} {count === 1 ? "teacher" : "teachers"}
                  </span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-md bg-slate-100">
                  <div
                    className="h-full rounded-md bg-brand"
                    style={{ width: `${(count / maxSkillCount) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
