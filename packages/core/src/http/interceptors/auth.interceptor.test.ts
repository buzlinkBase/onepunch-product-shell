import { describe, expect, it } from "vitest";
import { tokenMatchesTabCompany } from "./auth.interceptor";

const base64url = (value: object) =>
  btoa(JSON.stringify(value))
    .replace(/=+$/, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
const tokenFor = (tenantId?: string) =>
  [
    base64url({ alg: "none" }),
    base64url(tenantId ? { tenantId } : {}),
    "sig",
  ].join(".");

describe("tokenMatchesTabCompany", () => {
  it("accepts a token for the tab's company", () => {
    expect(tokenMatchesTabCompany(tokenFor("t1"), "t1")).toBe(true);
  });

  it("refuses a token for another company", () => {
    expect(tokenMatchesTabCompany(tokenFor("t2"), "t1")).toBe(false);
  });

  it("can't mismatch while either side has no company yet", () => {
    expect(tokenMatchesTabCompany(tokenFor(), "t1")).toBe(true);
    expect(tokenMatchesTabCompany(tokenFor("t1"), null)).toBe(true);
  });
});
