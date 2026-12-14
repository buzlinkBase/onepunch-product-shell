/** The first automatic retry while a server looks unreachable. */
export const OUTAGE_RETRY_FIRST_MS = 8_000;
/** The longest wait between automatic retries, however long the outage lasts. */
export const OUTAGE_RETRY_MAX_MS = 5 * 60_000;

/**
 * How long to wait before automatic retry number `attempt` (0 = the first): doubling from 8 seconds
 * up to 5 minutes, spread randomly within ±25%. Every open app sees an outage at the same moment; a
 * fixed interval would have them all retry together for as long as it lasts, and all at once the
 * moment the server comes back.
 */
export function outageRetryDelayMs(
  attempt: number,
  random: () => number = Math.random,
): number {
  const step = Math.min(
    OUTAGE_RETRY_FIRST_MS * 2 ** Math.max(0, Math.min(attempt, 10)),
    OUTAGE_RETRY_MAX_MS,
  );
  const r = Math.min(Math.max(random(), 0), 1);
  return Math.round(step * (0.75 + r * 0.5));
}
