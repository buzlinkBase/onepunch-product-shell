import { describe, expect, it } from "vitest";
import { termsLiveSource } from "./terms-live.util";

const source = (
  inCompany: boolean,
  entitlementsPending: boolean,
  flag?: boolean,
) => termsLiveSource({ inCompany, entitlementsPending, flag });

describe("termsLiveSource", () => {
  it("reads the switch from the entitlements inside a company, on or off", () => {
    expect(source(true, false, true)).toBe("entitlements");
    expect(source(true, false, false)).toBe("entitlements");
  });

  it("asks nothing while the entitlements are still loading", () => {
    expect(source(true, true)).toBe("waiting");
  });

  it("asks the public Terms without a company session", () => {
    expect(source(false, true)).toBe("public");
  });

  it("falls back to the public Terms when the entitlements lack it or failed", () => {
    expect(source(true, false)).toBe("public");
  });
});
