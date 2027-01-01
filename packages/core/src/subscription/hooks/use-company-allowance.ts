import { useCallback } from "react";
import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { authStorage } from "../../auth/auth-storage";
import {
  LIMIT_KEYS,
  SUBSCRIPTION_PROBLEM_TYPES,
} from "../../constants/entitlement-keys.const";
import { usePlanRestrictionStore } from "../../stores/plan-restriction.store";
import { subscriptionApi } from "../services/subscription.api";

// Kept out of the "subscription" key: a push while a company is being set up must not reload it. Never
// served from cache, so a number changed in the console counts on the next try.
const companyAllowanceQuery = () =>
  queryOptions({
    queryKey: ["company-allowance", authStorage.getUser()?.email],
    queryFn: () => subscriptionApi.getCompanyAllowance(),
    staleTime: 0,
    retry: 1,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

/** How many companies the signed-in person may own. Works before they have any. */
export function useCompanyAllowance(enabled = true) {
  return useQuery({
    ...companyAllowanceQuery(),
    enabled: enabled && !!authStorage.getToken(),
  });
}

/**
 * For a "New company" button: resolves true when the person may create one, otherwise shows why not and
 * resolves false. If the answer can't be read it says yes: the next screen and the server check again.
 */
export function useNewCompanyCheck(): () => Promise<boolean> {
  const queryClient = useQueryClient();
  const showRestriction = usePlanRestrictionStore((s) => s.show);
  return useCallback(async () => {
    const allowance = await queryClient
      .fetchQuery(companyAllowanceQuery())
      .catch(() => null);
    if (!allowance || allowance.canCreate) return true;
    showRestriction({
      type: SUBSCRIPTION_PROBLEM_TYPES.PLAN_LIMIT_REACHED,
      detail: allowance.refusal ?? "Contact us to add another company.",
      limit: LIMIT_KEYS.COMPANIES_MAX,
      max: allowance.max,
      used: allowance.used,
    });
    return false;
  }, [queryClient, showRestriction]);
}
