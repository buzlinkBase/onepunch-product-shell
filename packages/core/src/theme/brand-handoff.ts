import { authStorage } from "../auth/auth-storage";
import { useBrandStore } from "../stores/brand.store";
import { useThemeStore, type ThemeMode } from "../stores/theme.store";

// Each app is its own origin, so it can't read the brand another app cached in localStorage.
// A link into another app carries the active company's brand in its #fragment (never sent to a
// server), and the app it opens paints it before React renders instead of the default teal.
const KEY = {
  tenant: "op-t",
  color: "op-c",
  mode: "op-m",
  shortName: "op-s",
} as const;

/**
 * Adds the active company's color, light/dark mode and badge short name to a link into another
 * One Punch app (signed out: the last company's). A link that already has a #fragment, or with no
 * company known, is left as it is.
 */
export function withBrandHandoff(url: string): string {
  const brand = useBrandStore.getState();
  // Signed out (e.g. on the way to sign in again), the company last used on this device.
  const tenantId = authStorage.getTenantId() ?? brand.lastTenantId;
  if (!tenantId || url.includes("#")) return url;

  // The per-company cache, not the active values: right after a sign-in the brand isn't active yet.
  const primaryColor = brand.byTenant[tenantId];
  const shortName = brand.shortNameByTenant[tenantId];
  const theme = useThemeStore.getState();
  const params = new URLSearchParams({
    [KEY.tenant]: tenantId,
    [KEY.mode]: theme.byTenant[tenantId] ?? theme.mode,
  });
  if (primaryColor) params.set(KEY.color, primaryColor);
  if (shortName) params.set(KEY.shortName, shortName);
  return `${url}#${params.toString()}`;
}

/**
 * Reads a brand another app handed over in the address, caches it for that company and drops it
 * from the address bar. Call before the first paint (applyPersistedTheme does). The server's
 * values still win once the company details load.
 */
export function consumeBrandHandoff(): void {
  const hash = window.location.hash.slice(1);
  if (!hash) return;
  const params = new URLSearchParams(hash);
  const tenantId = params.get(KEY.tenant);
  if (!tenantId) return;

  const mode = params.get(KEY.mode);
  useBrandStore
    .getState()
    .seedTenant(tenantId, params.get(KEY.color), params.get(KEY.shortName));
  if (mode === "light" || mode === "dark") {
    useThemeStore.getState().seedTenant(tenantId, mode as ThemeMode);
  }

  Object.values(KEY).forEach((key) => params.delete(key));
  const rest = params.toString();
  window.history.replaceState(
    window.history.state,
    "",
    `${window.location.pathname}${window.location.search}${rest ? `#${rest}` : ""}`,
  );
}
