import { beforeEach, describe, expect, it, vi } from "vitest";

const tenant = vi.hoisted(() => ({ id: "t1" as string | null }));
vi.mock("../auth/auth-storage", () => ({
  authStorage: { getTenantId: () => tenant.id },
}));

import { useBrandStore } from "../stores/brand.store";
import { useThemeStore } from "../stores/theme.store";
import { consumeBrandHandoff, withBrandHandoff } from "./brand-handoff";

function resetStores() {
  useBrandStore.setState({
    byTenant: {},
    primaryColor: null,
    shortNameByTenant: {},
    shortName: null,
    lastTenantId: null,
  });
  useThemeStore.setState({ mode: "light", byTenant: {} });
}

/** Opens the link as the receiving app would: a fresh address, before the first paint. */
function arriveAt(url: string) {
  const target = new URL(url);
  window.history.replaceState(
    null,
    "",
    target.pathname + target.search + target.hash,
  );
}

describe("brand handoff between apps", () => {
  beforeEach(() => {
    tenant.id = "t1";
    resetStores();
    window.history.replaceState(null, "", "/");
  });

  it("carries the company's cached color, mode and short name to the next app", () => {
    useBrandStore.setState({
      byTenant: { t1: "#2563eb" },
      shortNameByTenant: { t1: "ACME" },
    });
    useThemeStore.setState({ mode: "light", byTenant: { t1: "dark" } });
    const url = withBrandHandoff("http://hris.test/dashboard");

    resetStores();
    tenant.id = null; // the next app has no session of its own yet
    arriveAt(url);
    consumeBrandHandoff();

    expect(useBrandStore.getState().primaryColor).toBe("#2563eb");
    expect(useBrandStore.getState().byTenant.t1).toBe("#2563eb");
    expect(useBrandStore.getState().shortName).toBe("ACME");
    expect(useThemeStore.getState().mode).toBe("dark");
    expect(window.location.hash).toBe("");
    expect(window.location.pathname).toBe("/dashboard");
  });

  it("leaves a link that already has a fragment, or no company, unchanged", () => {
    expect(withBrandHandoff("http://a.test/x#keep")).toBe(
      "http://a.test/x#keep",
    );
    tenant.id = null;
    expect(withBrandHandoff("http://a.test/x")).toBe("http://a.test/x");
  });

  it("signed out, carries the last company's brand to the sign-in page", () => {
    useBrandStore.setState({
      byTenant: { t1: "#2563eb" },
      lastTenantId: "t1",
    });
    tenant.id = null;
    const url = withBrandHandoff("http://admin.test/login");

    expect(new URLSearchParams(new URL(url).hash.slice(1)).get("op-c")).toBe(
      "#2563eb",
    );
  });

  it("only caches another company's brand, without applying it", () => {
    useBrandStore.setState({
      byTenant: { t1: "#ff0000" },
      primaryColor: "#ff0000",
    });
    arriveAt("http://a.test/#op-t=t2&op-c=%230000ff&op-m=dark");
    consumeBrandHandoff();

    expect(useBrandStore.getState().primaryColor).toBe("#ff0000");
    expect(useBrandStore.getState().byTenant.t2).toBe("#0000ff");
    expect(useThemeStore.getState().mode).toBe("light");
  });

  it("never clears a cached color when none was handed over", () => {
    useBrandStore.setState({ byTenant: { t1: "#ff0000" } });
    arriveAt("http://a.test/#op-t=t1&op-m=light");
    consumeBrandHandoff();

    expect(useBrandStore.getState().primaryColor).toBe("#ff0000");
  });

  it("ignores an invalid color and keeps other fragment values", () => {
    arriveAt("http://a.test/page#op-t=t1&op-c=red&tab=2");
    consumeBrandHandoff();

    expect(useBrandStore.getState().primaryColor).toBeNull();
    expect(window.location.hash).toBe("#tab=2");
  });
});
