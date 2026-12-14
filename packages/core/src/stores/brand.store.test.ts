import { beforeEach, describe, expect, it, vi } from "vitest";

const tenant = vi.hoisted(() => ({ id: "t1" as string | null }));
vi.mock("../auth/auth-storage", () => ({
  authStorage: { getTenantId: () => tenant.id },
}));

import { useBrandStore } from "./brand.store";

describe("brand store per company", () => {
  beforeEach(() => {
    tenant.id = "t1";
    useBrandStore.setState({
      byTenant: {},
      primaryColor: null,
      shortNameByTenant: {},
      shortName: null,
      lastTenantId: null,
    });
  });

  it("caches each company's color separately", () => {
    useBrandStore.getState().setPrimaryColor("#ff0000");
    tenant.id = "t2";
    useBrandStore.getState().setPrimaryColor("#0000ff");

    useBrandStore.getState().activateTenant("t1");
    expect(useBrandStore.getState().primaryColor).toBe("#ff0000");
    useBrandStore.getState().activateTenant("t2");
    expect(useBrandStore.getState().primaryColor).toBe("#0000ff");
  });

  it("falls back to default teal for a company with no cached color", () => {
    useBrandStore.getState().setPrimaryColor("#ff0000");
    useBrandStore.getState().activateTenant("t9");
    expect(useBrandStore.getState().primaryColor).toBeNull();
  });

  it("clears the cached color when the company removes its brand color", () => {
    useBrandStore.getState().setPrimaryColor("#ff0000");
    useBrandStore.getState().setPrimaryColor(null);
    expect(useBrandStore.getState().byTenant.t1).toBeUndefined();
  });

  it("caches each company's short name separately", () => {
    useBrandStore.getState().setShortName(" JDA ");
    tenant.id = "t2";
    useBrandStore.getState().setShortName("SLY");

    useBrandStore.getState().activateTenant("t1");
    expect(useBrandStore.getState().shortName).toBe("JDA");
    useBrandStore.getState().activateTenant("t2");
    expect(useBrandStore.getState().shortName).toBe("SLY");
    useBrandStore.getState().activateTenant("t9");
    expect(useBrandStore.getState().shortName).toBeNull();
  });

  it("clears the cached short name when the company blanks it", () => {
    useBrandStore.getState().setShortName("JDA");
    useBrandStore.getState().setShortName("  ");
    expect(useBrandStore.getState().shortName).toBeNull();
    expect(useBrandStore.getState().shortNameByTenant.t1).toBeUndefined();
  });

  it("sign-out keeps the last company's color, drops the short name and keeps the cache", () => {
    useBrandStore.getState().setPrimaryColor("#ff0000");
    useBrandStore.getState().setShortName("JDA");
    tenant.id = null;
    useBrandStore.getState().reset();

    expect(useBrandStore.getState().primaryColor).toBe("#ff0000");
    expect(useBrandStore.getState().shortName).toBeNull();
    useBrandStore.getState().activateTenant("t1");
    expect(useBrandStore.getState().shortName).toBe("JDA");
  });

  it("signed out after a reload, paints the last company's color", async () => {
    useBrandStore.getState().setPrimaryColor("#00aa00");
    tenant.id = null;
    await useBrandStore.persist.rehydrate();
    expect(useBrandStore.getState().primaryColor).toBe("#00aa00");
  });

  it("signed out, a company without a color still shows the default", () => {
    useBrandStore.getState().activateTenant("t9");
    useBrandStore.getState().activateTenant(null);
    expect(useBrandStore.getState().primaryColor).toBeNull();
  });
});
