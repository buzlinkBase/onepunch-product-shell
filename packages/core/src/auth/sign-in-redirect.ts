import { getProduct, isAllowedReturnUrl } from "../products/products";
import { withBrandHandoff } from "../theme/brand-handoff";

/** Query parameter carrying where to go back to after signing in. */
export const RETURN_TO_PARAM = "returnTo";

const RETURN_TO_KEY = "auth_return_to";

/** The Admin app's origin, when this deployment has one configured. */
function adminOrigin(): string | undefined {
  const url = getProduct("admin")?.url;
  if (!url) return undefined;
  try {
    return new URL(url).origin;
  } catch {
    return undefined;
  }
}

/** Whether this page is the Admin app itself (which owns sign-in). */
export function isAdminApp(origin: string = window.location.origin): boolean {
  return adminOrigin() === origin;
}

/** The pages the Admin app owns for signing in and choosing a company. */
export type AuthPage =
  | "/login"
  | "/register"
  | "/forgot-password"
  | "/select-tenant"
  | "/create-tenant"
  | "/awaiting-invitation";

/**
 * Where to sign in (or pick a company). Those pages live in the Admin app: another app sends the
 * person there with the page to come back to. The Admin app itself, or a deployment without one
 * configured, uses its own page.
 */
export function authPageUrl(
  page: AuthPage = "/login",
  query: Record<string, string> = {},
  current: string = window.location.href,
): string {
  const origin = adminOrigin();
  const local = !origin || isAdminApp(new URL(current).origin);
  const params = new URLSearchParams(query);
  if (!local) params.set(RETURN_TO_PARAM, current);
  const search = params.toString();
  return `${local ? "" : origin}${page}${search ? `?${search}` : ""}`;
}

/** Leaves for a sign-in page (a full page load: the session is gone or must change). */
export function redirectToAuthPage(
  page: AuthPage = "/login",
  query: Record<string, string> = {},
  /** Where to come back to; defaults to the current page. */
  returnTo: string = window.location.href,
): void {
  const url = authPageUrl(page, query, returnTo);
  // Another app's sign-in page opens in this company's color, not the default.
  window.location.href = url.startsWith("/") ? url : withBrandHandoff(url);
}

/**
 * Admin app: keeps a validated return address from the sign-in link for after sign-in and
 * company selection, which may take several pages. An address outside the One Punch apps is
 * dropped.
 */
export function rememberReturnTo(value: string | null | undefined): void {
  try {
    if (isAllowedReturnUrl(value))
      sessionStorage.setItem(RETURN_TO_KEY, value!);
  } catch {
    // Storage unavailable: the person simply stays in Admin after signing in.
  }
}

/** Admin app: the remembered return address, once (it is cleared as it is read). */
export function takeReturnTo(): string | null {
  try {
    const value = sessionStorage.getItem(RETURN_TO_KEY);
    sessionStorage.removeItem(RETURN_TO_KEY);
    return isAllowedReturnUrl(value) ? value : null;
  } catch {
    return null;
  }
}
