import { productName } from "@onepunch/core/subscription/constants/label.const";
import type {
  HeldProductResponse,
  ProductPlanResponse,
  ProductsResponse,
} from "@onepunch/core/subscription/models/api/response/product-response.model";

export interface ProductSection {
  product: string;
  held: HeldProductResponse | undefined;
  plans: ProductPlanResponse[];
  /** It may be taken on trial: on sale for this account and never held or tried. */
  trialable: boolean;
}

/** The products other than the first, each with the plans on offer, and what the account can do with it. */
export function sectionsOf(products: ProductsResponse): ProductSection[] {
  const baseProduct = products.held[0]?.product;
  const names = new Set<string>();
  for (const h of products.held)
    if (h.product !== baseProduct) names.add(h.product);
  for (const a of products.available)
    if (a.product !== baseProduct) names.add(a.product);
  for (const t of products.trialable ?? []) if (t !== baseProduct) names.add(t);

  return [...names]
    .sort((a, b) => productName(a).localeCompare(productName(b)))
    .map((product) => ({
      product,
      held: products.held.find((h) => h.product === product),
      plans: products.available.filter((a) => a.product === product),
      trialable: (products.trialable ?? []).includes(product),
    }));
}

/** Whether there is anything to show beyond the first product: another product held, on offer, or free to try. */
export function hasOtherProducts(
  products: ProductsResponse | undefined,
): boolean {
  return !!products && sectionsOf(products).length > 0;
}
