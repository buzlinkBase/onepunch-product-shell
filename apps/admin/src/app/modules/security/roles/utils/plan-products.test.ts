import { describe, expect, it } from "vitest";
import { FEATURE_KEYS } from "@onepunch/core/constants/entitlement-keys.const";
import { productIncluded, rolesInPlan } from "./plan-products";
import type { Role } from "../models/api/response/role-response.model";

const hrisOnly = (product: string) =>
  productIncluded(product, (feature) => feature !== FEATURE_KEYS.HRMS_CORE);

const role = (name: string, product: string | null, grants: string[]) =>
  ({
    name,
    product,
    rolePermissions: grants.map((g) => ({ permission: { product: g } })),
  }) as unknown as Role;

describe("rolesInPlan", () => {
  it("drops roles of products outside the plan and their permissions", () => {
    const result = rolesInPlan(
      [
        role("Owner", null, ["hrms", "waterworks"]),
        role("Cashier", "waterworks", ["waterworks"]),
      ],
      hrisOnly,
    );

    expect(result.map((r) => r.name)).toEqual(["Owner"]);
    expect(result[0].rolePermissions).toHaveLength(1);
  });

  it("keeps a product that has no plan feature of its own", () => {
    expect(hrisOnly("billing")).toBe(true);
  });
});
