import { useState } from "react";
import { Dropdown, notification } from "antd";
import { Button } from "../../../components/button/button";
import {
  BankOutlined,
  CloudDownloadOutlined,
  CreditCardOutlined,
  LockOutlined,
  LogoutOutlined,
  PauseCircleOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { authErrorMessage } from "@onepunch/core/auth/auth-error-message";
import { switchCompany } from "@onepunch/core/auth/switch-company";
import {
  StatusCallout,
  StatusScreen,
} from "../../../components/status-screen/status-screen";
import { SupportContact } from "../../../components/support-contact/support-contact";
import type {
  AccessRestriction,
  SubscriptionStatus,
} from "@onepunch/core/subscription/models/api/response/subscription-response.model";

interface CompanyLockedProps {
  companyName: string | null;
  status: SubscriptionStatus | undefined;
  /** Set when an operator suspended the account or put it on legal hold. */
  restriction: AccessRestriction | null | undefined;
  /** The owner or a billing admin: the only ones told why an account is restricted. */
  canViewBilling: boolean;
  /** The operator allowed Data Backup during this suspension and this user may use it (owner, admin, billing admin). */
  canBackup?: boolean;
  /** Whether the user belongs to other companies they can switch to. */
  canSwitch: boolean;
  onSignOut: () => void;
}

function lapseReason(status: SubscriptionStatus | undefined): string {
  switch (status) {
    case "Suspended":
      return "subscription is suspended";
    case "Canceled":
      return "subscription has been canceled";
    case "Expired":
      return "free trial has ended";
    default:
      return "subscription is no longer active";
  }
}

const RESTRICTION_STATE: Record<AccessRestriction["kind"], string> = {
  Suspended: "suspended",
  LegalHold: "on hold",
  NonPayment: "suspended for non-payment",
};

/**
 * Shown instead of the app when the company can't be used: either an operator suspended or held
 * the account (everyone, owner included), or the owner's plan lapsed (members only). The server
 * refuses the requests too; this only says what happened, calmly, and offers a way out. The owner
 * is told the reason; members only learn the account is unavailable and whom to ask.
 */
export function CompanyLocked({
  companyName,
  status,
  restriction,
  canViewBilling,
  canBackup = false,
  canSwitch,
  onSignOut,
}: CompanyLockedProps) {
  const navigate = useNavigate();
  const company = companyName ?? "This company";
  const user = useAuthUser();
  const [switching, setSwitching] = useState(false);
  const otherCompanies = (user?.tenants ?? []).filter(
    (t) => t.tenantId !== user?.tenantId,
  );

  // Switches here rather than going to /select-tenant: that page only asks for a company when the
  // session has none, so it sends this one straight back to the lock screen.
  const open = async (tenantId: string) => {
    setSwitching(true);
    try {
      await switchCompany(tenantId);
    } catch (err) {
      notification.error({
        message: "Couldn't switch company",
        description: authErrorMessage(
          err,
          "Could not switch to the selected company. Please try again.",
        ),
      });
      setSwitching(false);
    }
  };

  const payable = restriction?.allowsPayment === true;
  const backupNote = canBackup
    ? " You can still download a backup of your data."
    : "";

  const actions = (
    <>
      {restriction && payable && canViewBilling && (
        <Button
          type="primary"
          icon={<CreditCardOutlined />}
          onClick={() => navigate({ to: "/billing" })}
        >
          Pay now
        </Button>
      )}
      {restriction && canBackup && (
        <Button
          icon={<CloudDownloadOutlined />}
          onClick={() => navigate({ to: "/security/data-backup" })}
        >
          Download backup
        </Button>
      )}
      {canSwitch && (
        <Dropdown
          trigger={["click"]}
          menu={{
            className: "max-h-80 overflow-y-auto",
            items: otherCompanies.map((t) => ({
              key: t.tenantId,
              icon: <BankOutlined />,
              label: t.name,
              onClick: () => void open(t.tenantId),
            })),
          }}
        >
          <Button
            type={payable && canViewBilling ? "default" : "primary"}
            icon={<SwapOutlined />}
            loading={switching}
          >
            Switch company
          </Button>
        </Dropdown>
      )}
      <Button icon={<LogoutOutlined />} onClick={onSignOut}>
        Sign out
      </Button>
    </>
  );

  if (restriction) {
    const state = RESTRICTION_STATE[restriction.kind];
    return (
      <StatusScreen
        icon={<PauseCircleOutlined />}
        title={
          canViewBilling
            ? `Your account is ${state}`
            : `${company} is currently unavailable`
        }
        subtitle={
          (canViewBilling
            ? payable
              ? `Access to ${company} and your other companies is paused for everyone on this account. Pay your subscription to restore it right away.`
              : `Access to ${company} and your other companies is paused for everyone on this account.`
            : payable
              ? `This account is ${state}, so access is paused for now. Please ask your company owner to settle the subscription.`
              : `This account is ${state}, so access is paused for now. Please contact your company administrator for more information.`) +
          backupNote
        }
        actions={actions}
      >
        {canViewBilling && (
          <>
            {restriction.kind === "NonPayment" ? (
              <StatusCallout label="Reason">
                Payment hasn&apos;t been received for your subscription. Nothing
                has been deleted.
              </StatusCallout>
            ) : (
              <StatusCallout label="Reason">
                {restriction.reason ?? "No details were provided."}
              </StatusCallout>
            )}
            <SupportContact
              title="Contact One Punch support"
              description={
                payable
                  ? "Need help with your payment? Reach us here."
                  : "If you think this is a mistake or want to resolve it, reach us here and we'll help."
              }
            />
          </>
        )}
      </StatusScreen>
    );
  }

  return (
    <StatusScreen
      tone="warning"
      icon={<LockOutlined />}
      title={`${company}'s ${lapseReason(status)}`}
      subtitle="Access is paused until the company owner settles the subscription. Please contact them and they can restore it right away."
      actions={actions}
    />
  );
}
