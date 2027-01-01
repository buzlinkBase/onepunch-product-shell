import axios from "axios";
import { authStorage, mergeTenants, type AuthUser } from "./auth-storage";
import { authApi } from "./api/auth.api";
import { ImpersonationEndedError, leaveImpersonation } from "./impersonation";
import { redirectToAuthPage } from "./sign-in-redirect";
import {
  CompanyChangedError,
  lostCompanyMessage,
  restartInCurrentCompany,
} from "./company-notice";

// True only when the server actually rejected the refresh token itself (401) -- a network
// blip, timeout, or 5xx must not log the user out; the next request just retries the refresh
// naturally instead.
function isAuthRejection(err: unknown): boolean {
  return axios.isAxiosError(err) && err.response?.status === 401;
}

/**
 * Whether a refresh failed because the server didn't answer (offline, a timeout, a 5xx) or asked to
 * wait, which says nothing about the session. Route guards show a "try again" screen for it: sending
 * the person to sign in would end a session that is still good.
 */
export function isServerUnavailable(err: unknown): boolean {
  if (!axios.isAxiosError(err)) return false;
  const status = err.response?.status;
  return status === undefined || status === 429 || status >= 500;
}

type RefreshResponse = Awaited<ReturnType<typeof authApi.refresh>>;

/**
 * The session to store after a silent refresh. The refresh cookie decides WHO the response is
 * for, and the cookie is shared across tabs just like localStorage -- so the stored user can be
 * a different account (another tab signed in as someone else). Only the SAME account keeps its
 * locally-known tenants (mergeTenants preserves ones the server omits); a different account
 * must start clean, or it inherits the other account's companies (see saveInvitationSession).
 */
export function buildRefreshedUser(
  stored: AuthUser | null,
  response: RefreshResponse,
): AuthUser {
  const claims = authStorage.getTenantClaims(response.accessToken);
  // A response without an email can't prove a different account, so it keeps the stored one.
  const email = response.email || stored?.email || "";
  const sameAccount =
    !!stored?.email && stored.email.toLowerCase() === email.toLowerCase();
  const base = sameAccount ? stored : null;
  return {
    ...(base ?? { tenants: [] }),
    email,
    name: response.name,
    roles: response.roles,
    permissions: response.permissions,
    tenantId: claims.tenantId ?? base?.tenantId ?? null,
    tenantName: claims.tenantName ?? base?.tenantName ?? null,
    tenants: mergeTenants(base?.tenants ?? [], response.tenants),
  };
}

/**
 * Whether a refresh asked for one company and got another: the server re-checked the membership
 * and the person no longer belongs to the company this tab was working in.
 */
export function lostTabCompany(
  requested: string | null | undefined,
  refreshed: AuthUser,
): boolean {
  return !!requested && refreshed.tenantId !== requested;
}

async function performRefresh(requestedTenantId?: string): Promise<string> {
  const stored = authStorage.getUser();
  // Each tab keeps its own company; the refresh cookie is shared by all of them, so say which.
  const requested = requestedTenantId ?? stored?.tenantId ?? null;
  const response = await authApi.refresh(requested);
  // The server's refresh response carries this user's full, current cross-tenant membership
  // list -- e.g. a membership an invite activated, or a company that finished provisioning,
  // since the last time this session read it. Silent refresh is the only thing that runs
  // automatically and indefinitely once logged in, so if this doesn't apply that fresh list,
  // a session that never explicitly re-logs-in or switches tenants would never see it, no
  // matter how many times it silently refreshes.
  //
  // name/roles/permissions/tenantId/tenantName are replaced wholesale every refresh, matching
  // the new access token exactly. RefreshLogin (UserService) re-mints for the company this
  // session's refresh token was issued for (RefreshToken.TenantId), so a session stays in its
  // company even when the account-wide default moves (a switch on another device). It only
  // lands somewhere else when the user no longer belongs to that company -- then it's their
  // default company, and the token's claims below say so.
  const refreshed = buildRefreshedUser(stored, response);
  // This tab only: a background refresh must not move the company new tabs open in.
  authStorage.saveForTab(response.accessToken, refreshed);
  if (lostTabCompany(requested, refreshed)) {
    const lostName =
      stored?.tenants?.find((t) => t.tenantId === requested)?.name ??
      (stored?.tenantId === requested ? stored?.tenantName : null);
    restartInCurrentCompany(lostCompanyMessage(lostName, refreshed.tenantName));
    // The page still belongs to the old company: whatever asked for this token must not send.
    throw new CompanyChangedError();
  }
  return response.accessToken;
}

