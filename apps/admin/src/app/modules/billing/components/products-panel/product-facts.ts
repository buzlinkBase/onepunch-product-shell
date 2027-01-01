import {
  LIMIT_KEYS,
  UNLIMITED,
} from "@onepunch/core/constants/entitlement-keys.const";
import { PLAN_SCREEN_LABEL } from "@onepunch/core/subscription/constants/label.const";
import type { PlanResponse } from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import { formatStorage } from "@onepunch/core/subscription/utils/storage";

/** What a product's plan brings, in short lines. What it doesn't bring (a limit of 0) isn't mentioned. */
export function factsOf(plan: Pick<PlanResponse, "limits">): string[] {
  const admins = plan.limits[LIMIT_KEYS.ADMINS_MAX] ?? 0;
  const storage = plan.limits[LIMIT_KEYS.STORAGE_MAX_MB] ?? 0;
  const facts: string[] = [];
  if (admins === UNLIMITED) facts.push(PLAN_SCREEN_LABEL.UNLIMITED_ADMINS);
  else if (admins > 0)
    facts.push(
      `${admins.toLocaleString()} ${admins === 1 ? "admin user" : "admin users"} per company`,
    );
  if (storage === UNLIMITED) facts.push(PLAN_SCREEN_LABEL.UNLIMITED_STORAGE);
  else if (storage > 0) facts.push(`${formatStorage(storage)} file storage`);
  return facts;
}
