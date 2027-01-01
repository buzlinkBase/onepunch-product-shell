import { describe, expect, it } from "vitest";
import { LIMIT_KEYS } from "@onepunch/core/constants/entitlement-keys.const";
import type { PlanResponse } from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import { factsOf } from "./product-facts";

const plan = (admins?: number, storage?: number) =>
  ({
    limits: {
      [LIMIT_KEYS.ADMINS_MAX]: admins,
      [LIMIT_KEYS.STORAGE_MAX_MB]: storage,
    },
  }) as unknown as PlanResponse;

describe("factsOf", () => {
  it("leaves out what the plan doesn't bring", () => {
    expect(factsOf(plan(0, 0))).toEqual([]);
    expect(factsOf(plan())).toEqual([]);
  });

  it("says how much, and when there is no limit", () => {
    expect(factsOf(plan(1, 2048))).toEqual([
      "1 admin user per company",
      "2 GB file storage",
    ]);
    expect(factsOf(plan(-1, -1))).toEqual([
      "Unlimited admin users",
      "Unlimited file storage",
    ]);
  });
});
