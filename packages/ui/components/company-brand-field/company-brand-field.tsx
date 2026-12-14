import { useEffect } from "react";
import { ColorPicker, Input } from "antd";
import { Button } from "../button/button";
import { UndoOutlined } from "@ant-design/icons";
import { useBrandStore } from "@onepunch/core/stores/brand.store";
import { isValidHexColor } from "@onepunch/core/theme/brand-palette";

const PRESET_COLORS = [
  "#22B593",
  "#2563EB",
  "#7C3AED",
  "#DB2777",
  "#DC2626",
  "#EA580C",
  "#CA8A04",
  "#0891B2",
  "#475569",
];

interface Props {
  value?: string;
  onChange: (value: string) => void;
  /** The saved color, restored when the screen closes without saving. */
  savedColor?: string | null;
  disabled?: boolean;
}

/** Primary color picker. Previews live across the site; saving is up to the form. */
export function CompanyBrandField({
  value,
  onChange,
  savedColor,
  disabled,
}: Props) {
  const setPrimaryColor = useBrandStore((s) => s.setPrimaryColor);
  const hex = isValidHexColor(value) ? value : undefined;

  // Live preview while editing.
  useEffect(() => {
    setPrimaryColor(hex ?? null);
  }, [hex, setPrimaryColor]);

  // Leaving the screen unsaved puts the saved color back.
  useEffect(
    () => () => setPrimaryColor(savedColor),
    [savedColor, setPrimaryColor],
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <ColorPicker
          value={hex ?? "#22B593"}
          disabled={disabled}
          disabledAlpha
          showText
          presets={[{ label: "Suggested", colors: PRESET_COLORS }]}
          onChange={(color) => onChange(color.toHexString().toUpperCase())}
        />
        <Input
          className="w-32"
          value={value ?? ""}
          placeholder="#22B593"
          maxLength={7}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value.trim())}
        />
        {!disabled && value && (
          <Button icon={<UndoOutlined />} onClick={() => onChange("")}>
            Reset to default
          </Button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="primary" tabIndex={-1}>
          Primary button
        </Button>
        <span className="font-semibold text-(--primary)">Highlighted text</span>
      </div>
    </div>
  );
}
