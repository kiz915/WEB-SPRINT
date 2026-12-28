export default function Loading() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading">
      <div className="h-9 w-44 animate-pulse rounded-lg bg-slate-200" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="card h-28 animate-pulse bg-slate-100" />
        ))}
      </div>
      <div className="card h-48 animate-pulse bg-slate-100" />
    </div>
  );
}
