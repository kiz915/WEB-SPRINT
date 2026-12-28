"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BrandMark,
  IconClose,
  IconDashboard,
  IconHome,
  IconLayers,
  IconMenu,
  IconUsers,
} from "./icons";
import { SignOutButton } from "./sign-out-button";

type Props = {
  siteName: string;
  userName: string;
  children: React.ReactNode;
};

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: IconDashboard, exact: true },
  { href: "/dashboard/matches", label: "Matches", icon: IconUsers, exact: false },
  { href: "/dashboard/swaps", label: "Swaps", icon: IconLayers, exact: false },
  { href: "/dashboard/profile", label: "Profile", icon: IconHome, exact: false },
];

export function DashboardShell({ siteName, userName, children }: Props) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const initials = (userName.trim() || "S")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  function isActive(href: string, exact: boolean) {
    return exact ? pathname === href : pathname.startsWith(href);
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r-2 border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b-2 border-slate-200 px-5">
          <Link
            href="/dashboard"
            className="inline-flex min-w-0 items-center gap-2.5 font-bold tracking-tight text-slate-900"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand text-white">
              <BrandMark className="h-5 w-5" />
            </span>
            <span className="truncate text-lg">{siteName}</span>
          </Link>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 space-y-1.5 p-3">
          {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
            const active = isActive(href, exact);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-brand text-white"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t-2 border-slate-200 p-4">
          <div className="mb-3 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white"
            >
              {initials}
            </span>
            <p className="min-w-0 flex-1 truncate text-sm font-bold text-slate-900">
              {userName || "Student"}
            </p>
          </div>
          <SignOutButton fullWidth />
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile/tablet header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b-2 border-slate-200 bg-white px-4 lg:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border-2 border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
            >
              <IconMenu className="h-5 w-5" />
            </button>
            <Link href="/dashboard" className="inline-flex min-w-0 items-center gap-2 font-bold text-slate-900">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand text-white">
                <BrandMark className="h-4.5 w-4.5" />
              </span>
              <span className="truncate text-base">{siteName}</span>
            </Link>
          </div>
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white"
          >
            {initials}
          </span>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>

      {/* Mobile slide-over menu */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative flex h-full w-72 max-w-[85vw] flex-col border-r-2 border-slate-200 bg-white">
            <div className="flex h-16 items-center justify-between border-b-2 border-slate-200 px-4">
              <span className="inline-flex items-center gap-2 font-bold text-slate-900">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
                  <BrandMark className="h-4.5 w-4.5" />
                </span>
                {siteName}
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Mobile workspace navigation" className="flex-1 space-y-1.5 p-3">
              {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
                const active = isActive(href, exact);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold ${
                      active
                        ? "bg-brand text-white"
                        : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" />
                    {label}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t-2 border-slate-200 p-4">
              <p className="mb-3 truncate text-sm font-bold text-slate-900">
                {userName || "Student"}
              </p>
              <SignOutButton fullWidth />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
