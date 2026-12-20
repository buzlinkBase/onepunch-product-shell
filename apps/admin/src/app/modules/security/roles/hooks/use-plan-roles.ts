import { useCallback, useMemo } from "react";
import { useSubscriptionState } from "@onepunch/core/subscription/hooks/use-subscription-state";
import { useGrantableRoles, useRoles } from "./use-role-queries";
import { usePermissions } from "../../permissions/hooks/use-permission-queries";
import { permissionProduct } from "../constants/label.const";
import {
  productIncluded,
  rolesInPlan,
  type IsProductIncluded,
} from "../utils/plan-products";

/** Whether the company's plan includes a product. */
export function useIsProductIncluded(): IsProductIncluded {
  const { lockFor } = useSubscriptionState();
  return useCallback(
    (product) => productIncluded(product, (feature) => !!lockFor([feature])),
    [lockFor],
  );
}

/** The roles to show: only those of the products in the plan. */
export function usePlanRoles() {
  const { data, isLoading } = useRoles();
  const isIncluded = useIsProductIncluded();
  const roles = useMemo(
    () => rolesInPlan(data ?? [], isIncluded),
    [data, isIncluded],
  );
  return { data: roles, isLoading };
}

/** The permission catalog of the products in the plan. */
export function usePlanPermissions() {
  const { data, isLoading } = usePermissions();
  const isIncluded = useIsProductIncluded();
  const permissions = useMemo(
    () => (data ?? []).filter((p) => isIncluded(permissionProduct(p))),
    [data, isIncluded],
  );
  return { data: permissions, isLoading };
}

/**
 * The grantable role names: `grantable` is everything the caller may grant or take away;
 * `offered` leaves out the roles of products outside the plan.
 */
export function usePlanGrantableRoles() {
  const { data: grantable = [], isLoading } = useGrantableRoles();
  const { data: roles = [] } = useRoles();
  const isIncluded = useIsProductIncluded();
  const offered = useMemo(() => {
    const hidden = new Set(
      roles
        .filter((role) => role.product && !isIncluded(role.product))
        .map((role) => role.name),
    );
    return grantable.filter((name) => !hidden.has(name));
  }, [grantable, roles, isIncluded]);
  return { offered, grantable, isLoading };
}
