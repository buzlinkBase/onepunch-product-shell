import { useMemo } from "react";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { useSubscriptionState } from "@onepunch/core/subscription/hooks/use-subscription-state";
import { ADMIN_NAV, canSeeNavItem, type AdminNavGroup } from "./navigation";

/**
 * The menu as this person may see it. The side menu, the page search and Home's shortcuts all
 * read it, so none of them offers a page the others hide.
 */
export function useVisibleNav(): AdminNavGroup[] {
  const user = useAuthUser();
  const { lockFor } = useSubscriptionState();
  return useMemo(
    () =>
      ADMIN_NAV.map((group) => ({
        ...group,
        items: group.items.filter((item) =>
          canSeeNavItem(item, (feature) => !!lockFor([feature])),
        ),
      })).filter((group) => group.items.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- user: re-filter on session change
    [user, lockFor],
  );
}
