import type { QueryKey } from "@tanstack/react-query";

/**
 * A push or a hub reconnect reaches many open apps at once (a whole company, or everyone). Each app
 * waits a random moment within this window before refetching, so the refetches reach the server
 * spread out instead of all in the same second.
 */
export const REFRESH_SPREAD_MS = 30_000;

/**
 * How long tenantstore keeps the console's settings in memory on each server
 * (PlatformSettingsCache.Ttl). A refetch sooner than this after a settings push could still read
 * the old value from another server.
 */
export const PLATFORM_SETTINGS_CACHE_MS = 30_000;

/** How long to wait: at least `minMs`, plus a random part of the spread. */
export function refreshDelayMs(
  minMs = 0,
  random: () => number = Math.random,
): number {
  const r = Math.min(Math.max(random(), 0), 1);
  return minMs + Math.floor(r * REFRESH_SPREAD_MS);
}

/** The part of the query client a refresh needs (the app's queryClient, or a fake in tests). */
export interface QueryInvalidator {
  invalidateQueries(filters: { queryKey: QueryKey }): Promise<unknown>;
}

export interface DelayedRefresh {
  /** Refetches these keys (their active queries) after a random delay of at least `minMs`. */
  request(keys: readonly QueryKey[], minMs?: number): void;
  /** Drops every waiting refresh (the hub's owner unmounted). */
  cancel(): void;
}

/**
 * Keys asked for while a refresh is already waiting join it, so a burst of pushes -- or a push and
 * a reconnect -- is still one refetch per key. Refreshes that must wait longer (settings behind a
 * server cache) wait in their own batch.
 */
export function createDelayedRefresh(
  queryClient: QueryInvalidator,
  random: () => number = Math.random,
): DelayedRefresh {
  const batches = new Map<
    number,
    { timer: ReturnType<typeof setTimeout>; keys: Map<string, QueryKey> }
  >();

  return {
    request(keys, minMs = 0) {
      let batch = batches.get(minMs);
      if (!batch) {
        const waiting = new Map<string, QueryKey>();
        const timer = setTimeout(
          () => {
            batches.delete(minMs);
            for (const queryKey of waiting.values()) {
              void queryClient.invalidateQueries({ queryKey });
            }
          },
          refreshDelayMs(minMs, random),
        );
        batch = { timer, keys: waiting };
        batches.set(minMs, batch);
      }
      for (const key of keys) batch.keys.set(JSON.stringify(key), key);
    },
    cancel() {
      for (const batch of batches.values()) clearTimeout(batch.timer);
      batches.clear();
    },
  };
}
