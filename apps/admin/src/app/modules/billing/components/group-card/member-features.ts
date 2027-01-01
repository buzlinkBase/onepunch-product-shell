import {
  FEATURE_KEYS,
  LIMIT_KEYS,
  OPT_IN_FEATURE_KEYS,
  UNLIMITED,
} from "@onepunch/core/constants/entitlement-keys.const";
import {
  FEATURE_LABELS,
  GROUP_LABEL,
  PRODUCT_FEATURES,
  SYSTEM_FEATURE_KEYS,
  UNLISTED_PLAN_FEATURE_KEYS,
} from "@onepunch/core/subscription/constants/label.const";
import type { GroupMemberResponse } from "@onepunch/core/subscription/models/api/response/group-response.model";
import type { PlanResponse } from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import { factsOf } from "../products-panel/product-facts";

function employeesLine(max: number): string[] {
  if (max === UNLIMITED) return [GROUP_LABEL.UNLIMITED_EMPLOYEES];
  return max > 0 ? [`Up to ${max.toLocaleString()} active employees`] : [];
}

/**
 * What one plan of a bundle brings, in the words the plan cards use. An HRIS plan says which features it switches on;
 * the other apps come whole, so theirs are the app's own. `known` is the same plan as listed on the other tabs, for an
 * API that doesn't send the features with the bundle.
 */
export function featuresOf(
  member: GroupMemberResponse,
  known?: PlanResponse,
): string[] {
  const limits = member.limits ?? known?.limits ?? {};
  const facts = factsOf({ limits });
  if (member.product !== "hrms")
    return [...(PRODUCT_FEATURES[member.product] ?? []), ...facts];

  const features = member.features ?? known?.features ?? {};
  return [
    ...Object.values(FEATURE_KEYS)
      .filter(
        (key) =>
          features[key] &&
          !SYSTEM_FEATURE_KEYS.includes(key) &&
          !OPT_IN_FEATURE_KEYS.has(key) &&
          !UNLISTED_PLAN_FEATURE_KEYS.has(key),
      )
      .map((key) => FEATURE_LABELS[key]),
    ...employeesLine(limits[LIMIT_KEYS.EMPLOYEES_MAX] ?? 0),
    ...facts,
  ];
}
