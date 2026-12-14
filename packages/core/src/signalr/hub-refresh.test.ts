import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  PLATFORM_SETTINGS_CACHE_MS,
  REFRESH_SPREAD_MS,
  createDelayedRefresh,
  refreshDelayMs,
} from "./hub-refresh";

describe("refreshDelayMs", () => {
  it("spreads the refetch across the window, after the minimum", () => {
    expect(refreshDelayMs(0, () => 0)).toBe(0);
    expect(refreshDelayMs(0, () => 0.5)).toBe(REFRESH_SPREAD_MS / 2);
    expect(refreshDelayMs(PLATFORM_SETTINGS_CACHE_MS, () => 0)).toBe(
      PLATFORM_SETTINGS_CACHE_MS,
    );
  });

  it("stays inside the window whatever the random source returns", () => {
    expect(refreshDelayMs(0, () => 2)).toBe(REFRESH_SPREAD_MS);
    expect(refreshDelayMs(0, () => -1)).toBe(0);
  });
});

describe("createDelayedRefresh", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const setup = () => {
    const invalidateQueries = vi.fn((filters: { queryKey: unknown }) =>
      Promise.resolve(filters),
    );
    const refresh = createDelayedRefresh({ invalidateQueries }, () => 0.5);
    const refetched = () =>
      invalidateQueries.mock.calls.map(([f]) => JSON.stringify(f.queryKey));
    return { refresh, invalidateQueries, refetched };
  };

  it("refetches nothing before the delay, then each key once", () => {
    const { refresh, invalidateQueries, refetched } = setup();

    refresh.request([["a"], ["b"]]);
    refresh.request([["a"]]);
    vi.advanceTimersByTime(REFRESH_SPREAD_MS / 2 - 1);
    expect(invalidateQueries).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(refetched()).toEqual(['["a"]', '["b"]']);
  });

  it("keeps settings refreshes waiting for the server's cache", () => {
    const { refresh, refetched } = setup();

    refresh.request([["now"]]);
    refresh.request([["settings"]], PLATFORM_SETTINGS_CACHE_MS);
    vi.advanceTimersByTime(REFRESH_SPREAD_MS / 2);
    expect(refetched()).toEqual(['["now"]']);

    vi.advanceTimersByTime(PLATFORM_SETTINGS_CACHE_MS);
    expect(refetched()).toEqual(['["now"]', '["settings"]']);
  });

  it("drops waiting refreshes when cancelled", () => {
    const { refresh, invalidateQueries } = setup();

    refresh.request([["a"]]);
    refresh.cancel();
    vi.advanceTimersByTime(REFRESH_SPREAD_MS * 3);

    expect(invalidateQueries).not.toHaveBeenCalled();
  });
});
