import { useBrandStore } from "../stores/brand.store";
import { useThemeStore } from "../stores/theme.store";
import { consumeBrandHandoff } from "./brand-handoff";
import { applyBrandCssVars, buildBrandPalette } from "./brand-palette";

/**
 * Paints the saved mode and company color on <html> before React renders, so a refresh never
 * flashes the default theme. Both stores rehydrate from localStorage synchronously. Arriving from
 * another One Punch app, the brand that app handed over in the link is used first.
 */
export function applyPersistedTheme(): void {
  consumeBrandHandoff();
  const root = document.documentElement;
  const mode = useThemeStore.getState().mode;
  const brandColor = useBrandStore.getState().primaryColor;
  root.classList.toggle("dark", mode === "dark");
  applyBrandCssVars(root, buildBrandPalette(brandColor, mode).cssVars);
}
