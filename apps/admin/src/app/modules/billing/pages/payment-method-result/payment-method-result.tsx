import { useEffect } from "react";
import {
  CheckCircleFilled,
  ClockCircleFilled,
  ExclamationCircleFilled,
  LoadingOutlined,
} from "@ant-design/icons";
import { Button } from "@onepunch/ui/components/button/button";
import { StatusScreen } from "@onepunch/ui/components/status-screen/status-screen";
import { SupportContact } from "@onepunch/ui/components/support-contact/support-contact";
import { useNavigate } from "@tanstack/react-router";
import {
  AUTO_RENEW_LABEL,
  PAYMENT_METHOD_RESULT_LABEL as L,
} from "@onepunch/core/subscription/constants/label.const";
import {
  useAutoRenewMethodState,
  useRefreshSubscription,
} from "@onepunch/core/subscription/hooks/use-subscription-queries";

/**
 * Where PayMongo sends the payer back after approving a new card or Maya account for auto renew
 * (/billing/payment-method). Asks the server -- which asks the gateway -- whether the new method is
 * confirmed, and shows it.
 */
export default function PaymentMethodResult() {
  const navigate = useNavigate();
  const methodState = useAutoRenewMethodState("Plan");
  const { data, isLoading, isError, refetch, isFetching } = methodState;
  const refreshSubscription = useRefreshSubscription();
  const succeeded = data?.status === "succeeded";
  useEffect(() => {
    if (succeeded) void refreshSubscription();
  }, [succeeded, refreshSubscription]);

  const toBilling = (
    <Button type="primary" onClick={() => navigate({ to: "/billing" })}>
      {L.GO_TO_BILLING}
    </Button>
  );

  if (isLoading) {
    return (
      <div className="content-page">
        <StatusScreen icon={<LoadingOutlined spin />} title={L.CHECKING} />
      </div>
    );
  }

  if (isError || data?.status === "failed") {
    const reason = data?.error ? `${data.error}. ` : "";
    return (
      <div className="content-page">
        <StatusScreen
          tone="warning"
          icon={<ExclamationCircleFilled />}
          title={L.FAILED}
          subtitle={`${reason}${L.FAILED_HINT}`}
          actions={toBilling}
        >
          <SupportContact variant="inline" />
        </StatusScreen>
      </div>
    );
  }

  if (succeeded) {
    const method = data?.paymentMethodLabel ?? AUTO_RENEW_LABEL.SAVED_METHOD;
    return (
      <div className="content-page">
        <StatusScreen
          tone="success"
          icon={<CheckCircleFilled />}
          title={L.SUCCEEDED}
          subtitle={L.SUCCEEDED_HINT.replace("{method}", method)}
          actions={toBilling}
        />
      </div>
    );
  }

  return (
    <div className="content-page">
      <StatusScreen
        icon={<ClockCircleFilled />}
        title={L.PROCESSING}
        subtitle={L.PROCESSING_HINT}
        actions={
          <>
            <Button loading={isFetching} onClick={() => void refetch()}>
              {L.CHECK_AGAIN}
            </Button>
            {toBilling}
          </>
        }
      />
    </div>
  );
}
