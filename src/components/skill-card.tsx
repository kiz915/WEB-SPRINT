/** A G chord diagram and a component tag: each skill drawn in its own notation. */
export function GuitarCard({ className = "" }: { className?: string }) {
  return (
    <div className={`flex min-h-72 flex-col justify-between rounded-3xl bg-accent p-8 ${className}`}>
      <p className="text-4xl font-medium tracking-tight xl:text-5xl">Guitar</p>
      <svg viewBox="0 0 220 130" className="w-full max-w-72 self-end text-teach" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M10 10h200" strokeWidth="5" />
        <path d="M10 48h200M10 86h200M10 124h200M10 10v114M50 10v114M90 10v114M130 10v114M170 10v114M210 10v114" />
        <g fill="currentColor" stroke="none">
          <circle cx="50" cy="67" r="10" />
          <circle cx="10" cy="105" r="10" />
          <circle cx="210" cy="105" r="10" />
        </g>
      </svg>
    </div>
  );
}

export function ReactCard({ className = "" }: { className?: string }) {
  return (
    <div className={`flex min-h-72 flex-col justify-between rounded-3xl bg-mist p-8 ${className}`}>
      <p className="text-4xl font-medium tracking-tight xl:text-5xl">React</p>
      <pre aria-hidden="true" className="overflow-hidden font-mono text-sm leading-relaxed text-learn xl:text-base">
        {`function Hello() {\n  return (\n    <h1>I made this</h1>\n  );\n}`}
      </pre>
    </div>
  );
}
