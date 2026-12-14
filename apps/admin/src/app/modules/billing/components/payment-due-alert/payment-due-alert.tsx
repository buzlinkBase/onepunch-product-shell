import { Alert } from "antd";
import {
  BILLING_LABEL,
  PAYMENT_DUE_TITLES,
} from "@onepunch/core/subscription/constants/label.const";
import type { BillingResponse } from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import {
  describeDue,
  hasDueBreakdown,
  onlinePayable,
} from "../../utils/payment";
import { DueBreakdown } from "../due-breakdown";
import { PayNowButton } from "../pay-now-button";
import { AutoRenewPayButton } from "../auto-renew-pay-button";
import { AutoRenewStatus } from "../auto-renew-status";
import {
  autoRenewOf,
  isCharging,
} from "@onepunch/ui/subscription/utils/auto-renew";
import { AUTO_RENEW_OFFERED } from "@onepunch/core/subscription/constants/auto-renew-offer.const";

interface PaymentDueAlertProps {
  billing: BillingResponse;
  /** Owner or billing admin -- only they can start a payment. */
  canPay: boolean;
}

/**
 * What's due and how to pay it: Pay now (when online payment is set up) with the bank transfer
 * instructions as the other way, or the instructions alone. Without anything due (a trial that
 * ended with no plan chosen) it's just the instructions.
 */
export function PaymentDueAlert({ billing, canPay }: PaymentDueAlertProps) {
  const due = billing.paymentDue;
  const payable = onlinePayable(billing, canPay);
  const isUpcomingRenewal =
    due?.reason === "Renewal" && billing.entitlements.status === "Active";
  const planAutoRenew = autoRenewOf(billing.autoRenew, "Plan");

  // Auto renew pays the renewal by itself: say so instead of asking for a payment.
  if (due?.reason === "Renewal" && planAutoRenew && isCharging(planAutoRenew)) {
    return (
      <AutoRenewStatus
        className="mt-4"
        autoRenew={planAutoRenew}
        canManage={canPay}
        publicKey={billing.paymentPublicKey}
      />
    );
  }

  return (
    <Alert
      className="mt-4!"
      type={isUpcomingRenewal ? "info" : "warning"}
      showIcon
      message={
        due
          ? PAYMENT_DUE_TITLES[due.reason]
          : BILLING_LABEL.PAYMENT_INSTRUCTIONS_TITLE
      }
      description={
        <div className="flex flex-col gap-3">
          {due &&
            (hasDueBreakdown(due) ? (
              <DueBreakdown due={due} currency={billing.currency} />
            ) : (
              <span className="font-medium">
                {describeDue(due, billing.currency)}
              </span>
            ))}
          {payable && (
            <>
              {payable.amount > 0 && (
                <span>{BILLING_LABEL.PAY_ONLINE_HINT}</span>
              )}
              <div className="flex flex-wrap gap-2">
                <PayNowButton
                  amount={payable.amount}
                  currency={billing.currency}
                />
                {AUTO_RENEW_OFFERED && payable.amount > 0 && (
                  <AutoRenewPayButton
                    start={{ target: "Plan" }}
                    amount={payable.amount}
                    currency={billing.currency}
                    cycle={payable.billingCycle}
                  />
                )}
              </div>
              {payable.amount > 0 && (
                <span className="text-(--ant-color-text-secondary)">
                  {BILLING_LABEL.PAY_OTHER_WAYS}
                </span>
              )}
            </>
          )}
          {(!payable || payable.amount > 0) && (
            <span className="whitespace-pre-line">
              {billing.paymentInstructions}
            </span>
          )}
        </div>
      }
    />
  );
}
