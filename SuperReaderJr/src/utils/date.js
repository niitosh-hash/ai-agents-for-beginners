/**
 * Returns today's date string in YYYY-MM-DD (device local time).
 */
export function todayString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Returns a fresh 'done' object for today.
 */
export function freshDone() {
  return {
    date: todayString(),
    letters: false,
    phonics: false,
    words: false,
    numbers: false,
    puzzles: false,
  };
}

/**
 * Given a profile, ensure the 'done' flags are for today.
 * If the stored date differs, reset them.
 */
export function ensureDailyReset(profile) {
  const today = todayString();
  if (!profile.done || profile.done.date !== today) {
    return { ...profile, done: freshDone() };
  }
  return profile;
}

/**
 * Count how many activities are done today.
 */
export function countDone(done) {
  if (!done) return 0;
  const keys = ['letters', 'phonics', 'words', 'numbers', 'puzzles'];
  return keys.filter((k) => done[k]).length;
}
