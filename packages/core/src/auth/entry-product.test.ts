import { beforeEach, describe, expect, it } from "vitest";
import type { Product } from "../products/products";
import {
  clearEntryProduct,
  entryProductCode,
  findEntryProduct,
  productOfReturnUrl,
  rememberEntryProduct,
} from "./entry-product";

const products: Product[] = [
  {
    key: "admin",
    name: "Admin",
    description: "",
    url: "https://admin.onepunch.site",
  },
  {
    key: "hris",
    code: "hrms",
    name: "HRIS",
    description: "",
    url: "https://hris.onepunch.site",
  },
  {
    key: "waterworks",
    name: "Water Works",
    description: "",
    url: "https://water.onepunch.site",
  },
  { key: "accounting", name: "Accounting", description: "", url: undefined },
];

beforeEach(() => sessionStorage.clear());

describe("findEntryProduct", () => {
  it("accepts a product's key or its API code", () => {
    expect(findEntryProduct("hris", products)?.key).toBe("hris");
    expect(findEntryProduct("HRMS", products)?.key).toBe("hris");
    expect(findEntryProduct("waterworks", products)?.key).toBe("waterworks");
  });

  it("never names Admin, a product that isn't deployed, or something unknown", () => {
    expect(findEntryProduct("admin", products)).toBeUndefined();
    expect(findEntryProduct("accounting", products)).toBeUndefined();
    expect(findEntryProduct("nope", products)).toBeUndefined();
    expect(findEntryProduct("", products)).toBeUndefined();
  });
});

describe("productOfReturnUrl", () => {
  it("is the product served at that address", () => {
    expect(
      productOfReturnUrl("https://water.onepunch.site/readings?x=1", products)
        ?.key,
    ).toBe("waterworks");
  });

  it("is nothing for Admin, another site or a malformed address", () => {
    expect(
      productOfReturnUrl("https://admin.onepunch.site/billing", products),
    ).toBeUndefined();
    expect(productOfReturnUrl("https://evil.com/", products)).toBeUndefined();
    expect(productOfReturnUrl("not a url", products)).toBeUndefined();
    expect(productOfReturnUrl(undefined, products)).toBeUndefined();
  });
});

describe("rememberEntryProduct", () => {
  it("remembers the product that sent the person to sign in, as its API code", () => {
    rememberEntryProduct(
      { returnTo: "https://hris.onepunch.site/payroll" },
      products,
    );
    expect(entryProductCode()).toBe("hrms");
  });

  it("prefers an explicit ?product= over the sending app", () => {
    rememberEntryProduct(
      { product: "waterworks", returnTo: "https://hris.onepunch.site/" },
      products,
    );
    expect(entryProductCode()).toBe("waterworks");
  });

  it("keeps what was remembered when a later visit names no product", () => {
    rememberEntryProduct({ product: "waterworks" }, products);
    rememberEntryProduct(
      { returnTo: "https://admin.onepunch.site/" },
      products,
    );
    expect(entryProductCode()).toBe("waterworks");
  });

  it("is cleared once the first company exists", () => {
    rememberEntryProduct({ product: "hris" }, products);
    clearEntryProduct();
    expect(entryProductCode()).toBeUndefined();
  });
});
