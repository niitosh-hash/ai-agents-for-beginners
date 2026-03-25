/**
 * Compute star rating from a percentage score (0–100).
 * Always awards at least 1 star for completing the activity.
 */
export function computeStars(correctCount, totalCount) {
  if (totalCount === 0) return 1;
  const pct = (correctCount / totalCount) * 100;
  if (pct >= 90) return 3;
  if (pct >= 70) return 2;
  return 1;
}

/**
 * Compute percentage score.
 */
export function computeScore(correctCount, totalCount) {
  if (totalCount === 0) return 0;
  return Math.round((correctCount / totalCount) * 100);
}
