import type { IRetryPolicy } from "@microsoft/signalr";

const RETRY_DELAYS_MS = [0, 2_000, 5_000, 10_000, 30_000];

/**
 * The backoff step, spread randomly between half and one and a half times it (the first, immediate
 * try within a second). After a server restart every open app reconnects: without the spread they
 * would all knock in the same instant, over and over.
 */
export function retryDelay(
  attempt: number,
  random: () => number = Math.random,
): number {
  const base = RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)];
  const r = Math.min(Math.max(random(), 0), 1);
  return Math.round(base * 0.5 + r * Math.max(base, 1_000));
}

/**
 * Reconnects forever, backing off to every 30s. The stock withAutomaticReconnect() gives up
 * after four tries (~42s), after which the hub stayed dead -- no role/sign-out/approval pushes --
 * until the page was reloaded.
 */
export const persistentRetryPolicy: IRetryPolicy = {
  nextRetryDelayInMilliseconds: ({ previousRetryCount }) =>
    retryDelay(previousRetryCount),
};

/**
 * Automatic reconnect only covers drops after a successful start; this retries a failed initial
 * start (e.g. the API was down at page load) on the same backoff. Stops once `isActive()` turns
 * false -- the owning hook unmounted, which also aborts an in-flight start.
 */
export async function startWithRetry(
  start: () => Promise<void>,
  isActive: () => boolean,
): Promise<void> {
  for (let attempt = 1; isActive(); attempt++) {
    try {
      await start();
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, retryDelay(attempt)));
    }
  }
}
