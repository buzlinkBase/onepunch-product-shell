import type { BrandPalette } from "./brand-palette";

/**
 * Application theme configuration
 * Default brand: #22B593 on pure white (dark mode #1DA081). A company can override the
 * primary color; see core/theme/brand-palette.ts.
 */

export const THEME_CONFIG = {
  primaryColor: "#22B593",
  primaryStrong: "#2AC7A2",
  darkPrimaryColor: "#1DA081",
  colors: {
    primary: "#22B593",
    success: "#22B593",
    warning: "#FAAD14",
    error: "#F5222D",
    info: "#1890FF",
  },
};

// Light mode: every neutral antd would paint gray (fills, borders, disabled, secondary
// text) is a white or a faint brand tint instead, derived from the company's palette.
export function getLightNeutralTokens(palette: BrandPalette) {
  return {
    colorText: palette.textBase,
    colorTextSecondary: palette.textSecondary,
    colorTextTertiary: palette.textMuted,
    colorTextQuaternary: palette.textQuaternary,
    colorTextDisabled: palette.textQuaternary,
    colorTextPlaceholder: palette.textPlaceholder,
    colorBorder: palette.borderChip,
    colorBorderSecondary: palette.borderSubtle,
    colorSplit: `rgba(${palette.rgb}, 0.12)`,
    colorFill: `rgba(${palette.rgb}, 0.14)`,
    colorFillSecondary: `rgba(${palette.rgb}, 0.09)`,
    colorFillTertiary: `rgba(${palette.rgb}, 0.06)`,
    colorFillQuaternary: `rgba(${palette.rgb}, 0.03)`,
    colorBgContainerDisabled: palette.bgDisabled,
  };
}
