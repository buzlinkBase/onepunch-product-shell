import { authApi } from "./api/auth.api";
import { authStorage, mergeTenants } from "./auth-storage";

/**
 * Switches the session to another of the user's companies and reloads the current page in it.
 * A company still missing from the server's membership snapshot comes back with no roles: the
 * switcher's own copy of them is kept. Throws if the server refuses (the caller says so).
 */
export async function switchCompany(tenantId: string): Promise<void> {
  const result = await authApi.selectTenant(tenantId);
  const claims = authStorage.getTenantClaims(result.accessToken);
  const user = authStorage.getUser();
  const tenants = mergeTenants(user?.tenants ?? [], result.tenants);
  const knownRoles = tenants.find((t) => t.tenantId === tenantId)?.roles ?? [];

  authStorage.save(result.accessToken, {
    ...user!,
    roles: result.roles.length > 0 ? result.roles : knownRoles,
    permissions: result.permissions,
    tenantId: claims.tenantId ?? tenantId,
    tenantName: claims.tenantName,
    tenants,
  });
  window.location.assign(window.location.pathname + window.location.search);
}
