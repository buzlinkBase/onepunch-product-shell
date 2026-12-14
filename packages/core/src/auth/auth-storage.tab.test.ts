import { beforeEach, describe, expect, it } from "vitest";
import { authStorage, type AuthUser } from "./auth-storage";

const user = (over: Partial<AuthUser> = {}): AuthUser => ({
  email: "a@example.com",
  name: "A",
  roles: ["Admin"],
  permissions: [],
  tenantId: "t1",
  tenantName: "Acme",
  tenants: [
    {
      tenantId: "t1",
      name: "Acme",
      roles: ["Admin"],
      permissions: [],
      hrDbReady: true,
      hrDbStatus: "Ready",
      state: "Created",
    },
    {
      tenantId: "t2",
      name: "Beta",
      roles: ["Admin"],
      permissions: [],
      hrDbReady: true,
      hrDbStatus: "Ready",
      state: "Created",
    },
  ],
  ...over,
});

const seedUser = () =>
  JSON.parse(localStorage.getItem("auth_user")!) as AuthUser;
const tabUser = () =>
  JSON.parse(sessionStorage.getItem("auth_user")!) as AuthUser;

describe("authStorage: each tab keeps its own company", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("starts a new tab from the seed of the last sign-in or switch", () => {
    localStorage.setItem("auth_token", "seed-token");
    localStorage.setItem("auth_user", JSON.stringify(user({ tenantId: "t2" })));

    expect(authStorage.getUser()?.tenantId).toBe("t2");
    expect(authStorage.getToken()).toBe("seed-token");
    expect(sessionStorage.getItem("auth_token")).toBe("seed-token");
  });

  it("does not start from half a seed", () => {
    localStorage.setItem("auth_user", JSON.stringify(user()));

    expect(authStorage.getUser()).toBeNull();
  });

  it("saves a chosen session for this tab and as the seed", () => {
    authStorage.save("token-1", user());

    expect(sessionStorage.getItem("auth_token")).toBe("token-1");
    expect(localStorage.getItem("auth_token")).toBe("token-1");
  });

  it("keeps a silent refresh in this tab", () => {
    authStorage.save("token-1", user());
    authStorage.saveForTab("token-2", user());

    expect(authStorage.getToken()).toBe("token-2");
    expect(localStorage.getItem("auth_token")).toBe("token-1");
  });

  it("stays in its own company when another tab switches company", () => {
    authStorage.save("token-1", user({ tenantId: "t1" }));
    // Another tab switched to Beta.
    localStorage.setItem("auth_token", "token-beta");
    localStorage.setItem("auth_user", JSON.stringify(user({ tenantId: "t2" })));

    expect(authStorage.getTenantId()).toBe("t1");
    expect(authStorage.getToken()).toBe("token-1");
    expect(authStorage.getSharedUser()?.tenantId).toBe("t2");
  });

  it("applies a company rename to the tab and the seed, each keeping its own company", () => {
    authStorage.save("token-1", user({ tenantId: "t1" }));
    localStorage.setItem(
      "auth_user",
      JSON.stringify(user({ tenantId: "t2", tenantName: "Beta" })),
    );

    authStorage.renameTenant("t2", "Beta Corp");

    expect(tabUser().tenantId).toBe("t1");
    expect(tabUser().tenants?.find((t) => t.tenantId === "t2")?.name).toBe(
      "Beta Corp",
    );
    expect(seedUser().tenantId).toBe("t2");
    expect(seedUser().tenantName).toBe("Beta Corp");
  });

  it("signs out this tab and the seed", () => {
    authStorage.save("token-1", user());

    authStorage.clear();

    expect(sessionStorage.getItem("auth_token")).toBeNull();
    expect(localStorage.getItem("auth_token")).toBeNull();
  });

  it("drops only this tab's session, so the next load starts from the seed", () => {
    authStorage.save("token-1", user());

    authStorage.dropTabSession();

    expect(authStorage.getTabUser()).toBeNull();
    expect(localStorage.getItem("auth_token")).toBe("token-1");
  });

  it("leaves the real session alone when an impersonation tab clears", () => {
    localStorage.setItem("auth_token", "real-token");
    localStorage.setItem("auth_user", JSON.stringify(user()));
    authStorage.startImpersonation({
      sessionId: "s1",
      operatorEmail: "ops@example.com",
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    });
    authStorage.save("imp-token", user({ email: "target@example.com" }));

    authStorage.clear();

    expect(localStorage.getItem("auth_token")).toBe("real-token");
  });
});
