import { useAuthUser } from "../auth/use-auth-user";
import { useSubscriptionState } from "../subscription/hooks/use-subscription-state";
import { availableProducts, hasProductAccess, type Product } from "./products";

/** The apps to offer this person: in the company's plan, and in their role. */
export function useMyProducts(): Product[] {
  const user = useAuthUser();
  const { lockFor } = useSubscriptionState();
  const who = {
    roles: user?.roles ?? [],
    permissions: user?.permissions ?? [],
  };
  return availableProducts((feature) => !lockFor([feature])).filter((product) =>
    hasProductAccess(product, who),
  );
}
