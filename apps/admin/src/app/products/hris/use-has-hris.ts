import { FEATURE_KEYS } from "@onepunch/core/constants/entitlement-keys.const";
import { useSubscriptionState } from "@onepunch/core/subscription/hooks/use-subscription-state";

/**
 * Whether the company's plan includes HRIS. The Admin app asks HRIS about its own records (which
 * users are employees, its clients) only then: a company without HRIS has none to ask about.
 */
export function useHasHris(): boolean {
  const { lockFor, isLoading } = useSubscriptionState();
  return !isLoading && !lockFor([FEATURE_KEYS.HRMS_CORE]);
}
