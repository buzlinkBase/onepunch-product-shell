import { authStorage } from "./auth-storage";
import { refreshIntoCompany } from "./auth-refresh";

/** The query parameter another app's link uses to open this app in the same company (see AppSwitcher). */
export const COMPANY_PARAM = "company";

/** `url` with the tab's company added, so the app it opens starts in the same company. */
export function withCompany(
  url: string,
  tenantId: string | null | undefined,
): string {
  if (!tenantId) return url;
  try {
    const target = new URL(url, window.location.href);
    target.searchParams.set(COMPANY_PARAM, tenantId);
    return target.toString();
  } catch {
    return url;
  }
}

/**
 * Run once at app start, before the router: when this page was opened for a company (a link from
 * another app), moves this tab into it, then takes the parameter out of the address bar. Only one
 * of the signed-in person's own companies is followed, and the server checks the membership again
 * when it mints the token; anything else is ignored. Each app keeps its own list of them, so a company
 * missing from it may only be newer than the list: that is asked of the server before ignoring it.
 */
export async function adoptCompanyFromUrl(): Promise<void> {
  const url = new URL(window.location.href);
  const requested = url.searchParams.get(COMPANY_PARAM);
  if (requested === null) return;

  url.searchParams.delete(COMPANY_PARAM);
  window.history.replaceState(window.history.state, "", url.toString());

  if (authStorage.isImpersonating()) return;
  const user = authStorage.getUser();
  if (!user || user.tenantId === requested) return;
  const belongs = () =>
    (authStorage.getUser()?.tenants ?? []).some(
      (t) => t.tenantId === requested,
    );

  try {
    // Refreshing in the tab's own company brings the current list, and moves nothing.
    if (!belongs()) await refreshIntoCompany(user.tenantId ?? requested);
    if (!belongs()) return;
    await refreshIntoCompany(requested);
  } catch {
    // Signed out or unreachable: the app's own guard deals with that on its first request.
  }
}
