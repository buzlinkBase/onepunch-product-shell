import { useAuthUser } from "../auth/use-auth-user";
import { useSubscriptionState } from "../subscription/hooks/use-subscription-state";
import { availableProducts, hasProductAccess, type Product } from "./products";

/** The apps to offer this person: in the company's plan, and in their role. */
export function useMyProducts(): Product[] {
  const user = useAuthUser();
  const { view, lockFor } = useSubscriptionState();
  const who = {
    roles: user?.roles ?? [],
    permissions: user?.permissions ?? [],
  };
  // Until the plan is known, offer no plan-limited app: `lockFor` locks nothing while it loads, and
  // a company still being set up is allowed everything, so apps it won't have would show.
  const planKnown = !!view && view.entitlements.status !== "Provisioning";
  return availableProducts(
    (feature) => planKnown && !lockFor([feature]),
  ).filter((product) => hasProductAccess(product, who));
}
