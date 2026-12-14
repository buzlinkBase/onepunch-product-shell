import { authStorage } from "@onepunch/core/auth/auth-storage";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { OPT_IN_FEATURE_KEYS } from "@onepunch/core/constants/entitlement-keys.const";
import { useSubscriptionState } from "@onepunch/core/subscription/hooks/use-subscription-state";
import type { HelpArticle } from "@onepunch/ui/help/help-article.model";
import { visibleArticles } from "@onepunch/ui/help/help-registry";
import { HELP_ARTICLES } from "../content";

/**
 * The guides the signed-in user may see: by their permissions, and without the opt-in features
 * the company hasn't switched on. Re-filtered when their roles change.
 */
export function useHelpArticles(): HelpArticle[] {
  useAuthUser(); // re-renders on a roles-changed token refresh
  const features = useSubscriptionState().snapshot?.features;
  return visibleArticles(
    HELP_ARTICLES,
    (...codes) => authStorage.hasAnyPermission(...codes),
    (feature) =>
      !OPT_IN_FEATURE_KEYS.has(feature) || Boolean(features?.[feature]),
  );
}
