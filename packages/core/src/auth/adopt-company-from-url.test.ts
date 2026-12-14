import { beforeEach, describe, expect, it, vi } from "vitest";
import { authStorage, type AuthUser } from "./auth-storage";
import { refreshIntoCompany } from "./auth-refresh";
import { adoptCompanyFromUrl, withCompany } from "./adopt-company-from-url";

vi.mock("./auth-refresh", () => ({ refreshIntoCompany: vi.fn() }));

const user: AuthUser = {
  email: "a@example.com",
  name: "A",
  roles: [],
  permissions: [],
  tenantId: "t1",
  tenants: [
    {
      tenantId: "t1",
      name: "Acme",
      roles: [],
      permissions: [],
      hrDbReady: true,
      hrDbStatus: "Ready",
      state: "Created",
    },
    {
      tenantId: "t2",
      name: "Beta",
      roles: [],
      permissions: [],
      hrDbReady: true,
      hrDbStatus: "Ready",
      state: "Created",
    },
  ],
};

describe("adoptCompanyFromUrl", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.mocked(refreshIntoCompany).mockReset();
    authStorage.save("token", user);
  });

  it("moves the tab into one of the person's companies and cleans the address bar", async () => {
    window.history.replaceState(null, "", "/payroll?tab=2&company=t2");

    await adoptCompanyFromUrl();

    expect(refreshIntoCompany).toHaveBeenCalledWith("t2");
    expect(window.location.pathname + window.location.search).toBe(
      "/payroll?tab=2",
    );
  });

  it("ignores a company the person doesn't belong to", async () => {
    window.history.replaceState(null, "", "/?company=someone-elses");

    await adoptCompanyFromUrl();

    expect(refreshIntoCompany).not.toHaveBeenCalled();
    expect(window.location.search).toBe("");
  });

  it("does nothing when the tab is already in that company", async () => {
    window.history.replaceState(null, "", "/?company=t1");

    await adoptCompanyFromUrl();

    expect(refreshIntoCompany).not.toHaveBeenCalled();
  });
});

describe("withCompany", () => {
  it("adds the tab's company to another app's address", () => {
    expect(withCompany("https://hris.example.com/", "t2")).toBe(
      "https://hris.example.com/?company=t2",
    );
  });

  it("leaves the address alone without a company", () => {
    expect(withCompany("https://hris.example.com/", null)).toBe(
      "https://hris.example.com/",
    );
  });
});
