"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandMark, IconArrowRight, IconClose, IconMenu } from "./icons";

const navLinks = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#campus", label: "For colleges" },
];

export function Navbar({ siteName }: { siteName: string }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-slate-50/90 backdrop-blur-sm">
      <div className="section-container flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2 font-semibold tracking-tight text-slate-900"
        >
          <BrandMark className="h-6 w-6 text-brand" />
          <span className="text-xl">{siteName}</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-2 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link href="/login" className="btn-outline">
            Log in
          </Link>
          <Link href="/login?mode=signup" className="btn">
            Sign up
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 md:hidden"
        >
          {menuOpen ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-nav-menu" className="border-t border-slate-200 bg-slate-50 px-4 py-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-full px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-4">
            <Link href="/login" onClick={() => setMenuOpen(false)} className="btn-outline w-full">
              Log in
            </Link>
            <Link
              href="/login?mode=signup"
              onClick={() => setMenuOpen(false)}
              className="btn w-full"
            >
              Sign up
              <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
