import type { ComponentProps, ReactNode } from "react";
import { Tooltip } from "antd";
import { Button } from "../button/button";
import { useCompanyClosed } from "@onepunch/core/subscription/hooks/use-company-closed";

interface Props extends Omit<
  ComponentProps<typeof Button>,
  "title" | "icon" | "loading" | "type" | "size" | "children" | "aria-label"
> {
  /** Shown as the tooltip and read by screen readers, e.g. "Edit". */
  title: string;
  icon: ReactNode;
  loading?: boolean;
  /** A change (edit, delete, approve ...): hidden while the company is closed. */
  write?: boolean;
}

/**
 * The icon-only button every table's Actions column uses (Edit, Delete, Approve ...), so the
 * rows look and behave the same everywhere. Wrap it in a Popconfirm for destructive actions and
 * in a PermissionGate when the action needs a permission.
 *
 * Everything else, the ref included, goes on to the button: a Popconfirm or Dropdown around it
 * needs the ref to open beside it.
 */
export function IconAction({ title, icon, loading, write, ...rest }: Props) {
  const closed = useCompanyClosed();
  if (write && closed) return null;
  return (
    <Tooltip title={title}>
      <Button
        {...rest}
        type="text"
        size="small"
        icon={icon}
        loading={loading}
        aria-label={title}
      />
    </Tooltip>
  );
}