async function refreshOnce(
  force: boolean,
  requestedTenantId?: string,
): Promise<string> {
  // Another caller may have already refreshed while we were waiting our turn (this tab's own
  // concurrent callers, or -- once the Web Locks branch below is available -- another tab
  // entirely). Reuse what's already in storage instead of spending the single-use refresh
  // token again: the backend revokes the old one as soon as it's used (see
  // UserService.RefreshLogin), so whoever sends it second gets a 401 for no real reason.
  //
  // `force` skips this reuse entirely -- needed when the caller isn't reacting to token
  // expiry at all (e.g. a SignalR "roles changed" push) and specifically wants this session's
  // roles/permissions re-pulled from the server right now, even though the current access
  // token has plenty of life left. Without it, that caller would silently get back the same
  // stale token/roles it already had, since nothing here would ever look expired yet.
  const existing = authStorage.getToken();
  if (!force && existing && !authStorage.isAccessTokenExpired()) {
    return existing;
  }
  return performRefresh(requestedTenantId);
}

// Shared by every concurrent caller IN THIS TAB, regardless of whether Web Locks is available
// below -- without this, N requests whose interceptors all notice the same expired token at
// once each independently call refreshOnce, and if the network call is failing (a transient
// backend error, not just an auth rejection), that's N real HTTP attempts instead of one being
// shared, hammering the server with retries that were never going to succeed any more than the
// first one did.
let inFlight: Promise<string> | null = null;

export async function refreshAccessToken(force = false): Promise<string> {
  // An impersonation session is never refreshed: the refresh cookie belongs to whoever is really
  // signed in on this browser, so using it would swap their session in. It just ends.
  if (authStorage.isImpersonating()) {
    leaveImpersonation();
    throw new ImpersonationEndedError();
  }

  if (inFlight) return inFlight;

  inFlight = (async () => {
    // Coordinates the actual network refresh across EVERY tab of this origin, not just this
    // one -- only one tab ever holds "auth-refresh" at a time. Without this, two tabs
    // refreshing around the same moment would race: the loser sends the cookie the winner
    // already rotated away, gets a 401, and (since localStorage is shared across tabs)
    // clearing its own storage on that 401 used to log the WINNING tab out too. Falls back to
    // same-tab-only coalescing (still handled by inFlight above) on browsers without Web Locks
    // (Safari < 15.4).
    //
    // Wrapped in a closure rather than passed directly -- navigator.locks.request invokes its
    // callback with a Lock object argument, which would otherwise land in refreshOnce's `force`
    // parameter instead of the caller's actual value.
    if (typeof navigator !== "undefined" && navigator.locks) {
      return navigator.locks.request("auth-refresh", () => refreshOnce(force));
    }
    return refreshOnce(force);
  })();

  try {
    return await inFlight;
  } catch (err) {
    if (isAuthRejection(err)) {
      authStorage.clear();
      redirectToAuthPage("/login");
    }
    throw err;
  } finally {
    inFlight = null;
  }
}

/**
 * Moves this tab into another of the person's companies, e.g. when it was opened from another app's
 * tab working in that company. The server re-checks the membership; when it's gone the tab reloads
 * with a notice instead (see performRefresh).
 */
export async function refreshIntoCompany(tenantId: string): Promise<void> {
  if (authStorage.isImpersonating()) return;
  const run = () => performRefresh(tenantId);
  if (typeof navigator !== "undefined" && navigator.locks) {
    await navigator.locks.request("auth-refresh", run);
    return;
  }
  await run();
}
