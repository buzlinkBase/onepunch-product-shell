import { theme, type ThemeConfig } from "antd";
import type { BrandPalette } from "@onepunch/core/theme/brand-palette";
import { getLightNeutralTokens } from "@onepunch/core/theme/theme.config";

/**
 * The antd theme every One Punch app uses, from the company's brand palette and the light/dark
 * mode. Pass it to ConfigProvider so all products look the same.
 */
export function buildAntdTheme(
  palette: BrandPalette,
  isDark: boolean,
): ThemeConfig {
  const primary = palette.primary;
  // The primary color at a given alpha, for brand-tinted shadows and focus rings.
  const tint = (alpha: number) => `rgba(${palette.rgb}, ${alpha})`;
  // Dark mode: fields stay neutral at rest and on hover; the brand only marks the focused one.
  // Dark mode: solid brand fills use the same deep shade as primary buttons.
  const darkFillTokens = {
    colorPrimary: palette.accentFill,
    colorPrimaryHover: palette.accentFillHover,
  };
  const darkFieldTokens = {
    hoverBorderColor: "#4a4a4f",
    activeBorderColor: palette.fieldActive,
  };

  return {
    algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      ...(isDark ? {} : getLightNeutralTokens(palette)),
      colorPrimary: primary,
      colorSuccess: primary,
      colorBgLayout: isDark ? "#111113" : "#ffffff",
      colorBgContainer: isDark ? "#1c1c1e" : "#ffffff",
      ...(isDark ? { colorBorderSecondary: "#2e2e32" } : {}),
      borderRadius: 10,
      fontFamily:
        "Poppins, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
      boxShadow: isDark
        ? "0 12px 32px rgba(0, 0, 0, 0.45)"
        : `0 12px 32px ${tint(0.14)}`,
      boxShadowSecondary: isDark
        ? "0 8px 20px rgba(0, 0, 0, 0.35)"
        : `0 8px 20px ${tint(0.1)}`,
    },
    components: {
      Layout: {
        bodyBg: isDark ? "#111113" : "#ffffff",
        siderBg: isDark ? "#161618" : "#ffffff",
        headerBg: isDark ? "#161618" : "#ffffff",
      },
      Menu: {
        itemBg: isDark ? "#161618" : "#ffffff",
        ...(isDark ? {} : { subMenuItemBg: "#ffffff" }),
        itemHeight: 38,
        itemMarginBlock: 2,
        itemMarginInline: 8,
        itemColor: isDark ? "#e5e5ea" : palette.textBase,
        itemHoverBg: isDark ? "#2a2a2d" : palette.bgHover,
        itemHoverColor: primary,
        itemSelectedBg: palette.bgSelected,
        itemSelectedColor: primary,
        activeBarHeight: 0,
      },
      Card: {
        borderRadiusLG: 18,
      },
      Button: {
        borderRadius: 10,
        controlHeight: 38,
        fontWeight: 600,
        primaryShadow: isDark ? "none" : `0 8px 20px ${tint(0.22)}`,
      },
      Input: {
        borderRadius: 10,
        controlHeight: 38,
        ...(isDark ? darkFieldTokens : {}),
        activeShadow: `0 0 0 3px ${tint(isDark ? 0.18 : 0.14)}`,
      },
      InputNumber: {
        borderRadius: 10,
        controlHeight: 38,
        ...(isDark ? darkFieldTokens : {}),
      },
      Select: {
        borderRadius: 10,
        controlHeight: 38,
        ...(isDark
          ? {
              ...darkFieldTokens,
              activeOutlineColor: tint(0.18),
            }
          : {}),
      },
      DatePicker: {
        borderRadius: 10,
        controlHeight: 38,
        ...(isDark ? darkFieldTokens : {}),
      },
      Table: {
        borderRadius: 12,
        headerBg: isDark ? "#26262a" : "#ffffff",
        headerColor: isDark ? "#e5e5ea" : palette.tableHeaderColor,
        headerSplitColor: "transparent",
        rowHoverBg: isDark ? "#252528" : palette.rowHover,
        borderColor: isDark ? "#2e2e32" : palette.borderSubtle,
        cellPaddingBlock: 12,
      },
      Tabs: {
        itemSelectedColor: primary,
        itemHoverColor: primary,
        inkBarColor: primary,
      },
      ...(isDark
        ? {
            Switch: darkFillTokens,
            Checkbox: darkFillTokens,
            Radio: darkFillTokens,
          }
        : {}),
      Tag: {
        borderRadiusSM: 999,
      },
      Modal: {
        borderRadiusLG: 16,
      },
      Dropdown: {
        borderRadiusLG: 12,
      },
      Tooltip: {
        // Tooltips stay a deliberately elevated "spotlight" in both themes rather than
        // antd's flat black default — dark teal bubble on the light theme, inverted to a
        // light gray bubble on the dark theme so it still pops against an already-dark
        // page, both tinted to the app's palette instead of plain black/white.
        colorBgSpotlight: isDark ? "#e5e5ea" : palette.tooltipBg,
        colorTextLightSolid: isDark ? "#111113" : palette.tooltipText,
      },
    },
  };
}
