"use client";

import { useState } from "react";

/** Lets a visitor try the rule that protects contact details. */
export function ContactDemo() {
  const [accepted, setAccepted] = useState(false);
  return (
    <div className="overflow-hidden rounded-3xl bg-white">
      <p className="px-7 py-5 text-slate-600">Example request</p>
      <div className="grid grid-cols-2">
        <p className="bg-accent p-7">
          You teach
          <span className="block font-display text-4xl font-medium tracking-tight">Guitar</span>
        </p>
        <p className="bg-mist p-7">
          You learn
          <span className="block font-display text-4xl font-medium tracking-tight">React</span>
        </p>
      </div>
      <div className="flex items-center justify-between gap-6 p-7">
        <p aria-live="polite">
          Their contact
          <span
            className={`mt-1 block w-fit px-2 rounded-md text-xl font-medium transition-colors duration-500 ${
              accepted ? "bg-accent text-slate-900" : "bg-slate-700 text-white"
            }`}
          >
            {accepted ? "Now you can both see it" : "Hidden until you accept"}
          </span>
        </p>
        <button type="button" onClick={() => setAccepted(!accepted)} className="btn shrink-0 px-7 py-4 text-base">
          {accepted ? "Start over" : "Accept"}
        </button>
      </div>
    </div>
  );
}
