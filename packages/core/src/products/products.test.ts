import { describe, expect, it } from "vitest";
import { FEATURE_KEYS } from "../constants/entitlement-keys.const";
import {
  PRODUCTS,
  availableProducts,
  getProduct,
  hasProductAccess,
  isAllowedReturnUrl,
  productCode,
  signUpProducts,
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

describe("signUpProducts", () => {
  const withCode: Product[] = [
    ...products.map((p) => (p.key === "hris" ? { ...p, code: "hrms" } : p)),
    {
      key: "procurement",
      name: "Procurement",
      description: "",
      url: "https://procurement.onepunch.site",
      feature: FEATURE_KEYS.PROCUREMENT_CORE,
    },
  ];

  it("offers what is on sale and deployed, never Admin", () => {
    const offered = signUpProducts(
      ["hrms", "accounting", "procurement"],
      withCode,
    );

    expect(offered.map((p) => p.key)).toEqual(["hris", "procurement"]);
  });

  it("leaves out what is deployed but not on sale", () => {
    expect(signUpProducts(["hrms"], withCode).map((p) => p.key)).toEqual([
      "hris",
    ]);
  });

  it("names HRIS by the API's code", () => {
    expect(productCode(withCode[1])).toBe("hrms");
    expect(productCode(withCode[2])).toBe("accounting");
  });
});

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

describe("hasProductAccess", () => {
  const can = (
    key: Product["key"],
    permissions: string[],
    roles: string[] = [],
  ) => hasProductAccess(getProduct(key)!, { roles, permissions });

  it("gives everyone Admin and the Owner every app", () => {
    expect(can("admin", [])).toBe(true);
    expect(can("waterworks", [], ["Owner"])).toBe(true);
    expect(can("hris", [], ["Owner"])).toBe(true);
  });

  it("opens HRIS for its own and Client Services permissions", () => {
    expect(can("hris", ["Employee Self-Service Portal:View"])).toBe(true);
    expect(can("hris", ["clientportal:Billing:View"])).toBe(true);
    expect(can("hris", [], ["Admin"])).toBe(true);
    expect(can("hris", ["waterworks:Reading:View"])).toBe(false);
  });

  it("opens another app only with one of its permissions", () => {
    expect(can("waterworks", ["waterworks:Reading:View"])).toBe(true);
    expect(can("waterworks", ["Payroll Run:View"], ["Admin"])).toBe(false);
  });
});

describe("the Water Works product", () => {
  it("is registered with its own entitlement", () => {
    expect(PRODUCTS.map((p) => p.key)).toContain("waterworks");
    expect(getProduct("waterworks")?.feature).toBe(
      FEATURE_KEYS.WATERWORKS_CORE,
    );
    expect(FEATURE_KEYS.WATERWORKS_CORE).toBe("waterworks.core");
  });

  it("is named by its own key in the API", () => {
    const waterworks = getProduct("waterworks");
    expect(waterworks && productCode(waterworks)).toBe("waterworks");
  });
});
