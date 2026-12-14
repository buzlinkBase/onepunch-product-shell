import { useState } from "react";
import { Modal } from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import { BILLING_LABEL } from "@onepunch/core/subscription/constants/label.const";
import { useStartEarlyRenewal } from "@onepunch/core/subscription/hooks/use-subscription-queries";
import type { PaymentDueResponse } from "@onepunch/core/subscription/models/api/response/subscription-response.model";
import {
  formatManilaDate,
  formatMoney,
} from "@onepunch/core/subscription/utils/format";
import { DueBreakdown } from "../due-breakdown";

interface RenewEarlyButtonProps {
  /** The next period's quote (BillingView.earlyRenewal). */
  quote: PaymentDueResponse;
  /** When the running period ends -- the next one starts then. */
  periodEndUtc: string | null;
  currency: string;
  onlinePaymentEnabled: boolean;
  /** How to pay by bank transfer, when online payment isn't set up. */
  paymentInstructions: string;
}

/**
 * Renew early: pay for the next period now, any time during the current one. It starts when the
 * current period ends, so no paid days are lost; once paid, the next renewal isn't offered until that
 * period starts. Only shown for plans without auto renew.
 */
export function RenewEarlyButton({
  quote,
  periodEndUtc,
  currency,
  onlinePaymentEnabled,
  paymentInstructions,
}: RenewEarlyButtonProps) {
  const [open, setOpen] = useState(false);
  const renew = useStartEarlyRenewal();
  const leaving = renew.isSuccess && !!renew.data?.checkoutUrl;
  const cycle = quote.billingCycle === "Annual" ? "year" : "month";
  const from = formatManilaDate(periodEndUtc);
  const to = formatManilaDate(quote.extendsToUtc);
  const intro = BILLING_LABEL.RENEW_EARLY_INTRO.replace("{cycle}", cycle);
  const runsUntil = BILLING_LABEL.RENEW_EARLY_EXTENDS.replace("{to}", to);
  const text = `${intro.replace("{from}", from)} ${runsUntil}`;

  const payLabel =
    quote.amount > 0
      ? `${BILLING_LABEL.PAY} ${formatMoney(quote.amount, currency)}`
      : BILLING_LABEL.USE_CREDIT;

  return (
    <>
      <Button onClick={() => setOpen(true)}>{BILLING_LABEL.RENEW_EARLY}</Button>
      <Modal
        open={open}
        title={BILLING_LABEL.RENEW_EARLY_TITLE}
        onCancel={() => setOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setOpen(false)}>
            {BILLING_LABEL.PAY_LATER}
          </Button>,
          onlinePaymentEnabled && (
            <Button
              key="pay"
              type="primary"
              loading={renew.isPending || leaving}
              onClick={() =>
                renew.mutate(undefined, { onSuccess: () => setOpen(false) })
              }
            >
              {payLabel}
            </Button>
          ),
        ]}
        destroyOnHidden
      >
        <div className="flex flex-col gap-3">
          <p className="m-0">{text}</p>
          <DueBreakdown due={quote} currency={currency} />
          {quote.amount <= 0 && (
            <p className="m-0">{BILLING_LABEL.RENEW_EARLY_CREDIT_COVERS}</p>
          )}
          {!onlinePaymentEnabled && (
            <p className="m-0 whitespace-pre-line">{paymentInstructions}</p>
          )}
        </div>
      </Modal>
    </>
  );
}
