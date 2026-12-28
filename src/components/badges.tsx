import type { SwapStatus } from "./api-client";

export const SWAP_STATUS_META: Record<
  SwapStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  pending: {
    label: "Pending",
    badgeClass: "border-amber-300 bg-amber-50 text-amber-900",
    dotClass: "bg-amber-600",
  },
  accepted: {
    label: "Accepted",
    badgeClass: "border-blue-300 bg-blue-50 text-blue-900",
    dotClass: "bg-blue-700",
  },
  completed: {
    label: "Completed",
    badgeClass: "border-emerald-300 bg-emerald-50 text-emerald-900",
    dotClass: "bg-emerald-700",
  },
  declined: {
    label: "Declined",
    badgeClass: "border-slate-300 bg-slate-100 text-slate-700",
    dotClass: "bg-slate-500",
  },
};

export function SwapStatusBadge({ status }: { status: SwapStatus }) {
  const meta = SWAP_STATUS_META[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function SkillChip({
  name,
  variant = "neutral",
}: {
  name: string;
  variant?: "teach" | "learn" | "neutral";
}) {
  const styles =
    variant === "teach"
      ? "border-emerald-300 bg-teach-soft text-emerald-900"
      : variant === "learn"
        ? "border-amber-300 bg-learn-soft text-amber-900"
        : "border-slate-300 bg-slate-100 text-slate-800";
  return (
    <span className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${styles}`}>
      {name}
    </span>
  );
}
