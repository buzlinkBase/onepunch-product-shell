import { PRODUCTS, productCode, type Product } from "../products/products";

/** Query parameter naming the product a sign-up or sign-in link is for, e.g. `/register?product=waterworks`. */
export const PRODUCT_PARAM = "product";

const ENTRY_PRODUCT_KEY = "auth_entry_product";

const originOf = (url: string | null | undefined): string | undefined => {
  if (!url) return undefined;
  try {
    return new URL(url).origin;
  } catch {
    return undefined;
  }
};

/** The deployed product (never Admin) that a key ("hris") or an API code ("hrms") names. */
export function findEntryProduct(
  value: string | null | undefined,
  products: readonly Product[] = PRODUCTS,
): Product | undefined {
  const wanted = value?.trim().toLowerCase();
  if (!wanted) return undefined;
  return products.find(
    (product) =>
      product.key !== "admin" &&
      !!product.url &&
      (product.key === wanted || productCode(product) === wanted),
  );
}

/** The deployed product (never Admin) that is served at the address a person is sent back to. */
export function productOfReturnUrl(
  returnTo: string | null | undefined,
  products: readonly Product[] = PRODUCTS,
): Product | undefined {
  const origin = originOf(returnTo);
  if (!origin) return undefined;
  return products.find(
    (product) =>
      product.key !== "admin" &&
      !!product.url &&
      originOf(product.url) === origin,
  );
}

/**
 * Admin app: remembers which product the person came for, so their first company starts a trial of that
 * product. An explicit `?product=` (a link from a landing page) wins over the app that sent them to sign in
 * (the origin of `returnTo`). Neither names a deployed product: what was remembered stays.
 */
export function rememberEntryProduct(
  from: { product?: string | null; returnTo?: string | null },
  products: readonly Product[] = PRODUCTS,
): void {
  const entry =
    findEntryProduct(from.product, products) ??
    productOfReturnUrl(from.returnTo, products);
  if (!entry) return;
  try {
    sessionStorage.setItem(ENTRY_PRODUCT_KEY, productCode(entry));
  } catch {
    // Storage unavailable: the person simply sees the default choice.
  }
}

/** The API code of the product the person came for, if known. Kept until the first company is created. */
export function entryProductCode(): string | undefined {
  try {
    return sessionStorage.getItem(ENTRY_PRODUCT_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

export function clearEntryProduct(): void {
  try {
    sessionStorage.removeItem(ENTRY_PRODUCT_KEY);
  } catch {
    // Nothing to clear.
  }
}
