import { describe, expect, it } from "vitest";
import type {
  HeldProductResponse,
  ProductPlanResponse,
  ProductsResponse,
} from "@onepunch/core/subscription/models/api/response/product-response.model";
import { hasOtherProducts, sectionsOf } from "./product-sections";

const held = (product: string, extra: Partial<HeldProductResponse> = {}) =>
  ({
    product,
    planCode: `${product}-plan`,
    planName: product,
    price: 100,
    changeAtUtc: null,
    nextPlanCode: null,
    removing: false,
    ...extra,
  }) as HeldProductResponse;

const offered = (product: string, code: string) =>
  ({ product, plan: { code } }) as ProductPlanResponse;

const products = (over: Partial<ProductsResponse>): ProductsResponse => ({
  held: [held("hrms")],
  available: [],
  trialable: [],
  ...over,
});

describe("sectionsOf", () => {
  it("leaves out the first product, whose plans have their own tab", () => {
    const result = sectionsOf(
      products({
        available: [offered("hrms", "premium"), offered("accounting", "books")],
      }),
    );

    expect(result.map((s) => s.product)).toEqual(["accounting"]);
  });

  it("includes a product held, on offer, or free to try, in name order", () => {
    const result = sectionsOf(
      products({
        held: [held("hrms"), held("procurement")],
        available: [offered("accounting", "books")],
        trialable: ["waterworks"],
      }),
    );

    expect(result.map((s) => s.product)).toEqual([
      "accounting",
      "procurement",
      "waterworks",
    ]);
  });

  it("says what each can do: what is held, which plans, whether it can be tried", () => {
    const [accounting, waterworks] = sectionsOf(
      products({
        held: [
          held("hrms"),
          held("accounting", { trialEndsAtUtc: "2026-12-30T00:00:00Z" }),
        ],
        available: [
          offered("accounting", "books"),
          offered("accounting", "books-plus"),
        ],
        trialable: ["waterworks"],
      }),
    );

    expect(accounting.held?.trialEndsAtUtc).toBe("2026-12-30T00:00:00Z");
    expect(accounting.plans.map((p) => p.plan.code)).toEqual([
      "books",
      "books-plus",
    ]);
    expect(accounting.trialable).toBe(false);
    expect(waterworks.product).toBe("waterworks");
    expect(waterworks.held).toBeUndefined();
    expect(waterworks.trialable).toBe(true);
  });

  it("copes with an API that doesn't send `trialable`", () => {
    expect(sectionsOf(products({ trialable: undefined }))).toEqual([]);
  });
});

describe("hasOtherProducts", () => {
  it("is false with nothing beyond the first product", () => {
    expect(hasOtherProducts(undefined)).toBe(false);
    expect(
      hasOtherProducts(products({ available: [offered("hrms", "premium")] })),
    ).toBe(false);
  });

  it("is true when another product is on offer or free to try", () => {
    expect(
      hasOtherProducts(
        products({ available: [offered("accounting", "books")] }),
      ),
    ).toBe(true);
    expect(hasOtherProducts(products({ trialable: ["accounting"] }))).toBe(
      true,
    );
  });
});
