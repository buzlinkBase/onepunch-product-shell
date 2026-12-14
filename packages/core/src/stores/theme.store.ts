import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authStorage } from "../auth/auth-storage";

export type ThemeMode = "light" | "dark";

interface ThemeStore {
  mode: ThemeMode;
  /** Light/dark choice per company; a company without one keeps the last mode in use. */
  byTenant: Record<string, ThemeMode>;
  toggle: () => void;
  /** Switches to a company's saved mode (unchanged when it has none yet). */
  activateTenant: (tenantId: string | null) => void;
}

/** First-visit default follows the OS setting; a saved choice always wins (persist rehydrates over it). */
function systemMode(): ThemeMode {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      mode: systemMode(),
      byTenant: {},
      toggle: () => {
        const mode: ThemeMode = get().mode === "light" ? "dark" : "light";
        const tenantId = authStorage.getTenantId();
        set({
          mode,
          byTenant: tenantId
            ? { ...get().byTenant, [tenantId]: mode }
            : get().byTenant,
        });
      },
      activateTenant: (tenantId) => {
        const saved = tenantId ? get().byTenant[tenantId] : undefined;
        if (saved && saved !== get().mode) set({ mode: saved });
      },
    }),
    {
      name: "theme-mode",
      partialize: (s) => ({ mode: s.mode, byTenant: s.byTenant }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<ThemeStore>;
        const byTenant = saved.byTenant ?? {};
        const tenantId = authStorage.getTenantId();
        return {
          ...current,
          byTenant,
          mode: (tenantId && byTenant[tenantId]) || saved.mode || current.mode,
        };
      },
    },
  ),
);
