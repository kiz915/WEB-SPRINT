"use client";

import { useEffect, useState } from "react";

const PAIRS = [
  ["guitar", "React"],
  ["Python", "Spanish"],
  ["Figma", "chess"],
  ["Excel", "guitar"],
];

/** The headline: two full-width bands whose words trade places. Stops after one round. */
export function SwapPoster() {
  const [turn, setTurn] = useState(0);
  const [auto, setAuto] = useState(true);
  const [teach, learn] = PAIRS[turn % PAIRS.length];

  useEffect(() => {
    if (!auto || turn >= PAIRS.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setTurn((t) => t + 1), 2200);
    return () => clearTimeout(timer);
  }, [auto, turn]);

  const line =
    "section-container flex items-baseline gap-[0.22em] overflow-hidden whitespace-nowrap py-[0.1em] font-display text-[clamp(3.25rem,13.5vw,14rem)] font-extrabold leading-[1.02] tracking-[-0.055em]";

  return (
    <div className="relative">
      <h1 aria-label="Trade a skill you have for a skill you want">
        <span aria-hidden="true" className="block bg-accent text-slate-900">
          <span className={line}>
            Trade
            <span className="overflow-hidden pb-[0.14em] pr-[0.08em]">
              <span key={`t${turn}`} className="inline-block animate-word">{teach}</span>
            </span>
          </span>
        </span>
        <span aria-hidden="true" className="block bg-brand text-white">
          <span className={line}>
            for
            <span className="overflow-hidden pb-[0.14em] pr-[0.08em]">
              <span key={`l${turn}`} className="inline-block animate-word">{learn}</span>
            </span>
          </span>
        </span>
      </h1>
      <button
        type="button"
        onClick={() => {
          setAuto(false);
          setTurn((t) => t + 1);
        }}
        aria-label="Show another example swap"
        className="absolute right-6 top-1/2 flex h-20 w-20 -translate-y-1/2 cursor-pointer items-center justify-center bg-slate-900 text-white transition-colors hover:bg-white hover:text-slate-900 lg:right-14 lg:h-28 lg:w-28"
      >
        <svg viewBox="0 0 24 24" className="h-1/2 w-1/2" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M7 20V4M3 8l4-4 4 4M17 4v16M13 16l4 4 4-4" />
        </svg>
      </button>
    </div>
  );
}
