import type { ReactNode } from "react";
import {
  CloudDownloadOutlined,
  CreditCardOutlined,
  PauseCircleOutlined,
} from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "../../../components/button/button";
import {
  suspendedAccessLinks,
  type SuspendedAccessLink,
} from "@onepunch/core/subscription/utils/company-lock";

interface SuspendedAccessBarProps {
  pathname: string;
  /** The owner or a billing admin may pay to lift the suspension. */
  canPay: boolean;
  /** The operator allowed Data Backup during this suspension. */
  canBackup: boolean;
}

const LINK_LABEL: Record<
  SuspendedAccessLink["key"],
  { label: string; icon: ReactNode }
> = {
  status: { label: "Account status", icon: <PauseCircleOutlined /> },
  pay: { label: "Pay now", icon: <CreditCardOutlined /> },
  backup: { label: "Download backup", icon: <CloudDownloadOutlined /> },
};

/**
 * Shown above the Billing and Data Backup pages of a suspended company, where the menu is hidden:
 * the way back to the account-status screen and across to the other allowed page.
 */
export function SuspendedAccessBar({
  pathname,
  canPay,
  canBackup,
}: SuspendedAccessBarProps) {
  const navigate = useNavigate();
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {suspendedAccessLinks(pathname, canPay, canBackup).map((link) => (
        <Button
          key={link.key}
          icon={LINK_LABEL[link.key].icon}
          onClick={() => navigate({ to: link.to })}
        >
          {LINK_LABEL[link.key].label}
        </Button>
      ))}
    </div>
  );
}
