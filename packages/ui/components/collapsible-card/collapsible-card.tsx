import { useState, type ReactNode } from "react";
import { Collapse } from "antd";

const PANEL_KEY = "panel";

function readOpen(storageKey: string, fallback: boolean): boolean {
  try {
    const stored = window.localStorage.getItem(storageKey);
    return stored === null ? fallback : stored === "1";
  } catch {
    return fallback;
  }
}

function writeOpen(storageKey: string, open: boolean): void {
  try {
    window.localStorage.setItem(storageKey, open ? "1" : "0");
  } catch {
    // Storage unavailable: the card simply starts from its default next time.
  }
}

interface CollapsibleCardProps {
  title: ReactNode;
  /** Where the open/closed choice is remembered. */
  storageKey: string;
  defaultOpen?: boolean;
  className?: string;
  /** Not rendered until the card is first opened, so its data loads only when asked for. */
  children: ReactNode;
}

/** A card that opens and closes from its header and remembers which way it was left. */
export function CollapsibleCard({
  title,
  storageKey,
  defaultOpen = false,
  className,
  children,
}: CollapsibleCardProps) {
  const [open, setOpen] = useState(() => readOpen(storageKey, defaultOpen));

  // The spacing classes go on a wrapper: antd resets the Collapse's own margin, which beats them.
  return (
    <div className={className}>
      <Collapse
        size="small"
        activeKey={open ? [PANEL_KEY] : []}
        onChange={(keys) => {
          const next = keys.length > 0;
          setOpen(next);
          writeOpen(storageKey, next);
        }}
        items={[
          {
            key: PANEL_KEY,
            label: <span className="font-semibold">{title}</span>,
            children,
          },
        ]}
      />
    </div>
  );
}
