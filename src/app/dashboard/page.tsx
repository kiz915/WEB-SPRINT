import { summarize } from "@/lib/stats";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("items").select("status, category");
  if (error) throw new Error(error.message);
  const { total, byStatus, byCategory } = summarize(data);
  const max = Math.max(1, ...byCategory.map((c) => c.count));
  const tiles = [
    ["Total", total],
    ["Open", byStatus.open],
    ["In progress", byStatus.in_progress],
    ["Done", byStatus.done],
  ] as const;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {tiles.map(([label, value]) => (
          <div key={label} className="card">
            <dt className="text-sm text-slate-600">{label}</dt>
            <dd className="mt-1 text-3xl font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <section className="card">
        <h2 className="font-semibold">Items by category</h2>
        {byCategory.length === 0 && <p className="mt-3 text-slate-600">No items yet.</p>}
        <ul className="mt-4 space-y-3">
          {byCategory.map(({ category, count }) => (
            <li
              key={category}
              title={`${category}: ${count} of ${total}`}
              className="grid grid-cols-[6rem_1fr_2rem] items-center gap-3 sm:grid-cols-[10rem_1fr_2rem]"
            >
              <span className="truncate text-sm">{category}</span>
              <span className="h-4 rounded-r bg-brand" style={{ width: `${(count / max) * 100}%` }} />
              <span className="text-right text-sm tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
