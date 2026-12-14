import { useBrandStore } from "../stores/brand.store";
import { useThemeStore } from "../stores/theme.store";
import { applyBrandCssVars, buildBrandPalette } from "./brand-palette";

/**
 * Paints the saved mode and company color on <html> before React renders, so a refresh never
 * flashes the default theme. Both stores rehydrate from localStorage synchronously.
 */
export function applyPersistedTheme(): void {
  const root = document.documentElement;
  const mode = useThemeStore.getState().mode;
  const brandColor = useBrandStore.getState().primaryColor;
  root.classList.toggle("dark", mode === "dark");
  applyBrandCssVars(root, buildBrandPalette(brandColor, mode).cssVars);
}
