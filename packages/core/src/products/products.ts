import {
  FEATURE_KEYS,
  type FeatureKey,
} from "../constants/entitlement-keys.const";
import { withBrandHandoff } from "../theme/brand-handoff";

export type ProductKey =
  "admin" | "hris" | "accounting" | "procurement" | "waterworks";

/** One One Punch app the signed-in person can move between. */
export interface Product {
  key: ProductKey;
  /** The product's code in the API when it differs from the key (HRIS is "hrms"). */
  code?: string;
  name: string;
  /** One line on what the app is for, shown in the app switcher. */
  description: string;
  /** Where the app is served, from `VITE_PRODUCT_URL_*`. Unset: the app isn't deployed here. */
  url: string | undefined;
  /** The plan feature that includes the app. None: every company has it (Admin). */
  feature?: FeatureKey;
}

const trimSlash = (value: string | undefined) =>
  value?.trim().replace(/\/+$/, "") || undefined;

/**
 * Every One Punch app. The app switcher, product links and the sign-in return-address allowlist
 * all read this list: adding a product is one more entry (and its env var).
 */
export const PRODUCTS: readonly Product[] = [
  {
    key: "admin",
    name: "Admin",
    description: "Company, users, access and billing",
    url: trimSlash(import.meta.env.VITE_PRODUCT_URL_ADMIN),
  },
  {
    key: "hris",
    code: "hrms",
    name: "HRIS",
    description: "People, time and payroll",
    url: trimSlash(import.meta.env.VITE_PRODUCT_URL_HRIS),
    feature: FEATURE_KEYS.HRMS_CORE,
  },
  {
    key: "accounting",
    name: "Accounting",
    description: "Books, invoices and reports",
    url: trimSlash(import.meta.env.VITE_PRODUCT_URL_ACCOUNTING),
    feature: FEATURE_KEYS.ACCOUNTING_CORE,
  },
  {
    key: "procurement",
    name: "Procurement",
    description: "Requests, orders and suppliers",
    url: trimSlash(import.meta.env.VITE_PRODUCT_URL_PROCUREMENT),
    feature: FEATURE_KEYS.PROCUREMENT_CORE,
  },
  {
    key: "waterworks",
    name: "Water Works",
    description: "Water billing, readings and collections",
    url: trimSlash(import.meta.env.VITE_PRODUCT_URL_WATERWORKS),
    feature: FEATURE_KEYS.WATERWORKS_CORE,
  },
];

export function getProduct(key: ProductKey): Product | undefined {
  return PRODUCTS.find((product) => product.key === key);
}

/**
 * An absolute link into another app, e.g. productUrl("admin", "/security/users"). It carries the
 * active company's brand, so the app opens in that color instead of flashing the default.
 */
export function productUrl(key: ProductKey, path = "/"): string | undefined {
  const base = getProduct(key)?.url;
  if (!base) return undefined;
  return withBrandHandoff(`${base}${path.startsWith("/") ? path : `/${path}`}`);
}

/**
 * Whether a sign-in may send the person back to this address: only to a known One Punch app.
 * Anything else (another site, a malformed value) is refused so the sign-in page can't be used
 * as an open redirect.
 */
export function isAllowedReturnUrl(
  value: string | null | undefined,
  products: readonly Product[] = PRODUCTS,
): boolean {
  if (!value) return false;
  let target: URL;
  try {
    target = new URL(value);
  } catch {
    return false;
  }
  if (target.protocol !== "https:" && target.protocol !== "http:") return false;
  return products.some((product) => {
    if (!product.url) return false;
    try {
      return new URL(product.url).origin === target.origin;
    } catch {
      return false;
    }
  });
}

/** The code the API uses for a product. */
export const productCode = (product: Product): string =>
  product.code ?? product.key;

/**
 * The products a new customer may choose to try at sign-up: deployed here, and on sale (the API says
 * which). Admin comes with every account, so it isn't a choice.
 */
export function signUpProducts(
  onSale: readonly string[],
  products: readonly Product[] = PRODUCTS,
): Product[] {
  return products.filter(
    (product) =>
      product.key !== "admin" &&
      !!product.url &&
      onSale.includes(productCode(product)),
  );
}

/**
 * Whether the person's role in the company gives them anything to do in this app. Admin is everyone's
 * (it holds their profile; its screens check their own permissions) and the Owner has every app.
 * Other apps need a permission of theirs; HRIS codes carry no prefix, and its Client Services screens
 * use "clientportal:" ones. The APIs check each request; this only decides which apps to offer.
 */
export function hasProductAccess(
  product: Product,
  {
    roles,
    permissions,
  }: { roles: readonly string[]; permissions: readonly string[] },
): boolean {
  if (product.key === "admin" || roles.includes("Owner")) return true;
  if (product.key === "hris") {
    // An HRIS code is "Feature:Action": one colon. Every other system's has a prefix too.
    return (
      roles.includes("Admin") ||
      permissions.some(
        (code) =>
          code.split(":").length === 2 || code.startsWith("clientportal:"),
      )
    );
  }
  const prefix = `${productCode(product)}:`;
  return permissions.some((code) => code.startsWith(prefix));
}

/** The products a company's plan includes (and that are deployed), for the app switcher. */
export function availableProducts(
  isIncluded: (feature: FeatureKey) => boolean,
  products: readonly Product[] = PRODUCTS,
): Product[] {
  return products.filter(
    (product) =>
      product.url && (!product.feature || isIncluded(product.feature)),
  );
}
