import { useMemo } from "react";
import { useBrandStore } from "../stores/brand.store";
import { useThemeStore } from "../stores/theme.store";
import { buildBrandPalette, type BrandPalette } from "./brand-palette";

/** The active company's palette for the current light/dark mode. */
export function useBrandPalette(): BrandPalette {
  const color = useBrandStore((s) => s.primaryColor);
  const mode = useThemeStore((s) => s.mode);
  return useMemo(() => buildBrandPalette(color, mode), [color, mode]);
}

/** The brand primary as a hex string, for JS-only consumers (charts, canvas, schedulers). */
export function useBrandColor(): string {
  return useBrandPalette().primary;
}
