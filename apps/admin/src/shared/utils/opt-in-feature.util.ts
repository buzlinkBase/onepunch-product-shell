import { OPT_IN_FEATURE_KEYS } from "@onepunch/core/constants/entitlement-keys.const";

/**
 * Whether `feature` is an opt-in feature (OPT_IN_FEATURE_KEYS) the company doesn't have switched
 * on. Unknown -- the entitlements still loading, or unreadable -- counts as off, so a hidden
 * entry never flashes in. Plan features and untagged items are never "off" here.
 */
export function isOptInFeatureOff(
  feature: string | undefined,
  features: Record<string, boolean> | undefined,
): boolean {
  return (
    !!feature &&
    OPT_IN_FEATURE_KEYS.has(feature) &&
    features?.[feature] !== true
  );
}
