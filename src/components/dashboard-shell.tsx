"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark, IconEdit, IconHome, IconLayers, IconList, IconUsers } from "./icons";
import { SignOutButton } from "./sign-out-button";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: IconHome },
  { href: "/dashboard/feed", label: "Feed", icon: IconList },
  { href: "/dashboard/matches", label: "Matches", icon: IconUsers },
  { href: "/dashboard/swaps", label: "Swaps", icon: IconLayers },
  { href: "/dashboard/profile", label: "Profile", icon: IconEdit },
];

export function DashboardShell({
  siteName,
  userName,
  children,
}: {
  siteName: string;
  userName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-slate-50">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Link href="/dashboard" className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight">
            <BrandMark className="h-6 w-6 text-brand" />
            {siteName}
          </Link>
          <nav aria-label="Main" className="hidden flex-1 gap-1 md:flex">
            {NAV_ITEMS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive(href) ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-200"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex min-w-0 items-center gap-3">
            <span className="hidden max-w-40 truncate text-sm font-semibold lg:block">{userName}</span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">{children}</main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${
              isActive(href) ? "text-brand" : "text-slate-500"
            }`}
          >
            <span className={`rounded-full px-4 py-1 ${isActive(href) ? "bg-brand-soft" : ""}`}>
              <Icon className="h-5 w-5" />
            </span>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
