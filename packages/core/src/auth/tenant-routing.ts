import { authStorage } from "./auth-storage";
import { authApi } from "./api/auth.api";
import { refreshAccessToken } from "./auth-refresh";

export type TenantRedirect =
  "/select-tenant" | "/create-tenant" | "/awaiting-invitation" | null;

/** Resolves where the user should land based on tenant state. `null` means the current tenant context is already resolved. */
export function resolveTenantDestination(): Promise<TenantRedirect> {
  return resolve(false);
}

async function resolve(serverVerified: boolean): Promise<TenantRedirect> {
  if (authStorage.getTenantId()) return null;

  const token = authStorage.getToken();
  const tokenClaims = token ? authStorage.getTenantClaims(token) : null;
  if (tokenClaims?.tenantId) {
    authStorage.setTenant(tokenClaims.tenantId, tokenClaims.tenantName);
    return null;
  }

  const tenants = authStorage.getTenants();

  // "No company" is only believed once the server says so. The session in localStorage is shared
  // by every tab, so it can belong to a different account than this tab's user (another tab
  // signed in as someone else) or simply be out of date -- trusting an empty local list sent users
  // who already finished company setup back to it. A forced refresh returns the signed-in
  // account's authoritative memberships (and re-mints the token); then resolve again from that.
  // A failed refresh throws rather than falling through, so a network error can't land an
  // existing user on company setup.
  if (tenants.length === 0 && !serverVerified) {
    await refreshAccessToken(true);
    return resolve(true);
  }

  if (tenants.length > 1) return "/select-tenant";

  if (tenants.length === 1) {
    const [tenant] = tenants;
    const result = await authApi.selectTenant(tenant.tenantId);
    const claims = authStorage.getTenantClaims(result.accessToken);
    const user = authStorage.getUser();
    const resultIds = new Set(result.tenants.map((t) => t.tenantId));
    const preserved = (user?.tenants ?? []).filter(
      (t) => !resultIds.has(t.tenantId),
    );
    authStorage.save(result.accessToken, {
      ...user!,
      roles: result.roles,
      permissions: result.permissions,
      tenantId: claims.tenantId ?? tenant.tenantId,
      tenantName: claims.tenantName ?? tenant.name,
      tenants: [...result.tenants, ...preserved],
    });
    return null;
  }

  const invitation = await authApi.getPendingInvitation();
  return invitation ? "/awaiting-invitation" : "/create-tenant";
}
