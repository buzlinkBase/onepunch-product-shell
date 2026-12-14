import { Tooltip } from "antd";
import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { useThemeStore } from "@onepunch/core/stores/theme.store";

/** The header's light/dark switch (remembered per company). */
export function ThemeToggle() {
  const { mode, toggle } = useThemeStore();
  const label =
    mode === "dark" ? "Switch to light mode" : "Switch to dark mode";
  return (
    <Tooltip title={label}>
      <button
        type="button"
        className="header-collapse-trigger max-md:hidden!"
        aria-label="Toggle theme"
        onClick={toggle}
      >
        {mode === "dark" ? <SunOutlined /> : <MoonOutlined />}
      </button>
    </Tooltip>
  );
}
