import { Button } from "../../../components/button/button";
import { LockOutlined } from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import { StatusScreen } from "../../../components/status-screen/status-screen";
import { SupportContact } from "../../../components/support-contact/support-contact";
import {
  BILLING_LABEL,
  FEATURE_LABELS,
} from "@onepunch/core/subscription/constants/label.const";
import type { FeatureLock } from "@onepunch/core/subscription/utils/feature-lock";
import { useSubscriptionState } from "@onepunch/core/subscription/hooks/use-subscription-state";

interface FeatureLockedProps {
  lock: FeatureLock;
}

/** Shown in place of a page the company's plan doesn't include. */
export function FeatureLocked({ lock }: FeatureLockedProps) {
  const navigate = useNavigate();
  const { canViewBilling } = useSubscriptionState();
  const feature = FEATURE_LABELS[lock.feature] ?? "This feature";

  const subTitle =
    lock.reason === "revoked"
      ? BILLING_LABEL.NOT_IN_SUBSCRIPTION
      : canViewBilling
        ? `Available on the ${lock.availableOn ?? "higher"} plan.`
        : `Available on the ${lock.availableOn ?? "higher"} plan. Ask your company's owner to upgrade.`;

  return (
    <StatusScreen
      tone="warning"
      icon={<LockOutlined />}
      title={`${feature} isn't included in your plan`}
      subtitle={subTitle}
      actions={
        lock.reason === "upgrade" && canViewBilling ? (
          <Button
            type="primary"
            onClick={() =>
              navigate({
                to: "/billing/plans",
                search: { feature: lock.feature },
              })
            }
          >
            {BILLING_LABEL.CHOOSE_PLAN}
          </Button>
        ) : undefined
      }
    >
      {lock.reason === "revoked" && <SupportContact variant="inline" />}
    </StatusScreen>
  );
}
