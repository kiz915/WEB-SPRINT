/** Two interlocking slabs with a swap mark: the product idea in one picture. */
export function SwapArt({ className = "" }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Example swap: you teach guitar and learn React in return"
      className={`relative select-none font-display ${className}`}
    >
      <div className="mr-[12%] rounded-[2rem] bg-brand p-6 pb-14 text-white sm:p-8 sm:pb-16">
        <p className="text-base font-medium text-brand-muted">You teach</p>
        <p className="text-6xl font-extrabold tracking-tighter sm:text-7xl">Guitar</p>
      </div>
      <div className="relative -mt-6 ml-[12%] rounded-[2rem] bg-accent p-6 pt-14 text-right text-slate-900 sm:p-8 sm:pt-16">
        <p className="text-base font-medium">You learn</p>
        <p className="text-6xl font-extrabold tracking-tighter sm:text-7xl">React</p>
      </div>
      <div className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-8 border-slate-50 bg-slate-900 text-white">
        <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M7 20V4M3 8l4-4 4 4M17 4v16M13 16l4 4 4-4" />
        </svg>
      </div>
    </div>
  );
}
