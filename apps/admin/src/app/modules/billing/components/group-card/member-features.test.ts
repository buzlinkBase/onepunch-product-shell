import { describe, expect, it } from "vitest";
import {
  FEATURE_KEYS,
  LIMIT_KEYS,
} from "@onepunch/core/constants/entitlement-keys.const";
import type { GroupMemberResponse } from "@onepunch/core/subscription/models/api/response/group-response.model";
import type { PlanResponse } from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import { featuresOf } from "./member-features";

const member = (product: string, extra: Partial<GroupMemberResponse> = {}) =>
  ({
    product,
    planCode: product,
    planName: product,
    monthlyPrice: 1,
    annualPrice: 1,
    ...extra,
  }) as GroupMemberResponse;

const features = {
  [FEATURE_KEYS.HRMS_CORE]: true,
  [FEATURE_KEYS.PAYROLL_CORE]: true,
  [FEATURE_KEYS.ANALYTICS]: false,
  [FEATURE_KEYS.BACKUP_DATA]: true,
};

describe("featuresOf", () => {
  it("lists only what an HRIS plan switches on, then its limits", () => {
    const limits = {
      [LIMIT_KEYS.EMPLOYEES_MAX]: 1500,
      [LIMIT_KEYS.ADMINS_MAX]: -1,
      [LIMIT_KEYS.STORAGE_MAX_MB]: 0,
    };
    expect(featuresOf(member("hrms", { features, limits }))).toEqual([
      "Payroll, payslips & 13th month",
      "Up to 1,500 active employees",
      "Unlimited admin users",
    ]);
  });

  it("uses the plan from the other tabs when the API sends no features", () => {
    const known = { features, limits: {} } as unknown as PlanResponse;
    expect(featuresOf(member("hrms"), known)).toEqual([
      "Payroll, payslips & 13th month",
    ]);
    expect(featuresOf(member("hrms"))).toEqual([]);
  });

  it.each(["accounting", "procurement", "waterworks", "patrol"])(
    "says what %s does",
    (product) => {
      expect(featuresOf(member(product)).length).toBeGreaterThan(3);
    },
  );
});
