import {
  FEATURE_KEYS,
  type FeatureKey,
} from "@onepunch/core/constants/entitlement-keys.const";
import { permissionProduct } from "../constants/label.const";
import type { Role } from "../models/api/response/role-response.model";

/** The plan feature that includes each product's roles and permissions. */
const PRODUCT_FEATURES: Record<string, FeatureKey> = {
  hrms: FEATURE_KEYS.HRMS_CORE,
  accounting: FEATURE_KEYS.ACCOUNTING_CORE,
  procurement: FEATURE_KEYS.PROCUREMENT_CORE,
  waterworks: FEATURE_KEYS.WATERWORKS_CORE,
  clientportal: FEATURE_KEYS.CLIENT_PORTAL_CORE,
};

export type IsProductIncluded = (product: string) => boolean;

/** A product with no plan feature of its own is always included. */
export function productIncluded(
  product: string,
  isLocked: (feature: FeatureKey) => boolean,
): boolean {
  const feature = PRODUCT_FEATURES[product];
  return !feature || !isLocked(feature);
}

/**
 * The roles of the products in the plan, each counting only those products' permissions. A role
 * that spans products (no product of its own) always stays.
 */
export function rolesInPlan(
  roles: Role[],
  isIncluded: IsProductIncluded,
): Role[] {
  return roles
    .filter((role) => !role.product || isIncluded(role.product))
    .map((role) => ({
      ...role,
      rolePermissions: role.rolePermissions.filter((rp) =>
        isIncluded(permissionProduct(rp.permission ?? {})),
      ),
    }));
}
