import type { Match } from "./types";

/**
 * Scores a match from 0 to 100:
 * two-way 50 (one-way 20), my learning goals they cover 30,
 * my teaching skills they need 10, endorsements 10 (full marks at 5).
 */
export function scoreMatch(
  match: Omit<Match, "score">,
  mine: { teach: number; learn: number },
): number {
  const share = (part: number, whole: number) => (whole > 0 ? Math.min(part / whole, 1) : 0);
  return Math.round(
    (match.is_mutual ? 50 : 20) +
      30 * share(match.they_teach.length, mine.learn) +
      10 * share(match.they_want.length, mine.teach) +
      10 * share(match.endorsement_count, 5),
  );
}
