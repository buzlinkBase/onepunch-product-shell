import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authStorage } from "../auth/auth-storage";
import { isValidHexColor } from "../theme/brand-palette";

interface BrandStore {
  /** Cached primary color (#RRGGBB) per company, so a reload paints each company's own color. */
  byTenant: Record<string, string>;
  /** The active company's primary color, or null for the default teal. */
  primaryColor: string | null;
  /** Cached side-menu badge short name per company, so a reload shows it without a flash of initials. */
  shortNameByTenant: Record<string, string>;
  /** The active company's badge short name, or null to show its initials. */
  shortName: string | null;
  /**
   * The company last used on this device. Signed out (sign-in, sign-up, password reset), its color
   * stays on instead of the default teal.
   */
  lastTenantId: string | null;
  /** Records the active company's color (the server value) and applies it. */
  setPrimaryColor: (color: string | null | undefined) => void;
  /** Records the active company's badge short name (the server value) and applies it. */
  setShortName: (shortName: string | null | undefined) => void;
  /** Switches to a company's cached color and short name (defaults when none is cached yet). */
  activateTenant: (tenantId: string | null) => void;
  /**
   * Caches a company's brand handed over by another app (see brand-handoff.ts), and applies that
   * company's cached brand when it is the active one or none is signed in here yet.
   */
  seedTenant: (
    tenantId: string,
    color: string | null | undefined,
    shortName: string | null | undefined,
  ) => void;
  /** Sign-out: keeps the last company's color (no short name) and the per-company cache. */
  reset: () => void;
}

function cached(
  byTenant: Record<string, string>,
  tenantId: string | null,
): string | null {
  return (tenantId && byTenant[tenantId]) || null;
}

/** Stores the value under the active company, or forgets it when the value is empty. */
function cacheForActiveTenant(
  byTenant: Record<string, string>,
  value: string | null,
): Record<string, string> {
  const tenantId = authStorage.getTenantId();
  const next = { ...byTenant };
  if (tenantId) {
    if (value) next[tenantId] = value;
    else delete next[tenantId];
  }
  return next;
}

/** Signed out: the last company's color; there is no menu badge to name. */
function signedOut(
  byTenant: Record<string, string>,
  lastTenantId: string | null,
) {
  return { primaryColor: cached(byTenant, lastTenantId), shortName: null };
}

/** Persisted per company so a reload or company switch shows the right brand, not another's. */
export const useBrandStore = create<BrandStore>()(
  persist(
    (set, get) => ({
      byTenant: {},
      primaryColor: null,
      shortNameByTenant: {},
      shortName: null,
      lastTenantId: null,
      setPrimaryColor: (color) => {
        const valid = isValidHexColor(color) ? color : null;
        set({
          byTenant: cacheForActiveTenant(get().byTenant, valid),
          primaryColor: valid,
          lastTenantId: authStorage.getTenantId() ?? get().lastTenantId,
        });
      },
      setShortName: (shortName) => {
        const value = shortName?.trim() || null;
        set({
          shortNameByTenant: cacheForActiveTenant(
            get().shortNameByTenant,
            value,
          ),
          shortName: value,
        });
      },
      activateTenant: (tenantId) =>
        set(
          tenantId
            ? {
                primaryColor: cached(get().byTenant, tenantId),
                shortName: cached(get().shortNameByTenant, tenantId),
                lastTenantId: tenantId,
              }
            : signedOut(get().byTenant, get().lastTenantId),
        ),
      seedTenant: (tenantId, color, shortName) => {
        // Only what was handed over: a missing value may just be unknown to the other app, so it
        // never clears this app's cache (the server's value settles it once the details load).
        const valid = isValidHexColor(color) ? color : null;
        const name = shortName?.trim() || null;
        const byTenant = valid
          ? { ...get().byTenant, [tenantId]: valid }
          : get().byTenant;
        const shortNameByTenant = name
          ? { ...get().shortNameByTenant, [tenantId]: name }
          : get().shortNameByTenant;

        const active = authStorage.getTenantId();
        set({
          byTenant,
          shortNameByTenant,
          ...(!active || active === tenantId
            ? {
                primaryColor: cached(byTenant, tenantId),
                shortName: cached(shortNameByTenant, tenantId),
                lastTenantId: tenantId,
              }
            : {}),
        });
      },
      reset: () => set(signedOut(get().byTenant, get().lastTenantId)),
    }),
    {
      name: "brand-color",
      partialize: (s) => ({
        byTenant: s.byTenant,
        shortNameByTenant: s.shortNameByTenant,
        lastTenantId: s.lastTenantId,
      }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<BrandStore> | undefined;
        const byTenant = saved?.byTenant ?? {};
        const shortNameByTenant = saved?.shortNameByTenant ?? {};
        const lastTenantId = saved?.lastTenantId ?? null;
        const tenantId = authStorage.getTenantId();
        return {
          ...current,
          byTenant,
          shortNameByTenant,
          lastTenantId: tenantId ?? lastTenantId,
          ...(tenantId
            ? {
                primaryColor: cached(byTenant, tenantId),
                shortName: cached(shortNameByTenant, tenantId),
              }
            : signedOut(byTenant, lastTenantId)),
        };
      },
    },
  ),
);
