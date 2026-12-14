import type { ReactNode } from "react";
import { Tooltip } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";

interface InfoTipProps {
  /** The description to show; nothing is rendered without one. */
  title: ReactNode;
}

/**
 * The info icon that holds a description until hovered, for places without a form label
 * (form labels use `Form.Item`'s `tooltip`, which shows the same icon).
 */
export function InfoTip({ title }: InfoTipProps) {
  if (!title) return null;
  return (
    <Tooltip title={title}>
      <span
        tabIndex={0}
        aria-label="More information"
        className="ml-1.5 inline-flex w-fit cursor-help self-start align-middle first:ml-0 text-sm font-normal text-(--ant-color-text-tertiary)"
        // Inside a checkbox or collapse header, reading the note must not toggle it.
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <InfoCircleOutlined />
      </span>
    </Tooltip>
  );
}
