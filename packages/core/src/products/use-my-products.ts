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
  // Until the plan has loaded, offer no plan-limited app: `lockFor` locks nothing then, and an
  // app the company doesn't have would show (and be clickable) for a moment.
  return availableProducts((feature) => !!view && !lockFor([feature])).filter(
    (product) => hasProductAccess(product, who),
  );
}
