import { describe, expect, it, vi } from "vitest";
import type { AuthUser } from "./auth-storage";
import {
  classifySessionChange,
  handleSessionStorageEvent,
  type SessionSyncDeps,
} from "./auth-session-sync";

const user = (over: Partial<AuthUser> = {}): AuthUser => ({
  email: "a@example.com",
  name: "A",
  roles: ["Owner"],
  permissions: [],
  tenantId: "t1",
  tenants: [],
  ...over,
});

describe("classifySessionChange", () => {
  it("reports nothing when no one is signed in before or after", () => {
    expect(classifySessionChange(null, null)).toBe("none");
  });

  it("detects a sign-in and a sign-out from another tab", () => {
    expect(classifySessionChange(null, user())).toBe("signed-in");
    expect(classifySessionChange(user(), null)).toBe("signed-out");
  });

  it("detects a different account, but treats an email that differs only by case as the same one", () => {
    expect(
      classifySessionChange(user(), user({ email: "b@example.com" })),
    ).toBe("account-switched");
    expect(
      classifySessionChange(user(), user({ email: "A@Example.com" })),
    ).toBe("refreshed");
  });

  it("detects a company switch for the same account", () => {
    expect(classifySessionChange(user(), user({ tenantId: "t2" }))).toBe(
      "tenant-changed",
    );
  });

  it("treats a same-account change (permissions, tenant list) as a refresh", () => {
    expect(
      classifySessionChange(user(), user({ permissions: ["Dashboard:View"] })),
    ).toBe("refreshed");
  });

  it("reports nothing for an identical session", () => {
    expect(classifySessionChange(user(), user())).toBe("none");
  });
});

describe("handleSessionStorageEvent", () => {
  const makeDeps = (
    tab: AuthUser | null,
    shared: AuthUser | null,
  ): SessionSyncDeps => ({
    readTabSession: () => tab,
    readSharedSession: () => shared,
    dropTabSession: vi.fn(),
    clearCache: vi.fn(),
    restart: vi.fn(),
  });

  it("leaves this tab in its own company when another tab switches company", () => {
    const deps = makeDeps(user({ tenantId: "t1" }), user({ tenantId: "t2" }));

    const change = handleSessionStorageEvent("auth_user", deps);

    expect(change).toBe("tenant-changed");
    expect(deps.restart).not.toHaveBeenCalled();
    expect(deps.dropTabSession).not.toHaveBeenCalled();
    expect(deps.clearCache).not.toHaveBeenCalled();
  });

  it("leaves this tab alone when another tab refreshes or updates the company list", () => {
    const deps = makeDeps(user(), user({ permissions: ["Dashboard:View"] }));

    handleSessionStorageEvent("auth_token", deps);

    expect(deps.restart).not.toHaveBeenCalled();
  });

  it("drops this tab's session, clears the cache and restarts when another tab signs in as someone else", () => {
    const deps = makeDeps(user(), user({ email: "b@example.com" }));

    const change = handleSessionStorageEvent("auth_user", deps);

    expect(change).toBe("account-switched");
    expect(deps.dropTabSession).toHaveBeenCalledOnce();
    expect(deps.clearCache).toHaveBeenCalledOnce();
    expect(deps.restart).toHaveBeenCalledOnce();
  });

  it("signs this tab out too when another tab signs out (storage cleared)", () => {
    const deps = makeDeps(user(), null);

    handleSessionStorageEvent(null, deps);

    expect(deps.dropTabSession).toHaveBeenCalledOnce();
    expect(deps.restart).toHaveBeenCalledOnce();
  });

  it("restarts a signed-out tab when another tab signs in", () => {
    const deps = makeDeps(null, user());

    expect(handleSessionStorageEvent("auth_user", deps)).toBe("signed-in");
    expect(deps.restart).toHaveBeenCalledOnce();
  });

  it("ignores storage keys that are not the session", () => {
    const deps = makeDeps(user(), null);

    expect(handleSessionStorageEvent("theme", deps)).toBe("none");
    expect(deps.restart).not.toHaveBeenCalled();
  });
});
