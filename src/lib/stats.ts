import type { Item, ItemStatus } from "./types";

export function summarize(items: Pick<Item, "status" | "category">[]) {
  const byStatus: Record<ItemStatus, number> = { open: 0, in_progress: 0, done: 0 };
  const categories = new Map<string, number>();
  for (const { status, category } of items) {
    byStatus[status]++;
    categories.set(category, (categories.get(category) ?? 0) + 1);
  }
  return {
    total: items.length,
    byStatus,
    byCategory: [...categories]
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count),
  };
}
