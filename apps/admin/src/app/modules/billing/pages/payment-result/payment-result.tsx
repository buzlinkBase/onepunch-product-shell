import { useEffect, useState } from "react";
import {
  CheckCircleFilled,
  ClockCircleFilled,
  CloseCircleFilled,
  ExclamationCircleFilled,
  InfoCircleFilled,
  LoadingOutlined,
} from "@ant-design/icons";
import { Button } from "@onepunch/ui/components/button/button";
import { StatusScreen } from "@onepunch/ui/components/status-screen/status-screen";
import { SupportContact } from "@onepunch/ui/components/support-contact/support-contact";
import { useNavigate, useSearch } from "@tanstack/react-router";
import {
  PAYMENT_RESULT_LABEL,
  STORAGE_LABEL,
  AUTO_RENEW_LABEL,
} from "@onepunch/core/subscription/constants/label.const";
import {
  useCheckout,
  useRefreshSubscription,
} from "@onepunch/core/subscription/hooks/use-subscription-queries";
import { checkoutScreen, describeCheckout } from "../../utils/payment";

/** How long the screen keeps checking before it says it's still waiting. */
const CONFIRM_TIMEOUT_MS = 2 * 60 * 1000;

/**
 * Where the payment page sends the payer back: /billing/payment?checkout={id}, with &canceled=1
 * when they backed out. Being sent back proves nothing, so this asks the server -- which asks the
 * gateway -- every few seconds until the payment is confirmed, or it stops waiting.
 */
export default function PaymentResult() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as Record<string, unknown>;
  const checkoutId =
    typeof search.checkout === "string" ? search.checkout : undefined;
  const canceled = search.canceled !== undefined;

  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    if (timedOut) return;
    const timer = window.setTimeout(
      () => setTimedOut(true),
      CONFIRM_TIMEOUT_MS,
    );
    return () => window.clearTimeout(timer);
  }, [timedOut]);

  const {
    data: checkout,
    isError,
    refetch,
  } = useCheckout(checkoutId, !canceled && !timedOut);

  const refreshSubscription = useRefreshSubscription();
  const paid = checkout?.status === "Paid";
  useEffect(() => {
    if (paid) void refreshSubscription();
  }, [paid, refreshSubscription]);

  const screen = checkoutScreen({
    checkoutId,
    isError,
    checkout,
    canceled,
    timedOut,
  });
  const summary = checkout ? `${describeCheckout(checkout)}. ` : "";
  const toBilling = (
    <Button type="primary" onClick={() => navigate({ to: "/billing" })}>
      {PAYMENT_RESULT_LABEL.GO_TO_BILLING}
    </Button>
  );

  return (
    <div className="content-page">
      {screen === "confirming" && (
        <StatusScreen
          icon={<LoadingOutlined spin />}
          title={PAYMENT_RESULT_LABEL.CONFIRMING}
          subtitle={`${summary}${PAYMENT_RESULT_LABEL.CONFIRMING_HINT}`}
        />
      )}
      {screen === "paid" && (
        <StatusScreen
          tone="success"
          icon={<CheckCircleFilled />}
          title={PAYMENT_RESULT_LABEL.PAID}
          subtitle={`${summary}${
            checkout?.kind === "StorageAddOn"
              ? STORAGE_LABEL.PAID_HINT
              : PAYMENT_RESULT_LABEL.PAID_HINT
          }${checkout?.autoRenew ? AUTO_RENEW_LABEL.PAID_HINT : ""}`}
          actions={toBilling}
        />
      )}
      {screen === "credited" && (
        <StatusScreen
          icon={<InfoCircleFilled />}
          title={PAYMENT_RESULT_LABEL.KEPT_AS_CREDIT}
          subtitle={`${summary}${PAYMENT_RESULT_LABEL.KEPT_AS_CREDIT_HINT}`}
          actions={toBilling}
        >
          <SupportContact variant="inline" />
        </StatusScreen>
      )}
      {screen === "closed" && (
        <StatusScreen
          tone="error"
          icon={<CloseCircleFilled />}
          title={PAYMENT_RESULT_LABEL.CLOSED}
          subtitle={PAYMENT_RESULT_LABEL.CLOSED_HINT}
          actions={toBilling}
        >
          <SupportContact variant="inline" />
        </StatusScreen>
      )}
      {screen === "canceled" && (
        <StatusScreen
          icon={<InfoCircleFilled />}
          title={PAYMENT_RESULT_LABEL.CANCELED}
          subtitle={PAYMENT_RESULT_LABEL.CANCELED_HINT}
          actions={toBilling}
        />
      )}
      {screen === "waiting" && (
        <StatusScreen
          icon={<ClockCircleFilled />}
          title={PAYMENT_RESULT_LABEL.WAITING}
          subtitle={PAYMENT_RESULT_LABEL.WAITING_HINT}
          actions={
            <>
              <Button
                onClick={() => {
                  setTimedOut(false);
                  void refetch();
                }}
              >
                {PAYMENT_RESULT_LABEL.CHECK_AGAIN}
              </Button>
              {toBilling}
            </>
          }
        >
          <SupportContact variant="inline" />
        </StatusScreen>
      )}
      {screen === "not-found" && (
        <StatusScreen
          tone="warning"
          icon={<ExclamationCircleFilled />}
          title={PAYMENT_RESULT_LABEL.NOT_FOUND}
          subtitle={PAYMENT_RESULT_LABEL.NOT_FOUND_HINT}
          actions={toBilling}
        >
          <SupportContact variant="inline" />
        </StatusScreen>
      )}
    </div>
  );
}
