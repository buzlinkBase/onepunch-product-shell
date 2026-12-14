import { beforeEach, describe, expect, it, vi } from "vitest";
import { authStorage, type AuthUser } from "./auth-storage";
import { authApi } from "./api/auth.api";
import { refreshAccessToken, refreshIntoCompany } from "./auth-refresh";
import { restartInCurrentCompany } from "./company-notice";

vi.mock("./api/auth.api", () => ({
  authApi: { refresh: vi.fn() },
}));

vi.mock("./company-notice", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./company-notice")>()),
  restartInCurrentCompany: vi.fn(),
}));

const base64url = (value: object) =>
  btoa(JSON.stringify(value))
    .replace(/=+$/, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

/** An unsigned token carrying a company claim, valid until 2100. */
const tokenFor = (tenantId: string, tenantName: string, sig = "sig") =>
  [
    base64url({ alg: "none" }),
    base64url({ tenantId, tenantName, exp: 4102444800 }),
    sig,
  ].join(".");

const tenant = (id: string, name: string) => ({
  tenantId: id,
  name,
  state: "Created",
  roles: ["Admin"],
  permissions: [],
  hrDbStatus: "Ready",
  hrDbReady: true,
});

const user: AuthUser = {
  email: "a@example.com",
  name: "A",
  roles: ["Admin"],
  permissions: [],
  tenantId: "t1",
  tenantName: "Acme",
  tenants: [tenant("t1", "Acme"), tenant("t2", "Beta")],
};

const answer = (tenantId: string, tenantName: string) =>
  ({
    accessToken: tokenFor(tenantId, tenantName, "refreshed"),
    email: "a@example.com",
    name: "A",
    roles: ["Admin"],
    permissions: [],
    tenants: [tenant("t1", "Acme"), tenant("t2", "Beta")],
  }) as Awaited<ReturnType<typeof authApi.refresh>>;

describe("refreshing a tab's own company", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.mocked(authApi.refresh).mockReset();
    vi.mocked(restartInCurrentCompany).mockReset();
    authStorage.save(tokenFor("t1", "Acme"), user);
  });

  it("asks for this tab's company and keeps the result in this tab", async () => {
    vi.mocked(authApi.refresh).mockResolvedValue(answer("t1", "Acme"));

    await refreshAccessToken(true);

    expect(authApi.refresh).toHaveBeenCalledWith("t1");
    expect(authStorage.getTenantId()).toBe("t1");
    expect(authStorage.getToken()).toBe(tokenFor("t1", "Acme", "refreshed"));
    // New tabs still open from the last chosen session, not from a background refresh.
    expect(localStorage.getItem("auth_token")).toBe(tokenFor("t1", "Acme"));
    expect(restartInCurrentCompany).not.toHaveBeenCalled();
  });

  it("refuses to hand out a token for another company and reloads the tab with a notice", async () => {
    // The person was removed from Acme: the server answered with their default company.
    vi.mocked(authApi.refresh).mockResolvedValue(answer("t2", "Beta"));

    await expect(refreshAccessToken(true)).rejects.toMatchObject({
      name: "CompanyChangedError",
    });
    expect(restartInCurrentCompany).toHaveBeenCalledWith(
      "You no longer have access to Acme. This tab now shows Beta.",
    );
  });

  it("moves the tab into a company it was asked to open in", async () => {
    vi.mocked(authApi.refresh).mockResolvedValue(answer("t2", "Beta"));

    await refreshIntoCompany("t2");

    expect(authApi.refresh).toHaveBeenCalledWith("t2");
    expect(authStorage.getTenantId()).toBe("t2");
    expect(restartInCurrentCompany).not.toHaveBeenCalled();
  });
});
