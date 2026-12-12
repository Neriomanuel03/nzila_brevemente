export const DAY_MS = 86_400_000;
export const COUNTDOWN_START = Date.parse('2026-12-11T13:38:27Z');
export const INITIAL_MS = 64 * DAY_MS;

/** Contagem cíclica: 64 → 34 dias e depois 63 → 34, indefinidamente. */
export function countdownRemaining(now: number, start = COUNTDOWN_START): number {
  const elapsed = Math.max(0, now - start);
  const firstRun = 30 * DAY_MS;
  if (elapsed < firstRun) return 64 * DAY_MS - elapsed;
  return 63 * DAY_MS - ((elapsed - firstRun) % (29 * DAY_MS));
}

export function splitTime(ms: number) {
  return {
    days: Math.floor(ms / DAY_MS),
    hours: Math.floor((ms % DAY_MS) / 3_600_000),
    minutes: Math.floor((ms % 3_600_000) / 60_000),
    seconds: Math.floor((ms % 60_000) / 1000),
  };
}
