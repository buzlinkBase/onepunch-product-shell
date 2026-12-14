import { describe, expect, it } from "vitest";
import {
  OUTAGE_RETRY_FIRST_MS,
  OUTAGE_RETRY_MAX_MS,
  outageRetryDelayMs,
} from "./outage-retry.util";

const middle = () => 0.5;

describe("outageRetryDelayMs", () => {
  it("doubles from the first wait", () => {
    expect(outageRetryDelayMs(0, middle)).toBe(OUTAGE_RETRY_FIRST_MS);
    expect(outageRetryDelayMs(1, middle)).toBe(OUTAGE_RETRY_FIRST_MS * 2);
    expect(outageRetryDelayMs(3, middle)).toBe(OUTAGE_RETRY_FIRST_MS * 8);
  });

  it("never waits longer than the cap, however long the outage", () => {
    expect(outageRetryDelayMs(6, middle)).toBe(OUTAGE_RETRY_MAX_MS);
    expect(outageRetryDelayMs(1_000, middle)).toBe(OUTAGE_RETRY_MAX_MS);
  });

  it("spreads each wait within a quarter either way", () => {
    expect(outageRetryDelayMs(0, () => 0)).toBe(OUTAGE_RETRY_FIRST_MS * 0.75);
    expect(outageRetryDelayMs(0, () => 1)).toBe(OUTAGE_RETRY_FIRST_MS * 1.25);
    expect(outageRetryDelayMs(1_000, () => 1)).toBe(OUTAGE_RETRY_MAX_MS * 1.25);
  });
});
