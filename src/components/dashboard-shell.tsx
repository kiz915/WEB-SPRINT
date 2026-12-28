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
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="flex flex-wrap items-center gap-4 border-b border-slate-200 p-4 lg:sticky lg:top-0 lg:h-screen lg:flex-col lg:flex-nowrap lg:items-stretch lg:border-b-0 lg:border-r lg:p-6">
        <Link href="/dashboard" className="inline-flex items-center gap-2.5 text-xl font-semibold tracking-tight lg:px-3 lg:py-2">
          <BrandMark className="h-6 w-6 text-brand" />
          {siteName}
        </Link>
        <nav aria-label="Main" className="order-last flex w-full gap-1 overflow-x-auto lg:order-none lg:mt-6 lg:flex-1 lg:flex-col">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 font-medium transition-colors duration-300 ${
                isActive(href) ? "bg-white text-slate-900" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 lg:ml-0 lg:flex-col lg:items-stretch">
          <p className="hidden truncate px-3 font-medium lg:block">{userName}</p>
          <SignOutButton fullWidth />
        </div>
      </aside>
      <main key={pathname} className="rise mx-auto w-full min-w-0 max-w-[84rem] px-4 py-8 lg:px-12 lg:py-12">
        {children}
      </main>
    </div>
  );
}
