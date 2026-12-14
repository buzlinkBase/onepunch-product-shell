import { describe, expect, it, vi } from "vitest";
import { persistentRetryPolicy, retryDelay, startWithRetry } from "./hub-retry";

const delayAfter = (previousRetryCount: number) =>
  persistentRetryPolicy.nextRetryDelayInMilliseconds({
    previousRetryCount,
    elapsedMilliseconds: 0,
    retryReason: new Error("drop"),
  });

describe("retryDelay", () => {
  const middle = () => 0.5;

  it("backs off and never gives up", () => {
    expect(retryDelay(0, middle)).toBe(500);
    expect(retryDelay(2, middle)).toBe(5_000);
    expect(retryDelay(4, middle)).toBe(30_000);
    expect(retryDelay(500, middle)).toBe(30_000);
  });

  it("spreads each step between half and one and a half times it", () => {
    expect(retryDelay(4, () => 0)).toBe(15_000);
    expect(retryDelay(4, () => 1)).toBe(45_000);
    expect(retryDelay(0, () => 0)).toBe(0);
    expect(retryDelay(0, () => 1)).toBe(1_000);
  });
});

describe("persistentRetryPolicy", () => {
  it("never gives up, and stays within the spread", () => {
    for (const attempt of [0, 2, 4, 500]) {
      const delay = delayAfter(attempt);
      expect(delay).not.toBeNull();
      expect(delay).toBeGreaterThanOrEqual(0);
      expect(delay).toBeLessThanOrEqual(45_000);
    }
  });
});

describe("startWithRetry", () => {
  it("retries a failed start until it succeeds", async () => {
    vi.useFakeTimers();
    const start = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValueOnce();

    const done = startWithRetry(start, () => true);
    await vi.runAllTimersAsync();
    await done;

    expect(start).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });

  it("stops retrying once inactive", async () => {
    vi.useFakeTimers();
    let active = true;
    const start = vi.fn<() => Promise<void>>().mockImplementation(() => {
      active = false;
      return Promise.reject(new Error("aborted"));
    });

    const done = startWithRetry(start, () => active);
    await vi.runAllTimersAsync();
    await done;

    expect(start).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
