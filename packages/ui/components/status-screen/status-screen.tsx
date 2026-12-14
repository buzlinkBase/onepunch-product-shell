import type { ReactNode } from "react";
import { Typography } from "antd";
import { ExclamationCircleFilled } from "@ant-design/icons";

export type StatusTone = "primary" | "success" | "warning" | "error";

/** Icon tile colours per tone; whole class names so Tailwind can see them. */
const TONE_TILE: Record<StatusTone, string> = {
  primary: "bg-(--primary-soft) text-(--primary)",
  success: "bg-(--ant-color-success-bg) text-(--ant-color-success)",
  warning: "bg-(--ant-color-warning-bg) text-(--ant-color-warning)",
  error: "bg-(--ant-color-error-bg) text-(--ant-color-error)",
};

interface StatusScreenProps {
  icon: ReactNode;
  tone?: StatusTone;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Extra content under the subtitle: a callout, a contact card, steps. */
  children?: ReactNode;
  /** Buttons, centered at the bottom. */
  actions?: ReactNode;
  /** Inside a card or panel: no full-height centering, smaller icon. */
  compact?: boolean;
}

/**
 * The shared look of a full-page notice (account suspended, plan lapsed, page not found, something
 * went wrong ...): one centered column with an icon tile, a title, a subtitle, optional content
 * and the actions. Keeps these screens consistent and centered on any width.
 */
export function StatusScreen({
  icon,
  tone = "primary",
  title,
  subtitle,
  children,
  actions,
  compact = false,
}: StatusScreenProps) {
  return (
    <div
      className={`flex items-center justify-center px-4 ${compact ? "py-4" : "min-h-[70vh] py-8"}`}
    >
      <div className="flex w-full max-w-2xl flex-col items-center gap-6 text-center">
        <span
          className={`flex items-center justify-center rounded-full ${compact ? "size-16 text-3xl" : "size-20 text-4xl"} ${TONE_TILE[tone]}`}
        >
          {icon}
        </span>
        <div className="flex flex-col gap-2">
          <Typography.Title level={compact ? 3 : 2} className="mb-0!">
            {title}
          </Typography.Title>
          {subtitle && (
            <Typography.Text type="secondary" className="text-base">
              {subtitle}
            </Typography.Text>
          )}
        </div>
        {children}
        {actions && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}

interface StatusCalloutProps {
  label: string;
  children: ReactNode;
  tone?: Extract<StatusTone, "warning" | "error">;
}

const CALLOUT_TONE: Record<NonNullable<StatusCalloutProps["tone"]>, string> = {
  warning:
    "border-(--ant-color-warning-border) border-l-(--ant-color-warning) bg-(--ant-color-warning-bg) text-(--ant-color-warning)",
  error:
    "border-(--ant-color-error-border) border-l-(--ant-color-error) bg-(--ant-color-error-bg) text-(--ant-color-error)",
};

/** A highlighted box for the one thing the reader must notice, e.g. why the account is suspended. */
export function StatusCallout({
  label,
  children,
  tone = "warning",
}: StatusCalloutProps) {
  return (
    <div
      className={`flex w-full items-start gap-3 rounded-xl border border-l-4 p-4 text-left ${CALLOUT_TONE[tone]}`}
    >
      <ExclamationCircleFilled className="mt-1 text-xl" />
      <div className="flex min-w-0 flex-col gap-1 text-(--ant-color-text)">
        <Typography.Text strong className="text-xs uppercase tracking-wide">
          {label}
        </Typography.Text>
        <Typography.Text className="whitespace-pre-wrap text-lg font-semibold">
          {children}
        </Typography.Text>
      </div>
    </div>
  );
}
