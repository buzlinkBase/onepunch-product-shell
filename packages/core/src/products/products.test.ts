import { describe, expect, it } from "vitest";
import { FEATURE_KEYS } from "../constants/entitlement-keys.const";
import {
  availableProducts,
  isAllowedReturnUrl,
  type Product,
} from "./products";

const products: Product[] = [
  {
    key: "admin",
    name: "Admin",
    description: "",
    url: "https://admin.onepunch.site",
  },
  {
    key: "hris",
    name: "HRIS",
    description: "",
    url: "https://hris.onepunch.site",
    feature: FEATURE_KEYS.HRMS_CORE,
  },
  {
    key: "accounting",
    name: "Accounting",
    description: "",
    url: undefined,
    feature: FEATURE_KEYS.ACCOUNTING_CORE,
  },
];

describe("isAllowedReturnUrl", () => {
  it("allows a page of a known app", () => {
    expect(
      isAllowedReturnUrl("https://hris.onepunch.site/payroll?x=1", products),
    ).toBe(true);
  });

  it("refuses another site, even one that starts like a known app", () => {
    expect(isAllowedReturnUrl("https://evil.com/", products)).toBe(false);
    expect(
      isAllowedReturnUrl("https://hris.onepunch.site.evil.com/", products),
    ).toBe(false);
  });

  it("refuses relative, script and empty addresses", () => {
    expect(isAllowedReturnUrl("/dashboard", products)).toBe(false);
    expect(isAllowedReturnUrl("javascript:alert(1)", products)).toBe(false);
    expect(isAllowedReturnUrl("", products)).toBe(false);
    expect(isAllowedReturnUrl(null, products)).toBe(false);
  });

  it("refuses the same host on another scheme or port", () => {
    expect(isAllowedReturnUrl("http://hris.onepunch.site/", products)).toBe(
      false,
    );
    expect(
      isAllowedReturnUrl("https://hris.onepunch.site:8443/", products),
    ).toBe(false);
  });
});

describe("availableProducts", () => {
  it("lists deployed apps the plan includes, and Admin always", () => {
    const keys = availableProducts(() => true, products).map((p) => p.key);
    expect(keys).toEqual(["admin", "hris"]);
  });

  it("hides an app the plan doesn't include", () => {
    const keys = availableProducts(
      (feature) => feature !== FEATURE_KEYS.HRMS_CORE,
      products,
    ).map((p) => p.key);
    expect(keys).toEqual(["admin"]);
  });
});
