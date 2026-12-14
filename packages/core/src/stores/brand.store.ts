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
  /** Records the active company's color (the server value) and applies it. */
  setPrimaryColor: (color: string | null | undefined) => void;
  /** Records the active company's badge short name (the server value) and applies it. */
  setShortName: (shortName: string | null | undefined) => void;
  /** Switches to a company's cached color and short name (defaults when none is cached yet). */
  activateTenant: (tenantId: string | null) => void;
  /** Sign-out: back to the defaults without forgetting the per-company cache. */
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

/** Persisted per company so a reload or company switch shows the right brand, not another's. */
export const useBrandStore = create<BrandStore>()(
  persist(
    (set, get) => ({
      byTenant: {},
      primaryColor: null,
      shortNameByTenant: {},
      shortName: null,
      setPrimaryColor: (color) => {
        const valid = isValidHexColor(color) ? color : null;
        set({
          byTenant: cacheForActiveTenant(get().byTenant, valid),
          primaryColor: valid,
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
        set({
          primaryColor: cached(get().byTenant, tenantId),
          shortName: cached(get().shortNameByTenant, tenantId),
        }),
      reset: () => set({ primaryColor: null, shortName: null }),
    }),
    {
      name: "brand-color",
      partialize: (s) => ({
        byTenant: s.byTenant,
        shortNameByTenant: s.shortNameByTenant,
      }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<BrandStore> | undefined;
        const byTenant = saved?.byTenant ?? {};
        const shortNameByTenant = saved?.shortNameByTenant ?? {};
        const tenantId = authStorage.getTenantId();
        return {
          ...current,
          byTenant,
          shortNameByTenant,
          primaryColor: cached(byTenant, tenantId),
          shortName: cached(shortNameByTenant, tenantId),
        };
      },
    },
  ),
);
