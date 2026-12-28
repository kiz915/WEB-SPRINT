"use client";

import { useState } from "react";

/** Lets a visitor try the rule that protects contact details. */
export function ContactDemo() {
  const [accepted, setAccepted] = useState(false);
  return (
    <div className="border-2 border-slate-900 bg-white">
      <p className="border-b-2 border-slate-900 px-7 py-4 font-semibold">Example request</p>
      <div className="grid grid-cols-2">
        <p className="bg-accent p-7">
          You teach
          <span className="block font-display text-4xl font-extrabold tracking-tight">Guitar</span>
        </p>
        <p className="bg-brand p-7 text-white">
          You learn
          <span className="block font-display text-4xl font-extrabold tracking-tight">React</span>
        </p>
      </div>
      <div className="flex items-center justify-between gap-6 p-7">
        <p aria-live="polite">
          Their contact
          <span
            className={`mt-1 block w-fit px-2 text-2xl font-bold transition-colors duration-500 ${
              accepted ? "bg-accent-soft text-slate-900" : "bg-slate-900 text-slate-900"
            }`}
          >
            {accepted ? "Now you can both see it" : <span className="text-white">Hidden until you accept</span>}
          </span>
        </p>
        <button type="button" onClick={() => setAccepted(!accepted)} className="btn shrink-0 px-7 py-4 text-base">
          {accepted ? "Start over" : "Accept"}
        </button>
      </div>
    </div>
  );
}
