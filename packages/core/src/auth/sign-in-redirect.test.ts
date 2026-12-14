import { beforeEach, describe, expect, it, vi } from "vitest";

const admin = { url: "https://admin.onepunch.site" as string | undefined };

vi.mock("../products/products", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../products/products")>();
  const products = () => [
    { key: "admin" as const, name: "Admin", description: "", url: admin.url },
    {
      key: "hris" as const,
      name: "HRIS",
      description: "",
      url: "https://hris.onepunch.site",
    },
  ];
  return {
    ...actual,
    getProduct: (key: string) => products().find((p) => p.key === key),
    isAllowedReturnUrl: (value: string | null | undefined) =>
      actual.isAllowedReturnUrl(value, products()),
  };
});

const { authPageUrl, rememberReturnTo, takeReturnTo } =
  await import("./sign-in-redirect");

beforeEach(() => {
  admin.url = "https://admin.onepunch.site";
  sessionStorage.clear();
});

describe("authPageUrl", () => {
  it("sends another app to Admin's sign-in with the page to come back to", () => {
    expect(
      authPageUrl("/login", {}, "https://hris.onepunch.site/payroll?run=3"),
    ).toBe(
      "https://admin.onepunch.site/login?returnTo=https%3A%2F%2Fhris.onepunch.site%2Fpayroll%3Frun%3D3",
    );
  });

  it("keeps extra parameters such as the signed-out reason", () => {
    expect(
      authPageUrl(
        "/login",
        { signedOut: "password-changed" },
        "https://hris.onepunch.site/",
      ),
    ).toBe(
      "https://admin.onepunch.site/login?signedOut=password-changed&returnTo=https%3A%2F%2Fhris.onepunch.site%2F",
    );
  });

  it("uses the Admin app's own page inside the Admin app", () => {
    expect(
      authPageUrl("/select-tenant", {}, "https://admin.onepunch.site/billing"),
    ).toBe("/select-tenant");
  });

  it("falls back to the app's own page when no Admin app is configured", () => {
    admin.url = undefined;
    expect(authPageUrl("/login", {}, "https://hris.onepunch.site/x")).toBe(
      "/login",
    );
  });
});

describe("return address", () => {
  it("is kept once for a known app", () => {
    rememberReturnTo("https://hris.onepunch.site/payroll");
    expect(takeReturnTo()).toBe("https://hris.onepunch.site/payroll");
    expect(takeReturnTo()).toBeNull();
  });

  it("is dropped for any other site", () => {
    rememberReturnTo("https://evil.com/");
    expect(takeReturnTo()).toBeNull();
  });
});
